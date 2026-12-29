#!/usr/bin/env node
'use strict';
/**
 * 05. dark-neuro-explainer-reel
 * Deep Warm-Black Cinematic Neuro/Body Science + Glowing Amber Neural Pathway + Live Clinical ECG Trace + Top Kinetic Captions
 */
const fs = require('fs');
const path = require('path');
const kit = require(path.resolve(__dirname, 'canvas_kit.cjs'));
kit.registerFonts([path.resolve(__dirname, '../assets')]);

function drawSagittalBrainVagus(ctx, cx, cy, t) {
  ctx.save();
  ctx.translate(cx, cy);
  // Subtle head profile silhouette
  ctx.strokeStyle = 'rgba(220,200,175,0.28)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, -35, 195, Math.PI * 0.72, Math.PI * 2.15);
  ctx.lineTo(155, 45);
  ctx.quadraticCurveTo(175, 78, 145, 98);
  ctx.lineTo(135, 155);
  ctx.quadraticCurveTo(118, 195, 55, 200);
  ctx.lineTo(42, 265);
  ctx.stroke();

  // Warm anatomical brain lobes (painterly rose-ochre shading)
  const bg = ctx.createRadialGradient(-20, -65, 20, 0, -45, 165);
  bg.addColorStop(0, '#d6a496');
  bg.addColorStop(0.65, '#a87467');
  bg.addColorStop(1, '#68453d');
  ctx.fillStyle = bg;
  ctx.strokeStyle = '#3a221d';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(-8, -58, 148, 108, -0.08, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Sulci curves
  ctx.strokeStyle = 'rgba(58,34,29,0.75)';
  ctx.lineWidth = 3;
  const curves = [
    [[-100,-70],[-50,-115],[10,-90]],
    [[-115,-25],[-55,-45],[-15,-12]],
    [[15,-105],[75,-95],[108,-42]],
    [[-30,-70],[35,-55],[85,-10]],
    [[-78,12],[-15,28],[55,15]],
  ];
  for (const [p0, p1, p2] of curves) {
    ctx.beginPath();
    ctx.moveTo(p0[0], p0[1]);
    ctx.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]);
    ctx.stroke();
  }

  // Cerebellum (back-lower lobe)
  ctx.fillStyle = '#9a685b';
  ctx.beginPath();
  ctx.ellipse(-84, 52, 52, 36, 0.15, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Glowing Amber Brainstem + Vagus Nerve Pathway!
  const pulse = 0.65 + 0.35 * Math.sin(t * 4.5);
  ctx.save();
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 26 * pulse;
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -18);
  ctx.quadraticCurveTo(10, 58, -6, 155);
  ctx.quadraticCurveTo(-18, 210, 12, 268);
  ctx.stroke();

  // Animated traveling neural impulse beads down vagus nerve
  for (let k = 0; k < 5; k++) {
    const f = ((t * 0.75 + k * 0.2) % 1.0);
    const py = kit.lerp(-15, 265, f);
    const px = Math.sin(f * Math.PI * 2) * 10;
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.arc(px, py, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Minimal clinical leader label
  ctx.strokeStyle = 'rgba(251,191,36,0.7)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(14, 108); ctx.lineTo(120, 108);
  ctx.stroke();
  ctx.font = '600 18px IBMPlexSansThai, sans-serif';
  ctx.fillStyle = '#fde68a';
  ctx.textAlign = 'left';
  ctx.fillText('VAGUS NERVE', 128, 104);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('เส้นประสาทเวกัส', 128, 128);
  ctx.restore();
}

function drawAlveoliLungs(ctx, cx, cy, u, t) {
  ctx.save();
  ctx.translate(cx, cy);
  // Double-inhale + long exhale animation cycle (4.5s loop)
  const cyc = (t % 4.5) / 4.5;
  let inflation = 0.2;
  let phaseTxt = 'สูดเข้า 1 · INHALE 1';
  if (cyc < 0.28) {
    inflation = kit.lerp(0.2, 0.72, kit.easeOutCubic(cyc / 0.28));
    phaseTxt = 'สูดเข้า 1 · INHALE 1';
  } else if (cyc < 0.44) {
    inflation = kit.lerp(0.72, 1.0, kit.easeOutCubic((cyc - 0.28) / 0.16));
    phaseTxt = 'สูดซ้ำสั้นๆ · TOP-UP INHALE';
  } else {
    inflation = kit.lerp(1.0, 0.2, kit.easeInOutCubic((cyc - 0.44) / 0.56));
    phaseTxt = 'ผ่อนออกยาว · LONG EXHALE';
  }

  // Soft warm spotlight behind lungs
  const glow = ctx.createRadialGradient(0, 0, 20, 0, 0, 250);
  glow.addColorStop(0, `rgba(245,158,11,${0.12 + inflation * 0.22})`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, 250, 0, Math.PI * 2); ctx.fill();

  const sc = 0.86 + inflation * 0.22;
  ctx.save();
  ctx.scale(sc, sc);
  // Trachea
  ctx.strokeStyle = '#d6b49c';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -175); ctx.lineTo(0, -68);
  ctx.moveTo(0, -72); ctx.lineTo(-68, -24);
  ctx.moveTo(0, -72); ctx.lineTo(68, -24);
  ctx.stroke();

  // Left & Right stylized translucent lungs + glowing alveoli clusters
  for (const side of [-1, 1]) {
    ctx.fillStyle = 'rgba(180,100,85,0.42)';
    ctx.strokeStyle = 'rgba(251,191,36,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(side * 96, 38, 86, 138, side * 0.14, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Glowing alveoli sacs expanding
    const sacs = [[-25, -45], [20, -25], [-18, 20], [26, 48], [-10, 88], [18, 95]];
    for (const [ax, ay] of sacs) {
      const r = 13 + inflation * 11;
      ctx.fillStyle = `rgba(251,191,36,${0.28 + inflation * 0.45})`;
      ctx.beginPath();
      ctx.arc(side * 96 + ax * side, 38 + ay, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Clean phase indicator bar below lungs
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  kit.rrect(ctx, -190, 240, 380, 44, 22);
  ctx.fill();
  ctx.fillStyle = 'rgba(245,158,11,0.35)';
  kit.rrect(ctx, -190, 240, 380 * inflation, 44, 22);
  ctx.fill();
  ctx.font = '600 20px Kanit, IBMPlexSansThai, sans-serif';
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(phaseTxt, 0, 262);
  ctx.restore();
}

function drawEcgMonitor(ctx, W, cy, u, t) {
  ctx.save();
  const mx = 52, mw = W - 104, mh = 320, my = cy - mh / 2;
  ctx.fillStyle = '#07090b';
  kit.rrect(ctx, mx, my, mw, mh, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(251,191,36,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Subtle oscilloscope grid
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.lineWidth = 1;
  for (let gx = mx + 36; gx < mx + mw; gx += 36) {
    ctx.beginPath(); ctx.moveTo(gx, my); ctx.lineTo(gx, my + mh); ctx.stroke();
  }
  for (let gy = my + 36; gy < my + mh; gy += 36) {
    ctx.beginPath(); ctx.moveTo(mx, gy); ctx.lineTo(mx + mw, gy); ctx.stroke();
  }

  // Live BPM number dropping smoothly from 96 -> 66 BPM!
  const bpm = Math.round(kit.lerp(96, 66, kit.easeInOutCubic(u)));
  ctx.font = '700 44px Kanit, sans-serif';
  ctx.fillStyle = bpm > 80 ? '#f87171' : '#34d399';
  ctx.textAlign = 'right';
  ctx.fillText(`${bpm} BPM`, mx + mw - 24, my + 48);
  ctx.font = '600 16px IBMPlexSansThai, sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'left';
  ctx.fillText('ECG · HEART RATE TRACE', mx + 24, my + 36);
  ctx.fillText('RESPIRATION · LONG EXHALE', mx + 24, my + 195);

  // ECG trace (frequency slows visibly from left to right!)
  ctx.save();
  ctx.shadowColor = '#fbbf24';
  ctx.shadowBlur = 10;
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let i = 0; i <= 240; i++) {
    const f = i / 240;
    const x = mx + 18 + f * (mw - 36);
    const localFreq = kit.lerp(13.0, 6.2, f * 0.6 + u * 0.4);
    const ph = ((f * localFreq - t * 1.4) % 1 + 1) % 1;
    let dy = 0;
    if (ph > 0.42 && ph < 0.47) dy = -12;
    else if (ph >= 0.47 && ph < 0.51) dy = 48;
    else if (ph >= 0.51 && ph < 0.55) dy = -18;
    else if (ph >= 0.62 && ph < 0.72) dy = -10 * Math.sin(((ph - 0.62) / 0.1) * Math.PI);
    const y = my + 122 - dy;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Smooth Respiration sine trace below
  ctx.strokeStyle = '#38bdf8';
  ctx.shadowColor = '#38bdf8';
  ctx.beginPath();
  for (let i = 0; i <= 200; i++) {
    const f = i / 200;
    const x = mx + 18 + f * (mw - 36);
    const y = my + 258 - Math.sin(f * 14 - t * 2.2) * 32 * (0.7 + 0.3 * Math.cos(f * 3));
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function drawStanfordNotepad(ctx, cx, cy, u) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.025);
  // Warm spiral notebook illuminated by dark bedside lamp
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 34;
  ctx.fillStyle = '#e7dfd0';
  kit.rrect(ctx, -205, -230, 410, 460, 14);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Spiral rings on top
  ctx.strokeStyle = '#44403c';
  ctx.lineWidth = 4;
  for (let r = -170; r <= 170; r += 34) {
    ctx.beginPath(); ctx.arc(r, -230, 12, Math.PI * 0.7, Math.PI * 2.3); ctx.stroke();
  }
  // Ruled lines
  ctx.strokeStyle = 'rgba(100,90,78,0.28)';
  ctx.lineWidth = 1.4;
  for (let y = -150; y <= 190; y += 48) {
    ctx.beginPath(); ctx.moveTo(-175, y); ctx.lineTo(175, y); ctx.stroke();
  }

  ctx.font = '700 30px Kanit, IBMPlexSansThai, sans-serif';
  ctx.fillStyle = '#1c1917';
  ctx.textAlign = 'left';
  ctx.fillText('Stanford Study (2023)', -162, -168);
  const rows = [
    '1. สูดเข้าลึก 1 ครั้งทางจมูก',
    '2. สูดซ้ำสั้นๆ เติมลมอีก 1 จังหวะ',
    '3. ผ่อนออกช้าๆ ยาวๆ ทางปาก',
    '4. ทำวันละ 5 นาที ต่อเนื่อง 28 วัน',
    '✓ อารมณ์ดีขึ้น & อัตราหายใจสงบลง',
  ];
  rows.forEach((txt, i) => {
    const a = kit.easeOutCubic(kit.clamp01((u * 4 - i * 0.55) / 0.5));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = `${i === 4 ? 700 : 500} 23px IBMPlexSansThai, sans-serif`;
    ctx.fillStyle = i === 4 ? '#b45309' : '#292524';
    ctx.fillText(txt, -162, -110 + i * 56);
    ctx.restore();
  });
  ctx.restore();
}

function drawScene(ctx, W, H, idx, u, localT, t, env, plan) {
  const sc = plan.scenes[idx];
  const cap = kit.getActiveCaption(plan, idx, t);

  // Warm dark cinema vignette (#0d0a08)
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.54, 40, W * 0.5, H * 0.5, W * 0.98);
  bg.addColorStop(0, '#221811');
  bg.addColorStop(0.55, '#110d0a');
  bg.addColorStop(1, '#050403');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Top Minimalist Kinetic Blur-Reveal Caption (Signature ref_05 placement!)
  if (cap) {
    ctx.save();
    const enter = kit.easeOutCubic(kit.clamp01((t - cap.start) / 0.25));
    ctx.globalAlpha = 0.2 + 0.8 * enter;
    const font = '600 34px Kanit, IBMPlexSansThai, sans-serif';
    ctx.font = font;
    const lines = kit.wrapThai(ctx, cap.text, W - 96);
    lines.forEach((ln, li) => {
      kit.drawHighlightedText(ctx, ln, cap.highlight, W / 2, 165 + li * 48, font, '#d6d3d1', '#fbbf24', '#000000', 4);
    });
    ctx.restore();
  }

  // Centerpiece dark cinema illustration
  if (sc.visual === 'double_inhale') drawAlveoliLungs(ctx, W / 2, 620, u, t);
  else if (sc.visual === 'brain_vagus') drawSagittalBrainVagus(ctx, W / 2, 620, t);
  else if (sc.visual === 'ecg_trace') drawEcgMonitor(ctx, W, 620, u, t);
  else drawStanfordNotepad(ctx, W / 2, 640, u);

  // Subtle amber scientific footer tag
  ctx.font = '600 18px IBMPlexSansThai, sans-serif';
  ctx.fillStyle = 'rgba(251,191,36,0.75)';
  ctx.textAlign = 'center';
  ctx.fillText(sc.label || '', W / 2, H - 155);
}

async function main() {
  const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  await kit.renderToMp4({ plan, outMp4: process.argv[3], drawScene, previewPath: process.argv[4] || null, previewSceneIdx: 1, lightWatermark: false });
  console.log('RENDERED:', process.argv[3]);
}
main().catch((e) => { console.error(e); process.exit(1); });
