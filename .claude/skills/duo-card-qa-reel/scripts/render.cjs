#!/usr/bin/env node
'use strict';
/**
 * 03. duo-card-qa-reel
 * Two-Voice Tilted-Card Q&A Study Guide (Cream Notebook + Tilted Coral-Ribbon Slide + Two Chibi Speakers + Highlighted Dialogue)
 */
const fs = require('fs');
const path = require('path');
const kit = require(path.resolve(__dirname, 'canvas_kit.cjs'));
kit.registerFonts([path.resolve(__dirname, '../assets')]);

function drawChibi(ctx, x, y, role, talking, env, t) {
  ctx.save();
  const bob = Math.sin(t * 4.5) * (talking ? 3.5 : 1.2);
  ctx.translate(x, y + bob);
  const blink = (t % 3.6) > 3.46;

  // Drop shadow
  ctx.fillStyle = 'rgba(40,35,28,0.12)';
  ctx.beginPath();
  ctx.ellipse(0, 96, 46, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  const isLearner = role === 'learner';
  // Body & outfit
  ctx.fillStyle = isLearner ? '#475569' : '#1d4ed8';
  ctx.strokeStyle = '#231f20';
  ctx.lineWidth = 3;
  kit.rrect(ctx, -30, 12, 60, 62, 22);
  ctx.fill(); ctx.stroke();

  // Shirt / collar accent
  ctx.fillStyle = isLearner ? '#f8fafc' : '#fef08a';
  ctx.beginPath();
  ctx.moveTo(-12, 14); ctx.lineTo(0, 32); ctx.lineTo(12, 14); ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Legs
  ctx.fillStyle = '#334155';
  kit.rrect(ctx, -20, 68, 15, 24, 6); ctx.fill(); ctx.stroke();
  kit.rrect(ctx, 5, 68, 15, 24, 6); ctx.fill(); ctx.stroke();

  // Waving gesture arm when talking
  const wave = talking ? Math.sin(t * 10) * 0.25 : 0;
  ctx.save();
  ctx.translate(28, 28);
  ctx.rotate(-0.4 + wave);
  ctx.fillStyle = isLearner ? '#475569' : '#1d4ed8';
  kit.rrect(ctx, -6, -8, 18, 34, 8); ctx.fill(); ctx.stroke();
  ctx.restore();

  // Hair back for mentor
  if (!isLearner) {
    ctx.fillStyle = '#6b3e26';
    ctx.beginPath();
    ctx.arc(0, -24, 50, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }

  // Head
  ctx.fillStyle = '#fde6d0';
  ctx.beginPath();
  ctx.arc(0, -28, 42, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Hair front
  ctx.fillStyle = isLearner ? '#84cc16' : '#6b3e26';
  ctx.beginPath();
  if (isLearner) {
    ctx.arc(0, -34, 44, Math.PI * 0.95, Math.PI * 2.05);
    ctx.lineTo(28, -42); ctx.lineTo(14, -52); ctx.lineTo(0, -40); ctx.lineTo(-16, -50); ctx.lineTo(-34, -36);
  } else {
    ctx.arc(0, -34, 44, Math.PI * 0.9, Math.PI * 2.1);
    ctx.quadraticCurveTo(10, -45, -18, -32);
  }
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Eyes
  ctx.fillStyle = '#1e293b';
  if (blink) {
    ctx.beginPath();
    ctx.moveTo(-22, -26); ctx.lineTo(-10, -26);
    ctx.moveTo(10, -26); ctx.lineTo(22, -26);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(-16, -26, 5.2, 0, Math.PI * 2);
    ctx.arc(16, -26, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-18, -28, 1.8, 0, Math.PI * 2);
    ctx.arc(14, -28, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rosy cheeks
  ctx.fillStyle = 'rgba(244,114,182,0.34)';
  ctx.beginPath();
  ctx.ellipse(-26, -15, 7, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(26, -15, 7, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Lip-synced mouth
  const openH = talking ? 4 + env * 13 : 2;
  ctx.fillStyle = '#be123c';
  ctx.strokeStyle = '#231f20';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  if (talking && openH > 5) {
    ctx.ellipse(0, -8, 9, openH * 0.65, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  } else {
    ctx.arc(0, -10, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  // Name badge pill below feet
  const label = isLearner ? 'น้องสงสัย' : 'พี่รู้จริง';
  ctx.fillStyle = '#ffffff';
  kit.rrect(ctx, -56, 108, 112, 32, 16);
  ctx.fill();
  ctx.strokeStyle = '#231f20';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = isLearner ? '#65a30d' : '#2563eb';
  ctx.beginPath(); ctx.arc(-38, 124, 5, 0, Math.PI * 2); ctx.fill();
  ctx.font = '600 18px Mitr, IBMPlexSansThai, sans-serif';
  ctx.fillStyle = '#1e293b';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 8, 125);
  ctx.restore();
}

function drawScene(ctx, W, H, idx, u, localT, t, env, plan) {
  const sc = plan.scenes[idx];
  const cap = kit.getActiveCaption(plan, idx, t);
  const n = plan.scenes.length;

  // Warm cream dot-grid notebook paper
  ctx.fillStyle = '#f6f1e6';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(130,115,92,0.16)';
  for (let x = 28; x < W; x += 32) {
    for (let y = 28; y < H; y += 32) {
      ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Top bar: series badge left + progress dots right
  ctx.fillStyle = '#ffffff';
  kit.rrect(ctx, 36, 48, 224, 38, 19);
  ctx.fill();
  ctx.strokeStyle = '#231f20';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.font = '600 18px Mitr, IBMPlexSansThai, sans-serif';
  ctx.fillStyle = '#231f20';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(plan.seriesTag || 'ถาม-ตอบสรุปง่าย', 148, 67);

  for (let i = 0; i < n; i++) {
    ctx.fillStyle = i <= idx ? '#231f20' : '#cfc5b4';
    ctx.beginPath();
    ctx.arc(W - 44 - (n - 1 - i) * 20, 67, i === idx ? 6 : 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tilted white slide card (Signature Visual!)
  const enter = kit.easeOutBack(kit.clamp01(localT / 0.45));
  ctx.save();
  ctx.translate(W / 2, 430);
  ctx.rotate(-0.018);
  ctx.scale(0.95 + 0.05 * enter, 0.95 + 0.05 * enter);

  const cw = W - 84;
  const ch = 570;
  // Soft drop shadow
  ctx.fillStyle = 'rgba(35,31,32,0.12)';
  kit.rrect(ctx, -cw / 2 + 8, -ch / 2 + 12, cw, ch, 22);
  ctx.fill();

  // Main card white surface
  ctx.fillStyle = '#ffffff';
  kit.rrect(ctx, -cw / 2, -ch / 2, cw, ch, 22);
  ctx.fill();
  ctx.strokeStyle = '#231f20';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Coral ribbon banner at top-left edge
  const rw = Math.min(cw - 90, 355);
  ctx.fillStyle = '#c94f3d';
  kit.rrect(ctx, -cw / 2 - 8, -ch / 2 - 18, rw, 48, 12);
  ctx.fill();
  ctx.strokeStyle = '#231f20';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.font = '600 22px Mitr, IBMPlexSansThai, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(sc.ribbon || '', -cw / 2 + 16, -ch / 2 + 6);

  // Optional mint stamp at top-right
  if (sc.stamp) {
    ctx.save();
    ctx.translate(cw / 2 - 74, -ch / 2 + 6);
    ctx.rotate(0.11);
    ctx.fillStyle = '#dcfce7';
    kit.rrect(ctx, -82, -22, 164, 44, 12);
    ctx.fill();
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.font = '700 21px Mitr, IBMPlexSansThai, sans-serif';
    ctx.fillStyle = '#15803d';
    ctx.textAlign = 'center';
    ctx.fillText(sc.stamp, 0, 1);
    ctx.restore();
  }

  // Card Title
  ctx.font = '600 32px Mitr, IBMPlexSansThai, sans-serif';
  ctx.fillStyle = '#1e293b';
  ctx.textAlign = 'center';
  const titleLines = kit.wrapThai(ctx, sc.cardTitle, cw - 60);
  titleLines.forEach((l, li) => ctx.fillText(l, 0, -ch / 2 + 86 + li * 42));

  // Card Inner Content by cardType
  const bodyY = -ch / 2 + 165;
  if (sc.cardType === 'question') {
    (sc.bullets || []).forEach((b, bi) => {
      const a = kit.easeOutCubic(kit.clamp01((localT - bi * 0.4) / 0.35));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#fef9c3';
      kit.rrect(ctx, -cw / 2 + 30, bodyY + bi * 86, cw - 60, 72, 14);
      ctx.fill();
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = '600 22px IBMPlexSansThai, sans-serif';
      ctx.fillStyle = '#1e293b';
      ctx.textAlign = 'left';
      ctx.fillText(`?  ${b}`, -cw / 2 + 48, bodyY + bi * 86 + 38);
      ctx.restore();
    });
    // Cute clipboard + medical cross illustration at card bottom
    ctx.save();
    ctx.translate(0, 125);
    ctx.fillStyle = '#e0f2fe';
    kit.rrect(ctx, -64, -70, 128, 140, 14);
    ctx.fill();
    ctx.strokeStyle = '#231f20'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-10, -34, 20, 56);
    ctx.fillRect(-28, -16, 56, 20);
    ctx.restore();
  } else if (sc.cardType === 'rule_check') {
    (sc.items || []).forEach((it, bi) => {
      const a = kit.easeOutCubic(kit.clamp01((localT - bi * 0.45) / 0.35));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = it.ok ? '#ecfdf5' : '#fef2f2';
      kit.rrect(ctx, -cw / 2 + 28, bodyY + bi * 98, cw - 56, 82, 16);
      ctx.fill();
      ctx.strokeStyle = it.ok ? '#16a34a' : '#dc2626';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.fillStyle = it.ok ? '#16a34a' : '#dc2626';
      ctx.beginPath();
      ctx.arc(-cw / 2 + 62, bodyY + bi * 98 + 41, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '700 22px IBMPlexSansThai, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(it.ok ? '✓' : '!', -cw / 2 + 62, bodyY + bi * 98 + 42);
      ctx.font = '600 22px IBMPlexSansThai, sans-serif';
      ctx.fillStyle = '#1e293b';
      ctx.textAlign = 'left';
      const ls = kit.wrapThai(ctx, it.text, cw - 145);
      ls.forEach((ln, li) => ctx.fillText(ln, -cw / 2 + 94, bodyY + bi * 98 + (ls.length > 1 ? 28 + li * 28 : 42)));
      ctx.restore();
    });
    // Vector calendar + doctor badge
    ctx.save();
    ctx.translate(0, 145);
    ctx.fillStyle = '#fef3c7';
    kit.rrect(ctx, -95, -52, 190, 102, 16); ctx.fill();
    ctx.strokeStyle = '#231f20'; ctx.lineWidth = 2.8; ctx.stroke();
    ctx.fillStyle = '#c94f3d';
    kit.rrect(ctx, -95, -52, 190, 30, 12); ctx.fill(); ctx.stroke();
    ctx.font = '700 28px Mitr, IBMPlexSansThai, sans-serif';
    ctx.fillStyle = '#1e293b'; ctx.textAlign = 'center';
    ctx.fillText(sc.stamp || 'พ.ร.บ. 2541', 0, 14);
    ctx.restore();
  } else {
    // Pause-to-read summary table
    const rows = sc.rows || [];
    const colX = [-cw / 2 + 26, -cw / 2 + 195, -cw / 2 + 390];
    const colW = [168, 194, cw - 416];
    rows.forEach((row, ri) => {
      const ry = bodyY - 8 + ri * 74;
      const isHdr = ri === 0;
      ctx.fillStyle = isHdr ? '#1e293b' : (ri % 2 === 1 ? '#f8fafc' : '#fffbeb');
      kit.rrect(ctx, -cw / 2 + 22, ry, cw - 44, 64, 10);
      ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      row.forEach((cell, ci) => {
        ctx.font = `${isHdr ? 700 : 600} ${isHdr ? 19 : 18}px IBMPlexSansThai, sans-serif`;
        ctx.fillStyle = isHdr ? '#ffffff' : '#1e293b';
        ctx.textAlign = 'center';
        ctx.fillText(cell, colX[ci] + colW[ci] / 2, ry + 34);
      });
    });
  }

  // Footnote inside bottom of card
  ctx.font = '500 15px IBMPlexSansThai, sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.textAlign = 'center';
  ctx.fillText(sc.footnote || '', 0, ch / 2 - 22);
  ctx.restore();

  // Bottom Stage: Active Chibi Speaker (left) + Highlighted Dialogue Text (right)
  const spk = sc.speaker || 'learner';
  drawChibi(ctx, 138, 960, spk, env > 0.08, env, t);

  if (cap) {
    ctx.save();
    const dFont = '600 32px Mitr, IBMPlexSansThai, sans-serif';
    ctx.font = dFont;
    const lines = kit.wrapThai(ctx, cap.text, W - 285);
    const baseY = 935 - ((lines.length - 1) * 46) / 2;
    lines.forEach((ln, li) => {
      kit.drawHighlightBgText(ctx, ln, cap.highlight, 455, baseY + li * 48, dFont, '#1e293b', '#fde047');
    });
    ctx.restore();
  }
}

async function main() {
  const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  await kit.renderToMp4({ plan, outMp4: process.argv[3], drawScene, previewPath: process.argv[4] || null, previewSceneIdx: 1, lightWatermark: true });
  console.log('RENDERED:', process.argv[3]);
}
main().catch((e) => { console.error(e); process.exit(1); });
