const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const fs = require('fs');
const path = require('path');

const fontPath = fs.existsSync('noto-thai.ttf') ? 'noto-thai.ttf' : path.join(__dirname, '../assets/noto-thai.ttf');
GlobalFonts.registerFromPath(fontPath, 'Thai');

const epId = Number(process.argv[2] || 2);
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

const INK = '#16202c';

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
function fitText(ctx, text, x, y, maxSz, maxW, color, align = 'center', weight = 'bold') {
  ctx.textBaseline = 'middle'; ctx.textAlign = align; ctx.fillStyle = color;
  let sz = maxSz;
  do { ctx.font = `${weight} ${sz}px Thai, sans-serif`; if (ctx.measureText(text).width <= maxW) break; sz--; } while (sz > 12);
  ctx.fillText(text, x, y);
  return sz;
}

function buildChunks(s) {
  const parts = s.split(/\s*\|\s*/).map(x => x.trim()).filter(Boolean);
  const tot = parts.reduce((a, b) => a + b.length, 0) || 1;
  let acc = 0;
  return parts.map(text => { const st = acc / tot; acc += text.length; return { text, start: st, end: acc / tot }; });
}
const actChunks = captionsSrc.map(buildChunks);

function drawStar(ctx, cx, cy, r, col) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.35;
    const x = cx + Math.cos(ang) * rad, y = cy + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}

function drawNavyBg(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1e2f44');
  g.addColorStop(1, '#142030');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Subtle blueprint notebook grid
  ctx.strokeStyle = 'rgba(255,255,255,0.045)';
  ctx.lineWidth = 1.2;
  for (let x = 0; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

  // Decorative floating stars/sparkles
  const stars = [
    [68, 128, 18, '#e8ae42'], [652, 136, 20, '#d9633d'], [92, 412, 11, '#5ca8c9'],
    [640, 488, 14, '#e8ae42'], [622, 812, 16, '#d9633d'], [84, 650, 12, '#e8ae42'],
  ];
  stars.forEach(([sx, sy, sr, col], idx) => {
    ctx.save();
    ctx.translate(sx, sy + Math.sin(t * 1.4 + idx) * 5);
    ctx.rotate(t * 0.25 + idx);
    ctx.globalAlpha = 0.78;
    drawStar(ctx, 0, 0, sr, col);
    ctx.restore();
  });

  if (WATERMARK) {
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 20px Thai, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillText(WATERMARK, 34, 44);
  }
}

const TAPE_TITLES = [
  '4 ข้อสัญญาห้ามมองข้าม',
  'ข้อ 1 • ขอบเขต & แก้ฟรี',
  'ข้อ 2 • มัดจำ 30–50%',
  'ข้อ 3 • ลิขสิทธิ์ผลงาน',
  'ข้อ 4 • ภาษี 3% & 50 ทวิ',
  'สรุป 4 ข้อจำขึ้นใจ',
];

function drawTopTapeBanner(ctx, actIdx) {
  // Torn kraft-paper tape ribbon
  const bx = 136, by = 92, bw = 448, bh = 74;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(bx + 8, by); ctx.lineTo(bx + bw - 8, by);
  ctx.lineTo(bx + bw, by + 18); ctx.lineTo(bx + bw - 6, by + 37); ctx.lineTo(bx + bw, by + 56); ctx.lineTo(bx + bw - 8, by + bh);
  ctx.lineTo(bx + 8, by + bh); ctx.lineTo(bx, by + 56); ctx.lineTo(bx + 6, by + 37); ctx.lineTo(bx, by + 18);
  ctx.closePath();
  ctx.fillStyle = '#d9a44b'; ctx.fill();
  ctx.strokeStyle = '#996d22'; ctx.lineWidth = 2.5; ctx.stroke();
  fitText(ctx, TAPE_TITLES[actIdx], W / 2, by + bh / 2 + 1, 32, bw - 38, '#172230');

  // Tiny white disclaimer pill below banner
  rrect(ctx, 186, 180, 348, 30, 15, '#f2f5f9');
  fitText(ctx, 'ข้อมูลทั่วไป ไม่ใช่คำปรึกษากฎหมายเฉพาะบุคคล', W / 2, 195, 14, 328, '#28384a');
  ctx.restore();
}

// White-outlined Sticker Chibi Mentor at bottom-left
function drawStickerMentor(ctx, cx, footY, t, talk, pose = 'think') {
  const bob = Math.sin(t * 3.0) * 3;
  const y = footY - 190 + bob;
  ctx.save();
  // White sticker aura halo (simulated cleanly with crisp wider strokes underneath)
  const drawBody = (isSticker) => {
    const sw = isSticker ? 13 : 3.2;
    const sc = isSticker ? '#ffffff' : INK;
    // Trousers / legs
    rrect(ctx, cx - 32, footY - 112, 26, 108, 10, '#2a303a', sc, sw);
    rrect(ctx, cx + 6, footY - 112, 26, 108, 10, '#2a303a', sc, sw);
    // Shoes
    rrect(ctx, cx - 38, footY - 18, 34, 18, 8, '#1b1f26', sc, sw);
    rrect(ctx, cx + 4, footY - 18, 34, 18, 8, '#1b1f26', sc, sw);
    // White button-up shirt torso
    rrect(ctx, cx - 42, y + 36, 84, 96, 18, '#ffffff', sc, sw);
    // Belt
    rrect(ctx, cx - 42, y + 122, 84, 12, 4, '#242933', sc, isSticker ? sw : 2);
    // Left arm
    rrect(ctx, cx - 60, y + 44, 22, 74, 11, '#ffffff', sc, sw);
    // Right arm depending on pose
    ctx.save();
    if (pose === 'eureka') {
      ctx.translate(cx + 46, y + 46); ctx.rotate(-2.45 + Math.sin(t * 5) * 0.08);
      rrect(ctx, -10, 0, 22, 68, 11, '#ffffff', sc, sw);
      circ(ctx, 1, 70, 11, '#f8d7be', sc, sw);
    } else if (pose === 'present') {
      ctx.translate(cx + 46, y + 54); ctx.rotate(-0.85 + Math.sin(t * 4) * 0.08);
      rrect(ctx, -10, 0, 22, 72, 11, '#ffffff', sc, sw);
      circ(ctx, 1, 74, 11, '#f8d7be', sc, sw);
    } else {
      ctx.translate(cx + 38, y + 46); ctx.rotate(0.42);
      rrect(ctx, -10, 0, 22, 66, 11, '#ffffff', sc, sw);
      circ(ctx, 1, 66, 11, '#f8d7be', sc, sw);
    }
    ctx.restore();
    // Hair back + head
    circ(ctx, cx, y - 16, 56, '#232429', sc, sw);
    circ(ctx, cx, y - 6, 48, '#f8d7be', sc, sw);
    // Hair bangs
    ctx.beginPath();
    ctx.arc(cx, y - 18, 50, Math.PI * 1.02, Math.PI * 1.98);
    ctx.quadraticCurveTo(cx + 22, y - 16, cx + 6, y - 34);
    ctx.quadraticCurveTo(cx - 12, y - 12, cx - 50, y - 18);
    ctx.closePath();
    ctx.fillStyle = '#232429'; ctx.fill(); ctx.strokeStyle = sc; ctx.lineWidth = isSticker ? sw : 2.5; ctx.stroke();
  };

  drawBody(true);
  drawBody(false);

  // Facial features
  const blink = (t % 3.6) > 3.45;
  if (blink) {
    ctx.beginPath(); ctx.moveTo(cx - 22, y - 4); ctx.lineTo(cx - 10, y - 4);
    ctx.moveTo(cx + 10, y - 4); ctx.lineTo(cx + 22, y - 4);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  } else {
    circ(ctx, cx - 16, y - 4, 4.5, INK);
    circ(ctx, cx + 16, y - 4, 4.5, INK);
  }
  // Eyebrows
  ctx.beginPath();
  ctx.moveTo(cx - 24, y - 16); ctx.lineTo(cx - 8, y - 18);
  ctx.moveTo(cx + 8, y - 18); ctx.lineTo(cx + 24, y - 16);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
  // Mouth (smooth lip sync)
  const mo = 2 + talk * 8;
  ctx.beginPath(); ctx.ellipse(cx, y + 16, 7.5, mo, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#c8503c'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();

  // Lightbulb when eureka pose
  if (pose === 'eureka') {
    const bx = cx + 82, by = y - 54 + Math.sin(t * 5) * 4;
    circ(ctx, bx, by, 20, '#ffe47a', INK, 2.5);
    rrect(ctx, bx - 7, by + 16, 14, 9, 3, '#9aa8b8', INK, 2);
    ctx.strokeStyle = '#ffe47a'; ctx.lineWidth = 3;
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI * 0.9 + k * 0.45;
      ctx.beginPath(); ctx.moveTo(bx + Math.cos(a) * 26, by + Math.sin(a) * 26);
      ctx.lineTo(bx + Math.cos(a) * 34, by + Math.sin(a) * 34); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawStickerCard(ctx, cx, cy, w, h, rot, drawInner) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  // Crisp white die-cut sticker border + subtle shadow
  rrect(ctx, -w / 2 + 6, -h / 2 + 10, w, h, 26, 'rgba(0,0,0,0.28)');
  rrect(ctx, -w / 2 - 7, -h / 2 - 7, w + 14, h + 14, 30, '#ffffff');
  rrect(ctx, -w / 2, -h / 2, w, h, 24, '#f8fafc', INK, 3);
  drawInner(ctx, w, h);
  ctx.restore();
}

function drawStageProp(ctx, actIdx, u, t) {
  const pop = easeOutBack(u / 0.28);
  const s = 0.84 + 0.16 * pop;
  const cx = 420, cy = 530;

  ctx.save();
  ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);

  if (actIdx === 0) {
    // Contract paper with 4 golden alert badges
    drawStickerCard(ctx, cx, cy, 430, 440, -0.025, (ctx, w, h) => {
      rrect(ctx, -w / 2, -h / 2, w, 64, [24, 24, 0, 0], '#243a54');
      fitText(ctx, 'สัญญาจ้างงานฟรีแลนซ์', 0, -h / 2 + 33, 25, w - 36, '#ffffff');
      const labels = ['1. ขอบเขตงาน & จำนวนแก้', '2. เงินมัดจำ & งวดจ่าย', '3. ลิขสิทธิ์ผลงาน', '4. ภาษี 3% & ใบ 50 ทวิ'];
      labels.forEach((lbl, i) => {
        const ry = -112 + i * 74;
        rrect(ctx, -182, ry, 364, 56, 14, i % 2 === 0 ? '#eef4fa' : '#fdf2dc', '#c9d7e6', 2);
        circ(ctx, -152, ry + 28, 14, '#d9633d');
        fitText(ctx, '!', -152, ry + 29, 20, 20, '#ffffff');
        fitText(ctx, lbl, -124, ry + 29, 21, 290, INK, 'left');
      });
    });
  } else if (actIdx === 1) {
    // Scope & Revisions card
    drawStickerCard(ctx, cx, cy, 430, 420, 0.02, (ctx, w, h) => {
      rrect(ctx, -w / 2, -h / 2, w, 62, [24, 24, 0, 0], '#2a7da0');
      fitText(ctx, 'ขอบเขตงาน (Scope of Work)', 0, -h / 2 + 32, 23, w - 36, '#ffffff');
      fitText(ctx, '✓ ระบุไฟล์ส่งมอบให้ชัดเจน', -176, -96, 22, 350, '#186342', 'left');
      rrect(ctx, -180, -56, 360, 88, 16, '#e2f2f8', '#2a7da0', 2);
      fitText(ctx, 'แก้ฟรีได้สูงสุด', 0, -30, 18, 320, '#2a7da0');
      fitText(ctx, '2 – 3 ครั้งเท่านั้น', 0, 6, 32, 320, INK);
      rrect(ctx, -180, 56, 360, 64, 16, '#fbe8e4', '#cc4a37', 2);
      fitText(ctx, 'เกินกำหนด = คิดค่าแก้เพิ่มชัดเจน', 0, 88, 21, 330, '#cc4a37');
      // Red editorial stamp
      ctx.save(); ctx.translate(102, 152); ctx.rotate(-0.1);
      rrect(ctx, -84, -22, 168, 44, 10, '#ffffff', '#cc4a37', 3);
      fitText(ctx, 'กันงานงอก!', 0, 1, 22, 150, '#cc4a37');
      ctx.restore();
    });
  } else if (actIdx === 2) {
    // Golden Balance Scale
    const tilt = Math.sin(t * 2.4) * 0.08;
    ctx.save(); ctx.translate(cx, cy - 20);
    // Scale pillar
    rrect(ctx, -12, -120, 24, 260, 8, '#e3aa42', INK, 3);
    rrect(ctx, -84, 130, 168, 26, 12, '#e3aa42', INK, 3);
    // Beam
    ctx.save(); ctx.translate(0, -108); ctx.rotate(tilt);
    rrect(ctx, -172, -10, 344, 20, 10, '#f2c15a', INK, 3);
    // Left pan: Deposit 30-50%
    ctx.beginPath(); ctx.moveTo(-148, 10); ctx.lineTo(-188, 118); ctx.moveTo(-148, 10); ctx.lineTo(-108, 118);
    ctx.strokeStyle = '#f2c15a'; ctx.lineWidth = 4; ctx.stroke();
    rrect(ctx, -214, 114, 132, 68, 18, '#1e845c', '#ffffff', 4);
    fitText(ctx, 'มัดจำ', -148, 134, 19, 116, '#d9faeb');
    fitText(ctx, '30–50%', -148, 162, 26, 116, '#ffffff');
    // Right pan: Start work
    ctx.beginPath(); ctx.moveTo(148, 10); ctx.lineTo(108, 118); ctx.moveTo(148, 10); ctx.lineTo(188, 118);
    ctx.stroke();
    rrect(ctx, 82, 114, 132, 68, 18, '#2a7da0', '#ffffff', 4);
    fitText(ctx, 'เริ่มลงมือ', 148, 136, 19, 116, '#dcf2fa');
    fitText(ctx, 'ทำงาน', 148, 162, 24, 116, '#ffffff');
    ctx.restore();
    // Bottom Kill Fee badge
    rrect(ctx, -206, 178, 412, 66, 18, '#fdf1dc', '#d9a44b', 3);
    fitText(ctx, '+ ระบุวันจ่ายหลังส่ง & ค่ายกเลิกกลางคัน', 0, 211, 20, 386, '#7a4b06');
    ctx.restore();
  } else if (actIdx === 3) {
    // Copyright Lock Card
    drawStickerCard(ctx, cx, cy, 430, 420, -0.02, (ctx, w, h) => {
      rrect(ctx, -w / 2, -h / 2, w, 62, [24, 24, 0, 0], '#1e845c');
      fitText(ctx, '© ลิขสิทธิ์ผลงาน', 0, -h / 2 + 32, 25, w - 36, '#ffffff');
      // Big golden padlock
      ctx.beginPath(); ctx.arc(0, -68, 34, Math.PI, 0); ctx.strokeStyle = '#243a54'; ctx.lineWidth = 10; ctx.stroke();
      rrect(ctx, -50, -66, 100, 82, 16, '#e8ae42', INK, 3);
      circ(ctx, 0, -28, 11, INK);
      rrect(ctx, -176, 42, 352, 76, 16, '#dff3ea', '#1e845c', 2.5);
      fitText(ctx, 'โอนสิทธิใช้งานเมื่อจ่ายครบ 100%', 0, 80, 22, 332, '#125c3e');
      rrect(ctx, -176, 134, 352, 54, 14, '#eef4fa');
      fitText(ctx, 'ไฟล์ต้นฉบับ (Source File) = ตกลงแยกต่างหาก', 0, 161, 17, 332, '#243a54');
    });
  } else if (actIdx === 4) {
    // 50 Tawi & 3% Tax Sticker Card
    drawStickerCard(ctx, cx, cy, 430, 430, 0.025, (ctx, w, h) => {
      rrect(ctx, -w / 2, -h / 2, w, 62, [24, 24, 0, 0], '#243a54');
      fitText(ctx, 'ใบ 50 ทวิ • ภาษีหัก ณ ที่จ่าย', 0, -h / 2 + 32, 23, w - 36, '#ffffff');
      rrect(ctx, -174, -120, 348, 86, 18, '#fdf1dc', '#d98a1c', 2.5);
      fitText(ctx, 'รับงานบริษัท มักถูกหักล่วงหน้า', 0, -96, 18, 320, '#8f5205');
      fitText(ctx, 'หัก ณ ที่จ่าย 3%', 0, -60, 32, 320, '#c84b2c');
      fitText(ctx, '1. ระบุราคาชัด: รวม หรือ แยกภาษี', -170, 4, 21, 344, INK, 'left');
      fitText(ctx, '2. ขอใบ 50 ทวิเก็บไว้ทุกครั้ง', -170, 52, 21, 344, INK, 'left');
      rrect(ctx, -174, 98, 348, 74, 16, '#dff3ea', '#1e845c', 2.5);
      fitText(ctx, 'ใช้ยื่น ภ.ง.ด. 90 ต้นปีเพื่อขอคืนภาษีได้!', 0, 135, 20, 326, '#125c3e');
    });
  } else {
    // Final 4-point checklist
    drawStickerCard(ctx, cx, cy, 430, 430, -0.015, (ctx, w, h) => {
      rrect(ctx, -w / 2, -h / 2, w, 62, [24, 24, 0, 0], '#d9633d');
      fitText(ctx, 'เช็กลิสต์ก่อนเซ็นสัญญา', 0, -h / 2 + 32, 25, w - 36, '#ffffff');
      const rows = ['✓ ขอบเขตงาน & จำนวนแก้ชัด', '✓ เก็บมัดจำ 30–50% ก่อนเริ่ม', '✓ ลิขสิทธิ์โอนเมื่อจ่ายครบ', '✓ เคลียร์ภาษี 3% & เก็บ 50 ทวิ'];
      rows.forEach((r, idx) => {
        const ry = -114 + idx * 76;
        rrect(ctx, -182, ry, 364, 58, 16, '#dff3ea', '#1e845c', 2.2);
        fitText(ctx, r, -162, ry + 29, 21, 330, '#125c3e', 'left');
      });
    });
  }
  ctx.restore();
}

function drawStickerCaptions(ctx, actIdx, u) {
  const chunks = actChunks[actIdx];
  let cur = chunks[chunks.length - 1];
  for (const ch of chunks) if (u >= ch.start && u <= ch.end) { cur = ch; break; }
  // Floating sticker pill at bottom-right/center beside mentor
  const bx = 252, by = 964, bw = 434, bh = 112;
  rrect(ctx, bx + 4, by + 6, bw, bh, 22, 'rgba(0,0,0,0.32)');
  rrect(ctx, bx, by, bw, bh, 22, '#c85035', '#ffffff', 4);
  fitText(ctx, cur.text, bx + bw / 2, by + bh / 2, 26, bw - 36, '#ffffff', 'center', 'bold');
}

const POSES = ['think', 'eureka', 'present', 'eureka', 'think', 'present'];

function renderScene(ctx, actIdx, u, t, talk) {
  drawNavyBg(ctx, t);
  drawTopTapeBanner(ctx, actIdx);
  drawStageProp(ctx, actIdx, u, t);
  drawStickerMentor(ctx, 134, 1142, t, talk, POSES[actIdx]);
  drawStickerCaptions(ctx, actIdx, u);
}

function findAct(t) { for (let i = 0; i < 6; i++) if (t >= cuts[i] && t < cuts[i + 1]) return i; return 5; }

if (mode === 'preview') {
  for (let i = 0; i < 6; i++) {
    const tMid = 1.2 + i * 1.1; // ensure eyes open in static hero preview
    renderScene(c, i, 0.72, tMid, 0.4);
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
