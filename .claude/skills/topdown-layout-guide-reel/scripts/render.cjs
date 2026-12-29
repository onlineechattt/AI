#!/usr/bin/env node
'use strict';
/**
 * 08. topdown-layout-guide-reel
 * Top-Down Architectural Floor-Plan Guide w/ Smoothly Morphing Furniture & Customer Avatars + 5-Plan Summary Sheet
 */
const fs = require('fs');
const path = require('path');
const kit = require(path.resolve(__dirname, 'canvas_kit.cjs'));
kit.registerFonts([path.resolve(__dirname, '../assets')]);

// Normalized room coords (0..1, 0..1) inside the architectural room box for 10 tables & 12 seated avatars!
const LAYOUTS = {
  grab_go: {
    tables: [
      [0.20, 0.24, 0.30, 0.10], [0.55, 0.24, 0.28, 0.10],
      [0.14, 0.86, 0.18, 0.08], [0.38, 0.86, 0.18, 0.08], [0.62, 0.86, 0.18, 0.08], [0.84, 0.86, 0.14, 0.08],
      [0.86, 0.45, 0.08, 0.14], [0.86, 0.65, 0.08, 0.14],
    ],
    people: [
      [0.24, 0.42], [0.36, 0.42], [0.50, 0.42], [0.64, 0.42],
      [0.14, 0.77], [0.38, 0.77], [0.62, 0.77], [0.84, 0.77],
      [0.77, 0.45], [0.77, 0.65],
    ],
  },
  window_solo: {
    tables: [
      [0.20, 0.20, 0.26, 0.09], [0.52, 0.20, 0.24, 0.09],
      [0.12, 0.44, 0.08, 0.18], [0.12, 0.68, 0.08, 0.18],
      [0.88, 0.44, 0.08, 0.18], [0.88, 0.68, 0.08, 0.18],
      [0.34, 0.86, 0.24, 0.08], [0.66, 0.86, 0.24, 0.08],
    ],
    people: [
      [0.21, 0.40], [0.21, 0.50], [0.21, 0.64], [0.21, 0.74],
      [0.79, 0.40], [0.79, 0.50], [0.79, 0.64], [0.79, 0.74],
      [0.34, 0.77], [0.66, 0.77],
    ],
  },
  paired_tables: {
    tables: [
      [0.20, 0.20, 0.28, 0.09], [0.54, 0.20, 0.24, 0.09],
      [0.22, 0.46, 0.14, 0.11], [0.50, 0.46, 0.14, 0.11], [0.78, 0.46, 0.14, 0.11],
      [0.22, 0.74, 0.14, 0.11], [0.50, 0.74, 0.14, 0.11], [0.78, 0.74, 0.14, 0.11],
    ],
    people: [
      [0.15, 0.46], [0.29, 0.46], [0.43, 0.46], [0.57, 0.46], [0.71, 0.46], [0.85, 0.46],
      [0.15, 0.74], [0.29, 0.74], [0.43, 0.74], [0.57, 0.74],
    ],
  },
  communal: {
    tables: [
      [0.20, 0.20, 0.28, 0.09], [0.54, 0.20, 0.24, 0.09],
      [0.32, 0.58, 0.18, 0.18], [0.50, 0.58, 0.18, 0.18], [0.68, 0.58, 0.18, 0.18],
      [0.14, 0.85, 0.14, 0.08], [0.50, 0.85, 0.18, 0.08], [0.84, 0.85, 0.14, 0.08],
    ],
    people: [
      [0.28, 0.44], [0.42, 0.44], [0.56, 0.44], [0.70, 0.44],
      [0.28, 0.72], [0.42, 0.72], [0.56, 0.72], [0.70, 0.72],
      [0.18, 0.58], [0.82, 0.58],
    ],
  },
  hybrid: {
    tables: [
      [0.20, 0.20, 0.28, 0.09], [0.54, 0.20, 0.24, 0.09],
      [0.15, 0.48, 0.09, 0.20], [0.44, 0.48, 0.13, 0.12], [0.64, 0.48, 0.13, 0.12],
      [0.85, 0.50, 0.10, 0.22], [0.35, 0.80, 0.26, 0.12], [0.72, 0.80, 0.24, 0.12],
    ],
    people: [
      [0.24, 0.44], [0.24, 0.54], [0.44, 0.39], [0.44, 0.57], [0.64, 0.39], [0.64, 0.57],
      [0.76, 0.50], [0.30, 0.71], [0.42, 0.71], [0.72, 0.71],
    ],
  },
};

const HAIR_COLS = ['#1e293b', '#451a03', '#334155', '#78350f', '#0f172a', '#57534e'];
const SHIRT_COLS = ['#60a5fa', '#f59e0b', '#34d399', '#f472b6', '#a78bfa', '#38bdf8'];

function drawRoom(ctx, rx, ry, rw, rh, layoutA, layoutB, m, mini = false) {
  ctx.save();
  // Room interior floor
  ctx.fillStyle = '#fbfaf6';
  kit.rrect(ctx, rx, ry, rw, rh, mini ? 8 : 18);
  ctx.fill();
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = mini ? 2 : 4;
  ctx.stroke();

  // Entrance door swing arc at top-right
  ctx.strokeStyle = 'rgba(30,41,59,0.35)';
  ctx.lineWidth = mini ? 1 : 2;
  ctx.beginPath();
  ctx.arc(rx + rw - (mini ? 6 : 16), ry + (mini ? 6 : 14), mini ? 14 : 42, Math.PI * 0.5, Math.PI);
  ctx.stroke();

  // Barista behind counter (top)
  const bx = rx + rw * 0.36;
  const by = ry + rh * 0.10;
  ctx.fillStyle = '#334155';
  ctx.beginPath(); ctx.ellipse(bx, by, mini ? 4 : 13, mini ? 3 : 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath(); ctx.arc(bx, by, mini ? 2.5 : 8, 0, Math.PI * 2); ctx.fill();

  // Smoothly interpolated wooden tables & espresso counter
  const A = LAYOUTS[layoutA] || LAYOUTS.grab_go;
  const B = LAYOUTS[layoutB] || A;
  for (let i = 0; i < A.tables.length; i++) {
    const tA = A.tables[i], tB = B.tables[i] || tA;
    const tx = rx + kit.lerp(tA[0], tB[0], m) * rw;
    const ty = ry + kit.lerp(tA[1], tB[1], m) * rh;
    const tw = kit.lerp(tA[2], tB[2], m) * rw;
    const th = kit.lerp(tA[3], tB[3], m) * rh;
    ctx.fillStyle = i < 2 ? '#d6c1a3' : '#e8d7bd';
    kit.rrect(ctx, tx - tw / 2, ty - th / 2, tw, th, mini ? 2 : 7);
    ctx.fill();
    ctx.strokeStyle = '#9a7f5d';
    ctx.lineWidth = mini ? 0.9 : 2;
    ctx.stroke();
  }

  // Smoothly interpolated top-down human customer avatars!
  for (let i = 0; i < A.people.length; i++) {
    const pA = A.people[i], pB = B.people[i] || pA;
    const px = rx + kit.lerp(pA[0], pB[0], m) * rw;
    const py = ry + kit.lerp(pA[1], pB[1], m) * rh;
    // Shoulders
    ctx.fillStyle = SHIRT_COLS[i % SHIRT_COLS.length];
    ctx.beginPath();
    ctx.ellipse(px, py, mini ? 4 : 14, mini ? 2.8 : 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head top view
    ctx.fillStyle = HAIR_COLS[i % HAIR_COLS.length];
    ctx.beginPath();
    ctx.arc(px, py, mini ? 2.6 : 8.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawScene(ctx, W, H, idx, u, localT, t, env, plan) {
  const sc = plan.scenes[idx];
  const cap = kit.getActiveCaption(plan, idx, t);

  // Architectural off-white dot paper (#f3f2ee)
  ctx.fillStyle = '#f3f2ee';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(30,41,59,0.06)';
  for (let gx = 24; gx < W; gx += 32) {
    for (let gy = 24; gy < H; gy += 32) ctx.fillRect(gx, gy, 2, 2);
  }

  // Top Header (Eyebrow + Highlighted Bold Title)
  ctx.font = '600 22px IBMPlexSansThai, sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.textAlign = 'center';
  ctx.fillText(sc.eyebrow || '', W / 2, 108);

  // Pastel marker underline behind title (Signature ref_08!)
  ctx.font = '700 42px IBMPlexSansThai, sans-serif';
  const tw = Math.min(W - 84, ctx.measureText(sc.title).width + 26);
  ctx.fillStyle = idx % 2 === 0 ? 'rgba(186,230,253,0.75)' : 'rgba(254,215,170,0.75)';
  kit.rrect(ctx, (W - tw) / 2, 152, tw, 24, 8);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.fillText(sc.title, W / 2, 162);

  if (sc.layout === 'overview') {
    // Final All-in-One 5-Plan Architectural Cheat Sheet Grid!
    const keys = [
      ['grab_go', '1. หน้าบาร์สั่งไว'],
      ['window_solo', '2. ชิดริมกระจก'],
      ['paired_tables', '3. โต๊ะคู่ต่อได้'],
      ['communal', '4. โต๊ะยาวกลางร้าน'],
      ['hybrid', '5. ผสมผสาน 3 โซน'],
    ];
    keys.forEach(([k, lbl], ki) => {
      const col = ki < 3 ? ki : ki - 3;
      const row = ki < 3 ? 0 : 1;
      const cw = 192, ch = 196;
      const x = row === 0 ? 52 + col * 212 : 158 + col * 212;
      const y = 240 + row * 255;
      const a = kit.easeOutBack(kit.clamp01((localT - ki * 0.14) / 0.35));
      ctx.save();
      ctx.globalAlpha = kit.clamp01(a);
      drawRoom(ctx, x, y, cw, ch, k, k, 1, true);
      ctx.font = '700 20px IBMPlexSansThai, sans-serif';
      ctx.fillStyle = '#1e293b';
      ctx.textAlign = 'center';
      ctx.fillText(lbl, x + cw / 2, y + ch + 28);
      ctx.restore();
    });
  } else {
    // Full Top-Down Room smoothly morphing from previous layout -> current layout!
    const prevKey = idx > 0 ? plan.scenes[idx - 1].layout : sc.layout;
    const morph = kit.easeInOutCubic(kit.clamp01(localT / 1.1));
    drawRoom(ctx, 56, 224, W - 112, 540, prevKey, sc.layout, morph, false);

    // Numbered Layout Name & Explanation underneath floor plan
    const badgeY = 824;
    ctx.fillStyle = '#475569';
    ctx.beginPath(); ctx.arc(W / 2 - 172, badgeY, 20, 0, Math.PI * 2); ctx.fill();
    ctx.font = '700 22px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sc.badgeNum || '', W / 2 - 172, badgeY + 1);

    ctx.font = '700 34px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'left';
    ctx.fillText(sc.layoutName || '', W / 2 - 140, badgeY + 1);

    ctx.font = '600 20px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'center';
    ctx.fillText(`${sc.layoutEn || ''} · ${sc.layoutNote || ''}`, W / 2, badgeY + 46);
  }

  // Bottom Deep Slate Pill Caption (Signature ref_08!)
  if (cap) {
    ctx.save();
    const font = '600 25px IBMPlexSansThai, sans-serif';
    ctx.font = font;
    const lines = kit.wrapThai(ctx, cap.text, W - 120);
    const mw = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const pw = Math.min(W - 76, mw + 54);
    const ph = lines.length * 36 + 26;
    const py = H - 205;
    ctx.fillStyle = '#2d3748';
    kit.rrect(ctx, (W - pw) / 2, py, pw, ph, 14);
    ctx.fill();
    lines.forEach((ln, li) => {
      kit.drawHighlightedText(ctx, ln, cap.highlight, W / 2, py + 29 + li * 36, font, '#f8fafc', '#fde047');
    });
    ctx.restore();
  }
}

async function main() {
  const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  await kit.renderToMp4({ plan, outMp4: process.argv[3], drawScene, previewPath: process.argv[4] || null, previewSceneIdx: 2, lightWatermark: true });
  console.log('RENDERED:', process.argv[3]);
}
main().catch((e) => { console.error(e); process.exit(1); });
