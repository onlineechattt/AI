#!/usr/bin/env node
'use strict';
/**
 * 07. flat25d-drama-series-reel
 * 2.5D Soft-Lit Flat-Shaded Multi-Voice Episodic Drama (Stylized Puppets w/ Nametags + Prop Spotlight + Multi-Room Parallax)
 */
const fs = require('fs');
const path = require('path');
const kit = require(path.resolve(__dirname, 'canvas_kit.cjs'));
kit.registerFonts([path.resolve(__dirname, '../assets')]);

function draw25DPuppet(ctx, x, y, cfg, talking, env, t) {
  ctx.save();
  const bob = Math.sin(t * 3.8 + x * 0.01) * (talking ? 3.5 : 1.5);
  ctx.translate(x, y + bob);
  const scale = cfg.scale || 1.0;
  ctx.scale(scale, scale);

  // Floor contact shadow
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(0, 212, 68, 16, 0, 0, Math.PI * 2); ctx.fill();

  // Legs (soft 2.5D shading)
  const legG = ctx.createLinearGradient(-35, 90, 35, 210);
  legG.addColorStop(0, '#475569');
  legG.addColorStop(1, '#1e293b');
  ctx.fillStyle = legG;
  kit.rrect(ctx, -34, 96, 26, 108, 10); ctx.fill();
  kit.rrect(ctx, 8, 96, 26, 108, 10); ctx.fill();
  // Shoes
  ctx.fillStyle = '#0f172a';
  kit.rrect(ctx, -40, 196, 36, 16, 8); ctx.fill();
  kit.rrect(ctx, 6, 196, 36, 16, 8); ctx.fill();

  // Torso w/ soft 2.5D directional lighting
  const bodyG = ctx.createLinearGradient(-52, -20, 52, 110);
  bodyG.addColorStop(0, cfg.shirtLight);
  bodyG.addColorStop(1, cfg.shirtDark);
  ctx.fillStyle = bodyG;
  kit.rrect(ctx, -48, -22, 96, 132, 34);
  ctx.fill();

  // Optional apron for auntie
  if (cfg.apron) {
    ctx.fillStyle = '#f8fafc';
    kit.rrect(ctx, -34, 12, 68, 96, 14);
    ctx.fill();
  }

  // Chest nametag (Signature ref_07 detail!)
  ctx.fillStyle = '#ffffff';
  kit.rrect(ctx, -28, 2, 56, 22, 5);
  ctx.fill();
  ctx.fillStyle = cfg.tagColor || '#2563eb';
  ctx.fillRect(-28, 2, 56, 5);
  ctx.font = '700 13px Kanit, sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cfg.name, 0, 15);

  // Gesturing Arm
  const armAng = talking ? -0.35 + Math.sin(t * 7) * 0.16 : 0.1;
  ctx.save();
  ctx.translate(42, 4);
  ctx.rotate(armAng);
  ctx.fillStyle = '#e5b899';
  kit.rrect(ctx, -10, 0, 22, 76, 11);
  ctx.fill();
  ctx.restore();

  // Cylindrical 2.5D Head with soft cheek highlight
  const headG = ctx.createLinearGradient(-46, -125, 46, -28);
  headG.addColorStop(0, '#f7d3b7');
  headG.addColorStop(1, '#d69d78');
  ctx.fillStyle = headG;
  kit.rrect(ctx, -44, -124, 88, 96, 38);
  ctx.fill();

  // Hair cap
  ctx.fillStyle = cfg.hair;
  kit.rrect(ctx, -47, -134, 94, 42, 22);
  ctx.fill();
  if (cfg.bun) {
    ctx.beginPath(); ctx.arc(-44, -106, 20, 0, Math.PI * 2); ctx.fill();
  }

  // Eyebrows & Eyes (facing dir)
  const dir = cfg.dir || 1;
  const blink = (t % 3.9) > 3.76;
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(dir * 6 - 24, -92, 18, 5);
  ctx.fillRect(dir * 6 + 6, -92, 18, 5);
  if (!blink) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(dir * 6 - 15, -76, 8, 0, Math.PI * 2);
    ctx.arc(dir * 6 + 15, -76, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(dir * 6 - 13 + dir * 2, -76, 4.2, 0, Math.PI * 2);
    ctx.arc(dir * 6 + 17 + dir * 2, -76, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glasses for Auntie
  if (cfg.glasses) {
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(dir * 6 - 15, -76, 12, 0, Math.PI * 2);
    ctx.arc(dir * 6 + 15, -76, 12, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Animated expressive mouth
  const mh = talking ? 4 + env * 12 : 2;
  ctx.fillStyle = '#7f1d1d';
  ctx.beginPath();
  if (talking && mh > 4.5) {
    ctx.ellipse(dir * 8, -48, 10, mh * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#5c3a2b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(dir * 8, -50, 9, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}

const CAST = {
  narrator: { name: 'นนท์', shirtLight: '#3b82f6', shirtDark: '#1d4ed8', hair: '#1e1b18', tagColor: '#1d4ed8', dir: 1 },
  auntie: { name: 'ป้าแจ่ม', shirtLight: '#ec4899', shirtDark: '#be185d', hair: '#94a3b8', apron: true, bun: true, glasses: true, tagColor: '#db2777', dir: -1 },
  landlord: { name: 'เฮียชัย', shirtLight: '#f97316', shirtDark: '#c2410c', hair: '#27272a', tagColor: '#ea580c', dir: -1 },
};

function drawCurryShopBg(ctx, W, H, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#3a3028');
  g.addColorStop(0.68, '#54463a');
  g.addColorStop(0.68, '#2d2621');
  g.addColorStop(1, '#1c1714');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Warm overhead hanging lamps + volumetric light cones
  for (const lx of [180, 540]) {
    ctx.fillStyle = 'rgba(253,224,71,0.09)';
    ctx.beginPath();
    ctx.moveTo(lx - 26, 200); ctx.lineTo(lx + 26, 200);
    ctx.lineTo(lx + 185, 880); ctx.lineTo(lx - 185, 880);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1c1917'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, 180); ctx.stroke();
    ctx.fillStyle = '#d97706';
    ctx.beginPath(); ctx.arc(lx, 195, 34, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.arc(lx, 200, 14, 0, Math.PI * 2); ctx.fill();
  }

  // Menu board on back wall ("ข้าวแกง 40 บาท")
  ctx.fillStyle = '#1e293b';
  kit.rrect(ctx, 210, 260, 300, 124, 12); ctx.fill();
  ctx.strokeStyle = '#d97706'; ctx.lineWidth = 4; ctx.stroke();
  ctx.font = '700 30px Kanit, sans-serif';
  ctx.fillStyle = '#fde047'; ctx.textAlign = 'center';
  ctx.fillText('ข้าวแกงป้าแจ่ม', 360, 306);
  ctx.font = '700 28px Kanit, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('1 อย่าง 35 · 2 อย่าง 40 บ.', 360, 348);

  // Stainless steel curry counter & food trays
  ctx.fillStyle = '#94a3b8';
  kit.rrect(ctx, 48, 720, W - 96, 150, 14); ctx.fill();
  ctx.fillStyle = '#64748b';
  ctx.fillRect(48, 764, W - 96, 106);
  const trayCols = ['#f59e0b', '#ef4444', '#22c55e', '#d97706'];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = trayCols[i];
    kit.rrect(ctx, 88 + i * 142, 726, 118, 30, 8); ctx.fill();
  }
}

function drawSlipSpotlight(ctx, W, H, sc, localT) {
  const bg = ctx.createRadialGradient(W / 2, H * 0.45, 30, W / 2, H * 0.48, W * 0.85);
  bg.addColorStop(0, '#263445');
  bg.addColorStop(1, '#090e14');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const pop = kit.easeOutBack(kit.clamp01(localT / 0.5));
  ctx.save();
  ctx.translate(W / 2, 540);
  ctx.rotate(-0.045);
  ctx.scale(0.88 + 0.12 * pop, 0.88 + 0.12 * pop);
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 40;
  ctx.fillStyle = '#f8fafc';
  kit.rrect(ctx, -235, -165, 470, 330, 22);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Blue bank header strip
  ctx.fillStyle = '#1d4ed8';
  kit.rrect(ctx, -235, -165, 470, 68, 20);
  ctx.fill();
  ctx.fillRect(-235, -120, 470, 24);
  ctx.font = '700 28px Kanit, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText(sc.slipTitle || 'โอนเงินอัตโนมัติ', -205, -122);

  // Verified paid stamp
  ctx.fillStyle = '#16a34a';
  kit.rrect(ctx, 82, -148, 128, 36, 18); ctx.fill();
  ctx.font = '700 18px Kanit, sans-serif';
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
  ctx.fillText('✓ สำเร็จแล้ว', 146, -124);

  // Big transfer amount
  ctx.font = '800 56px Kanit, sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'center';
  ctx.fillText(sc.slipAmount || '15,000.00 บาท', 0, -10);

  ctx.font = '600 24px Prompt, sans-serif';
  ctx.fillStyle = '#475569';
  ctx.fillText(sc.slipNote || 'ค่าเช่าร้านซอย 4 (ชำระแล้ว)', 0, 56);

  // Barcode aesthetic bottom
  ctx.fillStyle = '#1e293b';
  for (let b = -180; b < 180; b += 9) {
    const bw = ((b * 7) % 5 === 0) ? 5 : 2;
    ctx.fillRect(b, 102, bw, 36);
  }
  ctx.restore();
}

function drawTwilightBg(ctx, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1e1b4b');
  g.addColorStop(0.55, '#581c87');
  g.addColorStop(0.75, '#9a3412');
  g.addColorStop(0.75, '#1c1917');
  g.addColorStop(1, '#09090b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Glowing streetlamp halo
  const halo = ctx.createRadialGradient(560, 320, 10, 560, 320, 220);
  halo.addColorStop(0, 'rgba(253,224,71,0.45)');
  halo.addColorStop(1, 'rgba(253,224,71,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(560, 320, 220, 0, Math.PI * 2); ctx.fill();
}

function drawScene(ctx, W, H, idx, u, localT, t, env, plan) {
  const sc = plan.scenes[idx];
  const cap = kit.getActiveCaption(plan, idx, t);
  const spk = sc.speaker || 'narrator';

  if (sc.loc === 'slip_closeup') {
    drawSlipSpotlight(ctx, W, H, sc, localT);
  } else if (sc.loc === 'landlord_confront') {
    drawTwilightBg(ctx, W, H);
    draw25DPuppet(ctx, 215, 650, { ...CAST.narrator, scale: 1.02 }, false, 0, t);
    draw25DPuppet(ctx, 515, 645, { ...CAST.landlord, scale: 1.08 }, env > 0.08, env, t);
  } else if (sc.loc === 'auntie_talk') {
    drawCurryShopBg(ctx, W, H, t);
    draw25DPuppet(ctx, 205, 650, { ...CAST.narrator, scale: 1.0 }, false, 0, t);
    draw25DPuppet(ctx, 515, 645, { ...CAST.auntie, scale: 1.05 }, env > 0.08, env, t);
  } else {
    drawCurryShopBg(ctx, W, H, t);
    draw25DPuppet(ctx, 280, 645, { ...CAST.narrator, scale: 1.05 }, env > 0.08, env, t);
    draw25DPuppet(ctx, 535, 650, { ...CAST.auntie, scale: 0.96 }, false, 0, t);
  }

  // Top dramatic context pill
  if (sc.topPill) {
    ctx.save();
    ctx.font = '700 22px Kanit, sans-serif';
    const pw = Math.min(W - 90, ctx.measureText(sc.topPill).width + 48);
    ctx.fillStyle = 'rgba(15,23,42,0.82)';
    kit.rrect(ctx, (W - pw) / 2, 108, pw, 48, 12);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sc.topPill, W / 2, 132);
    ctx.restore();
  }

  // Bottom Bold Drama Cinema Subtitles (White with thick dark stroke + active accent)
  if (cap) {
    ctx.save();
    const font = '700 30px Kanit, Prompt, sans-serif';
    ctx.font = font;
    const lines = kit.wrapThai(ctx, cap.text, W - 58);
    const baseY = H - 220;
    const spkAccent = spk === 'auntie' ? '#f9a8d4' : spk === 'landlord' ? '#fdba74' : '#fde047';
    lines.forEach((ln, li) => {
      kit.drawHighlightedText(ctx, ln, cap.highlight, W / 2, baseY + li * 44, font, '#ffffff', spkAccent, '#020617', 7);
    });
    ctx.restore();
  }
}

async function main() {
  const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  await kit.renderToMp4({ plan, outMp4: process.argv[3], drawScene, previewPath: process.argv[4] || null, previewSceneIdx: 2, lightWatermark: false });
  console.log('RENDERED:', process.argv[3]);
}
main().catch((e) => { console.error(e); process.exit(1); });
