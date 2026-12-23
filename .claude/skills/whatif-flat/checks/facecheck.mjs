import { homedir } from 'node:os'
import { join } from 'node:path'
// facecheck: every face is ONE flat skin colour : no half-moon, no darker side, no second tone.
// usage: node facecheck.mjs <film dir> [--size 1080x1920]
// Page contract: the film folder has rig.js and cast.js (CAST). Draws each cast member big, on both sides, on a clear canvas, and measures the head: pixels that are skin-coloured
// but not the skin itself are a second tone (above 12 %: line anti-aliasing stays near 5 %, the old half-moon rig measures about 70 %). Also reads rig.js for the old shade call. Prints `facecheck: clean`. Exit code 0 = clean, 1 = problems, 2 = could not run.
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const LIB = process.env.LEMO_OPUSCAR_HOME || process.env.LIB || join(homedir(), 'lemo-opuscar');
const { openDemo, closeServer, requireDemo, takeSize } = await import(pathToFileURL(LIB + '/core/render/page.mjs').href);
const args = process.argv.slice(2), { w: VW, h: VH } = takeSize(args), dir = args[0]; requireDemo(dir);
const out = [];
const src = fs.readFileSync(path.join(dir, 'rig.js'), 'utf8');
if (/shade\(ctx, skinD/.test(src)) out.push('RIG  rig.js still draws a darker patch on the head (shade(ctx, skinD, ...))');
const { browser, page } = await openDemo(dir, { w: VW, h: VH });
const res = await page.evaluate(async () => {
  const { person, pose } = await import('./rig.js'); const { CAST } = await import('./cast.js');
  const found = []; const c = document.createElement('canvas'); c.width = c.height = 900; const g = c.getContext('2d', { willReadFrequently: true });
  const rgb = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  for (const [who, o] of Object.entries(CAST)) for (const dir of [1, -1]) {
    g.clearRect(0, 0, 900, 900); const hd = {}; const face = Object.assign({}, o.face, { glasses: null, beard: null, cheeks: 0, freckles: 0, mole: null }); person(g, 450, 2400, 7, Object.assign({}, o, { P: pose('idle'), emo: 'neutral', t: .5, dir, head: hd, noShadow: true, face, seed: 1 }));
    if (!hd.r || !o.skin) continue;
    const r = hd.r, S = rgb(o.skin), d = g.getImageData(0, 0, 900, 900).data; let skin = 0, other = 0;
    for (let y = Math.max(0, Math.round(hd.y - r)); y < Math.min(900, hd.y + r); y += 2) for (let x = Math.max(0, Math.round(hd.x - r)); x < Math.min(900, hd.x + r); x += 2) {
      if ((x - hd.x) ** 2 + (y - hd.y) ** 2 > r * r * .86) continue; const i = (y * 900 + x) * 4; if (d[i + 3] < 250) continue;
      const q = [d[i], d[i + 1], d[i + 2]], rat = [q[0] / S[0], q[1] / S[1], q[2] / S[2]], m = (rat[0] + rat[1] + rat[2]) / 3, spread = Math.max(...rat) - Math.min(...rat);
      if (spread > .08) continue;                                  // a feature (eye, hair, brow, mouth): not a skin tone
      if (Math.abs(m - 1) < .012) skin++; else if (m > .7 && m < 1.15) other++;
    }
    if (other / Math.max(1, skin + other) > .12) found.push(`SECOND TONE  ${who} (dir ${dir}): ${Math.round(100 * other / (skin + other))} % of the face is a second skin colour`);
  }
  return found;
});
out.push(...res);
await browser.close(); closeServer();
for (const l of out) console.log(l);
console.log(out.length ? `facecheck: ${out.length} problem(s)` : 'facecheck: clean');
process.exit(out.length ? 1 : 0);
