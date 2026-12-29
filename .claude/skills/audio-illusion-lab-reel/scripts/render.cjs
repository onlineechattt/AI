#!/usr/bin/env node
'use strict';
/**
 * 12. audio-illusion-lab-reel
 * Serene Sage-Cream Minimalist Swiss Psychoacoustics Lab + Live Audio-Synced Waveform Bars + Real 4-Band Vocoded Speech Experiment
 */
const fs = require('fs');
const path = require('path');
const kit = require(path.resolve(__dirname, 'canvas_kit.cjs'));
kit.registerFonts([path.resolve(__dirname, '../assets')]);

const PAPER = '#f2f0e6';
const SLATE = '#42524a';
const TERRA = '#d4967a';
const MUTED = '#b7b4a8';

function drawWaveform(ctx, W, cy, env, t, progressSweep = -1) {
  const nBars = 37;
  const barW = 8;
  const gap = 6.5;
  const totW = nBars * (barW + gap) - gap;
  const startX = (W - totW) / 2;

  for (let i = 0; i < nBars; i++) {
    const norm = Math.abs(i - (nBars - 1) / 2) / ((nBars - 1) / 2);
    const baseShape = Math.cos(norm * Math.PI * 0.48) * (0.45 + 0.55 * Math.abs(Math.sin(i * 1.15 + 0.6)));
    const live = 0.28 + env * 1.15 + Math.sin(t * 14 + i * 0.6) * (0.12 + env * 0.25);
    const h = Math.max(12, Math.min(185, 145 * baseShape * live));
    const x = startX + i * (barW + gap);
    const lit = progressSweep < 0 || (i / nBars) <= progressSweep;
    ctx.fillStyle = lit ? SLATE : '#d6d3c7';
    kit.rrect(ctx, x, cy - h / 2, barW, h, 4);
    ctx.fill();
  }

  // Speaker icon below waveform
  ctx.save();
  ctx.translate(W / 2, cy + 148);
  ctx.fillStyle = SLATE;
  ctx.beginPath();
  ctx.moveTo(-18, -10); ctx.lineTo(-8, -10); ctx.lineTo(4, -22); ctx.lineTo(4, 22); ctx.lineTo(-8, 10); ctx.lineTo(-18, 10);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = SLATE; ctx.lineWidth = 3;
  for (let w = 1; w <= 2; w++) {
    ctx.globalAlpha = env > 0.08 ? 0.9 : 0.35;
    ctx.beginPath(); ctx.arc(8, 0, w * 9, -0.65, 0.65); ctx.stroke();
  }
  ctx.restore();
}

function drawScene(ctx, W, H, idx, u, localT, t, env, plan) {
  const sc = plan.scenes[idx];
  const cap = kit.getActiveCaption(plan, idx, t);

  // Serene sage-cream minimalist paper
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);

  // Crisp centered headline
  ctx.font = '700 44px IBMPlexSansThai, sans-serif';
  ctx.fillStyle = SLATE;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(sc.title || '', W / 2, 225);

  if (sc.visual === 'wave_blind' || sc.visual === 'wave_replay') {
    if (sc.pill) {
      ctx.font = '700 22px IBMPlexSansThai, sans-serif';
      const pw = ctx.measureText(sc.pill).width + 44;
      ctx.fillStyle = TERRA;
      kit.rrect(ctx, (W - pw) / 2, 310, pw, 44, 22); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillText(sc.pill, W / 2, 332);
    }

    const sweep = sc.visual === 'wave_replay' ? kit.clamp01((u - 0.15) / 0.72) : -1;
    drawWaveform(ctx, W, 555, env, t, sweep);

    // Countdown square badge (`3`, `2`, `1`) during final 1.5s of blind listen!
    if (sc.visual === 'wave_blind' && u > 0.68) {
      const rem = Math.max(1, Math.min(3, Math.ceil((1 - u) / 0.105)));
      ctx.fillStyle = TERRA;
      kit.rrect(ctx, W / 2 - 42, 770, 84, 84, 20); ctx.fill();
      ctx.font = '700 48px IBMPlexSansThai, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(String(rem), W / 2, 814);
    }
  } else if (sc.visual === 'reveal_text') {
    const pop = kit.easeOutBack(kit.clamp01(localT / 0.45));
    ctx.save();
    ctx.translate(W / 2, 540);
    ctx.scale(0.9 + 0.1 * pop, 0.9 + 0.1 * pop);
    ctx.fillStyle = '#ffffff';
    kit.rrect(ctx, -290, -105, 580, 210, 24); ctx.fill();
    ctx.strokeStyle = TERRA; ctx.lineWidth = 4; ctx.stroke();
    ctx.font = '700 44px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = SLATE;
    ctx.fillText(sc.revealPhrase || '', 0, -6);
    ctx.font = '600 21px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = TERRA;
    ctx.fillText('เสียงต้นฉบับชัดเจน 100%', 0, 56);
    ctx.restore();
  } else if (sc.visual === 'stat_davis') {
    ctx.font = '600 22px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = '#6c7a72';
    ctx.fillText(sc.cite || '', W / 2, 286);

    // Giant minimal stat + 10x10 dot matrix comparison (Signature ref_12!)
    ctx.font = '700 66px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = SLATE;
    ctx.fillText(sc.bigStat || '< 10% → > 80%', W / 2, 430);

    // 10x5 dot matrix transitioning from 10% terracotta dots -> 80% sage-slate dots!
    const afterMode = u > 0.46;
    const filledN = afterMode ? Math.round(kit.lerp(5, 42, kit.easeOutCubic(kit.clamp01((u - 0.46) / 0.35)))) : 5;
    const cols = 10, rows = 5;
    const dx = 42, dy = 42;
    const sx = (W - (cols - 1) * dx) / 2;
    const sy = 560;
    for (let i = 0; i < 50; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      ctx.fillStyle = i < filledN ? (afterMode ? SLATE : TERRA) : '#dad6ca';
      ctx.beginPath();
      ctx.arc(sx + c * dx, sy + r * dy, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.font = '600 24px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = afterMode ? SLATE : TERRA;
    ctx.fillText(afterMode ? 'หลังรู้คำเฉลย: สมองแปลออก > 80%' : 'ฟังครั้งแรกแบบไร้บริบท: เข้าใจ < 10%', W / 2, 795);
  } else {
    // Ear <-> Brain Two-Way Predictive Processing Diagram (Signature ref_12!)
    ctx.font = '600 22px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = '#6c7a72';
    ctx.fillText(sc.sub || '', W / 2, 282);

    // Stylized minimal sage brain (top)
    ctx.save();
    ctx.translate(W / 2, 435);
    ctx.fillStyle = SLATE;
    ctx.beginPath();
    ctx.arc(-38, 0, 48, 0, Math.PI * 2);
    ctx.arc(38, 0, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PAPER; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, -45); ctx.lineTo(0, 45); ctx.stroke();
    ctx.restore();

    // Two vertical dashed arrows (Bottom-Up vs Top-Down)
    ctx.strokeStyle = SLATE; ctx.lineWidth = 4;
    // Left Up arrow (missing sound)
    ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.moveTo(W / 2 - 75, 675); ctx.lineTo(W / 2 - 75, 520); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(W / 2 - 89, 538); ctx.lineTo(W / 2 - 75, 515); ctx.lineTo(W / 2 - 61, 538); ctx.stroke();
    // Right Down arrow (known context!)
    ctx.strokeStyle = TERRA; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(W / 2 + 75, 518); ctx.lineTo(W / 2 + 75, 675); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W / 2 + 61, 657); ctx.lineTo(W / 2 + 75, 680); ctx.lineTo(W / 2 + 89, 657); ctx.stroke();

    ctx.font = '700 24px IBMPlexSansThai, sans-serif';
    ctx.textAlign = 'right'; ctx.fillStyle = SLATE;
    ctx.fillText('เสียงที่ขาดหาย', W / 2 - 102, 595);
    ctx.textAlign = 'left'; ctx.fillStyle = TERRA;
    ctx.fillText('บริบทที่สมองรู้แล้ว', W / 2 + 102, 595);

    // Minimalist Ear icon (bottom)
    ctx.save();
    ctx.translate(W / 2, 745);
    ctx.strokeStyle = SLATE; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, 34, Math.PI * 0.9, Math.PI * 2.35);
    ctx.quadraticCurveTo(22, 42, -6, 36);
    ctx.stroke();
    ctx.font = '700 24px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = SLATE; ctx.textAlign = 'center';
    ctx.fillText('หู', 0, 68);
    ctx.restore();
  }

  // Minimalist Subtitle Bar at Bottom
  if (cap) {
    ctx.save();
    const font = '600 26px IBMPlexSansThai, sans-serif';
    ctx.font = font;
    const lines = kit.wrapThai(ctx, cap.text, W - 100);
    lines.forEach((ln, li) => {
      kit.drawHighlightedText(ctx, ln, cap.highlight, W / 2, H - 175 + li * 40, font, SLATE, '#b85a3a');
    });
    ctx.restore();
  }
}

async function main() {
  const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  await kit.renderToMp4({ plan, outMp4: process.argv[3], drawScene, previewPath: process.argv[4] || null, previewSceneIdx: 0, lightWatermark: true });
  console.log('RENDERED:', process.argv[3]);
}
main().catch((e) => { console.error(e); process.exit(1); });
