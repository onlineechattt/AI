const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const fs = require('fs');

GlobalFonts.registerFromPath(require('path').join(__dirname, '..', 'assets', 'noto-thai.ttf'), 'Thai');

const epId = Number(process.argv[2]);
const mode = process.argv[3] || '';
const dir = String(epId).padStart(2, '0') + '/';
const plan = JSON.parse(fs.readFileSync(dir + 'plan.json', 'utf8'));

const W = 720;
const H = 1280;
const FPS = plan.fps || 30;
const cuts = plan.cuts;
const acts = plan.acts;
const captionsSrc = plan.captions && plan.captions.length === 6 ? plan.captions : acts;
const env = plan.env || [];
const WATERMARK = process.env.WATERMARK || '';

// Warm Sunlit Editorial Health Palettes
const PALETTES = [
  { bg1: '#fbf4e8', bg2: '#f3e5cf', wall: '#f6ecdc', wood: '#b88b63', woodDark: '#966d4a', sage: '#3d8b6c', sageSoft: '#e4f3ec', coral: '#d95e46', coralSoft: '#fbe9e4', amber: '#f2b84b', ink: '#2c2926', muted: '#6b625a', dark1: '#2a2623', dark2: '#1f1c1a', blue: '#5da9c8', blueSoft: '#e6f4fa' },
  { bg1: '#fcf2ea', bg2: '#f4dfcf', wall: '#f8ebe0', wood: '#b9835b', woodDark: '#966543', sage: '#3c8672', sageSoft: '#e4f2ee', coral: '#d45a4a', coralSoft: '#fbe8e5', amber: '#f0b144', ink: '#2e2724', muted: '#6e6059', dark1: '#2b2421', dark2: '#201b19', blue: '#5da9c8', blueSoft: '#e6f4fa' },
  { bg1: '#f4f7f1', bg2: '#e4ece0', wall: '#eef3ea', wood: '#ad8964', woodDark: '#8b6b4b', sage: '#358565', sageSoft: '#e0f1e9', coral: '#d66048', coralSoft: '#faeae5', amber: '#ebb446', ink: '#252d28', muted: '#5d6861', dark1: '#232a26', dark2: '#1a201d', blue: '#5da9c8', blueSoft: '#e6f4fa' },
  { bg1: '#faf5ec', bg2: '#efe3d0', wall: '#f5ede0', wood: '#b3865e', woodDark: '#8e6644', sage: '#3a8775', sageSoft: '#e2f2ee', coral: '#d25943', coralSoft: '#fae8e3', amber: '#f2b644', ink: '#2d2824', muted: '#6a6058', dark1: '#292522', dark2: '#1e1b19', blue: '#5da9c8', blueSoft: '#e6f4fa' },
  { bg1: '#fcf4f1', bg2: '#f3e3dd', wall: '#f8ede9', wood: '#b48368', woodDark: '#8d644c', sage: '#388a6e', sageSoft: '#e3f3ec', coral: '#d65b50', coralSoft: '#fce8e6', amber: '#f0b64a', ink: '#2f2726', muted: '#6d5e5c', dark1: '#2c2224', dark2: '#1f181a', blue: '#5fa8c9', blueSoft: '#e5f3fa' },
];

const pal = PALETTES[(plan.palette || 0) % PALETTES.length];
const canvas = createCanvas(W, H);
const c = canvas.getContext('2d');
const prevCanvas = createCanvas(W, H);
const pc = prevCanvas.getContext('2d');

c.lineCap = 'round';
c.lineJoin = 'round';
pc.lineCap = 'round';
pc.lineJoin = 'round';

const clamp01 = x => Math.max(0, Math.min(1, x));
const easeOutCubic = x => 1 - Math.pow(1 - clamp01(x), 3);
const easeOutQuart = x => 1 - Math.pow(1 - clamp01(x), 4);
const easeInOutCubic = x => {
  const v = clamp01(x);
  return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
};

function rrect(ctx, x, y, w, h, r, fill, stroke = null, lw = 2.5) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function circ(ctx, x, y, r, fill, stroke = null, lw = 2.5) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function ell(ctx, x, y, rx, ry, fill, stroke = null, lw = 2.5) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function line(ctx, pts, stroke, lw = 3.5, fill = null) {
  ctx.beginPath();
  for (let j = 0; j < pts.length; j += 2) {
    if (j === 0) ctx.moveTo(pts[j], pts[j + 1]);
    else ctx.lineTo(pts[j], pts[j + 1]);
  }
  if (fill) { ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function fitText(ctx, text, x, y, maxSize, maxWidth, color, align = 'center', weight = 'bold') {
  ctx.textBaseline = 'middle';
  ctx.textAlign = align;
  ctx.fillStyle = color;
  let sz = maxSize;
  do {
    ctx.font = `${weight} ${sz}px Thai, sans-serif`;
    if (ctx.measureText(text).width <= maxWidth) break;
    sz -= 1;
  } while (sz > 13);
  ctx.fillText(text, x, y);
  return sz;
}

const thSeg = new Intl.Segmenter('th', { granularity: 'word' });
const segWords = txt => Array.from(thSeg.segment(txt), s => s.segment);

function wrapThai(ctx, text, fontStr, maxWidth, maxLines = 2) {
  ctx.font = fontStr;
  const clean = text.trim();
  if (ctx.measureText(clean).width <= maxWidth) return [clean];
  const tokens = segWords(clean);
  if (maxLines === 2) {
    let best = -1, bestDiff = Infinity, pre = '';
    for (let i = 0; i < tokens.length - 1; i++) {
      pre += tokens[i];
      const l = pre.trim(), r = tokens.slice(i + 1).join('').trim();
      if (!l || !r) continue;
      const wl = ctx.measureText(l).width, wr = ctx.measureText(r).width;
      if (wl <= maxWidth && wr <= maxWidth) {
        const diff = Math.abs(wl - wr);
        if (diff < bestDiff) { bestDiff = diff; best = i; }
      }
    }
    if (best >= 0) return [tokens.slice(0, best + 1).join('').trim(), tokens.slice(best + 1).join('').trim()];
  }
  const lines = [];
  let cur = '';
  for (const tok of tokens) {
    const cand = cur + tok;
    if (cur && ctx.measureText(cand.trim()).width > maxWidth) {
      lines.push(cur.trim());
      cur = tok.trimStart();
    } else cur = cand;
  }
  if (cur.trim()) lines.push(cur.trim());
  if (lines.length <= maxLines) return lines;
  const head = lines.slice(0, maxLines - 1);
  let tail = lines.slice(maxLines - 1).join(' ').trim();
  while (tail.length > 4 && ctx.measureText(tail + '…').width > maxWidth) tail = tail.slice(0, -1);
  head.push(ctx.measureText(tail).width <= maxWidth ? tail : tail + '…');
  return head;
}

function buildCaptionChunks(script) {
  const sentences = script.replace(/\?/g, '?|').split(/\s*\|\s*/).map(s => s.trim()).filter(Boolean);
  const raw = [];
  for (const sent of sentences) {
    if (sent.length <= 46) { raw.push(sent); continue; }
    const tokens = segWords(sent);
    const parts = [];
    let cur = '';
    for (const tok of tokens) {
      if (cur.length >= 30 && (tok === ' ' || (cur + tok).length > 46)) {
        parts.push(cur.trim());
        cur = tok.trimStart();
      } else cur += tok;
    }
    if (cur.trim()) parts.push(cur.trim());
    if (parts.length > 1 && parts[parts.length - 1].length < 11) {
      const last = parts.pop();
      parts[parts.length - 1] = (parts[parts.length - 1] + ' ' + last).trim();
    }
    raw.push(...parts);
  }
  const total = raw.reduce((a, b) => a + b.length, 0) || 1;
  let acc = 0;
  return raw.map(text => {
    const s = acc / total;
    acc += text.length;
    return { text, start: s, end: acc / total };
  });
}

const captionChunks = captionsSrc.map(buildCaptionChunks);

// Soft warm editorial canvas backdrops (customized per mood & scene!)
function drawWarmCanvas(ctx, t, mood = 'day', motif = 'dots') {
  const grad = ctx.createLinearGradient(0, 0, W * 0.35, H);
  if (mood === 'golden') {
    grad.addColorStop(0, '#fdf3e2');
    grad.addColorStop(1, '#f3dcc0');
  } else if (mood === 'spa') {
    grad.addColorStop(0, '#fdf6f3');
    grad.addColorStop(1, '#f3e3dc');
  } else if (mood === 'studio') {
    grad.addColorStop(0, '#f4f8f3');
    grad.addColorStop(1, '#e1ece0');
  } else {
    grad.addColorStop(0, pal.bg1);
    grad.addColorStop(1, pal.bg2);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle warm sunbeam halo
  const drift = Math.sin(t * 0.5) * 14;
  const sun = ctx.createRadialGradient(W * 0.28 + drift, 260, 20, W * 0.32 + drift, 360, 520);
  sun.addColorStop(0, 'rgba(255, 252, 240, 0.72)');
  sun.addColorStop(0.6, 'rgba(255, 244, 220, 0.20)');
  sun.addColorStop(1, 'rgba(255, 244, 220, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, W, H);

  // Subtle thematic architectural motif
  ctx.save();
  if (motif === 'tiles') {
    // Soft warm bathroom ceramic tile grid
    ctx.strokeStyle = 'rgba(180, 145, 130, 0.13)';
    ctx.lineWidth = 2;
    for (let y = 140; y < 780; y += 54) {
      line(ctx, [0, y, W, y], 'rgba(180, 145, 130, 0.11)', 1.6);
      const off = ((y / 54) % 2) * 54;
      for (let x = off; x < W; x += 108) {
        line(ctx, [x, y, x, y + 54], 'rgba(180, 145, 130, 0.11)', 1.6);
      }
    }
  } else if (motif === 'grid') {
    // Subtle biomechanical drafting grid
    ctx.strokeStyle = 'rgba(53, 133, 101, 0.08)';
    for (let x = 36; x < W; x += 48) line(ctx, [x, 120, x, 920], 'rgba(53, 133, 101, 0.08)', 1.2);
    for (let y = 140; y < 920; y += 48) line(ctx, [0, y, W, y], 'rgba(53, 133, 101, 0.08)', 1.2);
  } else {
    // Gentle warm light motes
    for (let m = 0; m < 10; m++) {
      const mx = 70 + m * 68 + Math.sin(t * 0.65 + m * 1.4) * 14;
      const my = 180 + (m * 89) % 580 + Math.cos(t * 0.55 + m) * 12;
      circ(ctx, mx, my, 4 + (m % 3) * 1.5, 'rgba(255, 252, 240, 0.52)');
    }
  }
  ctx.restore();
}

// Helper: clean anatomical callout tag with dot + leader line (strictly clamped inside canvas!)
function drawCallout(ctx, ax, ay, tx, ty, text, bgColor, textColor = '#ffffff') {
  ctx.save();
  ctx.font = 'bold 19px Thai, sans-serif';
  const tw = Math.min(220, Math.max(92, ctx.measureText(text).width + 26));
  const rawRx = tx >= ax ? tx : tx - tw;
  const rx = Math.max(24, Math.min(W - tw - 24, rawRx));
  const lx = rx + tw / 2 < ax ? rx + tw : rx;
  line(ctx, [ax, ay, lx, ty], 'rgba(255, 248, 236, 0.72)', 2.5);
  circ(ctx, ax, ay, 5.5, bgColor, '#fff9ee', 2.2);
  rrect(ctx, rx, ty - 17, tw, 34, 17, bgColor);
  fitText(ctx, text, rx + tw / 2, ty + 1, 18, tw - 16, textColor);
  ctx.restore();
}

// Helper: tasteful, medically clear female reproductive tract vector illustration
function drawReproductiveAnatomy(ctx, x, y, scale, opts = {}) {
  const {
    t = 0,
    shieldAlpha = 0.85,
    shieldColor = '#388a6e',
    showFlora = true,
    showBubbles = 0,
    showSelfClean = false,
    irritate = 0,
  } = opts;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Soft anatomical background halo
  circ(ctx, 0, -10, 154, 'rgba(242, 198, 188, 0.22)');

  // Fallopian tubes (left & right graceful curves)
  ctx.strokeStyle = '#e7a9a0';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(-42, -92);
  ctx.bezierCurveTo(-92, -118, -130, -96, -124, -52);
  ctx.moveTo(42, -92);
  ctx.bezierCurveTo(92, -118, 130, -96, 124, -52);
  ctx.stroke();

  // Ovaries (soft warm apricot-rose ovals)
  ell(ctx, -112, -38, 21, 14, '#f3c1b2', '#de988e', 2.5);
  ell(ctx, 112, -38, 21, 14, '#f3c1b2', '#de988e', 2.5);

  // Outer Uterus & Vaginal Canal Silhouette (clean warm medical textbook vector)
  ctx.beginPath();
  ctx.moveTo(0, -130);
  ctx.bezierCurveTo(64, -130, 74, -74, 46, -24);
  ctx.bezierCurveTo(32, 0, 32, 22, 34, 52);
  ctx.lineTo(38, 134);
  ctx.quadraticCurveTo(38, 148, 22, 148);
  ctx.lineTo(-22, 148);
  ctx.quadraticCurveTo(-38, 148, -38, 134);
  ctx.lineTo(-34, 52);
  ctx.bezierCurveTo(-32, 22, -32, 0, -46, -24);
  ctx.bezierCurveTo(-74, -74, -64, -130, 0, -130);
  ctx.closePath();
  const uGrad = ctx.createLinearGradient(0, -130, 0, 150);
  uGrad.addColorStop(0, '#eaa298');
  uGrad.addColorStop(1, '#e1958c');
  ctx.fillStyle = uGrad;
  ctx.fill();

  // Inner Uterine Cavity (soft pale rose)
  ctx.beginPath();
  ctx.moveTo(0, -102);
  ctx.bezierCurveTo(34, -102, 36, -64, 16, -22);
  ctx.lineTo(9, 10);
  ctx.lineTo(-9, 10);
  ctx.lineTo(-16, -22);
  ctx.bezierCurveTo(-36, -64, -34, -102, 0, -102);
  ctx.closePath();
  ctx.fillStyle = '#fae5df';
  ctx.fill();

  // Cervix lip (ปากมดลูก)
  ell(ctx, 0, 16, 22, 10, '#df8d83');
  ell(ctx, 0, 16, 7, 3.5, '#fae5df');

  // Inner Vaginal Canal (ช่องคลอด) with subtle mucosal wall shading
  rrect(ctx, -23, 24, 46, 120, 16, irritate > 0.3 ? '#f7cfc8' : '#fcece7');

  // Gentle mucosal folds (rugae) lines
  ctx.strokeStyle = 'rgba(214, 134, 124, 0.35)';
  ctx.lineWidth = 2;
  for (let ry = 42; ry <= 126; ry += 16) {
    ctx.beginPath();
    ctx.moveTo(-17, ry);
    ctx.quadraticCurveTo(0, ry + 5, 17, ry);
    ctx.stroke();
  }

  // Protective pH 3.8–4.5 Glowing Acid Mantle Lining!
  if (shieldAlpha > 0.05) {
    ctx.save();
    ctx.globalAlpha = shieldAlpha * (0.85 + 0.15 * Math.sin(t * 2.8));
    ctx.strokeStyle = shieldColor;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-21, 30);
    ctx.lineTo(-21, 138);
    ctx.moveTo(21, 30);
    ctx.lineTo(21, 138);
    ctx.stroke();
    ctx.globalAlpha = shieldAlpha * 0.22;
    rrect(ctx, -21, 28, 42, 114, 14, shieldColor);
    ctx.restore();
  }

  // Friendly Lactobacillus (capsule-shaped green probiotic rods!)
  if (showFlora) {
    const count = Math.max(1, Math.round(6 * (1 - irritate * 0.72)));
    for (let i = 0; i < count; i++) {
      const fy = 44 + ((i * 22 + t * 14) % 86);
      const fx = Math.sin(t * 1.8 + i * 2.1) * 11;
      const rot = Math.sin(t * 1.4 + i) * 0.6;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(rot);
      rrect(ctx, -7, -3.2, 14, 6.4, 3.2, '#2f8a69', '#e3f7ee', 1.2);
      ctx.restore();
    }
  }

  // Natural Self-Cleaning Downward Flow (for Act 4!)
  if (showSelfClean) {
    for (let i = 0; i < 4; i++) {
      const p = (t * 0.55 + i * 0.25) % 1;
      const py = 34 + p * 116;
      const px = (i % 2 === 0 ? -7 : 7) * Math.sin(p * Math.PI);
      ctx.save();
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.92;
      // Soft pearlescent arrow/droplet moving downward
      circ(ctx, px, py, 6, '#7ec9e2');
      line(ctx, [px - 5, py + 7, px, py + 13, px + 5, py + 7], '#388a6e', 2.4);
      ctx.restore();
    }
  }

  // Intruding Alkaline Soap Bubbles (pH 9-10) moving up from bottom!
  if (showBubbles > 0.05) {
    for (let i = 0; i < 7; i++) {
      const p = (t * 0.48 + i * 0.145) % 1;
      const by = 166 - p * (115 * showBubbles);
      const bx = Math.sin(p * 10 + i * 1.7) * 16;
      const br = 6 + (i % 3) * 2.5;
      ctx.save();
      ctx.globalAlpha = Math.sin(p * Math.PI) * showBubbles;
      circ(ctx, bx, by, br, 'rgba(214, 91, 80, 0.35)', '#d65b50', 2);
      circ(ctx, bx - br * 0.3, by - br * 0.3, br * 0.25, '#ffffff');
      ctx.restore();
    }
  }

  // Irritation warning glow if alkaline soap hits wall
  if (irritate > 0.2) {
    ctx.save();
    ctx.globalAlpha = irritate * (0.28 + 0.16 * Math.sin(t * 4.5));
    circ(ctx, 0, 95, 44, '#d65b50');
    ctx.restore();
  }

  ctx.restore();
}

// Helper: Animated Cervical Spine Side-Profile Person (flexing at any degree 0..60!)
function drawPostureFigure(ctx, x, y, scale, deg, opts = {}) {
  const {
    t = 0,
    showPlumb = false,
    showPhone = true,
    showAngle = false,
    showLoadBadge = false,
    stressGlow = 0,
    shirtColor = '#4e7a6d',
    isBad = false,
  } = opts;

  const rad = (deg * Math.PI) / 180;
  const loadKg = Math.round(5 + (deg / 45) * 17);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Torso (clean warm side-profile upper body)
  ctx.beginPath();
  ctx.moveTo(-48, 128);
  ctx.quadraticCurveTo(-56, 36, -24, 16);
  ctx.lineTo(36, 22);
  ctx.quadraticCurveTo(54, 52, 46, 128);
  ctx.closePath();
  ctx.fillStyle = shirtColor;
  ctx.fill();

  // Subtle shoulder curve highlight
  circ(ctx, -4, 42, 22, isBad ? '#b85445' : '#32725b');

  // Neck + Head pivoting cleanly from C7 base (0, 18)
  ctx.save();
  ctx.translate(-2, 18);

  // Vertical reference plumb line (0° ideal axis)
  if (showPlumb) {
    ctx.save();
    ctx.setLineDash([6, 6]);
    line(ctx, [0, 32, 0, -148], isBad ? 'rgba(214,96,72,0.55)' : 'rgba(53,133,101,0.75)', 3);
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Animated angle protractor arc!
  if (showAngle && deg > 4) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 72, -Math.PI / 2, -Math.PI / 2 + rad);
    ctx.closePath();
    ctx.fillStyle = 'rgba(214, 96, 72, 0.22)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 72, -Math.PI / 2, -Math.PI / 2 + rad);
    ctx.strokeStyle = '#d66048';
    ctx.lineWidth = 4;
    ctx.stroke();
    fitText(ctx, `${Math.round(deg)}°`, 48, -68, 22, 70, '#d66048');
    ctx.restore();
  }

  // Neck stress heat waves behind cervical spine
  if (stressGlow > 0.1) {
    for (let w = 0; w < 3; w++) {
      const r = 20 + w * 14 + Math.sin(t * 4 - w) * 4;
      ctx.beginPath();
      ctx.arc(-12, -20, r, Math.PI * 0.72, Math.PI * 1.28);
      ctx.strokeStyle = `rgba(214, 96, 72, ${stressGlow * (0.65 - w * 0.18)})`;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  }

  // Rotate neck & head forward by deg!
  ctx.rotate(rad);

  // Neck cylinder
  rrect(ctx, -14, -52, 28, 56, 12, '#f2c4a8');

  // Visible glowing X-ray mini cervical vertebrae inside neck!
  for (let v = 0; v < 4; v++) {
    const vy = -8 - v * 11;
    rrect(ctx, -7, vy - 3.5, 13, 7, 3, '#fffdf9', isBad ? '#d66048' : '#358565', 1.6);
  }

  // Side-profile Head (clean warm editorial style)
  circ(ctx, 6, -86, 42, '#f5cbb0');
  // Hair cap (warm espresso)
  ctx.beginPath();
  ctx.arc(3, -90, 44, Math.PI * 0.62, Math.PI * 1.92);
  ctx.quadraticCurveTo(18, -104, -10, -84);
  ctx.quadraticCurveTo(-24, -70, -28, -56);
  ctx.closePath();
  ctx.fillStyle = '#332c2a';
  ctx.fill();
  // Cute nose & eye facing right
  circ(ctx, 44, -82, 6, '#f5cbb0');
  circ(ctx, 28, -90, 4, '#332c2a');
  // Ear aligned on center axis
  circ(ctx, 0, -82, 8, '#e8b395');

  ctx.restore();

  // Arm & Smartphone dynamically adapting to angle!
  if (showPhone) {
    const phoneY = deg > 20 ? 48 + (deg - 20) * 1.1 : -56 + deg * 2.2;
    const phoneX = deg > 20 ? 94 : 108;
    // Forearm
    ctx.strokeStyle = shirtColor;
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(4, 46);
    ctx.quadraticCurveTo(42, 82, phoneX - 10, phoneY + 20);
    ctx.stroke();
    // Hand
    circ(ctx, phoneX - 6, phoneY + 14, 13, '#f5cbb0');
    // Smartphone + subtle screen light beam
    ctx.save();
    ctx.translate(phoneX, phoneY);
    ctx.rotate(deg > 20 ? -0.55 : -0.15);
    rrect(ctx, -8, -28, 16, 56, 5, '#2b3033');
    rrect(ctx, -6, -24, 5, 48, 2, '#9ed9f0');
    // Soft light cone from screen
    ctx.fillStyle = 'rgba(158, 217, 240, 0.22)';
    ctx.beginPath();
    ctx.moveTo(-6, -22);
    ctx.lineTo(-56, -42);
    ctx.lineTo(-56, 32);
    ctx.lineTo(-6, 22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Live floating weight badge above head/neck
  if (showLoadBadge) {
    const by = -146 + Math.sin(t * 2.4) * 4;
    const bx = 6 + Math.sin(rad) * 48;
    const col = deg >= 30 ? '#d66048' : deg >= 15 ? '#e69b35' : '#358565';
    rrect(ctx, bx - 52, by - 22, 104, 44, 22, col);
    fitText(ctx, `${loadKg} กก.`, bx, by + 1, 24, 88, '#ffffff');
  }

  ctx.restore();
}

// =========================================================================
// TOPIC-DRIVEN SCENE PACKS: ALL 6 ACTS CHANGE COMPLETELY PER HEALTH TOPIC!
// =========================================================================
const SCENE_PACKS = {
  // -----------------------------------------------------------------------
  // PACK 1: INTIMATE / REPRODUCTIVE HEALTH (จุดซ่อนเร้นและสมดุล pH)
  // -----------------------------------------------------------------------
  intimate_care: {
    drawHookStage(ctx, t, u, enter) {
      drawWarmCanvas(ctx, t, 'spa', 'tiles');

      // Warm floating bathroom shelf + mirror accent
      const sy = 195 + (1 - enter) * 18;
      rrect(ctx, 56, sy, W - 112, 498, 36, 'rgba(255, 253, 250, 0.86)', 'rgba(220, 195, 185, 0.55)', 2.5);

      // Left: Scented Alkaline Soap Pump Bottle + Douche Nozzle emitting bubbles
      ctx.save();
      const bottleBob = Math.sin(t * 2.2) * 5;
      ctx.translate(212, sy + 275 + bottleBob);
      // Soft shadow
      ell(ctx, 0, 124, 72, 14, 'rgba(120, 80, 70, 0.14)');
      // Pump neck & nozzle
      rrect(ctx, -14, -104, 28, 34, 8, '#ffffff', '#d8c2ba', 2.5);
      rrect(ctx, -8, -124, 54, 14, 7, '#ffffff', '#d8c2ba', 2.5);
      // Bottle body (perfumed pink-coral soap)
      rrect(ctx, -56, -72, 112, 186, 28, '#e88b82');
      rrect(ctx, -40, -24, 80, 90, 16, '#fffaf7');
      fitText(ctx, 'สบู่หอม', 0, 4, 21, 70, '#c85247');
      fitText(ctx, 'pH 9–10', 0, 36, 20, 70, '#7a5a56');
      // Perfume sparkle swirls
      for (let i = 0; i < 4; i++) {
        const p = (t * 0.55 + i * 0.25) % 1;
        const bx = 46 + p * 120;
        const by = -114 + Math.sin(p * 8 + i) * 26 + p * 55;
        ctx.globalAlpha = Math.sin(p * Math.PI) * 0.88;
        circ(ctx, bx, by, 7 + (i % 3) * 3, 'rgba(232, 139, 130, 0.32)', '#d65b50', 2);
      }
      ctx.restore();

      // Right: Tasteful Anatomical Reproductive Emblem with pulsing '?' halo
      const ax = 492, ay = sy + 266;
      const pulse = 1 + 0.04 * Math.sin(t * 2.8);
      circ(ctx, ax, ay, 134 * pulse, 'rgba(214, 91, 80, 0.09)');
      circ(ctx, ax, ay, 112, '#fff8f5', 'rgba(214, 91, 80, 0.28)', 3);
      drawReproductiveAnatomy(ctx, ax, ay + 6, 0.62, {
        t,
        shieldAlpha: 0.72 - 0.35 * Math.sin(t * 2),
        shieldColor: '#388a6e',
        showFlora: true,
        showBubbles: 0.65,
      });

      // Floating warm '?' badge top-right of emblem
      const qy = sy + 116 + Math.sin(t * 2.5) * 5;
      circ(ctx, ax + 88, qy, 32, '#fffdf9', pal.coral, 3.5);
      fitText(ctx, '?', ax + 88, qy + 2, 34, 40, pal.coral);

      // Subtle motion caption label inside stage
      rrect(ctx, W / 2 - 172, sy + 432, 344, 42, 21, pal.coralSoft);
      fitText(ctx, 'ฟองสบู่ด่างกำลังเข้าใกล้เกราะป้องกัน', W / 2, sy + 454, 20, 320, pal.coral);
    },

    drawMacroLens(ctx, t, u) {
      const cx = W / 2, cy = 532, R = 192;
      const zoom = 0.96 + 0.04 * easeOutCubic(Math.min(1, u * 1.6)) + Math.sin(t * 1.4) * 0.01;
      const invade = clamp01((u - 0.38) / 0.45);

      ctx.save();
      circ(ctx, cx, cy + 12, R + 16, 'rgba(0, 0, 0, 0.30)');
      circ(ctx, cx, cy, R + 12, '#fff9ee');
      circ(ctx, cx, cy, R + 4, pal.coral);

      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();

      const lbg = ctx.createRadialGradient(cx, cy - 30, 20, cx, cy, R);
      lbg.addColorStop(0, '#fff9f4');
      lbg.addColorStop(1, '#f3e1da');
      ctx.fillStyle = lbg;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      ctx.translate(cx, cy);
      ctx.scale(zoom, zoom);

      drawReproductiveAnatomy(ctx, 0, -4, 1.06, {
        t,
        shieldAlpha: 0.92 - invade * 0.55,
        shieldColor: invade > 0.5 ? '#e08b47' : '#388a6e',
        showFlora: true,
        showBubbles: invade,
        irritate: invade * 0.6,
      });
      ctx.restore();

      // Crisp medical callout badges strictly inside safe horizontal bounds!
      drawCallout(ctx, cx - 108, cy - 64, 198, cy - 222, 'มดลูกและรังไข่', '#7a5a56');
      drawCallout(ctx, cx + 22, cy + 52, W - 224, cy + 236, 'เชื้อดี Lactobacillus', pal.sage);
      drawCallout(ctx, cx - 22, cy + 102, 240, cy + 236, 'เกราะกรด pH 3.8–4.5', pal.coral);
    },

    drawRiskGraphic(ctx, t, u, cardY) {
      // Animated Live pH Spectrum Scale + Microbiome Balance Meter inside Risk Card!
      const gx = 84, gw = W - 168;
      const sweep = easeInOutCubic(clamp01((u - 0.08) / 0.52));
      const curPH = 4.2 + sweep * 5.3; // sweeps from 4.2 -> 9.5

      // Live status pill
      const badgeColor = curPH < 5.2 ? pal.sage : pal.coral;
      rrect(ctx, W / 2 - 178, cardY + 132, 356, 62, 31, curPH < 5.2 ? pal.sageSoft : pal.coralSoft);
      fitText(ctx, `ค่า pH: ${curPH.toFixed(1)}  •  ${curPH < 5.2 ? 'สมดุลปกติ' : 'ด่างเกินสมดุล!'}`, W / 2, cardY + 164, 27, 324, badgeColor);

      // Gradient pH Spectrum Bar (pH 3 -> pH 10)
      const barY = cardY + 232;
      const pGrad = ctx.createLinearGradient(gx, 0, gx + gw, 0);
      pGrad.addColorStop(0.0, '#388a6e');
      pGrad.addColorStop(0.28, '#55a684');
      pGrad.addColorStop(0.55, '#f0b64a');
      pGrad.addColorStop(1.0, '#d65b50');
      rrect(ctx, gx, barY, gw, 26, 13, pGrad);

      // Safe zone bracket (3.8–4.5)
      const safeX1 = gx + ((3.8 - 3) / 7) * gw;
      const safeX2 = gx + ((4.5 - 3) / 7) * gw;
      rrect(ctx, safeX1, barY - 6, safeX2 - safeX1, 38, 8, null, '#24664e', 3);
      fitText(ctx, 'สมดุล 3.8–4.5', (safeX1 + safeX2) / 2 + 12, barY + 46, 17, 130, pal.sage);
      fitText(ctx, 'สบู่ทั่วไป 9–10', gx + gw - 62, barY + 46, 17, 130, pal.coral);

      // Sliding pH pointer triangle/orb
      const needleX = gx + ((curPH - 3) / 7) * gw;
      circ(ctx, needleX, barY + 13, 15, '#ffffff', badgeColor, 4.5);

      // Mini Microbiome Shift Visual (Good Flora shrinking vs Bad Flora rising)
      const mY = cardY + 306;
      rrect(ctx, gx, mY, gw / 2 - 10, 82, 18, pal.sageSoft);
      fitText(ctx, 'เชื้อดีแลคโตบาซิลลัส', gx + (gw / 2 - 10) / 2, mY + 24, 18, gw / 2 - 24, pal.sage);
      const goodN = Math.max(1, Math.round(5 - sweep * 4));
      for (let i = 0; i < 5; i++) {
        rrect(ctx, gx + 28 + i * 42, mY + 48, 28, 13, 6.5, i < goodN ? pal.sage : 'rgba(56,138,110,0.18)');
      }

      const rx = gx + gw / 2 + 10;
      rrect(ctx, rx, mY, gw / 2 - 10, 82, 18, pal.coralSoft);
      fitText(ctx, 'เชื้อรา / กลิ่น / ระคายเคือง', rx + (gw / 2 - 10) / 2, mY + 24, 18, gw / 2 - 24, pal.coral);
      const badN = Math.max(1, Math.round(1 + sweep * 4));
      for (let i = 0; i < 5; i++) {
        circ(ctx, rx + 42 + i * 42, mY + 55, 10, i < badN ? pal.coral : 'rgba(214,91,80,0.16)');
      }
    },

    drawSolutionStage(ctx, t, u, enter) {
      drawWarmCanvas(ctx, t, 'golden', 'dots');
      const cy = 588 + (1 - enter) * 14;

      // Soft golden-sage restoration aura
      const aura = 198 + Math.sin(t * 2.2) * 10;
      circ(ctx, W / 2, cy, aura + 26, 'rgba(56, 138, 110, 0.08)');
      circ(ctx, W / 2, cy, aura, 'rgba(255, 252, 245, 0.88)', 'rgba(56, 138, 110, 0.35)', 4);

      // Self-cleaning healthy anatomical cross-section!
      drawReproductiveAnatomy(ctx, W / 2, cy - 4, 1.15, {
        t,
        shieldAlpha: 0.96,
        shieldColor: '#388a6e',
        showFlora: true,
        showBubbles: 0,
        showSelfClean: true,
      });

      // Clean animated status badges flanking the self-cleaning diagram
      rrect(ctx, 56, cy + 178, W - 112, 60, 30, '#fffdf9', pal.sage, 2.5);
      circ(ctx, 94, cy + 208, 11, pal.sage);
      fitText(ctx, 'ระบบทำความสะอาดตัวเอง  •  เกราะ pH 3.8–4.5 ฟื้นตัวอัตโนมัติ', W / 2 + 12, cy + 209, 21, W - 180, pal.sage);
    },

    drawSplitVisuals(ctx, t, u, enter, lx, rx, colY) {
      // LEFT ILLUSTRATION FRAME: Gentle Plain Water (Outer Only) + Breathable Cotton Brief
      rrect(ctx, 24, colY + 76, W / 2 - 48, 256, 26, '#ffffff', 'rgba(56, 138, 110, 0.25)', 2.5);
      // Small crisp corner badge ✓
      circ(ctx, W / 2 - 48, colY + 102, 18, pal.sage);
      line(ctx, [W / 2 - 55, colY + 102, W / 2 - 50, colY + 107, W / 2 - 40, colY + 96], '#ffffff', 3.5);

      ctx.save();
      ctx.translate(lx, colY + 188);
      // Clean water shower droplets rinsing gently
      for (let i = 0; i < 5; i++) {
        const p = (t * 0.7 + i * 0.2) % 1;
        const dx = -44 + i * 22;
        const dy = -82 + p * 52;
        ctx.globalAlpha = Math.sin(p * Math.PI);
        ell(ctx, dx, dy, 5, 8.5, '#5fa8c9');
      }
      ctx.globalAlpha = 1;
      // Clean cotton brief icon (breathable white-sage)
      ctx.beginPath();
      ctx.moveTo(-64, -12);
      ctx.lineTo(64, -12);
      ctx.lineTo(64, 16);
      ctx.quadraticCurveTo(26, 26, 16, 66);
      ctx.lineTo(-16, 66);
      ctx.quadraticCurveTo(-26, 26, -64, 16);
      ctx.closePath();
      ctx.fillStyle = '#e8f6f0';
      ctx.fill();
      ctx.strokeStyle = pal.sage;
      ctx.lineWidth = 3.5;
      ctx.stroke();
      // Waistband & cool airflow breeze lines
      rrect(ctx, -64, -16, 128, 12, 4, pal.sage);
      for (let b = 0; b < 3; b++) {
        const bx = -28 + b * 28;
        const shift = Math.sin(t * 3 + b) * 4;
        ctx.beginPath();
        ctx.moveTo(bx, 40 + shift);
        ctx.quadraticCurveTo(bx + 6, 24 + shift, bx, 10 + shift);
        ctx.strokeStyle = '#5fa8c9';
        ctx.lineWidth = 2.8;
        ctx.stroke();
      }
      fitText(ctx, 'น้ำเปล่าภายนอก • ผ้าฝ้ายโปร่ง', 0, 102, 18, W / 2 - 76, pal.sage);
      ctx.restore();

      // RIGHT ILLUSTRATION FRAME: Scented Soap / Douche Spray + Trapped Moisture Heat
      rrect(ctx, W / 2 + 24, colY + 76, W / 2 - 48, 256, 26, '#ffffff', 'rgba(214, 91, 80, 0.25)', 2.5);
      // Small crisp corner badge ✕
      circ(ctx, W - 48, colY + 102, 18, pal.coral);
      line(ctx, [W - 54, colY + 96, W - 42, colY + 108], '#ffffff', 3.5);
      line(ctx, [W - 42, colY + 96, W - 54, colY + 108], '#ffffff', 3.5);

      ctx.save();
      ctx.translate(rx, colY + 188);
      // Scented soap bottle tilted + foaming bubbles
      ctx.save();
      ctx.translate(-34, 4);
      ctx.rotate(-0.14 + Math.sin(t * 2.5) * 0.05);
      rrect(ctx, -26, -42, 52, 92, 14, '#e5867d');
      rrect(ctx, -8, -58, 16, 18, 4, '#ffffff', '#d65b50', 2);
      fitText(ctx, 'pH 9', 0, 8, 17, 46, '#ffffff');
      ctx.restore();
      // Internal spray/douche bottle on right
      ctx.save();
      ctx.translate(38, 10);
      ctx.rotate(0.12 - Math.sin(t * 2.5) * 0.05);
      rrect(ctx, -6, -68, 12, 42, 5, '#f2c2bc', '#d65b50', 2);
      ell(ctx, 0, 8, 26, 38, '#d65b50');
      // Warning spray bursts at tip
      for (let i = 0; i < 3; i++) {
        const p = (t * 0.8 + i * 0.3) % 1;
        circ(ctx, (i - 1) * 14 * p, -74 - p * 22, 4, 'rgba(214, 91, 80, 0.7)');
      }
      ctx.restore();
      // Diagonal prohibition slash overlay
      ctx.strokeStyle = 'rgba(214, 91, 80, 0.72)';
      ctx.lineWidth = 5;
      line(ctx, [-68, 62, 68, -68], 'rgba(214, 91, 80, 0.75)', 5);
      fitText(ctx, 'สบู่น้ำหอม • สวนล้างภายใน', 0, 102, 18, W / 2 - 76, pal.coral);
      ctx.restore();
    },

    drawClosingEmblem(ctx, t, u, enter) {
      drawWarmCanvas(ctx, t, 'golden', 'dots');
      const cx = W / 2, cy = 446;
      const pulse = 1 + 0.03 * Math.sin(t * 2.4);

      // Glowing protective wellness shield with clean anatomical symbol inside
      circ(ctx, cx, cy, 134 * pulse, 'rgba(56, 138, 110, 0.12)');
      circ(ctx, cx, cy, 106, '#fffdf9', pal.sage, 4.5);
      drawReproductiveAnatomy(ctx, cx, cy + 4, 0.56, {
        t,
        shieldAlpha: 0.95,
        shieldColor: '#388a6e',
        showFlora: true,
        showSelfClean: true,
      });

      // 3 crisp animated habit summary pills below emblem
      const tips = plan.closingTips || [];
      tips.forEach((tip, idx) => {
        const prog = easeOutQuart(clamp01((u - idx * 0.14) / 0.28));
        const py = 620 + idx * 78 + (1 - prog) * 16;
        ctx.save();
        ctx.globalAlpha = prog;
        rrect(ctx, 64, py + 5, W - 128, 62, 31, 'rgba(60, 48, 38, 0.08)');
        rrect(ctx, 64, py, W - 128, 62, 31, '#fffdf9');
        circ(ctx, 102, py + 31, 18, pal.sageSoft);
        fitText(ctx, `${idx + 1}`, 102, py + 32, 20, 30, pal.sage);
        fitText(ctx, tip, 134, py + 32, 24, W - 224, pal.ink, 'left');
        ctx.restore();
      });
    },
  },

  // -----------------------------------------------------------------------
  // PACK 2: CERVICAL SPINE / TEXT NECK (กระดูกต้นคอและหมอนรองกระดูก)
  // -----------------------------------------------------------------------
  cervical_spine: {
    drawHookStage(ctx, t, u, enter) {
      drawWarmCanvas(ctx, t, 'studio', 'grid');

      const sy = 195 + (1 - enter) * 18;
      rrect(ctx, 56, sy, W - 112, 498, 36, 'rgba(255, 253, 250, 0.88)', 'rgba(175, 200, 185, 0.55)', 2.5);

      // Smoothly bend head from 8° down to 45° clipped neatly above footer pill!
      const bend = 8 + 37 * easeInOutCubic(clamp01(u * 1.45)) + Math.sin(t * 1.8) * 2.5;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(58, sy + 4, W - 116, 416, 32);
      ctx.clip();
      drawPostureFigure(ctx, W / 2 - 42, sy + 280, 1.24, bend, {
        t,
        showPlumb: true,
        showPhone: true,
        showAngle: true,
        showLoadBadge: true,
        stressGlow: clamp01((bend - 15) / 30),
        shirtColor: '#4c7785',
        isBad: bend > 22,
      });
      ctx.restore();

      // Bottom live gauge strip inside stage
      rrect(ctx, 96, sy + 434, W - 192, 42, 21, pal.coralSoft);
      fitText(ctx, 'ยิ่งก้มคอมาก แรงกดบนกระดูกต้นคอยิ่งพุ่งสูง', W / 2, sy + 456, 20, W - 220, pal.coral);
    },

    drawMacroLens(ctx, t, u) {
      const cx = W / 2, cy = 532, R = 192;
      const zoom = 0.94 + 0.04 * easeOutCubic(Math.min(1, u * 1.6)) + Math.sin(t * 1.5) * 0.01;
      const flex = 0.25 + 0.75 * easeInOutCubic(clamp01(u * 1.3)) + Math.sin(t * 2.1) * 0.06;

      ctx.save();
      circ(ctx, cx, cy + 12, R + 16, 'rgba(0, 0, 0, 0.30)');
      circ(ctx, cx, cy, R + 12, '#fff9ee');
      circ(ctx, cx, cy, R + 4, pal.coral);

      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();

      const lbg = ctx.createRadialGradient(cx, cy - 30, 20, cx, cy, R);
      lbg.addColorStop(0, '#f8faf6');
      lbg.addColorStop(1, '#e1eae2');
      ctx.fillStyle = lbg;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      ctx.translate(cx, cy);
      ctx.scale(zoom * 0.92, zoom * 0.92);

      // Posterior Neck Muscle Band (stretching tight in glowing coral!)
      ctx.beginPath();
      ctx.moveTo(-64, 150);
      ctx.quadraticCurveTo(-52 + flex * 22, 10, -28 + flex * 56, -125);
      ctx.strokeStyle = `rgba(214, 96, 72, ${0.42 + flex * 0.42})`;
      ctx.lineWidth = 18;
      ctx.stroke();

      // Golden Spinal Cord & Nerve Roots channel running behind vertebrae
      ctx.beginPath();
      ctx.moveTo(-26, 155);
      ctx.quadraticCurveTo(-18 + flex * 24, 15, 4 + flex * 54, -125);
      ctx.strokeStyle = '#ebb446';
      ctx.lineWidth = 11;
      ctx.stroke();

      // 6 Sculpted Cervical Vertebrae (C2–C7) + Squishing Intervertebral Discs!
      for (let v = 0; v < 6; v++) {
        const vx = -4 + Math.pow(v, 1.48) * 7.8 * flex;
        const vy = 122 - v * 40;
        const rot = v * 0.095 * flex;

        ctx.save();
        ctx.translate(vx, vy);
        ctx.rotate(rot);

        // Intervertebral Disc below vertebra (compressed wedge when flexed!)
        if (v > 0) {
          const isPinched = v >= 2 && flex > 0.55;
          ctx.beginPath();
          ctx.moveTo(-28, 12);
          ctx.lineTo(28, 15 - flex * 5);
          ctx.lineTo(28, 22 - flex * 3);
          ctx.lineTo(-28, 25);
          ctx.closePath();
          ctx.fillStyle = isPinched ? '#d66048' : '#5ea68a';
          ctx.fill();
          // Bulge pressing toward nerve root on back side
          if (isPinched) {
            circ(ctx, -31, 18, 6 + Math.sin(t * 5) * 1.5, 'rgba(214, 96, 72, 0.85)');
          }
        }

        // Spinous process (back bone projection)
        rrect(ctx, -56, -5, 34, 12, 6, '#f2ede4', '#c9bfb0', 2);
        // Vertebral body (sculpted ivory)
        rrect(ctx, -28, -13, 58, 25, 8, '#ffffff', '#c9bfb0', 2.8);
        ctx.restore();
      }

      // Skull base indicator at top
      ell(ctx, 28 + flex * 54, -138, 64, 34, '#f3cbb2', '#d9ad92', 2.5);
      ctx.restore();

      // Crisp medical callout badges strictly inside safe horizontal bounds!
      drawCallout(ctx, cx + 44, cy - 52, W - 210, cy - 222, 'กระดูกคอ C1–C7', '#4e6b62');
      drawCallout(ctx, cx + 16, cy + 16, W - 208, cy + 236, 'หมอนรองถูกบีบ', pal.coral);
      drawCallout(ctx, cx - 38, cy + 66, 254, cy + 236, 'เส้นประสาทและกล้ามเนื้อ', '#b88324');
    },

    drawRiskGraphic(ctx, t, u, cardY) {
      // 4-Stage Biomechanical Spine Tilt & Weight Scale (0°→15°→30°→45°)
      const stages = [
        { deg: 0, kg: 5, col: '#358565' },
        { deg: 15, kg: 12, col: '#699e57' },
        { deg: 30, kg: 18, col: '#e69b35' },
        { deg: 45, kg: 22, col: '#d66048' },
      ];
      const gx = 82, gw = W - 164;
      const cellW = gw / 4;
      const prog = easeOutQuart(clamp01((u - 0.05) / 0.45));

      rrect(ctx, W / 2 - 196, cardY + 128, 392, 54, 27, pal.coralSoft);
      fitText(ctx, 'น้ำหนักกดทับกระดูกคอตามองศาที่ก้ม', W / 2, cardY + 156, 23, 360, pal.coral);

      const baseY = cardY + 356;
      stages.forEach((st, idx) => {
        const cx = gx + idx * cellW + cellW / 2;
        const barH = Math.max(32, (st.kg / 24) * 108 * prog);
        const isPeak = idx === 3;

        // Highlight box on 45° peak
        if (isPeak) {
          rrect(ctx, cx - cellW / 2 + 4, cardY + 194, cellW - 8, 198, 18, 'rgba(214, 96, 72, 0.10)', 'rgba(214, 96, 72, 0.35)', 2);
        }

        // Mini tilting head-on-spine icon cleanly above bar
        ctx.save();
        ctx.translate(cx - 4, baseY - barH - 26);
        ctx.rotate((st.deg * Math.PI) / 180);
        line(ctx, [0, 12, 0, -5], '#66756d', 6);
        circ(ctx, 2, -15, 11, st.col);
        ctx.restore();

        // Animated rising load pillar
        rrect(ctx, cx - 28, baseY - barH, 56, barH, [12, 12, 4, 4], st.col);
        fitText(ctx, `${st.kg} กก.`, cx, baseY - barH + 17, 17, 52, '#ffffff');
        fitText(ctx, `${st.deg}°`, cx, baseY + 20, 21, 56, isPeak ? pal.coral : pal.ink);
      });
    },

    drawSolutionStage(ctx, t, u, enter) {
      drawWarmCanvas(ctx, t, 'golden', 'grid');
      const cy = 582 + (1 - enter) * 14;

      // Smooth Recovery Transformation: 45° -> 0° as phone rises to eye level!
      const fix = easeInOutCubic(clamp01((u - 0.12) / 0.55));
      const deg = 45 * (1 - fix);
      const loadKg = Math.round(5 + (deg / 45) * 17);

      // Glowing sage recovery circle
      circ(ctx, W / 2, cy - 10, 210, 'rgba(53, 133, 101, 0.09)');
      circ(ctx, W / 2, cy - 10, 184, 'rgba(255, 253, 248, 0.90)', 'rgba(53, 133, 101, 0.32)', 4);

      ctx.save();
      ctx.beginPath();
      ctx.arc(W / 2, cy - 10, 180, 0, Math.PI * 2);
      ctx.clip();
      drawPostureFigure(ctx, W / 2 - 40, cy + 54, 1.18, deg, {
        t,
        showPlumb: true,
        showPhone: true,
        showAngle: deg > 8,
        showLoadBadge: true,
        stressGlow: (1 - fix) * 0.7,
        shirtColor: fix > 0.6 ? pal.sage : '#4c7785',
        isBad: deg > 20,
      });
      ctx.restore();

      // Live before -> after load counter pill
      const pillCol = fix > 0.6 ? pal.sage : pal.coral;
      rrect(ctx, 64, cy + 194, W - 128, 62, 31, '#fffdf9', pillCol, 2.5);
      fitText(
        ctx,
        fix > 0.65
          ? `ยกจอระดับสายตา (0°)  •  แรงกดลดเหลือ ${loadKg} กก.`
          : `กำลังปรับองศาคอ (${Math.round(deg)}°)  •  แรงกด ${loadKg} กก.`,
        W / 2,
        cy + 226,
        22,
        W - 168,
        pillCol
      );
    },

    drawSplitVisuals(ctx, t, u, enter, lx, rx, colY) {
      // LEFT CARD: Neutral Upright 0° Posture with Phone at Eye Level
      rrect(ctx, 24, colY + 76, W / 2 - 48, 256, 26, '#ffffff', 'rgba(53, 133, 101, 0.28)', 2.5);
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(28, colY + 80, W / 2 - 56, 206, 20);
      ctx.clip();
      drawPostureFigure(ctx, lx - 22, colY + 210, 0.68, 2 + Math.sin(t * 2) * 1.5, {
        t,
        showPlumb: true,
        showPhone: true,
        shirtColor: pal.sage,
        isBad: false,
      });
      ctx.restore();
      circ(ctx, W / 2 - 48, colY + 102, 18, pal.sage);
      line(ctx, [W / 2 - 55, colY + 102, W / 2 - 50, colY + 107, W / 2 - 40, colY + 96], '#ffffff', 3.5);
      rrect(ctx, 38, colY + 290, W / 2 - 76, 32, 16, pal.sageSoft);
      fitText(ctx, 'ตั้งตรง 0°  •  รับแรงแค่ 5 กก.', lx, colY + 307, 17, W / 2 - 90, pal.sage);

      // RIGHT CARD: Hunched 48° Forward Head Posture
      rrect(ctx, W / 2 + 24, colY + 76, W / 2 - 48, 256, 26, '#ffffff', 'rgba(214, 96, 72, 0.28)', 2.5);
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(W / 2 + 28, colY + 80, W / 2 - 56, 206, 20);
      ctx.clip();
      drawPostureFigure(ctx, rx - 28, colY + 212, 0.68, 46 + Math.sin(t * 2.4) * 3, {
        t,
        showPlumb: true,
        showPhone: true,
        stressGlow: 0.9,
        shirtColor: '#c95c48',
        isBad: true,
      });
      ctx.restore();
      circ(ctx, W - 48, colY + 102, 18, pal.coral);
      line(ctx, [W - 54, colY + 96, W - 42, colY + 108], '#ffffff', 3.5);
      line(ctx, [W - 42, colY + 96, W - 54, colY + 108], '#ffffff', 3.5);
      rrect(ctx, W / 2 + 38, colY + 290, W / 2 - 76, 32, 16, pal.coralSoft);
      fitText(ctx, 'ก้ม 45°+  •  รับแรง 22+ กก.', rx, colY + 307, 17, W / 2 - 90, pal.coral);
    },

    drawClosingEmblem(ctx, t, u, enter) {
      drawWarmCanvas(ctx, t, 'golden', 'grid');
      const cx = W / 2, cy = 446;
      const pulse = 1 + 0.03 * Math.sin(t * 2.4);

      // Glowing Aligned Spine Emblem
      circ(ctx, cx, cy, 134 * pulse, 'rgba(53, 133, 101, 0.12)');
      circ(ctx, cx, cy, 106, '#fffdf9', pal.sage, 4.5);

      // Vertical alignment axis + 5 glowing aligned vertebrae
      ctx.save();
      ctx.setLineDash([5, 5]);
      line(ctx, [cx, cy - 82, cx, cy + 82], pal.sage, 3);
      ctx.setLineDash([]);
      for (let v = 0; v < 5; v++) {
        const vy = cy - 48 + v * 26;
        const glow = Math.sin(t * 3 - v * 0.5) * 0.15 + 0.85;
        rrect(ctx, cx - 26, vy - 8, 52, 16, 6, pal.sageSoft, pal.sage, 2.5);
        circ(ctx, cx, vy, 4 * glow, pal.sage);
      }
      fitText(ctx, '0°', cx + 58, cy - 54, 24, 50, pal.sage);
      ctx.restore();

      // 3 crisp animated habit summary pills below emblem
      const tips = plan.closingTips || [];
      tips.forEach((tip, idx) => {
        const prog = easeOutQuart(clamp01((u - idx * 0.14) / 0.28));
        const py = 620 + idx * 78 + (1 - prog) * 16;
        ctx.save();
        ctx.globalAlpha = prog;
        rrect(ctx, 64, py + 5, W - 128, 62, 31, 'rgba(60, 48, 38, 0.08)');
        rrect(ctx, 64, py, W - 128, 62, 31, '#fffdf9');
        circ(ctx, 102, py + 31, 18, pal.sageSoft);
        fitText(ctx, `${idx + 1}`, 102, py + 32, 20, 30, pal.sage);
        fitText(ctx, tip, 134, py + 32, 24, W - 224, pal.ink, 'left');
        ctx.restore();
      });
    },
  },
};

const pack = SCENE_PACKS[plan.scenePack] || SCENE_PACKS.intimate_care;

// Render any of the 6 acts cleanly with 100% content-specific motion graphics!
function drawAct(ctx, k, actIdx, uOverride = null) {
  const t = k / FPS;
  const s = actIdx;
  const segStart = cuts[s];
  const segEnd = cuts[s + 1];
  const segDur = Math.max(0.1, segEnd - segStart);
  const u = uOverride !== null ? uOverride : clamp01((t - segStart) / segDur);
  const enter = easeOutQuart(Math.min(1, (t - segStart) / 0.48));
  const isDarkScene = s === 1;

  if (s === 0) {
    // ACT 1: Topic-Specific Hook Motion Graphic
    pack.drawHookStage(ctx, t, u, enter);

    // Context pill top-left
    rrect(ctx, 48, 122, 290, 44, 22, 'rgba(255,252,245,0.92)');
    circ(ctx, 74, 144, 7, pal.coral);
    fitText(ctx, plan.contextPill, 94, 145, 21, 228, pal.ink, 'left');

    // Hook Title Card
    const ty = 724 + (1 - enter) * 18;
    const epStr = `EP.${String(plan.id).padStart(2, '0')}`;
    rrect(ctx, 180, ty, 98, 40, 20, pal.coral);
    fitText(ctx, epStr, 229, ty + 21, 22, 82, '#ffffff');
    rrect(ctx, 290, ty, 250, 40, 20, pal.sageSoft);
    fitText(ctx, plan.category, 415, ty + 21, 21, 226, pal.sage);

    rrect(ctx, 46, ty + 56, W - 92, 166, 28, 'rgba(70, 50, 35, 0.10)');
    rrect(ctx, 46, ty + 50, W - 92, 166, 28, '#fffdf9');
    fitText(ctx, plan.hookLine1, W / 2, ty + 104, 36, W - 140, pal.ink);
    fitText(ctx, plan.hookLine2, W / 2, ty + 164, 38, W - 140, pal.coral);

  } else if (s === 1) {
    // ACT 2: Macro Biological & Anatomical Lens with Callouts
    const dg = ctx.createLinearGradient(0, 0, 0, H);
    dg.addColorStop(0, pal.dark1);
    dg.addColorStop(1, pal.dark2);
    ctx.fillStyle = dg;
    ctx.fillRect(0, 0, W, H);

    for (let gx = 30; gx < W; gx += 40) {
      for (let gy = 140; gy < H - 140; gy += 40) {
        circ(ctx, gx, gy, 1.6, 'rgba(255,240,215,0.06)');
      }
    }

    const tagY = 204 + (1 - enter) * 16;
    rrect(ctx, W / 2 - 208, tagY, 416, 52, 26, pal.coral);
    fitText(ctx, plan.lensTitle, W / 2, tagY + 27, 24, 384, '#ffffff');

    pack.drawMacroLens(ctx, t, u);

    const noteY = 842 + (1 - enter) * 14;
    rrect(ctx, 56, noteY, W - 112, 74, 37, 'rgba(255, 248, 236, 0.14)', 'rgba(255, 248, 236, 0.35)', 2);
    circ(ctx, 90, noteY + 37, 8, pal.amber);
    fitText(ctx, plan.lensNote, W / 2 + 10, noteY + 38, 24, W - 180, '#fff7eb');

  } else if (s === 2) {
    // ACT 3: Topic-Specific Risk Infographic + Comparison Bars
    drawWarmCanvas(ctx, t, 'day', 'dots');

    const cardY = 178 + (1 - enter) * 20;
    rrect(ctx, 46, cardY + 12, W - 92, 782, 34, 'rgba(70, 50, 35, 0.11)');
    rrect(ctx, 46, cardY, W - 92, 782, 34, '#fffdf9');

    // Top Coral Banner
    rrect(ctx, 46, cardY, W - 92, 108, [34, 34, 0, 0], pal.coral);
    fitText(ctx, 'ข้อควรรู้สุขภาพ  •  สิ่งที่ไม่ควรมองข้าม', W / 2, cardY + 34, 21, W - 140, '#ffe8df');
    fitText(ctx, plan.riskTitle, W / 2, cardY + 74, 29, W - 136, '#ffffff');

    // Topic-Specific Interactive Motion Graphic (pH Meter / Spine Angle Load)
    pack.drawRiskGraphic(ctx, t, u, cardY);

    // Subtle divider
    line(ctx, [86, cardY + 412, W - 86, cardY + 412], 'rgba(120, 100, 90, 0.15)', 2);

    // Animated Horizontal Comparison Bars
    const barProg = easeOutQuart(clamp01((u - 0.14) / 0.36));
    const bx = 86, bw = W - 172;

    const yA = cardY + 448;
    fitText(ctx, plan.riskBarA.label, bx, yA, 23, bw, pal.ink, 'left');
    rrect(ctx, bx, yA + 22, bw, 38, 19, '#f2e8de');
    rrect(ctx, bx, yA + 22, Math.max(38, bw * (plan.riskBarA.pct / 100) * barProg), 38, 19, pal.coral);
    fitText(ctx, plan.riskBarA.note, bx, yA + 80, 20, bw, pal.coral, 'left');

    const yB = cardY + 576;
    fitText(ctx, plan.riskBarB.label, bx, yB, 23, bw, pal.ink, 'left');
    rrect(ctx, bx, yB + 22, bw, 38, 19, '#e6f0eb');
    rrect(ctx, bx, yB + 22, Math.max(38, bw * (plan.riskBarB.pct / 100) * barProg), 38, 19, pal.sage);
    fitText(ctx, plan.riskBarB.note, bx, yB + 80, 20, bw, pal.sage, 'left');

    fitText(ctx, plan.sourceNote, W / 2, cardY + 742, 19, bw, pal.muted);

  } else if (s === 3) {
    // ACT 4: Topic-Specific Reassuring Solution / Body Recovery Animation
    pack.drawSolutionStage(ctx, t, u, enter);

    // Floating warm cream pill at top
    const pillY = 192 + (1 - enter) * 18;
    rrect(ctx, 56, pillY + 8, W - 112, 92, 46, 'rgba(70, 50, 35, 0.10)');
    rrect(ctx, 56, pillY, W - 112, 92, 46, '#fffdf9');
    circ(ctx, 106, pillY + 46, 22, pal.sageSoft);
    line(ctx, [97, pillY + 46, 104, pillY + 53, 116, pillY + 39], pal.sage, 4.5);
    const twistLines = wrapThai(ctx, plan.twistPill, 'bold 26px Thai, sans-serif', W - 210, 2);
    if (twistLines.length === 1) {
      fitText(ctx, twistLines[0], 144, pillY + 47, 26, W - 210, pal.ink, 'left');
    } else {
      fitText(ctx, twistLines[0], 144, pillY + 32, 24, W - 210, pal.ink, 'left');
      fitText(ctx, twistLines[1], 144, pillY + 62, 24, W - 210, pal.ink, 'left');
    }

  } else if (s === 4) {
    // ACT 5: Topic-Specific Illustrated Split-Screen DO vs DON'T
    ctx.fillStyle = pal.sageSoft;
    ctx.fillRect(0, 0, W / 2, H);
    ctx.fillStyle = pal.coralSoft;
    ctx.fillRect(W / 2, 0, W / 2, H);

    line(ctx, [W / 2 + 12, 130, W / 2 - 12, 1010], '#ffffff', 8);

    const colY = 198 + (1 - enter) * 18;
    const lx = W * 0.25 - 2;
    const rx = W * 0.75 + 2;

    // Headers
    rrect(ctx, lx - 122, colY, 244, 54, 27, pal.sage);
    fitText(ctx, '✓  ควรทำแบบนี้', lx, colY + 28, 25, 220, '#ffffff');
    rrect(ctx, rx - 122, colY, 244, 54, 27, pal.coral);
    fitText(ctx, '✕  ควรเลี่ยง', rx, colY + 28, 25, 220, '#ffffff');

    // Topic-Specific Illustrated Visual Cards (replacing generic check/X circles!)
    pack.drawSplitVisuals(ctx, t, u, enter, lx, rx, colY);

    // Left text card
    rrect(ctx, 24, colY + 356, W / 2 - 48, 280, 26, '#ffffff');
    const doTitleLines = wrapThai(ctx, plan.doTitle, 'bold 27px Thai, sans-serif', W / 2 - 76, 2);
    const dtStart = doTitleLines.length === 1 ? colY + 422 : colY + 408;
    doTitleLines.forEach((ln, idx) => fitText(ctx, ln, lx, dtStart + idx * 36, 27, W / 2 - 76, pal.sage));
    const doSubLines = wrapThai(ctx, plan.doSub, 'bold 22px Thai, sans-serif', W / 2 - 76, 3);
    doSubLines.forEach((ln, idx) => fitText(ctx, ln, lx, colY + 516 + idx * 34, 22, W / 2 - 76, pal.muted));

    // Right text card
    rrect(ctx, W / 2 + 24, colY + 356, W / 2 - 48, 280, 26, '#ffffff');
    const dontTitleLines = wrapThai(ctx, plan.dontTitle, 'bold 27px Thai, sans-serif', W / 2 - 76, 2);
    const ntStart = dontTitleLines.length === 1 ? colY + 422 : colY + 408;
    dontTitleLines.forEach((ln, idx) => fitText(ctx, ln, rx, ntStart + idx * 36, 27, W / 2 - 76, pal.coral));
    const dontSubLines = wrapThai(ctx, plan.dontSub, 'bold 22px Thai, sans-serif', W / 2 - 76, 3);
    dontSubLines.forEach((ln, idx) => fitText(ctx, ln, rx, colY + 516 + idx * 34, 22, W / 2 - 76, pal.muted));

  } else {
    // ACT 6: Topic-Specific Glowing Emblem + 3 Actionable Steps + Source
    pack.drawClosingEmblem(ctx, t, u, enter);

    const sumY = 194 + (1 - enter) * 16;
    rrect(ctx, 56, sumY + 8, W - 112, 82, 41, 'rgba(56, 138, 110, 0.18)');
    rrect(ctx, 56, sumY, W - 112, 82, 41, pal.sage);
    fitText(ctx, plan.closePill, W / 2, sumY + 42, 26, W - 160, '#ffffff');

    rrect(ctx, W / 2 - 224, 884, 448, 46, 23, 'rgba(255, 253, 248, 0.90)');
    fitText(ctx, plan.sourceNote, W / 2, 908, 20, 412, pal.muted);
  }

  // --- COMMON CHROME ---
  const py = 74;
  const pGap = 8;
  const pW = (W - 96 - pGap * 5) / 6;
  for (let j = 0; j < 6; j++) {
    const px = 48 + j * (pW + pGap);
    rrect(ctx, px, py, pW, 6, 3, isDarkScene ? 'rgba(255,255,255,0.20)' : 'rgba(60,48,38,0.14)');
    const frac = j < s ? 1 : j === s ? u : 0;
    if (frac > 0) {
      rrect(ctx, px, py, Math.max(6, pW * frac), 6, 3, isDarkScene ? pal.amber : pal.sage);
    }
  }

  if (WATERMARK) {
    rrect(ctx, W - 196, 94, 148, 36, 18, isDarkScene ? 'rgba(255,255,255,0.14)' : 'rgba(255,253,248,0.82)');
    fitText(ctx, WATERMARK, W - 122, 113, 20, 132, isDarkScene ? '#fff6e8' : pal.ink);
  }

  // Bottom Silky Thai Subtitle Bar
  const subY = 1022;
  rrect(ctx, 46, subY, W - 92, 128, 28, 'rgba(38, 34, 31, 0.88)');
  const chunks = captionChunks[s];
  let active = chunks[chunks.length - 1];
  for (const ch of chunks) {
    if (u <= ch.end) { active = ch; break; }
  }
  const subLines = wrapThai(ctx, active.text, 'bold 28px Thai, sans-serif', W - 148, 2);
  if (subLines.length === 1) {
    fitText(ctx, subLines[0], W / 2, subY + 64, 29, W - 148, '#fffaf2');
  } else {
    fitText(ctx, subLines[0], W / 2, subY + 42, 27, W - 148, '#fffaf2');
    fitText(ctx, subLines[1], W / 2, subY + 86, 27, W - 148, pal.amber);
  }
}

if (mode === 'preview') {
  const kMid = Math.round(FPS * (cuts[0] * 0.35 + cuts[1] * 0.65));
  drawAct(c, kMid, 0, 0.68);
  fs.writeFileSync(dir + 'thumb.png', canvas.toBuffer('image/png'));
  if (process.argv[4] === 'all6') {
    for (let j = 0; j < 6; j++) {
      const kf = Math.round(FPS * (cuts[j] * 0.35 + cuts[j + 1] * 0.65));
      drawAct(c, kf, j, 0.68);
      fs.writeFileSync(dir + `act${j + 1}.png`, canvas.toBuffer('image/png'));
    }
  }
  process.exit(0);
}

const totalFrames = Math.ceil(FPS * cuts[cuts.length - 1]);
const TRANS_FRAMES = 14;

for (let k = 0; k < totalFrames; k++) {
  const t = k / FPS;
  let s = 5;
  for (let j = 0; j < 6; j++) {
    if (t < cuts[j + 1]) { s = j; break; }
  }
  const cutFrame = Math.round(cuts[s] * FPS);
  const sinceCut = k - cutFrame;

  if (s > 0 && sinceCut === 0) {
    drawAct(pc, Math.max(0, k - 1), s - 1, 1.0);
  }

  drawAct(c, k, s);

  if (s > 0 && sinceCut >= 0 && sinceCut < TRANS_FRAMES) {
    const alpha = 1 - easeInOutCubic((sinceCut + 1) / TRANS_FRAMES);
    c.save();
    c.globalAlpha = alpha;
    c.drawImage(prevCanvas, 0, 0);
    c.restore();
  }

  const buf = canvas.data();
  let off = 0;
  while (off < buf.length) {
    off += fs.writeSync(1, buf, off, buf.length - off);
  }
}
