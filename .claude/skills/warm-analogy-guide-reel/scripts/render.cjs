#!/usr/bin/env node
'use strict';
/**
 * 09. warm-analogy-guide-reel
 * Warm Editorial Paper (#f9f1de) + Terracotta Accents + Illustrated Physical Analogies + Real Licensed Product Photo Cards
 */
const fs = require('fs');
const path = require('path');
const kit = require(path.resolve(__dirname, 'canvas_kit.cjs'));
kit.registerFonts([path.resolve(__dirname, '../assets')]);

const CREAM = '#f9f1de';
const TERRA = '#c85a17';
const INK = '#2b2118';
let PHOTO_AC = null;
let PHOTO_METER = null;

function drawMascot(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 4) * 2.5);
  // Friendly technician mascot
  ctx.fillStyle = '#d9b589';
  kit.rrect(ctx, -20, 8, 40, 44, 14); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = '#fde6cd';
  ctx.beginPath(); ctx.arc(0, -14, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Cap
  ctx.fillStyle = '#c85a17';
  ctx.beginPath(); ctx.arc(0, -20, 23, Math.PI, 0); ctx.fill(); ctx.stroke();
  ctx.fillRect(-16, -24, 38, 6);
  // Smile & eyes
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(-7, -14, 2.5, 0, Math.PI * 2); ctx.arc(7, -14, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -8, 6, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  ctx.restore();
}

function drawScene(ctx, W, H, idx, u, localT, t, env, plan) {
  const sc = plan.scenes[idx];
  const cap = kit.getActiveCaption(plan, idx, t);

  // Warm paper canvas
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, W, H);
  // Subtle warm vignette border
  const vg = ctx.createRadialGradient(W / 2, H / 2, 180, W / 2, H / 2, W * 0.92);
  vg.addColorStop(0, 'rgba(255,250,235,0)');
  vg.addColorStop(1, 'rgba(180,120,60,0.12)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);

  // Persistent Top Editorial Header (Signature ref_09!)
  ctx.font = '600 34px Mitr, IBMPlexSansThai, sans-serif';
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(plan.persistentTitle || '', W / 2, 118);

  ctx.font = '600 28px Mitr, IBMPlexSansThai, sans-serif';
  ctx.fillStyle = TERRA;
  ctx.fillText(plan.persistentSub || '', W / 2, 160);

  // Thin editorial divider line
  ctx.strokeStyle = 'rgba(200,90,23,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(110, 188); ctx.lineTo(W - 110, 188); ctx.stroke();

  // Section Subheader Pill
  if (sc.sectionPill) {
    ctx.font = '600 22px Mitr, IBMPlexSansThai, sans-serif';
    const pw = Math.min(W - 100, ctx.measureText(sc.sectionPill).width + 44);
    ctx.fillStyle = '#fff9eb';
    kit.rrect(ctx, (W - pw) / 2, 208, pw, 44, 22);
    ctx.fill();
    ctx.strokeStyle = TERRA;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.fillText(sc.sectionPill, W / 2, 230);
  }

  // Centerpiece Editorial Illustration by scene type
  const cy = 540;
  if (sc.visual === 'hook_compare') {
    // Two stylized split AC units side-by-side w/ lightning & question mark
    for (const [side, lbl, sub, col] of [[-1, 'แอร์ธรรมดา', 'เปิด 100% / ตัด 0%', '#92400e'], [1, 'Inverter', 'ปรับรอบต่อเนื่อง', '#c85a17']]) {
      const cx = W / 2 + side * 165;
      ctx.save();
      ctx.fillStyle = '#fffdf7';
      kit.rrect(ctx, cx - 135, cy - 130, 270, 250, 20); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 3;
      if (side === 1) ctx.setLineDash([8, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
      // Stylized AC unit illustration
      ctx.fillStyle = '#f3ece0';
      kit.rrect(ctx, cx - 95, cy - 82, 190, 74, 14); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.fillStyle = '#64748b';
      ctx.fillRect(cx - 75, cy - 26, 150, 8);
      // Animated cool breeze waves
      ctx.strokeStyle = side === 1 ? '#0284c7' : '#d97706';
      ctx.lineWidth = 3;
      for (let w = 0; w < 3; w++) {
        const wy = cy + 6 + w * 18 + Math.sin(t * 5 + w) * 4;
        ctx.beginPath();
        ctx.moveTo(cx - 50, wy);
        ctx.quadraticCurveTo(cx, wy + 10, cx + 50, wy);
        ctx.stroke();
      }
      ctx.font = '600 28px Mitr, sans-serif';
      ctx.fillStyle = col; ctx.textAlign = 'center';
      ctx.fillText(lbl, cx, cy + 78);
      ctx.font = '500 18px IBMPlexSansThai, sans-serif';
      ctx.fillStyle = '#57534e';
      ctx.fillText(sub, cx, cy + 108);
      ctx.restore();
    }
    ctx.font = '700 44px Mitr, sans-serif';
    ctx.fillStyle = TERRA; ctx.textAlign = 'center';
    ctx.fillText('VS', W / 2, cy - 12);
  } else if (sc.visual === 'car_analogy') {
    // Physical Analogy: Left = Stop-and-Go RPM spikes vs Right = Smooth Cruise Control!
    for (const [side, title, isInv] of [[-1, 'แอร์ธรรมดา (เร่ง-เบรก)', false], [1, 'Inverter (ครูซคอนโทรล)', true]]) {
      const cx = W / 2 + side * 168;
      ctx.save();
      ctx.fillStyle = '#fffdf7';
      kit.rrect(ctx, cx - 144, cy - 170, 288, 340, 20); ctx.fill();
      ctx.strokeStyle = isInv ? TERRA : '#8c7a66'; ctx.lineWidth = 3; ctx.stroke();
      // Speedometer / Tachometer dial
      const r = 82;
      ctx.strokeStyle = '#e7decb'; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.arc(cx, cy - 30, r, Math.PI * 0.8, Math.PI * 2.2); ctx.stroke();
      const val = isInv
        ? 0.48 + Math.sin(t * 2) * 0.05
        : ((t % 2.4) < 1.2 ? 0.94 : 0.06);
      const ang = kit.lerp(Math.PI * 0.8, Math.PI * 2.2, val);
      ctx.strokeStyle = isInv ? '#16a34a' : '#dc2626';
      ctx.lineWidth = 14;
      ctx.beginPath(); ctx.arc(cx, cy - 30, r, Math.PI * 0.8, ang); ctx.stroke();
      // Needle
      ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(cx, cy - 30);
      ctx.lineTo(cx + Math.cos(ang) * 66, cy - 30 + Math.sin(ang) * 66); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(cx, cy - 30, 8, 0, Math.PI * 2); ctx.fill();

      ctx.font = '700 22px Mitr, sans-serif';
      ctx.fillStyle = INK; ctx.textAlign = 'center';
      ctx.fillText(title, cx, cy + 78);
      ctx.font = '700 24px IBMPlexSansThai, sans-serif';
      ctx.fillStyle = isInv ? '#15803d' : '#dc2626';
      ctx.fillText(isInv ? 'รอบนิ่ง ~45%' : (val > 0.5 ? 'กระชาก 100%!' : 'ตัดดับ 0%'), cx, cy + 122);
      ctx.restore();
    }
  } else if (sc.visual === 'gauge_temp') {
    // Dual Clear Glass Energy Cylinders (Signature ref_09 visual!) + Temp Wave
    const gx = 165, gy = 320;
    const cols = [
      { x: 240, h: 0.84, lbl: 'แอร์ธรรมดา', val: '±2.0°C', sub: 'กินไฟสูง', c: '#d97706' },
      { x: 480, h: 0.56, lbl: 'Inverter', val: '±0.5°C', sub: 'ประหยัด 20–30%', c: '#16a34a' },
    ];
    for (const col of cols) {
      const fillH = 260 * col.h * kit.easeOutCubic(kit.clamp01(localT / 0.8));
      // Glass cylinder tube
      ctx.fillStyle = '#efe5cf';
      kit.rrect(ctx, col.x - 54, gy, 108, 280, 26); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      // Amber/emerald liquid fill
      ctx.fillStyle = col.c;
      kit.rrect(ctx, col.x - 46, gy + 272 - fillH, 92, fillH, 20); ctx.fill();
      // Scale ticks
      ctx.strokeStyle = 'rgba(43,33,24,0.35)'; ctx.lineWidth = 2;
      for (let k = 1; k <= 5; k++) {
        ctx.beginPath(); ctx.moveTo(col.x - 44, gy + k * 46); ctx.lineTo(col.x - 22, gy + k * 46); ctx.stroke();
      }
      ctx.font = '700 26px Mitr, sans-serif';
      ctx.fillStyle = INK; ctx.textAlign = 'center';
      ctx.fillText(col.lbl, col.x, gy + 318);
      ctx.font = '700 30px IBMPlexSansThai, sans-serif';
      ctx.fillStyle = col.c;
      ctx.fillText(col.val, col.x, gy + 356);
      ctx.font = '600 20px IBMPlexSansThai, sans-serif';
      ctx.fillStyle = '#57534e';
      ctx.fillText(col.sub, col.x, gy + 388);
    }
  } else if (sc.visual === 'seer_label') {
    // Thai EGAT Label No.5 style clean editorial card!
    ctx.save();
    ctx.translate(W / 2, cy - 10);
    ctx.fillStyle = '#fffef8';
    kit.rrect(ctx, -210, -205, 420, 410, 22); ctx.fill();
    ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#eab308';
    kit.rrect(ctx, -210, -205, 420, 72, 20); ctx.fill();
    ctx.font = '700 32px Mitr, sans-serif';
    ctx.fillStyle = '#1c1917'; ctx.textAlign = 'center';
    ctx.fillText('ฉลากประหยัดไฟ เบอร์ 5', 0, -167);
    // 5 stars row
    ctx.font = '700 38px sans-serif';
    ctx.fillStyle = '#d97706';
    ctx.fillText('★ ★ ★ ★ ★', 0, -88);
    // SEER Highlight Box
    ctx.fillStyle = '#fef3c7';
    kit.rrect(ctx, -165, -42, 330, 112, 16); ctx.fill();
    ctx.strokeStyle = TERRA; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.font = '700 42px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = TERRA;
    ctx.fillText('SEER ≥ 20+', 0, 2);
    ctx.font = '600 21px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = INK;
    ctx.fillText('ค่า SEER ยิ่งสูง = ยิ่งกินไฟน้อยลง', 0, 44);
    ctx.font = '600 22px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = '#44403c';
    ctx.fillText('ขนาดห้อง (ตร.ม.) × 700–800 = BTU ที่เหมาะ', 0, 134);
    ctx.restore();
  } else {
    // Final Real Product Photo Decision Cards + Technician Mascot (Signature ref_09 finale!)
    const cards = [
      { img: PHOTO_AC, title: 'เปิดนอนยาวทุกคืน (6–8 ชม.)', body: 'เลือก Inverter ค่า SEER สูง\nประหยัดค่าไฟคุ้มระยะยาว', tag: 'แนะนำสำหรับห้องนอน' },
      { img: PHOTO_METER, title: 'เปิดสั้น 1–2 ชม./วัน', body: 'แอร์ธรรมดาคุ้มราคาซื้อ\nซ่อมง่าย อะไหล่ไม่แพง', tag: 'เหมาะกับห้องรับแขก' },
    ];
    cards.forEach((c, ci) => {
      const cyCard = 300 + ci * 245;
      ctx.save();
      ctx.fillStyle = '#ffffff';
      kit.rrect(ctx, 48, cyCard, W - 96, 215, 20); ctx.fill();
      ctx.strokeStyle = ci === 0 ? TERRA : '#94a3b8'; ctx.lineWidth = 3; ctx.stroke();
      if (c.img) {
        kit.drawPhotoCover(ctx, c.img, 66, cyCard + 20, 175, 175, 14, 1.04);
      }
      ctx.font = '600 24px Mitr, IBMPlexSansThai, sans-serif';
      ctx.fillStyle = TERRA; ctx.textAlign = 'left';
      ctx.fillText(c.title, 260, cyCard + 52);
      ctx.font = '600 21px IBMPlexSansThai, sans-serif';
      ctx.fillStyle = INK;
      c.body.split('\n').forEach((ln, li) => ctx.fillText(ln, 260, cyCard + 96 + li * 32));
      ctx.fillStyle = ci === 0 ? '#ffedd5' : '#f1f5f9';
      kit.rrect(ctx, 260, cyCard + 152, 235, 36, 10); ctx.fill();
      ctx.font = '600 18px IBMPlexSansThai, sans-serif';
      ctx.fillStyle = ci === 0 ? TERRA : '#475569';
      ctx.fillText(c.tag, 276, cyCard + 172);
      drawMascot(ctx, W - 96, cyCard + 132, t + ci);
      ctx.restore();
    });
  }

  // Callout boxed ribbon above caption when present
  if (sc.callout) {
    ctx.save();
    ctx.font = '600 20px IBMPlexSansThai, sans-serif';
    const cw = Math.min(W - 84, ctx.measureText(sc.callout).width + 44);
    ctx.fillStyle = '#ffffff';
    kit.rrect(ctx, (W - cw) / 2, 855, cw, 46, 12);
    ctx.fill();
    ctx.strokeStyle = TERRA;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sc.callout, W / 2, 878);
    ctx.restore();
  }

  // Bold Warm Editorial Bottom Subtitle (Signature ref_09 terracotta highlight!)
  if (cap) {
    ctx.save();
    const font = '600 29px Mitr, IBMPlexSansThai, sans-serif';
    ctx.font = font;
    const lines = kit.wrapThai(ctx, cap.text, W - 56);
    lines.forEach((ln, li) => {
      kit.drawHighlightedText(ctx, ln, cap.highlight, W / 2, 965 + li * 44, font, INK, TERRA);
    });
    ctx.restore();
  }
}

async function main() {
  const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const photoDir = path.resolve(__dirname, '../photos');
  if (fs.existsSync(path.join(photoDir, 'ac_unit.jpg'))) PHOTO_AC = await kit.loadImage(path.join(photoDir, 'ac_unit.jpg'));
  if (fs.existsSync(path.join(photoDir, 'electric_meter.jpg'))) PHOTO_METER = await kit.loadImage(path.join(photoDir, 'electric_meter.jpg'));
  await kit.renderToMp4({ plan, outMp4: process.argv[3], drawScene, previewPath: process.argv[4] || null, previewSceneIdx: 1, lightWatermark: true });
  console.log('RENDERED:', process.argv[3]);
}
main().catch((e) => { console.error(e); process.exit(1); });
