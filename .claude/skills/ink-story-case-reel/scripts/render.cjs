const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const fs = require('fs');
const path = require('path');

const fontPath = fs.existsSync('noto-thai.ttf') ? 'noto-thai.ttf' : path.join(__dirname, '../assets/noto-thai.ttf');
GlobalFonts.registerFromPath(fontPath, 'Thai');

const epId = Number(process.argv[2] || 3);
const mode = process.argv[3] || '';
const dir = String(epId).padStart(2, '0') + '/';
const plan = JSON.parse(fs.readFileSync(dir + 'plan.json', 'utf8'));

const W = 720, H = 1280, FPS = plan.fps || 30;
const cuts = plan.cuts, env = plan.env || [];
const captionsSrc = plan.captions || plan.acts;
const WATERMARK = process.env.WATERMARK || '';

const canvas = createCanvas(W, H), c = canvas.getContext('2d');
const prevCanvas = createCanvas(W, H), pc = prevCanvas.getContext('2d');
for (const ctx of [c, pc]) { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; }

const clamp01 = x => Math.max(0, Math.min(1, x));
const easeOutBack = x => { const v = clamp01(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(v - 1, 3) + c1 * Math.pow(v - 1, 2); };
const easeOutCubic = x => 1 - Math.pow(1 - clamp01(x), 3);
const easeInOutCubic = x => { const v = clamp01(x); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };

const INK = '#1e1914';

function rrect(ctx, x, y, w, h, r, fill, stroke = null, lw = 4) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function circ(ctx, x, y, r, fill, stroke = null, lw = 4) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function fitText(ctx, text, x, y, maxSz, maxW, color, align = 'center', weight = 'bold') {
  ctx.textBaseline = 'middle'; ctx.textAlign = align; ctx.fillStyle = color;
  let sz = maxSz;
  do { ctx.font = `${weight} ${sz}px Thai, sans-serif`; if (ctx.measureText(text).width <= maxW) break; sz--; } while (sz > 12);
  ctx.fillText(text, x, y);
  return sz;
}
function strokeFillText(ctx, text, x, y, maxSz, maxW, fillCol = '#ffe156', strokeCol = '#1b1510', lw = 9) {
  ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  let sz = maxSz;
  do { ctx.font = `bold ${sz}px Thai, sans-serif`; if (ctx.measureText(text).width <= maxW) break; sz--; } while (sz > 16);
  ctx.lineWidth = lw; ctx.strokeStyle = strokeCol; ctx.strokeText(text, x, y);
  ctx.fillStyle = fillCol; ctx.fillText(text, x, y);
}

function buildChunks(s) {
  const parts = s.split(/\s*\|\s*/).map(x => x.trim()).filter(Boolean);
  const tot = parts.reduce((a, b) => a + b.length, 0) || 1;
  let acc = 0;
  return parts.map(text => { const st = acc / tot; acc += text.length; return { text, start: st, end: acc / tot }; });
}
const actChunks = captionsSrc.map(buildChunks);

function drawParchmentBg(ctx) {
  const g = ctx.createRadialGradient(W / 2, H * 0.45, 100, W / 2, H * 0.48, 760);
  g.addColorStop(0, '#fbf3df');
  g.addColorStop(0.72, '#f2e4c4');
  g.addColorStop(1, '#e0cca3');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  if (WATERMARK) {
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 20px Thai, sans-serif';
    ctx.fillStyle = 'rgba(42,32,22,0.42)';
    ctx.fillText(WATERMARK, 34, 44);
  }
}

// Hand-inked stick-figure storyteller character
function drawStickGuy(ctx, cx, footY, scale, expr = 'confused', t = 0) {
  const bob = Math.sin(t * 3.4) * 3;
  ctx.save();
  ctx.translate(cx, footY + bob);
  ctx.scale(scale, scale);
  // Legs
  ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-14, -46); ctx.lineTo(-18, 0); ctx.lineTo(-28, 0);
  ctx.moveTo(14, -46); ctx.lineTo(18, 0); ctx.lineTo(28, 0);
  ctx.stroke();
  // Torso (simple rounded shirt/pill body)
  rrect(ctx, -26, -112, 52, 68, 16, '#ffffff', INK, 4.2);
  // Arms
  ctx.beginPath();
  if (expr === 'point') {
    ctx.moveTo(-26, -94); ctx.lineTo(-46, -64);
    ctx.moveTo(26, -94); ctx.lineTo(54, -130);
  } else if (expr === 'scratch') {
    ctx.moveTo(-26, -94); ctx.lineTo(-42, -62);
    ctx.moveTo(26, -94); ctx.lineTo(44, -124); ctx.lineTo(28, -142);
  } else {
    ctx.moveTo(-26, -94); ctx.lineTo(-48, -68);
    ctx.moveTo(26, -94); ctx.lineTo(48, -68);
  }
  ctx.stroke();
  // Round cartoon head
  circ(ctx, 0, -144, 34, '#ffffff', INK, 4.5);
  // Eyes & mouth
  circ(ctx, -11, -148, 3.8, INK);
  circ(ctx, 11, -148, 3.8, INK);
  if (expr === 'shock') {
    circ(ctx, 0, -130, 8, '#d95b43', INK, 3);
  } else if (expr === 'smirk') {
    ctx.beginPath(); ctx.arc(0, -136, 12, 0.1 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-9, -130); ctx.quadraticCurveTo(0, -135, 9, -130); ctx.stroke();
  }
  ctx.restore();
}

function drawPopcornTub(ctx, cx, bottomY, w, h, label, price) {
  ctx.save();
  // Fluffy popcorn puffs on top
  const puffs = [-0.34, -0.18, 0, 0.18, 0.34];
  puffs.forEach((px, idx) => {
    circ(ctx, cx + px * w, bottomY - h - 8 - (idx % 2) * 10, w * 0.19, '#fff2b2', INK, 3.5);
  });
  // Striped trapezoid tub
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.5, bottomY - h);
  ctx.lineTo(cx + w * 0.5, bottomY - h);
  ctx.lineTo(cx + w * 0.38, bottomY);
  ctx.lineTo(cx - w * 0.38, bottomY);
  ctx.closePath();
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = '#d44937';
  for (let i = -3; i <= 3; i += 2) {
    ctx.fillRect(cx + i * (w * 0.14) - w * 0.06, bottomY - h, w * 0.13, h + 4);
  }
  ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  // Center white label badge
  rrect(ctx, cx - w * 0.34, bottomY - h * 0.66, w * 0.68, h * 0.42, 10, '#fffdf5', INK, 3);
  fitText(ctx, label, cx, bottomY - h * 0.51, Math.round(w * 0.2), w * 0.6, INK);
  if (price) fitText(ctx, price, cx, bottomY - h * 0.33, Math.round(w * 0.19), w * 0.6, '#c43e2d');
  ctx.restore();
}

function renderScene(ctx, actIdx, u, t) {
  drawParchmentBg(ctx);

  // Subtle top story chapter tag
  const tags = [
    'เบื้องหลังโมเดลธุรกิจ • โรงหนัง',
    'ความจริงเรื่องส่วนแบ่งค่าตั๋ว',
    'สัดส่วนกำไรขั้นต้นที่แท้จริง',
    'จิตวิทยาตั้งราคา (Decoy Pricing)',
    'จุดหักมุมของธุรกิจโรงหนัง',
    'บทเรียนการตลาดที่ใช้ได้จริง',
  ];
  rrect(ctx, W / 2 - 190, 96, 380, 42, 21, 'rgba(30,25,20,0.08)', 'rgba(30,25,20,0.2)', 2);
  fitText(ctx, tags[actIdx], W / 2, 117, 19, 350, '#4a3d2f');

  if (actIdx === 0) {
    // Wooden counter + Ticket vs Giant Popcorn + Big Question Mark
    ctx.beginPath(); ctx.moveTo(0, 690); ctx.lineTo(W, 630); ctx.lineTo(W, 745); ctx.lineTo(0, 815); ctx.closePath();
    ctx.fillStyle = '#b9936c'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.stroke();

    // Ticket (200 THB) on left
    ctx.save(); ctx.translate(185, 620); ctx.rotate(-0.08);
    rrect(ctx, -90, -52, 180, 104, 12, '#7db6d8', INK, 4);
    fitText(ctx, 'ตั๋วหนัง', 0, -16, 24, 150, INK);
    fitText(ctx, '200 บาท', 0, 22, 28, 150, '#ffffff');
    ctx.restore();

    // Big ? floating above
    const qScale = 0.85 + 0.15 * easeOutBack(u / 0.3) + Math.sin(t * 3) * 0.03;
    ctx.save(); ctx.translate(345, 315); ctx.scale(qScale, qScale);
    fitText(ctx, '?', 0, 0, 180, 160, INK);
    ctx.restore();

    // Giant Popcorn tub (300+ THB)
    drawPopcornTub(ctx, 415, 655, 160, 200, 'SET', '300+ บ.');

    // Confused stick guy on right
    drawStickGuy(ctx, 596, 658, 1.05, 'scratch', t);
  } else if (actIdx === 1) {
    // Torn Ticket Split: Studio gets 50-60% vs Cinema gets smaller slice
    const split = easeOutCubic(u / 0.45) * 46;
    // Left half (Studio 50-60%)
    ctx.save(); ctx.translate(226 - split, 500); ctx.rotate(-0.06);
    rrect(ctx, -145, -110, 290, 220, 18, '#d9694c', INK, 4.5);
    fitText(ctx, 'ค่ายหนังเอาไป', 0, -48, 28, 250, '#fff5eb');
    fitText(ctx, '50–60%', 0, 14, 62, 260, '#ffe156');
    fitText(ctx, '(สัปดาห์แรกอาจยิ่งสูงกว่า!)', 0, 72, 18, 260, '#fff5eb', 'center', 'normal');
    ctx.restore();

    // Right half (Theater)
    ctx.save(); ctx.translate(508 + split * 0.7, 520); ctx.rotate(0.06);
    rrect(ctx, -116, -92, 232, 184, 18, '#6ca9c9', INK, 4.5);
    fitText(ctx, 'เหลือถึงโรงหนัง', 0, -34, 24, 204, '#ffffff');
    fitText(ctx, '40–50%', 0, 22, 46, 204, INK);
    ctx.restore();

    // Podium / Stick guy shaking head below
    drawStickGuy(ctx, 540, 815, 1.05, 'confused', t);
    rrect(ctx, 74, 710, 360, 94, 18, '#fffaf0', INK, 3.8);
    fitText(ctx, 'ขายตั๋วอย่างเดียว แทบไม่พอจ่ายค่าเช่าห้าง!', 254, 757, 21, 336, '#b83c2a');
  } else if (actIdx === 2) {
    // Giant Magnifying Glass inspecting Pie Chart (80-85% Popcorn Gross Margin!)
    const pcx = 418, pcy = 486, pr = 178;
    // Pie background (cost 15-20%)
    circ(ctx, pcx, pcy, pr, '#7da7bd', INK, 4.5);
    // Huge 85% slice (Popcorn gross margin)
    const sweep = Math.PI * 2 * 0.85 * easeOutCubic(u / 0.45);
    ctx.beginPath(); ctx.moveTo(pcx, pcy);
    ctx.arc(pcx, pcy, pr, -Math.PI * 0.5, -Math.PI * 0.5 + sweep);
    ctx.closePath();
    ctx.fillStyle = '#d96b43'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.stroke();

    // Cartoon Magnifying Glass over the big slice
    const mx = 344 + Math.sin(t * 2.2) * 8, my = 480 + Math.cos(t * 1.8) * 6;
    ctx.strokeStyle = INK; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(mx - 88, my + 88); ctx.lineTo(mx - 154, my + 154); ctx.stroke();
    circ(ctx, mx, my, 128, 'rgba(255, 244, 209, 0.35)', INK, 12);
    circ(ctx, mx, my, 118, null, '#e3a73b', 4);
    strokeFillText(ctx, '80–85%', mx, my - 12, 56, 200, '#ffe156', INK, 8);
    fitText(ctx, 'กำไรขั้นต้นป๊อปคอร์น', mx, my + 44, 20, 198, INK);

    // Amazed stick figure holding magnifying glass handle
    drawStickGuy(ctx, 134, 770, 1.05, 'shock', t);

    rrect(ctx, 218, 720, 446, 80, 18, '#fffdf5', INK, 3.8);
    fitText(ctx, '✓ ไม่ต้องแบ่งค่ายหนังแม้แต่บาทเดียว!', 441, 760, 24, 418, '#1a7550');
  } else if (actIdx === 3) {
    // Decoy Pricing: S 120, M 180, L 200 (+20 THB!)
    rrect(ctx, 56, 202, W - 112, 108, 22, '#2d261f', INK, 4);
    fitText(ctx, 'DECOY PRICING • ป้ายราคาหน้าโรง', W / 2, 238, 24, W - 150, '#ffe156');
    fitText(ctx, 'ทำไมคนส่วนใหญ่ถึงเทไปซื้อไซส์ใหญ่?', W / 2, 276, 20, W - 150, '#ffffff', 'center', 'normal');

    const base = 710;
    drawPopcornTub(ctx, 152, base, 116, 155, 'ไซส์ S', '120 บ.');
    drawPopcornTub(ctx, 358, base, 146, 210, 'ไซส์ M', '180 บ.');
    drawPopcornTub(ctx, 566, base, 174, 265, 'ไซส์ L', '200 บ.');

    // Hand-drawn red spotlight circle around Size L + "+20 บ. เอง!"
    if (u > 0.35) {
      const p = easeOutBack((u - 0.35) / 0.25);
      ctx.save(); ctx.translate(566, 562); ctx.scale(p, p);
      ctx.beginPath(); ctx.ellipse(0, 0, 112, 165, -0.05, 0, Math.PI * 2);
      ctx.strokeStyle = '#d43c2a'; ctx.lineWidth = 6; ctx.stroke();
      rrect(ctx, -96, -210, 192, 52, 16, '#d43c2a', INK, 3.5);
      fitText(ctx, 'เพิ่มแค่ 20 บ.!', 0, -184, 24, 174, '#ffe156');
      ctx.restore();
    }
    rrect(ctx, 76, 742, W - 152, 66, 16, '#fffdf5', INK, 3.5);
    fitText(ctx, 'ไซส์ M ถูกวางเป็น "ตัวล่อ" ให้ไซส์ L ดูคุ้มที่สุดทันที', W / 2, 775, 22, W - 180, INK);
  } else if (actIdx === 4) {
    // Plot Twist: Giant Popcorn Bucket wearing a Golden Crown on Stage!
    // Red curtains left & right
    ctx.fillStyle = '#b5342a';
    ctx.beginPath(); ctx.moveTo(0, 160); ctx.lineTo(135, 160); ctx.quadraticCurveTo(95, 480, 0, 760); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W, 160); ctx.lineTo(W - 135, 160); ctx.quadraticCurveTo(W - 95, 480, W, 760); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Spotlight glow
    circ(ctx, W / 2, 500, 215, 'rgba(255, 225, 86, 0.24)');

    // Crowned Popcorn King
    drawPopcornTub(ctx, W / 2, 725, 220, 275, 'KING', 'กำไรหลัก');
    // Golden Crown on top
    const cy = 415 + Math.sin(t * 4) * 5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 58, cy); ctx.lineTo(W / 2 - 72, cy - 58); ctx.lineTo(W / 2 - 24, cy - 28);
    ctx.lineTo(W / 2, cy - 72); ctx.lineTo(W / 2 + 24, cy - 28); ctx.lineTo(W / 2 + 72, cy - 58);
    ctx.lineTo(W / 2 + 58, cy); ctx.closePath();
    ctx.fillStyle = '#ffd147'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();

    rrect(ctx, 72, 756, W - 144, 78, 20, '#231d17', INK, 4);
    fitText(ctx, 'ธุรกิจขายป๊อปคอร์น... ที่มีหนังดังแถมให้ดู!', W / 2, 795, 25, W - 180, '#ffe156');
  } else {
    // Act 6: Split-Screen Takeaway (Loss Leader vs High-Margin Money Bag!)
    ctx.beginPath(); ctx.moveTo(W / 2, 185); ctx.lineTo(W / 2, 830); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();

    // Left: Loss Leader (Ticket Magnet)
    rrect(ctx, 48, 210, 286, 62, 16, '#6ca9c9', INK, 3.8);
    fitText(ctx, '1. Loss Leader', 191, 241, 25, 260, '#ffffff');
    // Cartoon Magnet
    ctx.beginPath(); ctx.arc(191, 430, 74, Math.PI, 0); ctx.lineWidth = 28; ctx.strokeStyle = '#d44937'; ctx.stroke();
    rrect(ctx, 103, 428, 28, 46, 4, '#d8dee6', INK, 3);
    rrect(ctx, 251, 428, 28, 46, 4, '#d8dee6', INK, 3);
    drawStickGuy(ctx, 191, 710, 0.9, 'point', t);
    fitText(ctx, 'ใช้ตั๋วหนังดึงคนเข้าร้าน', 191, 770, 22, 290, INK);

    // Right: High-Margin Add-on (Money Bag!)
    rrect(ctx, 386, 210, 286, 62, 16, '#1e845c', INK, 3.8);
    fitText(ctx, '2. High-Margin', 529, 241, 25, 260, '#ffffff');
    // Big Cartoon Money Bag
    circ(ctx, 529, 468, 86, '#e8b954', INK, 4.5);
    rrect(ctx, 496, 366, 66, 24, 8, '#c98e27', INK, 3.8);
    fitText(ctx, '฿', 529, 474, 72, 100, '#593703');
    drawStickGuy(ctx, 529, 710, 0.9, 'smirk', t);
    fitText(ctx, 'ทำกำไรก้อนโตจากของเสริม', 529, 770, 22, 290, '#186342');
  }

  // Iconic thick-black-outlined yellow/white narrative subtitle in lower third
  const chunks = actChunks[actIdx];
  let cur = chunks[chunks.length - 1];
  for (const ch of chunks) if (u >= ch.start && u <= ch.end) { cur = ch; break; }
  strokeFillText(ctx, cur.text, W / 2, 978, 36, W - 76, '#ffe156', '#18130e', 10);

  // Subtle bottom source/credit line
  fitText(ctx, 'อ้างอิง: โครงสร้างรายได้ธุรกิจโรงภาพยนตร์ (Box Office Split & Concession Margin)', W / 2, 1138, 15, W - 80, 'rgba(42,32,22,0.58)', 'center', 'normal');
}

function findAct(t) { for (let i = 0; i < 6; i++) if (t >= cuts[i] && t < cuts[i + 1]) return i; return 5; }

if (mode === 'preview') {
  for (let i = 0; i < 6; i++) {
    const tMid = cuts[i] + (cuts[i + 1] - cuts[i]) * 0.72;
    renderScene(c, i, 0.72, tMid);
    fs.writeFileSync(`${dir}act${i + 1}.png`, canvas.toBuffer('image/png'));
  }
  process.exit(0);
}

const totalFrames = Math.ceil(plan.duration * FPS);
const TRANS = 10;
async function main() {
  for (let f = 0; f < totalFrames; f++) {
    const t = f / FPS;
    const actIdx = findAct(t);
    const aStart = cuts[actIdx], aEnd = cuts[actIdx + 1];
    const u = clamp01((t - aStart) / Math.max(0.1, aEnd - aStart));
    const fCut = Math.round((t - aStart) * FPS);
    if (actIdx > 0 && fCut >= 0 && fCut < TRANS) {
      const a = easeInOutCubic(fCut / TRANS);
      renderScene(pc, actIdx - 1, 1.0, t);
      renderScene(c, actIdx, u, t);
      c.save(); c.globalAlpha = 1 - a; c.drawImage(prevCanvas, 0, 0); c.restore();
    } else {
      renderScene(c, actIdx, u, t);
    }
    const buf = canvas.data();
    if (!process.stdout.write(buf)) await new Promise(r => process.stdout.once('drain', r));
  }
}
main().catch(e => { console.error(e); process.exit(1); });
