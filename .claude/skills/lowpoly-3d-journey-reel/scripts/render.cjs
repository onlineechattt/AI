#!/usr/bin/env node
'use strict';
/**
 * 13. lowpoly-3d-journey-reel
 * Daylight-to-Sunset Low-Poly 3D World Journey (True Perspective Road + Painted Curbs + 3D Faceted Trees/Buildings + Red Convertible + Overhead Signs)
 */
const fs = require('fs');
const path = require('path');
const kit = require(path.resolve(__dirname, 'canvas_kit.cjs'));
kit.registerFonts([path.resolve(__dirname, '../assets')]);

function lerpRgb(c1, c2, t) {
  const k = kit.clamp01(t);
  return `rgb(${Math.round(kit.lerp(c1[0], c2[0], k))},${Math.round(kit.lerp(c1[1], c2[1], k))},${Math.round(kit.lerp(c1[2], c2[2], k))})`;
}

// Perspective road projection: z in [0.5 .. 60], x in world meters (-14..+14), y = height above road
function proj(x, y, z, W, horizonY) {
  const f = 370;
  const s = f / Math.max(0.45, z);
  return { x: W / 2 + x * s, y: horizonY + (2.4 - y) * s, s };
}

function drawLowPolyTree(ctx, wx, z, W, horizonY, sunset) {
  const base = proj(wx, 0, z, W, horizonY);
  const top = proj(wx, 4.6, z, W, horizonY);
  const s = base.s;
  if (s < 4 || s > 220) return;
  // Trunk
  ctx.fillStyle = sunset > 0.7 ? '#4a2b25' : '#6b4423';
  ctx.fillRect(base.x - s * 0.22, base.y - s * 1.9, s * 0.44, s * 1.9);
  // Faceted Low-Poly Canopy (2 shaded triangles)
  ctx.fillStyle = sunset > 0.7 ? '#3d5a45' : '#4d9b3b';
  ctx.beginPath();
  ctx.moveTo(top.x, top.y);
  ctx.lineTo(top.x - s * 1.35, base.y - s * 1.6);
  ctx.lineTo(top.x, base.y - s * 1.2);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = sunset > 0.7 ? '#2b4032' : '#357428';
  ctx.beginPath();
  ctx.moveTo(top.x, top.y);
  ctx.lineTo(top.x + s * 1.35, base.y - s * 1.6);
  ctx.lineTo(top.x, base.y - s * 1.2);
  ctx.closePath(); ctx.fill();
}

function drawLowPolyBuilding(ctx, wx, z, h, col1, col2, W, horizonY) {
  const b0 = proj(wx, 0, z, W, horizonY);
  const s = b0.s;
  if (s < 3 || s > 180) return;
  const bw = s * 3.8;
  const bh = s * h;
  const side = wx < 0 ? 1 : -1;
  // Front lit face
  ctx.fillStyle = col1;
  ctx.fillRect(b0.x - bw / 2, b0.y - bh, bw, bh);
  // Shaded inner side face
  ctx.fillStyle = col2;
  ctx.fillRect(side > 0 ? b0.x + bw / 2 - bw * 0.28 : b0.x - bw / 2, b0.y - bh, bw * 0.28, bh);
  // Crisp minimalist windows
  ctx.fillStyle = 'rgba(224,242,254,0.75)';
  const rows = Math.min(5, Math.floor(h / 1.5));
  for (let r = 0; r < rows; r++) {
    ctx.fillRect(b0.x - bw * 0.34, b0.y - bh + s * (0.6 + r * 1.3), bw * 0.42, s * 0.6);
  }
}

function drawHeroConvertible(ctx, cx, cy, t, curbMode) {
  const bob = Math.sin(t * 14) * 2.2;
  ctx.save();
  ctx.translate(cx, cy + bob);

  // Cast shadow on asphalt
  ctx.fillStyle = 'rgba(15,23,42,0.42)';
  ctx.beginPath(); ctx.ellipse(0, 86, 134, 24, 0, 0, Math.PI * 2); ctx.fill();

  // Rear tires
  ctx.fillStyle = '#111827';
  kit.rrect(ctx, -112, 34, 34, 52, 8); ctx.fill();
  kit.rrect(ctx, 78, 34, 34, 52, 8); ctx.fill();

  // Two cute stylized bobbing drivers inside open-top cabin!
  for (const [dx, hatCol] of [[-38, '#f59e0b'], [36, '#d97706']]) {
    ctx.fillStyle = '#334155';
    kit.rrect(ctx, dx - 22, -46, 44, 42, 16); ctx.fill();
    ctx.fillStyle = '#fde6c8';
    ctx.beginPath(); ctx.arc(dx, -62, 22, 0, Math.PI * 2); ctx.fill();
    // Straw/bucket hat
    ctx.fillStyle = hatCol;
    ctx.beginPath(); ctx.ellipse(dx, -74, 32, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(dx, -76, 18, Math.PI, 0); ctx.fill();
  }

  // Windshield frame
  ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 6;
  ctx.fillStyle = 'rgba(186,230,253,0.42)';
  kit.rrect(ctx, -88, -62, 176, 42, 8); ctx.fill(); ctx.stroke();

  // Low-Poly Stylized Red Convertible Body (multi-faceted shading!)
  ctx.fillStyle = '#dc2626';
  kit.rrect(ctx, -116, -18, 232, 74, 16); ctx.fill();
  ctx.fillStyle = '#ef4444';
  kit.rrect(ctx, -108, -26, 216, 24, 10); ctx.fill();
  ctx.fillStyle = '#991b1b';
  kit.rrect(ctx, -116, 40, 232, 18, 6); ctx.fill();

  // Taillights
  ctx.fillStyle = '#fef08a';
  kit.rrect(ctx, -102, 2, 34, 18, 4); ctx.fill();
  kit.rrect(ctx, 68, 2, 34, 18, 4); ctx.fill();
  ctx.fillStyle = '#fb923c';
  kit.rrect(ctx, -64, 2, 16, 18, 3); ctx.fill();
  kit.rrect(ctx, 48, 2, 16, 18, 3); ctx.fill();

  // Thai white license plate
  ctx.fillStyle = '#ffffff';
  kit.rrect(ctx, -34, 6, 68, 28, 4); ctx.fill();
  ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.font = '700 14px Prompt, sans-serif';
  ctx.fillStyle = '#0f172a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('กข 2486', 0, 20);
  ctx.restore();
}

function drawScene(ctx, W, H, idx, u, localT, t, env, plan) {
  const sc = plan.scenes[idx];
  const cap = kit.getActiveCaption(plan, idx, t);
  const sunset = sc.skyMix ?? (idx / Math.max(1, plan.scenes.length - 1));
  const horizonY = 475;

  // Dynamic Daylight-Blue -> Golden Sunset Sky Gradient (Signature ref_13!)
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  sky.addColorStop(0, lerpRgb([56, 148, 236], [108, 42, 124], sunset));
  sky.addColorStop(0.55, lerpRgb([135, 206, 250], [236, 98, 122], sunset));
  sky.addColorStop(1, lerpRgb([214, 240, 255], [253, 198, 114], sunset));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, horizonY + 20);

  // Glowing sunset sun on finale
  if (sunset > 0.5) {
    ctx.save();
    ctx.globalAlpha = (sunset - 0.5) * 2;
    ctx.fillStyle = '#fef08a';
    ctx.shadowColor = '#fb923c'; ctx.shadowBlur = 45;
    ctx.beginPath(); ctx.arc(W * 0.28, horizonY - 82, 54, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Stylized low-poly puffy clouds drifting
  ctx.fillStyle = sunset > 0.7 ? 'rgba(255,205,165,0.85)' : 'rgba(255,255,255,0.92)';
  for (let c = 0; c < 4; c++) {
    const cx = ((c * 240 + t * 18) % (W + 200)) - 100;
    const cy = 92 + (c % 2) * 58;
    kit.rrect(ctx, cx, cy, 140, 34, 17); ctx.fill();
    kit.rrect(ctx, cx + 26, cy - 18, 84, 28, 14); ctx.fill();
  }

  // Distant low-poly mountains
  ctx.fillStyle = lerpRgb([124, 165, 204], [118, 72, 102], sunset);
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  const peaks = [[0, 0], [95, -95], [190, -25], [320, -118], [460, -35], [580, -108], [720, -20], [720, 0]];
  for (const [px, py] of peaks) ctx.lineTo(px, horizonY + py);
  ctx.closePath(); ctx.fill();

  // Ground / Ocean surface below horizon
  ctx.fillStyle = sc.curb === 'bridge' ? lerpRgb([56, 152, 204], [196, 128, 124], sunset) : lerpRgb([118, 178, 86], [108, 118, 78], sunset);
  ctx.fillRect(0, horizonY, W, H - horizonY);

  // Perspective Asphalt Highway Trapezoid
  const roadL0 = proj(-5.2, 0, 55, W, horizonY);
  const roadR0 = proj(5.2, 0, 55, W, horizonY);
  const roadL1 = proj(-5.2, 0, 1.3, W, horizonY);
  const roadR1 = proj(5.2, 0, 1.3, W, horizonY);
  ctx.fillStyle = '#4b5563';
  ctx.beginPath();
  ctx.moveTo(roadL0.x, roadL0.y); ctx.lineTo(roadR0.x, roadR0.y);
  ctx.lineTo(roadR1.x, roadR1.y); ctx.lineTo(roadL1.x, roadL1.y);
  ctx.closePath(); ctx.fill();

  // Scrolling Painted Curbs on BOTH sides (THE HERO SUBJECT: ขาว-แดง / ขาว-เหลือง / ขาว-ดำ!)
  const speed = 11.0;
  const scroll = (t * speed) % 2.4;
  for (let seg = 22; seg >= 1; seg--) {
    const zFar = seg * 2.4 - scroll + 1.2;
    const zNear = (seg - 1) * 2.4 - scroll + 1.2;
    if (zNear < 1.2) continue;
    const even = seg % 2 === 0;
    let curbCol = '#ffffff';
    if (!even) {
      if (sc.curb === 'red_white') curbCol = '#dc2626';
      else if (sc.curb === 'yellow_white') curbCol = '#facc15';
      else if (sc.curb === 'black_white') curbCol = '#111827';
      else if (sc.curb === 'mixed') curbCol = ['#dc2626', '#facc15', '#111827'][Math.floor(seg / 2) % 3];
      else curbCol = '#e2e8f0';
    }
    for (const side of [-1, 1]) {
      const xIn = side * 5.15;
      const xOut = side * 6.05;
      const p1 = proj(xIn, 0.25, zFar, W, horizonY);
      const p2 = proj(xOut, 0.25, zFar, W, horizonY);
      const p3 = proj(xOut, 0.25, zNear, W, horizonY);
      const p4 = proj(xIn, 0.25, zNear, W, horizonY);
      ctx.fillStyle = curbCol;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y);
      ctx.closePath(); ctx.fill();
    }

    // Center dashed lane markings
    if (even) {
      const m1 = proj(-0.15, 0.02, zFar, W, horizonY);
      const m2 = proj(0.15, 0.02, zFar, W, horizonY);
      const m3 = proj(0.15, 0.02, zNear, W, horizonY);
      const m4 = proj(-0.15, 0.02, zNear, W, horizonY);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(m1.x, m1.y); ctx.lineTo(m2.x, m2.y); ctx.lineTo(m3.x, m3.y); ctx.lineTo(m4.x, m4.y);
      ctx.closePath(); ctx.fill();
    }
  }

  // Z-Sorted Roadside Buildings & Low-Poly Trees scrolling past!
  for (let i = 10; i >= 1; i--) {
    const z = ((i * 5.2 - (t * speed) % 5.2) + 2.2);
    if (z < 2.2) continue;
    if (sc.curb !== 'bridge') {
      drawLowPolyBuilding(ctx, -11.5, z + 1.5, 6.5 + (i % 3) * 2.2, '#e2d9c8', '#b8ad99', W, horizonY);
      drawLowPolyBuilding(ctx, 11.8, z, 5.5 + ((i + 1) % 3) * 2.4, '#cbd5e1', '#94a3b8', W, horizonY);
    }
    drawLowPolyTree(ctx, -7.8, z, W, horizonY, sunset);
    drawLowPolyTree(ctx, 7.8, z + 2.0, W, horizonY, sunset);
  }

  // Overhead 3D Highway Gantry Sign with Crisp Thai Road Sign! (Signature ref_13!)
  const signZ = 11.5 - Math.sin(u * Math.PI) * 2.5;
  const gL = proj(-5.8, 0, signZ, W, horizonY);
  const gR = proj(5.8, 0, signZ, W, horizonY);
  const gTopY = proj(0, 5.6, signZ, W, horizonY).y;
  ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(gL.x, gL.y); ctx.lineTo(gL.x, gTopY);
  ctx.moveTo(gR.x, gR.y); ctx.lineTo(gR.x, gTopY);
  ctx.moveTo(gL.x, gTopY + 12); ctx.lineTo(gR.x, gTopY + 12);
  ctx.stroke();

  const signBg = sc.curb === 'red_white' ? '#dc2626' : sc.curb === 'yellow_white' ? '#d97706' : sc.curb === 'black_white' ? '#1e293b' : '#15803d';
  const sw = 430, sh = 104;
  ctx.fillStyle = signBg;
  kit.rrect(ctx, (W - sw) / 2, gTopY - 34, sw, sh, 14); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4.5; ctx.stroke();
  ctx.font = '700 28px Prompt, sans-serif';
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(sc.sign || '', W / 2, gTopY + 18);

  // Floating Speech/Info Callout Pill above sign (Signature ref_13!)
  if (sc.bubble) {
    const bp = kit.easeOutBack(kit.clamp01(localT / 0.4));
    ctx.save();
    ctx.translate(W / 2, gTopY - 92);
    ctx.scale(bp, bp);
    ctx.font = '700 26px Prompt, sans-serif';
    const bw = Math.min(W - 80, ctx.measureText(sc.bubble).width + 48);
    ctx.fillStyle = '#fef08a';
    kit.rrect(ctx, -bw / 2, -28, bw, 56, 28); ctx.fill();
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.fillText(sc.bubble, 0, 1);
    ctx.restore();
  }

  // Hero 3D Stylized Red Convertible Car driving smoothly!
  const carX = W / 2 - 22 + Math.sin(t * 1.4) * 18;
  drawHeroConvertible(ctx, carX, 825, t, sc.curb);

  // Crisp White-With-Black-Outline Subtitles at Lower Center (Signature ref_13!)
  if (cap) {
    ctx.save();
    const font = '800 36px Prompt, Kanit, sans-serif';
    ctx.font = font;
    const lines = kit.wrapThai(ctx, cap.text, W - 80);
    lines.forEach((ln, li) => {
      kit.drawHighlightedText(ctx, ln, cap.highlight, W / 2, 1020 + li * 48, font, '#ffffff', '#fde047', '#0f172a', 9);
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
