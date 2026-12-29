'use strict';

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

// Resolve @napi-rs/canvas from local node_modules or shared workspace node_modules
function loadCanvas() {
  const roots = [
    path.resolve(__dirname, 'node_modules'),
    path.resolve(__dirname, '../node_modules'),
    path.resolve(__dirname, '../../_shared/node_modules'),
    path.resolve(process.cwd(), 'node_modules'),
    path.resolve(process.cwd(), '../_shared/node_modules'),
  ];
  for (const r of roots) {
    const p = path.join(r, '@napi-rs', 'canvas');
    if (fs.existsSync(p)) return require(p);
  }
  return require('@napi-rs/canvas');
}

const { createCanvas, GlobalFonts, loadImage } = loadCanvas();

const FONT_SPECS = {
  IBMPlexSansThai: [
    ['IBMPlexSansThai-Regular.ttf', 'IBMPlexSansThai'],
    ['IBMPlexSansThai-Medium.ttf', 'IBMPlexSansThai'],
    ['IBMPlexSansThai-SemiBold.ttf', 'IBMPlexSansThai'],
    ['IBMPlexSansThai-Bold.ttf', 'IBMPlexSansThai'],
  ],
  Prompt: [
    ['Prompt-Regular.ttf', 'Prompt'],
    ['Prompt-Medium.ttf', 'Prompt'],
    ['Prompt-SemiBold.ttf', 'Prompt'],
    ['Prompt-Bold.ttf', 'Prompt'],
    ['Prompt-ExtraBold.ttf', 'Prompt'],
  ],
  Kanit: [
    ['Kanit-Regular.ttf', 'Kanit'],
    ['Kanit-Medium.ttf', 'Kanit'],
    ['Kanit-SemiBold.ttf', 'Kanit'],
    ['Kanit-Bold.ttf', 'Kanit'],
    ['Kanit-ExtraBold.ttf', 'Kanit'],
  ],
  Mitr: [
    ['Mitr-Regular.ttf', 'Mitr'],
    ['Mitr-Medium.ttf', 'Mitr'],
    ['Mitr-SemiBold.ttf', 'Mitr'],
  ],
  ChakraPetch: [
    ['ChakraPetch-Regular.ttf', 'ChakraPetch'],
    ['ChakraPetch-Medium.ttf', 'ChakraPetch'],
    ['ChakraPetch-SemiBold.ttf', 'ChakraPetch'],
    ['ChakraPetch-Bold.ttf', 'ChakraPetch'],
  ],
};

function registerFonts(extraDirs = []) {
  const dirs = [
    ...extraDirs,
    path.resolve(__dirname, '../fonts'),
    path.resolve(__dirname, '../assets'),
    path.resolve(process.cwd(), 'assets'),
    path.resolve(process.cwd(), '../fonts'),
  ];
  const registered = new Set();
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    for (const [family, files] of Object.entries(FONT_SPECS)) {
      for (const [fn, alias] of files) {
        const fp = path.join(dir, fn);
        if (fs.existsSync(fp) && !registered.has(fp)) {
          GlobalFonts.registerFromPath(fp, alias);
          registered.add(fp);
        }
      }
    }
    const noto = path.join(dir, 'noto-thai.ttf');
    if (fs.existsSync(noto) && !registered.has(noto)) {
      GlobalFonts.registerFromPath(noto, 'NotoSansThai');
      registered.add(noto);
    }
  }
}

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOutCubic = (t) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const easeOutBack = (t) => {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

function rrect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

// Thai-safe text wrapping that respects explicit spaces AND never cuts mid-syllable awkwardly
function wrapThai(ctx, text, maxW) {
  if (!text) return [];
  const paragraphs = String(text).split('\n');
  const lines = [];
  const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter
    ? new Intl.Segmenter('th', { granularity: 'word' })
    : null;
  for (const para of paragraphs) {
    if (ctx.measureText(para).width <= maxW) {
      lines.push(para);
      continue;
    }
    const tokens = segmenter
      ? Array.from(segmenter.segment(para), (s) => s.segment)
      : para.split(/(\s+)/);
    let cur = '';
    for (const tok of tokens) {
      const cand = cur + tok;
      if (ctx.measureText(cand).width <= maxW || !cur) {
        cur = cand;
      } else {
        lines.push(cur.trim());
        cur = tok.trimStart();
      }
    }
    if (cur.trim()) lines.push(cur.trim());
  }
  return lines;
}

function drawHighlightedText(ctx, text, highlight, cx, y, font, baseColor, hlColor, strokeColor = null, strokeW = 0) {
  ctx.font = font;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const totalW = ctx.measureText(text).width;
  let x = cx - totalW / 2;
  if (!highlight || !text.includes(highlight)) {
    if (strokeColor && strokeW > 0) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = strokeW;
      ctx.strokeStyle = strokeColor;
      ctx.strokeText(text, x, y);
    }
    ctx.fillStyle = baseColor;
    ctx.fillText(text, x, y);
    return;
  }
  const idx = text.indexOf(highlight);
  const parts = [
    [text.slice(0, idx), baseColor],
    [highlight, hlColor],
    [text.slice(idx + highlight.length), baseColor],
  ];
  for (const [p, col] of parts) {
    if (!p) continue;
    if (strokeColor && strokeW > 0) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = strokeW;
      ctx.strokeStyle = strokeColor;
      ctx.strokeText(p, x, y);
    }
    ctx.fillStyle = col;
    ctx.fillText(p, x, y);
    x += ctx.measureText(p).width;
  }
}

function drawHighlightBgText(ctx, text, highlight, cx, y, font, textColor, markColor) {
  ctx.font = font;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const totalW = ctx.measureText(text).width;
  let x = cx - totalW / 2;
  if (highlight && text.includes(highlight)) {
    const idx = text.indexOf(highlight);
    const preW = ctx.measureText(text.slice(0, idx)).width;
    const hlW = ctx.measureText(highlight).width;
    const m = ctx.measureText('ก');
    const h = (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || 26) * 1.15;
    ctx.fillStyle = markColor;
    rrect(ctx, x + preW - 6, y - h * 0.56, hlW + 12, h * 1.12, 7);
    ctx.fill();
  }
  ctx.fillStyle = textColor;
  ctx.fillText(text, x, y);
}

function getActiveCaption(plan, sceneIdx, t) {
  const list = (plan.captionTimings && plan.captionTimings[sceneIdx]) || [];
  if (!list.length) return null;
  for (const c of list) {
    if (t >= c.start - 0.04 && t <= c.end + 0.08) return c;
  }
  if (t < list[0].start) return list[0];
  return list[list.length - 1];
}

function getSceneState(plan, t) {
  const cuts = plan.cuts;
  const n = plan.scenes.length;
  let idx = n - 1;
  for (let i = 0; i < n; i++) {
    if (t >= cuts[i] && t < cuts[i + 1]) {
      idx = i;
      break;
    }
  }
  const t0 = cuts[idx];
  const t1 = cuts[idx + 1];
  const u = clamp01((t - t0) / Math.max(0.05, t1 - t0));
  const localT = Math.max(0, t - t0);
  const fadeDur = 0.28;
  let transAlpha = 0;
  let prevIdx = -1;
  if (idx > 0 && localT < fadeDur) {
    prevIdx = idx - 1;
    transAlpha = 1 - easeInOutCubic(localT / fadeDur);
  }
  return { idx, u, localT, t0, t1, prevIdx, transAlpha };
}

function drawWatermark(ctx, W, H, lightBg = false) {
  const wm = process.env.WATERMARK || '';
  if (!wm) return;
  ctx.save();
  ctx.font = '600 18px IBMPlexSansThai, Prompt, NotoSansThai, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillStyle = lightBg ? 'rgba(20,22,26,0.42)' : 'rgba(255,255,255,0.48)';
  ctx.fillText(wm, W - 22, 22);
  ctx.restore();
}

function drawPhotoCover(ctx, img, x, y, w, h, radius = 16, zoom = 1.0) {
  ctx.save();
  rrect(ctx, x, y, w, h, radius);
  ctx.clip();
  const iw = img.width;
  const ih = img.height;
  const scale = Math.max(w / iw, h / ih) * zoom;
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  ctx.restore();
}

async function renderToMp4({ plan, outMp4, W = 720, H = 1280, drawScene, previewPath = null, previewSceneIdx = 1, lightWatermark = false }) {
  const fps = plan.fps || 30;
  const totalFrames = Math.ceil(plan.duration * fps);
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const prevCanvas = createCanvas(W, H);
  const prevCtx = prevCanvas.getContext('2d');

  // Optional clean preview frame (no watermark) for AIhubSkill docs/previews/ (360x640)
  if (previewPath) {
    const savedWm = process.env.WATERMARK;
    process.env.WATERMARK = '';
    const pIdx = Math.min(plan.scenes.length - 1, Math.max(0, previewSceneIdx));
    const pt = lerp(plan.cuts[pIdx], plan.cuts[pIdx + 1], 0.56);
    const pEnv = plan.env[Math.min(plan.env.length - 1, Math.floor(pt * fps))] || 0.35;
    ctx.clearRect(0, 0, W, H);
    drawScene(ctx, W, H, pIdx, 0.56, pt - plan.cuts[pIdx], pt, pEnv, plan);
    const pSmall = createCanvas(360, 640);
    pSmall.getContext('2d').drawImage(canvas, 0, 0, 360, 640);
    fs.mkdirSync(path.dirname(previewPath), { recursive: true });
    fs.writeFileSync(previewPath, pSmall.toBuffer('image/jpeg', 88));
    process.env.WATERMARK = savedWm || '';
  }

  fs.mkdirSync(path.dirname(outMp4), { recursive: true });
  const ff = spawn('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(fps), '-i', 'pipe:0',
    '-i', plan.mixPath,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart',
    outMp4,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });

  const ffDone = new Promise((resolve, reject) => {
    ff.on('error', reject);
    ff.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`))));
  });

  for (let f = 0; f < totalFrames; f++) {
    const t = f / fps;
    const env = plan.env[Math.min(plan.env.length - 1, f)] || 0;
    const st = getSceneState(plan, t);
    ctx.clearRect(0, 0, W, H);
    drawScene(ctx, W, H, st.idx, st.u, st.localT, t, env, plan);

    if (st.prevIdx >= 0 && st.transAlpha > 0.005) {
      prevCtx.clearRect(0, 0, W, H);
      const pt = plan.cuts[st.prevIdx + 1] - 0.02;
      drawScene(prevCtx, W, H, st.prevIdx, 0.99, pt - plan.cuts[st.prevIdx], pt, 0, plan);
      ctx.save();
      ctx.globalAlpha = st.transAlpha;
      ctx.drawImage(prevCanvas, 0, 0);
      ctx.restore();
    }

    drawWatermark(ctx, W, H, lightWatermark);
    const buf = Buffer.from(canvas.data());
    if (!ff.stdin.write(buf)) {
      await new Promise((r) => ff.stdin.once('drain', r));
    }
  }
  ff.stdin.end();
  await ffDone;
}

module.exports = {
  createCanvas,
  loadImage,
  registerFonts,
  clamp01,
  lerp,
  easeOutCubic,
  easeInOutCubic,
  easeOutBack,
  rrect,
  wrapThai,
  drawHighlightedText,
  drawHighlightBgText,
  getActiveCaption,
  getSceneState,
  drawWatermark,
  drawPhotoCover,
  renderToMp4,
};
