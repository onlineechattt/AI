const { createCanvas, GlobalFonts, loadImage } = require('@napi-rs/canvas');
const fs = require('fs');
const path = require('path');

const fontPath = fs.existsSync('noto-thai.ttf')
  ? 'noto-thai.ttf'
  : fs.existsSync(path.join(__dirname, 'assets/noto-thai.ttf'))
    ? path.join(__dirname, 'assets/noto-thai.ttf')
    : path.join(__dirname, '../_shared/noto-thai.ttf');
GlobalFonts.registerFromPath(fontPath, 'Thai');

const epId = Number(process.argv[2] || 1);
const mode = process.argv[3] || '';
const dir = String(epId).padStart(2, '0') + '/';
const plan = JSON.parse(fs.readFileSync(dir + 'plan.json', 'utf8'));

const W = 720, H = 1280, FPS = plan.fps || 30;
const cuts = plan.cuts, env = plan.env || [];
const WATERMARK = process.env.WATERMARK || '';
const INK = '#1c1916';
const HL = '#fae054';
const HL_BORDER = '#f3cc2f';
const MUTED = '#665e53';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);

function rrect(ctx, x, y, w, h, r, fill, stroke, lw = 2.2) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

// Pre-render warm textured cream paper backdrop once (zero per-frame noise overhead, 0 flicker)
function makePaperBg() {
  const c = createCanvas(W, H);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(W * 0.5, H * 0.36, 60, W * 0.5, H * 0.5, 920);
  g.addColorStop(0, '#f2ede1');
  g.addColorStop(0.65, '#eae3d4');
  g.addColorStop(1, '#dfd6c3');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Subtle deterministic editorial paper grain
  let seed = 424242;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < 4200; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const a = rand() * 0.045;
    ctx.fillStyle = rand() > 0.5 ? `rgba(110,95,72,${a})` : `rgba(255,252,244,${a * 1.4})`;
    ctx.fillRect(x, y, 2, 2);
  }
  return c;
}

function drawCoverPhoto(ctx, img, x, y, w, h, zoom = 1.0, panX = 0) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.clip();
  const ir = img.width / img.height;
  const br = w / h;
  let dw, dh;
  if (ir > br) {
    dh = h * zoom;
    dw = dh * ir;
  } else {
    dw = w * zoom;
    dh = dw / ir;
  }
  const dx = x + (w - dw) / 2 + panX;
  const dy = y + (h - dh) / 2;
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
}

function drawHighlightedText(ctx, text, hl, cx, cy, maxW, fontSize, progress = 1) {
  ctx.save();
  let fs = fontSize;
  ctx.font = `bold ${fs}px Thai, sans-serif`;
  while (ctx.measureText(text).width > maxW && fs > 20) {
    fs -= 1;
    ctx.font = `bold ${fs}px Thai, sans-serif`;
  }
  const totalW = ctx.measureText(text).width;
  const startX = cx - totalW / 2;

  // Draw warm yellow highlighter swipe behind keyword
  if (hl && text.includes(hl)) {
    const idx = text.indexOf(hl);
    const before = text.slice(0, idx);
    const bx = startX + ctx.measureText(before).width;
    const hw = ctx.measureText(hl).width;
    const swipeW = hw * easeOut(clamp(progress * 2.4));
    ctx.save();
    ctx.fillStyle = HL;
    ctx.beginPath();
    ctx.roundRect(bx - 7, cy - fs * 0.46, swipeW + 14, fs * 0.96, 8);
    ctx.fill();
    ctx.restore();
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  ctx.fillText(text, startX, cy);
  ctx.restore();
}

function drawPhotoCard(ctx, img, label, sub, x, y, size, active, localT) {
  const scale = active ? 1.028 : 0.985;
  const cx = x + size / 2;
  const cy = y + size / 2;

  // Label above photo with yellow marker swipe when active
  ctx.save();
  let lfs = 26;
  ctx.font = `bold ${lfs}px Thai, sans-serif`;
  while (ctx.measureText(label).width > size + 16 && lfs > 18) {
    lfs -= 1;
    ctx.font = `bold ${lfs}px Thai, sans-serif`;
  }
  const lw = ctx.measureText(label).width;
  if (active) {
    ctx.fillStyle = HL;
    ctx.beginPath();
    ctx.roundRect(cx - lw / 2 - 10, y - 46, lw + 20, 32, 7);
    ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  ctx.fillText(label, cx, y - 30);
  ctx.restore();

  // Photo card frame
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.translate(-cx, -cy);

  // Soft elevation shadow
  ctx.save();
  ctx.shadowColor = active ? 'rgba(243, 204, 47, 0.62)' : 'rgba(40, 32, 20, 0.14)';
  ctx.shadowBlur = active ? 22 : 12;
  ctx.shadowOffsetY = active ? 2 : 6;
  rrect(ctx, x - 3, y - 3, size + 6, size + 6, 11, active ? HL_BORDER : '#ffffff', null);
  ctx.restore();

  // Real photograph with gentle Ken Burns motion when active
  const zoom = active ? 1.02 + Math.min(0.05, localT * 0.008) : 1.01;
  drawCoverPhoto(ctx, img, x, y, size, size, zoom, 0);

  // Dim inactive side gently so eye focuses straight on active photo
  if (!active) {
    ctx.fillStyle = 'rgba(242, 237, 225, 0.16)';
    ctx.beginPath();
    ctx.roundRect(x, y, size, size, 8);
    ctx.fill();
  }

  // Crisp frame outline
  rrect(ctx, x, y, size, size, 8, null, active ? HL_BORDER : '#2b2621', active ? 4.5 : 2.2);
  if (active) {
    rrect(ctx, x - 2.5, y - 2.5, size + 5, size + 5, 10, null, '#24201b', 1.6);
  }
  ctx.restore();

  // Compact sub-tag pill right below photo
  ctx.save();
  let sfs = 18;
  ctx.font = `bold ${sfs}px Thai, sans-serif`;
  while (ctx.measureText(sub).width > size - 16 && sfs > 13) {
    sfs -= 1;
    ctx.font = `bold ${sfs}px Thai, sans-serif`;
  }
  const pillW = Math.min(size, ctx.measureText(sub).width + 26);
  rrect(
    ctx,
    cx - pillW / 2,
    y + size + 16,
    pillW,
    34,
    17,
    active ? '#1f1c18' : 'rgba(255,255,255,0.78)',
    active ? HL_BORDER : 'rgba(40,34,26,0.22)',
    active ? 2.2 : 1.4
  );
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = active ? '#fff8d6' : '#4a4339';
  ctx.fillText(sub, cx, y + size + 33);
  ctx.restore();
}

function drawMascot(ctx, sprites, pose, prevPose, blend, t, amp) {
  const bob = Math.sin(t * 2.5) * 3.0 - amp * 3.5;
  const sw = 570, sh = Math.round(570 * (560 / 640)); // 570 x 499
  const x = (W - sw) / 2;
  const y = H - sh + 12 + bob;

  ctx.save();
  if (prevPose && prevPose !== pose && blend < 1) {
    ctx.globalAlpha = 1 - blend;
    ctx.drawImage(sprites[prevPose], x, y, sw, sh);
    ctx.globalAlpha = blend;
    ctx.drawImage(sprites[pose], x, y, sw, sh);
  } else {
    ctx.drawImage(sprites[pose], x, y, sw, sh);
  }
  ctx.restore();
}

function drawTopBar(ctx, badgeText) {
  // Subtle pair counter badge in top safe zone
  ctx.save();
  ctx.font = 'bold 21px Thai, sans-serif';
  const tw = ctx.measureText(badgeText).width;
  const bw = tw + 36;
  rrect(ctx, (W - bw) / 2, 118, bw, 40, 20, 'rgba(255,253,248,0.88)', '#2c2722', 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  ctx.fillText(badgeText, W / 2, 138);

  if (WATERMARK) {
    ctx.textAlign = 'left';
    ctx.font = 'bold 19px Thai, sans-serif';
    ctx.fillStyle = 'rgba(38, 33, 27, 0.42)';
    ctx.fillText(WATERMARK, 34, 48);
  }
  ctx.restore();
}

function drawPairScene(ctx, bg, sprites, photoMap, pair, localT, actDur, t, amp) {
  ctx.drawImage(bg, 0, 0);
  drawTopBar(ctx, pair.num);

  // Determine current beat within act
  const frac = clamp(localT / Math.max(0.1, actDur));
  let acc = 0;
  let beatIdx = 0;
  let beatStart = 0;
  let beatDur = actDur;
  for (let i = 0; i < pair.beats.length; i++) {
    const w = pair.beats[i].w;
    if (frac <= acc + w || i === pair.beats.length - 1) {
      beatIdx = i;
      beatStart = acc * actDur;
      beatDur = w * actDur;
      break;
    }
    acc += w;
  }
  const beat = pair.beats[beatIdx];
  const prevBeat = beatIdx > 0 ? pair.beats[beatIdx - 1] : null;
  const beatT = Math.max(0, localT - beatStart);
  const blend = clamp(beatT / 0.25);

  const leftActive = beat.side === 'left' || beat.side === 'both';
  const rightActive = beat.side === 'right' || beat.side === 'both';

  // Side-by-side real photos (312 x 312 each)
  const cardSize = 312;
  const photoY = 238;
  drawPhotoCard(ctx, photoMap[pair.left.photo], pair.left.label, pair.left.sub, 34, photoY, cardSize, leftActive, beatT);
  drawPhotoCard(ctx, photoMap[pair.right.photo], pair.right.label, pair.right.sub, 374, photoY, cardSize, rightActive, beatT);

  // Small VS badge between photos when both active
  if (beat.side === 'both') {
    ctx.save();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(W / 2, photoY + cardSize / 2, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = HL;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.font = 'bold 18px Thai, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('VS', W / 2, photoY + cardSize / 2 + 1);
    ctx.restore();
  }

  // Mid-screen highlighted caption right below photos
  const capProg = clamp(beatT / Math.max(0.4, beatDur * 0.45));
  drawHighlightedText(ctx, beat.text, beat.hl, W / 2, 686, 650, 35, capProg);

  // Bottom-center hand-illustrated mascot pointing left / thinking / pointing right
  drawMascot(ctx, sprites, beat.pose, prevBeat ? prevBeat.pose : null, blend, t, amp);
}

function drawRecapScene(ctx, bg, sprites, photoMap, recap, localT, actDur, t, amp) {
  ctx.drawImage(bg, 0, 0);
  drawTopBar(ctx, recap.badge);

  // Clean 4-item visual cheat-sheet card with real photo mini-thumbnails
  const cardX = 36, cardY = 186, cardW = 648, rowH = 102, gap = 12;
  recap.items.forEach((it, idx) => {
    const enter = easeOut(clamp((localT - idx * 0.45) / 0.4));
    const ry = cardY + idx * (rowH + gap) + (1 - enter) * 16;
    ctx.save();
    ctx.globalAlpha = enter;
    rrect(ctx, cardX, ry, cardW, rowH, 16, 'rgba(255,253,249,0.94)', '#2a2520', 2);

    // Real photo thumbnail on left of each row
    drawCoverPhoto(ctx, photoMap[it.photo], cardX + 12, ry + 11, 80, 80, 1.02, 0);
    rrect(ctx, cardX + 12, ry + 11, 80, 80, 8, null, '#2a2520', 1.8);

    // Pair title + yellow highlight accent
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 23px Thai, sans-serif';
    ctx.fillStyle = INK;
    ctx.fillText(it.k, cardX + 110, ry + 34);

    // Quick contrast trick
    ctx.font = 'bold 20px Thai, sans-serif';
    const vw = ctx.measureText(it.v).width;
    ctx.fillStyle = HL;
    ctx.beginPath();
    ctx.roundRect(cardX + 106, ry + 56, Math.min(520, vw + 16), 28, 6);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.fillText(it.v, cardX + 114, ry + 70);
    ctx.restore();
  });

  // Closing caption
  drawHighlightedText(ctx, recap.caption, recap.hl, W / 2, 686, 650, 34, clamp(localT / 1.2));

  // Mascot in thoughtful smiling pose
  drawMascot(ctx, sprites, 'think', null, 1, t, amp);

  // Subtle source & photo attribution line at bottom safe margin
  if (recap.source) {
    ctx.save();
    rrect(ctx, 36, H - 46, W - 72, 30, 15, 'rgba(242,237,225,0.88)', null);
    ctx.font = '14px Thai, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = MUTED;
    ctx.fillText(recap.source, W / 2, H - 31);
    ctx.restore();
  }
}

async function run() {
  const bg = makePaperBg();

  // Load mascot poses
  const assetDir = fs.existsSync(path.join(__dirname, 'assets/point_left.png'))
    ? path.join(__dirname, 'assets')
    : path.join(__dirname, '../assets');
  const sprites = {
    point_left: await loadImage(path.join(assetDir, 'point_left.png')),
    think: await loadImage(path.join(assetDir, 'think.png')),
    point_right: await loadImage(path.join(assetDir, 'point_right.png')),
  };

  // Preload all unique real photos used in this episode
  const photoPaths = new Set();
  for (const p of plan.pairs) {
    photoPaths.add(p.left.photo);
    photoPaths.add(p.right.photo);
  }
  for (const it of plan.recap.items) photoPaths.add(it.photo);
  const photoMap = {};
  for (const rel of photoPaths) {
    const abs = fs.existsSync(rel) ? rel : path.join(__dirname, rel);
    photoMap[rel] = await loadImage(abs);
  }

  const cA = createCanvas(W, H), ctxA = cA.getContext('2d');
  const cB = createCanvas(W, H), ctxB = cB.getContext('2d');
  const out = createCanvas(W, H), ctxO = out.getContext('2d');

  function renderAct(ctx, actIdx, localT, actDur, t, amp) {
    if (actIdx < plan.pairs.length) {
      drawPairScene(ctx, bg, sprites, photoMap, plan.pairs[actIdx], localT, actDur, t, amp);
    } else {
      drawRecapScene(ctx, bg, sprites, photoMap, plan.recap, localT, actDur, t, amp);
    }
  }

  function renderFrame(f) {
    const t = f / FPS;
    const amp = env[Math.min(f, env.length - 1)] || 0;
    let actIdx = cuts.length - 2;
    for (let i = 0; i < cuts.length - 1; i++) {
      if (t >= cuts[i] && t < cuts[i + 1]) { actIdx = i; break; }
    }
    const actStart = cuts[actIdx];
    const actEnd = cuts[actIdx + 1];
    const actDur = Math.max(0.1, actEnd - actStart);
    const localT = t - actStart;

    // 10-frame smooth cross-dissolve between acts
    const xfade = 10 / FPS;
    if (actIdx > 0 && localT < xfade) {
      const alpha = easeOut(localT / xfade);
      const prevDur = Math.max(0.1, cuts[actIdx] - cuts[actIdx - 1]);
      renderAct(ctxA, actIdx - 1, prevDur, prevDur, t, amp);
      renderAct(ctxB, actIdx, localT, actDur, t, amp);
      ctxO.clearRect(0, 0, W, H);
      ctxO.drawImage(cA, 0, 0);
      ctxO.save();
      ctxO.globalAlpha = alpha;
      ctxO.drawImage(cB, 0, 0);
      ctxO.restore();
    } else {
      renderAct(ctxO, actIdx, localT, actDur, t, amp);
    }
    return out;
  }

  if (mode === 'strip') {
    // 5-panel QA strip covering all 4 pairs + recap
    const sc = createCanvas(W * 5, H);
    const sctx = sc.getContext('2d');
    for (let i = 0; i < cuts.length - 1; i++) {
      const midT = cuts[i] + (cuts[i + 1] - cuts[i]) * (i === 0 ? 0.45 : 0.62);
      const fr = renderFrame(Math.min(Math.floor(midT * FPS), Math.floor(plan.duration * FPS) - 1));
      sctx.drawImage(fr, i * W, 0);
    }
    fs.writeFileSync(dir + 'strip.jpg', await sc.encode('jpeg', 88));
    console.log('STRIP saved:', dir + 'strip.jpg');
    return;
  }

  if (mode === 'preview') {
    // Clean 360x640 vertical preview for gallery
    const midT = cuts[0] + (cuts[1] - cuts[0]) * 0.45;
    const fr = renderFrame(Math.floor(midT * FPS));
    const pc = createCanvas(360, 640);
    pc.getContext('2d').drawImage(fr, 0, 0, 360, 640);
    fs.writeFileSync(dir + 'preview.jpg', await pc.encode('jpeg', 92));
    console.log('PREVIEW saved:', dir + 'preview.jpg');
    return;
  }

  const totalFrames = Math.ceil(plan.duration * FPS);
  for (let f = 0; f < totalFrames; f++) {
    const fr = renderFrame(f);
    const buf = Buffer.from(fr.data());
    if (!process.stdout.write(buf)) {
      await new Promise(res => process.stdout.once('drain', res));
    }
  }
}

run().catch(err => { console.error(err); process.exit(1); });
