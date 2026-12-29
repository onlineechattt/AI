#!/usr/bin/env node
'use strict';
/**
 * 01. wireframe-chorus-reel
 * 3D Perspective Wireframe Dance Chorus + Floating Syllable Tags + Multi-Track Harmony Pitch Roll
 */
const fs = require('fs');
const path = require('path');
const kit = require(path.resolve(__dirname, 'canvas_kit.cjs'));
kit.registerFonts([path.resolve(__dirname, '../assets')]);

const PALETTES = [
  '#38bdf8', '#22d3ee', '#818cf8', '#a78bfa', '#f472b6',
  '#34d399', '#fbbf24', '#fb7185', '#60a5fa',
];

function proj3D(x, y, z, cx, cy, fov = 560) {
  const dz = Math.max(0.8, z + 5.2);
  const s = fov / dz;
  return { x: cx + x * s, y: cy - y * s, s, z: dz };
}

function drawWireLimb(ctx, p1, p2, r1, r2, color, rings = 5) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.25;
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  // Side rails
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(p1.x + nx * r1 * side, p1.y + ny * r1 * side);
    ctx.lineTo(p2.x + nx * r2 * side, p2.y + ny * r2 * side);
    ctx.stroke();
  }
  // Center spine
  ctx.globalAlpha *= 0.6;
  ctx.beginPath();
  ctx.moveTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.stroke();
  ctx.globalAlpha /= 0.6;
  // Elliptical wireframe rings
  for (let i = 0; i <= rings; i++) {
    const k = i / rings;
    const rx = kit.lerp(p1.x, p2.x, k);
    const ry = kit.lerp(p1.y, p2.y, k);
    const rad = kit.lerp(r1, r2, k);
    ctx.beginPath();
    ctx.ellipse(rx, ry, Math.max(1.5, rad), Math.max(1.2, rad * 0.42), Math.atan2(dy, dx) + Math.PI / 2, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawWireDancer(ctx, cx, cy, d3, phase, groove, color, syllable, singing) {
  const { x: bx, y: by, z: bz } = d3;
  const bounce = Math.abs(Math.sin(phase * Math.PI * 2)) * 0.16 * groove;
  const sway = Math.sin(phase * Math.PI * 2) * 0.18 * groove;
  const armWave = Math.sin(phase * Math.PI * 2 + bx * 0.9) * 0.42;

  const hip = proj3D(bx + sway * 0.4, by - 0.05 + bounce, bz, cx, cy);
  const chest = proj3D(bx + sway * 0.85, by + 0.62 + bounce, bz - 0.04, cx, cy);
  const head = proj3D(bx + sway * 0.95, by + 1.02 + bounce, bz - 0.06, cx, cy);

  const lShoulder = proj3D(bx - 0.30 + sway * 0.8, by + 0.66 + bounce, bz, cx, cy);
  const rShoulder = proj3D(bx + 0.30 + sway * 0.8, by + 0.66 + bounce, bz, cx, cy);
  const lElbow = proj3D(bx - 0.56 + sway * 0.5, by + 0.36 + bounce + armWave * 0.45, bz - 0.18, cx, cy);
  const rElbow = proj3D(bx + 0.56 + sway * 0.5, by + 0.36 + bounce - armWave * 0.45, bz - 0.18, cx, cy);
  const lHand = proj3D(bx - 0.45 + sway * 0.3, by + 0.62 + bounce + armWave * 0.72, bz - 0.32, cx, cy);
  const rHand = proj3D(bx + 0.45 + sway * 0.3, by + 0.62 + bounce - armWave * 0.72, bz - 0.32, cx, cy);

  const lKnee = proj3D(bx - 0.24 + sway * 0.2, by - 0.62 + bounce * 0.5, bz - 0.14, cx, cy);
  const rKnee = proj3D(bx + 0.24 + sway * 0.2, by - 0.62 + bounce * 0.5, bz - 0.14, cx, cy);
  const lFoot = proj3D(bx - 0.32, by - 1.24, bz, cx, cy);
  const rFoot = proj3D(bx + 0.32, by - 1.24, bz, cx, cy);

  const sc = hip.s / 105;
  ctx.save();
  ctx.globalAlpha = kit.clamp01(1.12 - (bz + 0.5) * 0.22);
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;

  // Translucent neon fill silhouette behind mesh
  ctx.fillStyle = color;
  ctx.globalAlpha *= 0.14;
  ctx.beginPath();
  ctx.arc(head.x, head.y, 18 * sc, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha /= 0.14;

  // Draw wireframe limbs & torso
  drawWireLimb(ctx, hip, chest, 20 * sc, 25 * sc, color, 6);
  drawWireLimb(ctx, lShoulder, lElbow, 8 * sc, 6.5 * sc, color, 4);
  drawWireLimb(ctx, lElbow, lHand, 6.5 * sc, 5 * sc, color, 4);
  drawWireLimb(ctx, rShoulder, rElbow, 8 * sc, 6.5 * sc, color, 4);
  drawWireLimb(ctx, rElbow, rHand, 6.5 * sc, 5 * sc, color, 4);
  drawWireLimb(ctx, hip, lKnee, 11 * sc, 8.5 * sc, color, 4);
  drawWireLimb(ctx, lKnee, lFoot, 8 * sc, 6.5 * sc, color, 4);
  drawWireLimb(ctx, hip, rKnee, 11 * sc, 8.5 * sc, color, 4);
  drawWireLimb(ctx, rKnee, rFoot, 8 * sc, 6.5 * sc, color, 4);

  // Wireframe head sphere
  const hr = 18 * sc;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(head.x, head.y, hr, 0, Math.PI * 2);
  ctx.stroke();
  for (const f of [0.35, 0.72]) {
    ctx.beginPath();
    ctx.ellipse(head.x, head.y, hr * f, hr, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(head.x, head.y, hr, hr * f * 0.7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Glowing active mouth & floating syllable tag!
  if (singing) {
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#fb7185';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.ellipse(head.x, head.y + hr * 0.32, 4.5 * sc, 3.2 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 8;
    ctx.font = `700 ${Math.round(13 * Math.max(0.85, sc))}px ChakraPetch, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e0f2fe';
    ctx.fillText(syllable, head.x, head.y - hr - 10 * sc);
  }
  ctx.restore();
}

function getFormation(name, i, t) {
  const n = 9;
  const k = i - 4; // -4..+4
  if (name === 'v_wave') {
    return { x: k * 0.52, y: 0.0, z: Math.abs(k) * 0.42 };
  }
  if (name === 'lean_groove') {
    const row = i < 4 ? 0 : 1;
    const col = i < 4 ? (i - 1.5) : (i - 6);
    return { x: col * 0.72 + Math.sin(t * 2.4) * 0.16, y: 0.0, z: row * 0.95 };
  }
  if (name === 'line_bounce') {
    return { x: k * 0.46, y: 0.0, z: 0.4 + Math.sin(t * 3 + i * 0.7) * 0.35 };
  }
  if (name === 'arc_lift') {
    const ang = (k / 4) * 1.15;
    return { x: Math.sin(ang) * 2.0, y: 0.0, z: (1 - Math.cos(ang)) * 1.6 };
  }
  if (name === 'diamond_pulse') {
    const coords = [
      [0, -0.35], [-0.75, 0.25], [0.75, 0.25], [-1.45, 0.85], [0, 0.85],
      [1.45, 0.85], [-0.75, 1.45], [0.75, 1.45], [0, 1.95],
    ];
    return { x: coords[i][0], y: 0.0, z: coords[i][1] };
  }
  // finale_pose: center lead rises, others kneel in crescent
  if (i === 4) return { x: 0, y: 0.28, z: -0.25 };
  const ang = (k / 4) * 1.25;
  return { x: Math.sin(ang) * 1.95, y: -0.24, z: 0.6 + (1 - Math.cos(ang)) * 1.0 };
}

function drawScene(ctx, W, H, idx, u, localT, t, env, plan) {
  const sc = plan.scenes[idx];
  const chords = plan.chords;
  const chIdx = sc.chordIdx ?? idx;
  const ch = chords[chIdx % chords.length];
  const nextCh = chords[(chIdx + 1) % chords.length];

  // Deep obsidian-midnight gradient stage
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.42, 40, W * 0.5, H * 0.45, W * 0.95);
  bg.addColorStop(0, '#0d1b2a');
  bg.addColorStop(0.55, '#070d16');
  bg.addColorStop(1, '#03050a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle radial stage floor rings
  ctx.save();
  ctx.strokeStyle = 'rgba(56,189,248,0.12)';
  ctx.lineWidth = 1.2;
  for (let r = 1; r <= 5; r++) {
    ctx.beginPath();
    ctx.ellipse(W * 0.5, H * 0.60, r * 86, r * 26, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Top telemetry HUD bar (Title + Live Chord Badge + 9 voice LEDs)
  ctx.save();
  ctx.fillStyle = 'rgba(10,18,30,0.86)';
  kit.rrect(ctx, 26, 32, W - 52, 54, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(56,189,248,0.28)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.font = '700 20px ChakraPetch, sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(plan.title || 'HARMONY CHORUS', 46, 59);

  // Chord pill in center-right
  ctx.fillStyle = 'rgba(56,189,248,0.18)';
  kit.rrect(ctx, W * 0.48, 42, 128, 34, 9);
  ctx.fill();
  ctx.font = '700 20px ChakraPetch, sans-serif';
  ctx.fillStyle = '#fbbf24';
  ctx.textAlign = 'center';
  ctx.fillText(`${ch.roman} · ${ch.name}`, W * 0.48 + 64, 59);

  // 9 color-coded LED bars on top right
  for (let i = 0; i < 9; i++) {
    const active = (Math.sin(t * 7 + i * 0.8) + env * 2) > 0.2;
    ctx.fillStyle = active ? PALETTES[i] : 'rgba(148,163,184,0.22)';
    kit.rrect(ctx, W - 182 + i * 16, 50, 10, 18, 3);
    ctx.fill();
  }
  ctx.restore();

  // Subtitle / Harmony label pill under top bar
  ctx.save();
  ctx.font = '600 22px ChakraPetch, Kanit, sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'center';
  ctx.fillText(ch.label || plan.subtitle, W * 0.5, 114);
  ctx.restore();

  // Compute smooth interpolated 3D dancer formations & Z-sort (back to front)
  const dancers = [];
  const prevCh = chords[Math.max(0, chIdx - 1)];
  const morph = kit.easeInOutCubic(kit.clamp01(localT / 0.75));
  for (let i = 0; i < 9; i++) {
    const pA = getFormation(prevCh.formation, i, t);
    const pB = getFormation(ch.formation, i, t);
    const pos = {
      x: kit.lerp(pA.x, pB.x, morph),
      y: kit.lerp(pA.y, pB.y, morph),
      z: kit.lerp(pA.z, pB.z, morph),
    };
    dancers.push({ i, pos });
  }
  dancers.sort((a, b) => b.pos.z - a.pos.z);
  const beatPhase = (t * 2.0) % 1.0;
  for (const d of dancers) {
    drawWireDancer(ctx, W * 0.5, H * 0.44, d.pos, beatPhase + d.i * 0.04, 0.95 + env * 0.4, PALETTES[d.i], ch.syllable, true);
  }

  // Lyric / Explanation caption above the piano roll
  ctx.save();
  kit.drawHighlightedText(
    ctx,
    sc.lyric || '',
    sc.highlight || '',
    W * 0.5,
    H * 0.705,
    '700 30px Kanit, ChakraPetch, sans-serif',
    '#f8fafc',
    '#34d399',
    '#020617',
    6
  );
  ctx.restore();

  // Bottom Multi-Track Glowing Harmony Pitch-Contour Roll (C3 - C6)
  const rollX = 52;
  const rollY = H * 0.755;
  const rollW = W - 82;
  const rollH = 225;
  ctx.save();
  ctx.fillStyle = 'rgba(7,12,22,0.88)';
  kit.rrect(ctx, 24, rollY - 12, W - 48, rollH + 30, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148,163,184,0.22)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Pitch grid lines C3..C6
  const refNotes = [
    { m: 84, lbl: 'C6' }, { m: 79, lbl: 'G5' }, { m: 72, lbl: 'C5' },
    { m: 67, lbl: 'G4' }, { m: 60, lbl: 'C4' }, { m: 55, lbl: 'G3' }, { m: 48, lbl: 'C3' },
  ];
  const minM = 44, maxM = 86;
  const noteY = (m) => rollY + rollH - ((m - minM) / (maxM - minM)) * rollH;
  ctx.font = '600 13px ChakraPetch, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (const rn of refNotes) {
    const yy = noteY(rn.m);
    ctx.strokeStyle = 'rgba(148,163,184,0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rollX + 12, yy);
    ctx.lineTo(rollX + rollW, yy);
    ctx.stroke();
    ctx.fillStyle = '#64748b';
    ctx.fillText(rn.lbl, rollX + 4, yy);
  }

  // Scrolling time window: playhead at 62% of roll width
  const winSec = 7.5;
  const playX = rollX + 16 + (rollW - 24) * 0.62;
  const tToX = (ts) => playX + ((ts - t) / winSec) * (rollW - 24);

  ctx.save();
  ctx.beginPath();
  ctx.rect(rollX + 12, rollY - 4, rollW - 14, rollH + 8);
  ctx.clip();

  for (const c of chords) {
    const x0 = tToX(c.start);
    const x1 = tToX(c.end - 0.08);
    if (x1 < rollX || x0 > rollX + rollW) continue;
    c.midi.forEach((m, mi) => {
      const yy = noteY(m);
      const col = PALETTES[(mi * 2) % PALETTES.length];
      const active = t >= c.start && t <= c.end;
      ctx.strokeStyle = col;
      ctx.lineWidth = active ? 4.2 : 2.6;
      ctx.globalAlpha = active ? 0.98 : 0.48;
      ctx.shadowColor = col;
      ctx.shadowBlur = active ? 12 : 4;
      ctx.beginPath();
      // Subtle organic vocal vibrato sine on pitch line
      const steps = 20;
      for (let s = 0; s <= steps; s++) {
        const px = kit.lerp(x0, x1, s / steps);
        const py = yy + Math.sin((s / steps) * 18 + mi) * (active ? 2.2 : 1.0);
        if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      // Glowing note head right on playhead
      if (active) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(playX, yy, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }
  ctx.restore();

  // Playhead vertical dashed laser line
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(playX, rollY - 4);
  ctx.lineTo(playX, rollY + rollH + 4);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

async function main() {
  const planPath = process.argv[2];
  const outMp4 = process.argv[3];
  const previewPath = process.argv[4] || null;
  const plan = JSON.parse(fs.readFileSync(planPath, 'utf8'));
  await kit.renderToMp4({ plan, outMp4, drawScene, previewPath, previewSceneIdx: 1, lightWatermark: false });
  console.log('RENDERED:', outMp4);
}
main().catch((e) => { console.error(e); process.exit(1); });
