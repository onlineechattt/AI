// Render index.html (1080x1920) or, with --tv, tv.html (1920x1080) to MP4 at 30fps, deterministically.
// Usage: node render.js [out.mp4] [--stills]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');

(async () => {
  const out = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : path.join(__dirname, 'lotion-example.mp4');
  const stills = process.argv.includes('--stills');
  // --tv renders the 16:9 booth layout (tv.html) instead of the vertical one
  const tv = process.argv.includes('--tv'); const pageFile = tv ? 'tv.html' : 'index.html';
  // serve this folder over http so the product image does not taint the canvas
  const http = require('http'), fs0 = require('fs');
  const types = { '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg' };
  const server = http.createServer((q, s) => { const f = path.join(__dirname, decodeURIComponent(q.url.split('?')[0]));
    fs0.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); s.end(d); }); });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: tv ? { width: 1920, height: 1080 } : { width: 1080, height: 1920 } });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  await page.goto(`http://127.0.0.1:${port}/${pageFile}?capture`);
  await page.evaluate(() => Promise.all([document.fonts.ready, window.assetsReady]));
  const dur = await page.evaluate(() => window.DURATION);
  const grab = (t, fmt) => page.evaluate(([t, fmt]) => { render(t); return document.getElementById('c').toDataURL(fmt, 0.93).split(',')[1]; }, [t, fmt]);

  if (stills) {
    const fs = require('fs');
    for (const t of (tv ? [5, 55] : [33, 40, 55])) {
      fs.writeFileSync(path.join(__dirname, `still_${tv?'tv_':''}${t}.png`), Buffer.from(await grab(t, 'image/png'), 'base64'));
    }
    await browser.close(); server.close(); return;
  }

  const fps = 30, n = Math.round(dur * fps);
  const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-movflags', '+faststart', out], { stdio: ['pipe', 'ignore', 'inherit'] });
  for (let i = 0; i < n; i++) {
    const buf = Buffer.from(await grab(i / fps, 'image/jpeg'), 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`frame ${i}/${n}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close(); server.close();
  console.log('done', out);
})();
