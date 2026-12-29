#!/usr/bin/env node
'use strict';
/**
 * 06. pixel-timelapse-science-reel
 * 16-Bit SNES/GBA Pixel-Art Microscopic Time-Lapse Science (180x320 crisp nearest-neighbor buffer + Accelerating Time HUD)
 */
const fs = require('fs');
const path = require('path');
const kit = require(path.resolve(__dirname, 'canvas_kit.cjs'));
kit.registerFonts([path.resolve(__dirname, '../assets')]);

const PW = 180, PH = 320;
const pCanvas = kit.createCanvas(PW, PH);
const pctx = pCanvas.getContext('2d');

function drawPixelScene(stage, u, t) {
  // Sky / Ambient Backdrop cycling day-night across accelerated time-lapse!
  const skyColors = {
    macro_start: ['#5aa9e6', '#8ecae6'],
    micro_acid: ['#243447', '#354f69'],
    enamel_dissolve: ['#1c2838', '#2c3e55'],
    dentin_breach: ['#3b2c4a', '#593d5c'],
    pulp_warning: ['#261421', '#4a1c2d'],
    macro_end: ['#f4a261', '#e9c46a'],
  };
  const [s0, s1] = skyColors[stage] || ['#243447', '#354f69'];
  for (let y = 0; y < PH; y += 4) {
    const k = y / PH;
    pctx.fillStyle = k < 0.45 ? s0 : s1;
    pctx.fillRect(0, y, PW, 4);
  }
  // Pixel clouds / ambient specks
  pctx.fillStyle = 'rgba(255,255,255,0.14)';
  for (let c = 0; c < 5; c++) {
    const cx = Math.floor(((c * 44 + t * 14) % (PW + 40)) - 20);
    const cy = 54 + (c % 3) * 18;
    pctx.fillRect(cx, cy, 24, 5);
    pctx.fillRect(cx + 4, cy - 3, 14, 3);
  }

  if (stage === 'macro_start' || stage === 'macro_end') {
    const damaged = stage === 'macro_end';
    // Pink gums at bottom
    pctx.fillStyle = '#e07a8c';
    pctx.fillRect(0, 218, PW, 102);
    pctx.fillStyle = '#c85d72';
    pctx.fillRect(0, 224, PW, 6);

    // Big 16-bit cartoon-scientific Molar Tooth
    pctx.fillStyle = '#f8f9fa';
    pctx.fillRect(36, 112, 108, 112);
    pctx.fillRect(42, 100, 38, 16);
    pctx.fillRect(100, 100, 38, 16);
    pctx.fillRect(46, 220, 32, 34);
    pctx.fillRect(102, 220, 32, 34);
    // Shading & crisp dark pixel outline
    pctx.fillStyle = '#d9e2ec';
    pctx.fillRect(124, 112, 20, 108);
    pctx.fillStyle = '#1e293b';
    pctx.fillRect(34, 112, 3, 112);
    pctx.fillRect(144, 112, 3, 112);
    pctx.fillRect(42, 98, 38, 3);
    pctx.fillRect(100, 98, 38, 3);
    pctx.fillRect(78, 106, 24, 3);

    if (!damaged) {
      // Tiny sugar cube dropping onto crown
      const sy = Math.floor(kit.lerp(72, 102, kit.easeOutCubic(kit.clamp01(u / 0.55))));
      pctx.fillStyle = '#fef08a';
      pctx.fillRect(82, sy, 14, 12);
      pctx.fillStyle = '#ffffff';
      pctx.fillRect(84, sy + 2, 5, 4);
      // Sparkle zoom box
      if (u > 0.5) {
        pctx.strokeStyle = '#fbbf24';
        pctx.lineWidth = 2;
        pctx.strokeRect(72, 94, 34, 28);
      }
    } else {
      // Dark brown jagged cavity crater + repair shield sparkles!
      pctx.fillStyle = '#4a2511';
      pctx.fillRect(72, 108, 36, 32);
      pctx.fillStyle = '#7c2d12';
      pctx.fillRect(78, 114, 24, 20);
      pctx.fillStyle = '#1f120b';
      pctx.fillRect(84, 120, 12, 10);
      // Fluoride blue sparkle barrier sweeping across
      const fx = Math.floor(kit.lerp(20, 160, u));
      pctx.fillStyle = '#38bdf8';
      for (let k = 0; k < 6; k++) {
        pctx.fillRect(fx - k * 5, 104 + (k % 3) * 14, 4, 4);
      }
    }
    return;
  }

  // MICROSCOPIC CROSS-SECTION STAGES (Enamel -> Dentin -> Pulp!)
  const erosionDepth =
    stage === 'micro_acid' ? Math.floor(kit.lerp(0, 14, u)) :
    stage === 'enamel_dissolve' ? Math.floor(kit.lerp(14, 52, u)) :
    stage === 'dentin_breach' ? Math.floor(kit.lerp(52, 104, u)) :
    Math.floor(kit.lerp(104, 142, u));

  // Layer 1: White-blue hydroxyapatite crystal enamel (y: 120..186)
  for (let gx = 0; gx < PW; gx += 12) {
    for (let gy = 120; gy < 186; gy += 11) {
      const distX = Math.abs(gx + 6 - 90);
      const pitDepth = Math.max(0, erosionDepth - distX * 0.95);
      if (gy < 120 + pitDepth) continue;
      pctx.fillStyle = ((gx + gy) % 24 === 0) ? '#dbeafe' : '#eff6ff';
      pctx.fillRect(gx + 1, gy + 1, 10, 9);
      pctx.fillStyle = '#93c5fd';
      pctx.fillRect(gx + 1, gy + 9, 10, 1);
    }
  }

  // Layer 2: Warm yellow Dentin tubules (y: 186..256)
  for (let gx = 0; gx < PW; gx += 8) {
    for (let gy = 186; gy < 256; gy += 8) {
      const distX = Math.abs(gx + 4 - 90);
      const pitDepth = Math.max(0, erosionDepth - distX * 0.85);
      if (gy < 120 + pitDepth) continue;
      pctx.fillStyle = (gx % 16 === 0) ? '#fde68a' : '#fcd34d';
      pctx.fillRect(gx, gy, 7, 7);
    }
  }

  // Layer 3: Crimson Nerve Pulp Chamber (y: 256..320)
  const throb = stage === 'pulp_warning' ? (Math.sin(t * 14) > 0 ? '#ef4444' : '#b91c1c') : '#991b1b';
  pctx.fillStyle = throb;
  pctx.fillRect(0, 256, PW, 64);
  // Pixel nerve filaments
  pctx.fillStyle = '#fde047';
  for (let nx = 24; nx < PW; nx += 28) {
    pctx.fillRect(nx, 266, 3, 44);
    pctx.fillRect(nx + 3, 278, 8, 3);
  }

  // Eroded dark-brown acid crater fill & falling Ca2+ / H+ pixel ions!
  pctx.fillStyle = '#7c2d12';
  for (let gx = 32; gx < 148; gx += 4) {
    const distX = Math.abs(gx - 90);
    const d = Math.max(0, erosionDepth - distX * 0.9);
    if (d > 4) {
      pctx.fillStyle = '#5c1d0c';
      pctx.fillRect(gx, 120 + d - 8, 4, 8);
    }
  }

  // Pixel S. mutans bacteria + green/yellow lactic acid (H+) drops bubbling!
  for (let b = 0; b < 9; b++) {
    const bx = Math.floor(54 + b * 9 + Math.sin(t * 5 + b) * 4);
    const by = Math.floor(104 + Math.min(erosionDepth * 0.65, 68) + Math.cos(t * 6 + b * 2) * 3);
    // Purple microbe body
    pctx.fillStyle = '#a855f7';
    pctx.fillRect(bx, by, 7, 7);
    pctx.fillStyle = '#f3e8ff';
    pctx.fillRect(bx + 1, by + 1, 2, 2);
    // Yellow acid bubble rising
    const ay = Math.floor(by - ((t * 28 + b * 17) % 34));
    pctx.fillStyle = '#facc15';
    pctx.fillRect(bx + 2, ay, 3, 3);
  }
}

function drawScene(ctx, W, H, idx, u, localT, t, env, plan) {
  const sc = plan.scenes[idx];
  drawPixelScene(sc.stage, u, t);

  // Upscale crisp 180x320 -> 720x1280 with nearest-neighbor (ZERO blur!)
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(pCanvas, 0, 0, PW, PH, 0, 0, W, H);
  ctx.imageSmoothingEnabled = true;

  // Top-left retro time-lapse HUD (`>>> ~3 WEEKS` + progress pips)
  ctx.save();
  ctx.fillStyle = 'rgba(10,15,24,0.72)';
  kit.rrect(ctx, 28, 44, 290, 68, 10);
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const arrows = '▶'.repeat(sc.arrows || 0);
  ctx.font = '700 20px ChakraPetch, sans-serif';
  ctx.fillStyle = '#fbbf24';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(arrows || '●', 44, 66);
  ctx.font = '700 28px ChakraPetch, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(sc.timeHud, 44 + (arrows ? arrows.length * 18 + 10 : 24), 68);

  // Pixel progress bar inside HUD
  for (let p = 0; p < 12; p++) {
    const filled = (p / 12) <= ((idx + u) / plan.scenes.length);
    ctx.fillStyle = filled ? '#fbbf24' : 'rgba(255,255,255,0.2)';
    ctx.fillRect(44 + p * 20, 92, 14, 8);
  }

  // Bold pixel-styled Thai headline banner
  const hy = 205;
  ctx.font = '700 42px ChakraPetch, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#0f172a';
  const lines = kit.wrapThai(ctx, sc.headline, W - 80);
  lines.forEach((ln, li) => {
    ctx.strokeText(ln, W / 2, hy + li * 52);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(ln, W / 2, hy + li * 52);
  });

  // Sub-explanation pixel pill below headline
  ctx.font = '700 26px ChakraPetch, sans-serif';
  const subY = hy + lines.length * 52 + 16;
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#0f172a';
  ctx.strokeText(sc.sub, W / 2, subY);
  ctx.fillStyle = '#fde047';
  ctx.fillText(sc.sub, W / 2, subY);
  ctx.restore();
}

async function main() {
  const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  await kit.renderToMp4({ plan, outMp4: process.argv[3], drawScene, previewPath: process.argv[4] || null, previewSceneIdx: 2, lightWatermark: false });
  console.log('RENDERED:', process.argv[3]);
}
main().catch((e) => { console.error(e); process.exit(1); });
