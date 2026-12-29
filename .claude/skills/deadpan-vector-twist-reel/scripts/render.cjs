#!/usr/bin/env node
'use strict';
/**
 * 04. deadpan-vector-twist-reel
 * Deep Dark-Teal Vignette + Minimalist Flat Vector Morphing Icons + Crisp Dark Pill Captions + Lightbulb Punchline
 */
const fs = require('fs');
const path = require('path');
const kit = require(path.resolve(__dirname, 'canvas_kit.cjs'));
kit.registerFonts([path.resolve(__dirname, '../assets')]);

function drawBanana(ctx, cx, cy, t) {
  ctx.save();
  ctx.translate(cx, cy + Math.sin(t * 2.5) * 6);
  ctx.rotate(-0.18 + Math.sin(t * 2) * 0.04);
  // Bright yellow botanical banana vector
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-95, -70);
  ctx.quadraticCurveTo(-50, 125, 115, 55);
  ctx.quadraticCurveTo(10, 48, -68, -80);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Stem
  ctx.fillStyle = '#854d0e';
  kit.rrect(ctx, -98, -96, 22, 26, 6);
  ctx.fill();
  // Cute deadpan eyes
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(-18, 22, 13, 0, Math.PI * 2); ctx.arc(14, 30, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(-16, 22, 6, 0, Math.PI * 2); ctx.arc(16, 30, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawStrawberry(ctx, cx, cy, t) {
  ctx.save();
  ctx.translate(cx, cy + Math.sin(t * 2.5) * 6);
  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = '#fca5a5';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -105);
  ctx.bezierCurveTo(120, -105, 125, 25, 0, 125);
  ctx.bezierCurveTo(-125, 25, -120, -105, 0, -105);
  ctx.fill(); ctx.stroke();
  // Green leafy crown
  ctx.fillStyle = '#22c55e';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(i * 22, -102, 24, 12, i * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  // External achenes (dots)
  ctx.fillStyle = '#fef08a';
  const dots = [[-45,-40],[0,-45],[45,-40],[-55,8],[-15,12],[25,10],[58,5],[-32,56],[12,62],[36,48],[0,92]];
  for (const [dx, dy] of dots) {
    ctx.beginPath(); ctx.ellipse(dx, dy, 4, 6, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Deadpan eyes
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(-26, -20, 14, 0, Math.PI * 2); ctx.arc(26, -20, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(-26, -20, 6.5, 0, Math.PI * 2); ctx.arc(26, -20, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawTomatoWatermelon(ctx, cx, cy, t) {
  ctx.save();
  // Tomato left
  ctx.save();
  ctx.translate(cx - 95, cy + Math.sin(t * 2.8) * 6);
  ctx.fillStyle = '#dc2626';
  ctx.beginPath(); ctx.arc(0, 10, 74, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#16a34a';
  ctx.beginPath(); ctx.ellipse(0, -64, 34, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(-18, 4, 11, 0, Math.PI * 2); ctx.arc(18, 4, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(-18, 4, 5, 0, Math.PI * 2); ctx.arc(18, 4, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Watermelon slice right
  ctx.save();
  ctx.translate(cx + 95, cy - Math.sin(t * 2.8) * 6);
  ctx.fillStyle = '#16a34a';
  ctx.beginPath(); ctx.arc(0, -10, 88, 0.1 * Math.PI, 0.9 * Math.PI); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath(); ctx.arc(0, -10, 74, 0.12 * Math.PI, 0.88 * Math.PI); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0f172a';
  for (const [sx, sy] of [[-28, 28], [0, 38], [28, 28], [-14, 14], [14, 14]]) {
    ctx.beginPath(); ctx.ellipse(sx, sy, 3.5, 6, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

function drawBrainBulb(ctx, cx, cy, u, t) {
  ctx.save();
  ctx.translate(cx, cy + 25);
  const lit = u > 0.35;
  // Brain silhouette (two lobes)
  ctx.fillStyle = lit ? '#f5efe6' : '#c7b8a5';
  ctx.strokeStyle = '#78716c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(-58, -10, 74, 0, Math.PI * 2);
  ctx.arc(58, -10, 74, 0, Math.PI * 2);
  ctx.arc(-32, -62, 54, 0, Math.PI * 2);
  ctx.arc(32, -62, 54, 0, Math.PI * 2);
  ctx.arc(-28, 44, 54, 0, Math.PI * 2);
  ctx.arc(28, 44, 54, 0, Math.PI * 2);
  ctx.fill();
  // Brain folds
  ctx.strokeStyle = '#78716c';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(0, -102); ctx.lineTo(0, 88);
  ctx.moveTo(-64, -40); ctx.quadraticCurveTo(-30, -25, -45, 10);
  ctx.moveTo(64, -40); ctx.quadraticCurveTo(30, -25, 45, 10);
  ctx.moveTo(-82, 16); ctx.quadraticCurveTo(-48, 30, -60, 58);
  ctx.moveTo(82, 16); ctx.quadraticCurveTo(48, 30, 60, 58);
  ctx.stroke();

  // Popping glowing lightbulb above brain!
  if (lit) {
    const pop = kit.easeOutBack(kit.clamp01((u - 0.35) / 0.25));
    ctx.save();
    ctx.translate(0, -172);
    ctx.scale(pop, pop);
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 32;
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#94a3b8';
    kit.rrect(ctx, -14, 30, 28, 16, 4); ctx.fill();
    // Sunburst rays
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 4;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 46, Math.sin(a) * 46);
      ctx.lineTo(Math.cos(a) * 62, Math.sin(a) * 62);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawScene(ctx, W, H, idx, u, localT, t, env, plan) {
  const sc = plan.scenes[idx];
  const cap = kit.getActiveCaption(plan, idx, t);

  // Signature deep dark-teal radial vignette
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.44, 30, W * 0.5, H * 0.46, W * 0.9);
  bg.addColorStop(0, '#184046');
  bg.addColorStop(0.55, '#0e282d');
  bg.addColorStop(1, '#071518');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Clean top category label
  ctx.font = '700 28px Prompt, sans-serif';
  ctx.fillStyle = 'rgba(241,245,249,0.92)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(plan.headerLabel || 'รู้หรือไม่', W / 2, 138);

  // Concentric thin halo ring around center subject
  ctx.strokeStyle = 'rgba(148,210,210,0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(W / 2, 560, 185 + Math.sin(t * 2) * 5, 0, Math.PI * 2);
  ctx.stroke();

  const enter = kit.easeOutBack(kit.clamp01(localT / 0.35));
  ctx.save();
  ctx.translate(W / 2, 560);
  ctx.scale(enter, enter);
  ctx.translate(-W / 2, -560);
  if (sc.visual === 'banana_berry') drawBanana(ctx, W / 2, 560, t);
  else if (sc.visual === 'strawberry_fake') drawStrawberry(ctx, W / 2, 560, t);
  else if (sc.visual === 'tomato_kiwi') drawTomatoWatermelon(ctx, W / 2, 560, t);
  else drawBrainBulb(ctx, W / 2, 560, u, t);
  ctx.restore();

  // Floating side badge (like social/status badge in ref_04)
  if (sc.badge && localT > 0.25) {
    const bp = kit.easeOutBack(kit.clamp01((localT - 0.25) / 0.28));
    ctx.save();
    ctx.translate(W / 2 + 165, 455);
    ctx.scale(bp, bp);
    ctx.fillStyle = sc.badgeColor || '#22c55e';
    kit.rrect(ctx, -95, -26, 190, 52, 14);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.font = '700 21px Prompt, sans-serif';
    ctx.fillStyle = '#051518';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sc.badge, 0, 1);
    ctx.restore();
  }

  // Signature dark rounded caption pill at bottom
  if (cap) {
    ctx.save();
    const font = '600 28px Prompt, sans-serif';
    ctx.font = font;
    const lines = kit.wrapThai(ctx, cap.text, W - 120);
    const mw = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const pw = Math.min(W - 84, mw + 54);
    const ph = lines.length * 40 + 26;
    const py = 910;
    ctx.fillStyle = 'rgba(7,16,19,0.88)';
    kit.rrect(ctx, (W - pw) / 2, py, pw, ph, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(148,210,210,0.18)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    lines.forEach((ln, li) => {
      kit.drawHighlightedText(ctx, ln, cap.highlight, W / 2, py + 32 + li * 40, font, '#f8fafc', '#fde047');
    });
    ctx.restore();
  }
}

async function main() {
  const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  await kit.renderToMp4({ plan, outMp4: process.argv[3], drawScene, previewPath: process.argv[4] || null, previewSceneIdx: 1, lightWatermark: false });
  console.log('RENDERED:', process.argv[3]);
}
main().catch((e) => { console.error(e); process.exit(1); });
