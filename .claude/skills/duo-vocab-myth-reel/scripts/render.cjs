const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const fs = require('fs');
const path = require('path');

const fontPath = fs.existsSync('noto-thai.ttf') ? 'noto-thai.ttf' : path.join(__dirname, '../assets/noto-thai.ttf');
GlobalFonts.registerFromPath(fontPath, 'Thai');

const epId = Number(process.argv[2] || 1);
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

const INK = '#2b241f';
const FLOOR_Y = 855;

function rrect(ctx, x, y, w, h, r, fill, stroke = null, lw = 3) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function circ(ctx, x, y, r, fill, stroke = null, lw = 3) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function ell(ctx, x, y, rx, ry, fill, stroke = null, lw = 3) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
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

const thSeg = new Intl.Segmenter('th', { granularity: 'word' });
function buildChunks(s) {
  const parts = s.split(/\s*\|\s*/).map(x => x.trim()).filter(Boolean);
  const tot = parts.reduce((a, b) => a + b.length, 0) || 1;
  let acc = 0;
  return parts.map(text => { const st = acc / tot; acc += text.length; return { text, start: st, end: acc / tot }; });
}
const actChunks = captionsSrc.map(buildChunks);

function drawPastelBg(ctx, t) {
  ctx.fillStyle = '#fdf8ef';
  ctx.fillRect(0, 0, W, FLOOR_Y);

  // Soft pastel polka dots (peach, mint, blush, butter)
  const dotColors = ['#f6d8c3', '#d6eadf', '#f4d3d9', '#f7e6b7'];
  let idx = 0;
  for (let row = 0; row < 10; row++) {
    for (let col = 0; col < 8; col++) {
      const dx = (row % 2 ? 48 : 12) + col * 96;
      const dy = 54 + row * 82 + Math.sin(t * 0.6 + idx) * 2.5;
      circ(ctx, dx, dy, 10, dotColors[idx % dotColors.length]);
      idx++;
    }
  }

  // Warm sand-taupe floor
  ctx.fillStyle = '#ddd3c0';
  ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);

  // Sketchy ground line
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  for (let x = 0; x <= W; x += 24) {
    ctx.lineTo(x, FLOOR_Y + Math.sin(x * 0.04) * 1.4);
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  if (WATERMARK) {
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 20px Thai, sans-serif';
    ctx.fillStyle = 'rgba(43,36,31,0.42)';
    ctx.fillText(WATERMARK, 34, 44);
  }
}

function drawMascotBear(ctx, cx, footY, t, talk, mood = 'happy') {
  const bob = Math.sin(t * 3.8) * 3.5;
  const y = footY - 110 + bob;
  ctx.save();
  // Shadow
  ell(ctx, cx, footY + 3, 52, 10, 'rgba(43,36,31,0.14)');
  // Legs
  rrect(ctx, cx - 26, footY - 38, 18, 38, 8, '#4a3a31', INK, 3);
  rrect(ctx, cx + 8, footY - 38, 18, 38, 8, '#4a3a31', INK, 3);
  // Body + cute Lanna woven vest
  ell(ctx, cx, y + 34, 46, 54, '#5a463a', INK, 3.2);
  // Vest lapels
  rrect(ctx, cx - 32, y + 2, 64, 58, 18, '#c85a32', INK, 2.8);
  rrect(ctx, cx - 14, y + 4, 28, 54, 8, '#f7ecd8');
  // Arms
  const wave = mood === 'explain' ? Math.sin(t * 7) * 0.3 : Math.sin(t * 3) * 0.08;
  ctx.save(); ctx.translate(cx - 42, y + 18); ctx.rotate(-0.2 + wave);
  ell(ctx, -6, 18, 12, 24, '#5a463a', INK, 3); ctx.restore();
  ctx.save(); ctx.translate(cx + 42, y + 18); ctx.rotate(0.2 - wave);
  ell(ctx, 6, 18, 12, 24, '#5a463a', INK, 3); ctx.restore();
  // Ears
  circ(ctx, cx - 38, y - 62, 17, '#5a463a', INK, 3.2);
  circ(ctx, cx + 38, y - 62, 17, '#5a463a', INK, 3.2);
  circ(ctx, cx - 38, y - 62, 8, '#e8b99d');
  circ(ctx, cx + 38, y - 62, 8, '#e8b99d');
  // Head
  ell(ctx, cx, y - 34, 52, 46, '#5a463a', INK, 3.2);
  // Muzzle
  ell(ctx, cx, y - 22, 22, 16, '#f6e7d2');
  // Eyes (blink every ~3.4s)
  const blink = (t % 3.4) > 3.25;
  if (blink) {
    ctx.beginPath();
    ctx.moveTo(cx - 24, y - 38); ctx.lineTo(cx - 12, y - 38);
    ctx.moveTo(cx + 12, y - 38); ctx.lineTo(cx + 24, y - 38);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
  } else {
    circ(ctx, cx - 18, y - 38, 5, '#ffffff'); circ(ctx, cx - 17, y - 38, 2.5, INK);
    circ(ctx, cx + 18, y - 38, 5, '#ffffff'); circ(ctx, cx + 17, y - 38, 2.5, INK);
  }
  // Blush
  ell(ctx, cx - 30, y - 26, 8, 5, 'rgba(235,125,110,0.55)');
  ell(ctx, cx + 30, y - 26, 8, 5, 'rgba(235,125,110,0.55)');
  // Nose & lip-synced mouth
  circ(ctx, cx, y - 28, 4.5, INK);
  const mOpen = 2 + talk * 9;
  ell(ctx, cx, y - 16, 7, mOpen, '#d1512d', INK, 2);
  ctx.restore();
}

function drawMascotCat(ctx, cx, footY, t, talk, mood = 'confused') {
  const bob = Math.sin(t * 3.8 + 1.1) * 3.5;
  const y = footY - 110 + bob;
  ctx.save();
  ell(ctx, cx, footY + 3, 52, 10, 'rgba(43,36,31,0.14)');
  // Legs
  rrect(ctx, cx - 24, footY - 38, 17, 38, 8, '#ffffff', INK, 3);
  rrect(ctx, cx + 7, footY - 38, 17, 38, 8, '#ffffff', INK, 3);
  // Body + city vest
  ell(ctx, cx, y + 34, 44, 52, '#ffffff', INK, 3.2);
  rrect(ctx, cx - 30, y + 4, 60, 54, 16, '#343b46', INK, 2.8);
  rrect(ctx, cx - 12, y + 6, 24, 50, 6, '#ffffff');
  // Tie
  ctx.beginPath(); ctx.moveTo(cx, y + 10); ctx.lineTo(cx - 5, y + 36); ctx.lineTo(cx, y + 44); ctx.lineTo(cx + 5, y + 36); ctx.closePath();
  ctx.fillStyle = '#3b82a6'; ctx.fill();
  // Arms
  const lift = mood === 'eureka' ? -0.55 : (mood === 'shock' ? -0.8 : 0.12);
  ctx.save(); ctx.translate(cx - 40, y + 18); ctx.rotate(lift);
  ell(ctx, -6, 18, 11, 22, '#ffffff', INK, 3); ctx.restore();
  ctx.save(); ctx.translate(cx + 40, y + 18); ctx.rotate(-lift);
  ell(ctx, 6, 18, 11, 22, '#ffffff', INK, 3); ctx.restore();
  // Cat ears
  ctx.beginPath(); ctx.moveTo(cx - 40, y - 56); ctx.lineTo(cx - 32, y - 88); ctx.lineTo(cx - 10, y - 68); ctx.closePath();
  ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.2; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 40, y - 56); ctx.lineTo(cx + 32, y - 88); ctx.lineTo(cx + 10, y - 68); ctx.closePath();
  ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.stroke();
  // Head
  ell(ctx, cx, y - 34, 50, 44, '#ffffff', INK, 3.2);
  // Whiskers
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 46, y - 28); ctx.lineTo(cx - 32, y - 26);
  ctx.moveTo(cx - 46, y - 19); ctx.lineTo(cx - 32, y - 20);
  ctx.moveTo(cx + 46, y - 28); ctx.lineTo(cx + 32, y - 26);
  ctx.moveTo(cx + 46, y - 19); ctx.lineTo(cx + 32, y - 20);
  ctx.stroke();
  // Eyes
  if (mood === 'eureka') {
    ctx.beginPath();
    ctx.arc(cx - 17, y - 36, 7, Math.PI, 0);
    ctx.arc(cx + 17, y - 36, 7, Math.PI, 0);
    ctx.strokeStyle = INK; ctx.lineWidth = 3.2; ctx.stroke();
  } else if (mood === 'shock') {
    circ(ctx, cx - 17, y - 38, 8, '#ffffff', INK, 2.8); circ(ctx, cx - 17, y - 38, 3, INK);
    circ(ctx, cx + 17, y - 38, 8, '#ffffff', INK, 2.8); circ(ctx, cx + 17, y - 38, 3, INK);
  } else {
    circ(ctx, cx - 17, y - 38, 4.5, INK);
    circ(ctx, cx + 17, y - 38, 4.5, INK);
  }
  ell(ctx, cx - 28, y - 24, 8, 5, 'rgba(242,140,140,0.45)');
  ell(ctx, cx + 28, y - 24, 8, 5, 'rgba(242,140,140,0.45)');
  // Mouth
  if (mood === 'shock') {
    ell(ctx, cx, y - 18, 7, 9, '#d1512d', INK, 2.2);
  } else if (mood === 'eureka') {
    ctx.beginPath(); ctx.arc(cx, y - 22, 8, 0.1 * Math.PI, 0.9 * Math.PI); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(cx - 7, y - 18); ctx.lineTo(cx + 7, y - 18); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
    // Sweatdrop
    ctx.beginPath(); ctx.moveTo(cx + 42, y - 62); ctx.quadraticCurveTo(cx + 50, y - 48, cx + 42, y - 44); ctx.quadraticCurveTo(cx + 34, y - 48, cx + 42, y - 62);
    ctx.fillStyle = '#7ec8e3'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore();
}

function drawSpeechBubble(ctx, x, y, w, h, text, tailDir = 'left', bg = '#ffffff', textCol = INK) {
  rrect(ctx, x, y, w, h, 22, bg, INK, 3);
  ctx.beginPath();
  if (tailDir === 'left') {
    ctx.moveTo(x + 36, y + h); ctx.lineTo(x + 24, y + h + 18); ctx.lineTo(x + 56, y + h);
  } else {
    ctx.moveTo(x + w - 56, y + h); ctx.lineTo(x + w - 24, y + h + 18); ctx.lineTo(x + w - 36, y + h);
  }
  ctx.closePath(); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  // Cover seam
  ctx.fillStyle = bg;
  ctx.fillRect(tailDir === 'left' ? x + 36 : x + w - 56, y + h - 3, 20, 6);
  fitText(ctx, text, x + w / 2, y + h / 2, 23, w - 28, textCol);
}

function drawThoughtBubble(ctx, cx, cy, w, h, line1, line2, accent = '#d1512d') {
  ell(ctx, cx, cy, w / 2, h / 2, '#ffffff', INK, 3);
  circ(ctx, cx + 22, cy + h / 2 + 16, 10, '#ffffff', INK, 2.5);
  circ(ctx, cx + 34, cy + h / 2 + 34, 6, '#ffffff', INK, 2.2);
  fitText(ctx, line1, cx, cy - 14, 20, w - 38, '#7a6f66', 'center', 'bold');
  fitText(ctx, line2, cx, cy + 16, 24, w - 38, accent, 'center', 'bold');
}

const WORDS = [
  null,
  { num: 1, word: 'ลำแต๊ ๆ', say: 'ลำแต๊ ๆ เจ้า!', wrong1: 'คนกรุงนึกว่า...', wrong2: 'ลำบากเหรอ?!', meaning: 'อร่อยมาก!', prop: 'bowl' },
  { num: 2, word: 'ปิ๊กบ้าน', say: 'ปิ๊กบ้านกัน!', wrong1: 'คนกรุงนึกว่า...', wrong2: 'ปิกนิกที่บ้าน?', meaning: 'กลับบ้าน', prop: 'house' },
  { num: 3, word: 'ขี้จุ๊', say: 'อย่ามาขี้จุ๊!', wrong1: 'คนกรุงนึกว่า...', wrong2: 'ขี้จูบเหรอ?!', meaning: 'ขี้โม้ / โกหก', prop: 'lie' },
  { num: 4, word: 'บ่หัน', say: 'บ่หันเลย!', wrong1: 'คนกรุงนึกว่า...', wrong2: 'งอนไม่หันมา?', meaning: 'มองไม่เห็น', prop: 'glasses' },
  { num: 5, word: 'อู้กัน', say: 'ไปอู้กันในห้อง!', wrong1: 'คนกรุงช็อก...', wrong2: 'ชวนอู้งาน?!', meaning: 'คุยกัน / พูดกัน', prop: 'office' },
];

function drawProp(ctx, prop, cx, footY, t) {
  ctx.save();
  if (prop === 'bowl') {
    // Steaming Khao Soi bowl
    ctx.beginPath(); ctx.arc(cx, footY - 38, 42, 0, Math.PI); ctx.closePath();
    ctx.fillStyle = '#d96b38'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ell(ctx, cx, footY - 38, 42, 12, '#f5c058', INK, 3);
    rrect(ctx, cx - 22, footY - 6, 44, 8, 4, '#a64a22', INK, 2.5);
    // Steam curls
    ctx.strokeStyle = 'rgba(130,115,100,0.65)'; ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      const sx = cx + i * 16;
      const sy = footY - 62 - ((t * 22 + i * 8) % 24);
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + 6, sy - 10, sx - 2, sy - 20); ctx.stroke();
    }
  } else if (prop === 'house') {
    rrect(ctx, cx - 44, footY - 68, 88, 68, 8, '#f5e4c3', INK, 3);
    ctx.beginPath(); ctx.moveTo(cx - 56, footY - 66); ctx.lineTo(cx, footY - 114); ctx.lineTo(cx + 56, footY - 66); ctx.closePath();
    ctx.fillStyle = '#c85a32'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    rrect(ctx, cx - 14, footY - 40, 28, 40, 6, '#8f5d38', INK, 2.5);
  } else if (prop === 'lie') {
    // Megaphone / chat bubble "โม้!"
    rrect(ctx, cx - 48, footY - 76, 96, 60, 18, '#fbe3cf', INK, 3);
    fitText(ctx, 'โม้เว่อร์!', cx, footY - 46, 20, 84, '#c84b2c');
  } else if (prop === 'glasses') {
    circ(ctx, cx - 24, footY - 46, 22, '#e2f4fa', INK, 3.5);
    circ(ctx, cx + 24, footY - 46, 22, '#e2f4fa', INK, 3.5);
    ctx.beginPath(); ctx.moveTo(cx - 2, footY - 46); ctx.lineTo(cx + 2, footY - 46); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke();
    fitText(ctx, '?', cx, footY - 86, 30, 40, '#c84b2c');
  } else if (prop === 'office') {
    rrect(ctx, cx - 56, footY - 56, 112, 56, 10, '#c79b6b', INK, 3);
    rrect(ctx, cx - 26, footY - 86, 52, 32, 6, '#e7eef4', INK, 2.8);
    rrect(ctx, cx - 32, footY - 56, 64, 7, 3, '#7d8a96', INK, 2);
  }
  ctx.restore();
}

function drawFloorCaption(ctx, actIdx, u) {
  const chunks = actChunks[actIdx];
  let cur = chunks[chunks.length - 1];
  for (const ch of chunks) if (u >= ch.start && u <= ch.end) { cur = ch; break; }
  // Highlight reveal text in burnt orange
  const isHighlight = cur.text.includes('ที่จริง') || cur.text.includes('5 คำเหนือ') || cur.text.includes('สะดุ้ง');
  fitText(ctx, cur.text, W / 2, 958, 34, W - 76, isHighlight ? '#c84b2c' : INK, 'center', 'bold');
}

function renderScene(ctx, actIdx, u, t, talk) {
  drawPastelBg(ctx, t);

  if (actIdx === 0) {
    // INTRO HOOK
    const s = easeOutBack(u / 0.35);
    ctx.save(); ctx.translate(W / 2, 236); ctx.scale(0.85 + 0.15 * s, 0.85 + 0.15 * s);
    fitText(ctx, '5 คำเหนือ', 0, -48, 62, W - 80, '#d1512d');
    fitText(ctx, 'ที่คนกรุงแปลผิดเกือบทุกคำ', 0, 20, 40, W - 80, INK);
    rrect(ctx, -200, 62, 400, 48, 24, '#fbe3cf', INK, 2.8);
    fitText(ctx, 'คำสุดท้ายทำสะดุ้งทั้งออฟฟิศ!', 0, 86, 22, 370, '#a63619');
    ctx.restore();

    // Big red-brown dictionary book in center
    rrect(ctx, W / 2 - 96, FLOOR_Y - 196, 192, 196, 16, '#b5462a', INK, 3.5);
    rrect(ctx, W / 2 - 80, FLOOR_Y - 180, 160, 164, 10, '#c85535', '#f7e6c4', 2);
    fitText(ctx, 'พจนานุกรม', W / 2, FLOOR_Y - 122, 28, 146, '#fff8eb');
    fitText(ctx, 'คำเมืองเหนือ', W / 2, FLOOR_Y - 82, 26, 146, '#ffe08a');

    drawMascotBear(ctx, 152, FLOOR_Y, t, talk, 'explain');
    drawMascotCat(ctx, 568, FLOOR_Y, t, 0, 'confused');
  } else {
    const w = WORDS[actIdx];
    const pop = easeOutBack(u / 0.22);
    const revealed = u >= 0.48;
    const revE = easeOutBack((u - 0.48) / 0.22);

    // Top-left counter pill
    rrect(ctx, 42, 118, 178, 44, 22, '#ffffff', INK, 2.8);
    circ(ctx, 66, 140, 7, '#d1512d');
    fitText(ctx, `คำที่ ${w.num} / 5`, 136, 141, 21, 120, INK);

    // Hero white word card
    ctx.save(); ctx.translate(W / 2, 260); ctx.scale(0.88 + 0.12 * pop, 0.88 + 0.12 * pop);
    rrect(ctx, -196, -72, 392, 144, 28, '#ffffff', INK, 3.8);
    fitText(ctx, `คำที่ ${w.num} • ภาษาเหนือ`, 0, -40, 19, 340, '#8a7c70');
    fitText(ctx, w.word, 0, 18, 56, 350, INK);
    ctx.restore();

    // Reveal green pill
    if (revealed) {
      ctx.save(); ctx.translate(W / 2, 382); ctx.scale(0.8 + 0.2 * revE, 0.8 + 0.2 * revE);
      rrect(ctx, -230, -34, 460, 68, 34, '#dcf4e7', '#268058', 3.2);
      fitText(ctx, `✓ แปลว่า ${w.meaning}`, 0, 1, 28, 420, '#186342');
      ctx.restore();
    }

    // Left speech bubble from Northern mascot
    drawSpeechBubble(ctx, 46, 476, 256, 74, w.say, 'left', '#ffffff', INK);

    // Right thought bubble (funny misunderstanding) OR eureka bubble
    if (!revealed) {
      drawThoughtBubble(ctx, 514, 522, 274, 128, w.wrong1, w.wrong2, '#d1512d');
    } else {
      drawSpeechBubble(ctx, 412, 476, 260, 74, 'อ๋อ! แบบนี้นี่เอง!', 'right', '#fff7dc', '#186342');
    }

    // Center custom prop
    drawProp(ctx, w.prop, W / 2, FLOOR_Y, t);

    // Mascots
    drawMascotBear(ctx, 168, FLOOR_Y, t, talk, revealed ? 'explain' : 'happy');
    drawMascotCat(ctx, 552, FLOOR_Y, t, 0, revealed ? 'eureka' : (w.num === 5 ? 'shock' : 'confused'));
  }

  drawFloorCaption(ctx, actIdx, u);
}

function findAct(t) { for (let i = 0; i < 6; i++) if (t >= cuts[i] && t < cuts[i + 1]) return i; return 5; }

if (mode === 'preview') {
  for (let i = 0; i < 6; i++) {
    const frac = i === 0 ? 0.65 : 0.72;
    const tMid = cuts[i] + (cuts[i + 1] - cuts[i]) * frac;
    renderScene(c, i, frac, tMid, 0.5);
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
    const talk = env[f] || 0;
    const fCut = Math.round((t - aStart) * FPS);
    if (actIdx > 0 && fCut >= 0 && fCut < TRANS) {
      const a = easeInOutCubic(fCut / TRANS);
      renderScene(pc, actIdx - 1, 1.0, t, talk);
      renderScene(c, actIdx, u, t, talk);
      c.save(); c.globalAlpha = 1 - a; c.drawImage(prevCanvas, 0, 0); c.restore();
    } else {
      renderScene(c, actIdx, u, t, talk);
    }
    const buf = canvas.data();
    if (!process.stdout.write(buf)) await new Promise(r => process.stdout.once('drain', r));
  }
}
main().catch(e => { console.error(e); process.exit(1); });
