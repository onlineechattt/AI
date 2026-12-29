#!/usr/bin/env node
'use strict';
/**
 * 02. math-visual-proof-reel
 * Minimalist Alabaster Paper + Deep Crimson/Charcoal Mathematical & Algorithm Visual Proof
 */
const fs = require('fs');
const path = require('path');
const kit = require(path.resolve(__dirname, 'canvas_kit.cjs'));
kit.registerFonts([path.resolve(__dirname, '../assets')]);

const BG = '#f4f2ed';
const INK = '#1e1e1e';
const CRIMSON = '#941b3c';
const MUTED = '#9e9a92';

function drawStickFigure(ctx, x, y, scale, color, highlight = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  // Head
  ctx.beginPath();
  ctx.arc(0, -18, 7, 0, Math.PI * 2);
  ctx.fill();
  // Torso rounded pill
  kit.rrect(ctx, -6, -9, 12, 19, 5);
  ctx.fill();
  // Legs
  ctx.beginPath();
  ctx.moveTo(-3.2, 10); ctx.lineTo(-4.2, 23);
  ctx.moveTo(3.2, 10); ctx.lineTo(4.2, 23);
  ctx.stroke();
  if (highlight) {
    ctx.strokeStyle = CRIMSON;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, 29, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCaptionPill(ctx, W, H, cap) {
  if (!cap) return;
  ctx.save();
  const font = '600 24px IBMPlexSansThai, sans-serif';
  ctx.font = font;
  const lines = kit.wrapThai(ctx, cap.text, W - 130);
  const maxW = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const pillW = Math.min(W - 84, maxW + 52);
  const pillH = lines.length * 36 + 26;
  const py = H - 205;
  ctx.fillStyle = '#e9e5dc';
  kit.rrect(ctx, (W - pillW) / 2, py, pillW, pillH, 14);
  ctx.fill();
  lines.forEach((line, i) => {
    kit.drawHighlightedText(ctx, line, cap.highlight, W / 2, py + 29 + i * 36, font, INK, CRIMSON);
  });
  ctx.restore();
}

function drawScene(ctx, W, H, idx, u, localT, t, env, plan) {
  const sc = plan.scenes[idx];
  const cap = kit.getActiveCaption(plan, idx, t);

  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);

  // Subtle paper texture dots
  ctx.fillStyle = 'rgba(30,30,30,0.035)';
  for (let gx = 40; gx < W; gx += 48) {
    for (let gy = 40; gy < H; gy += 48) {
      ctx.fillRect(gx, gy, 2, 2);
    }
  }

  const pop = kit.easeOutCubic(kit.clamp01(localT / 0.55));

  if (sc.type === 'crowd_hook') {
    // Bold headline + crimson accent
    kit.drawHighlightedText(ctx, sc.title, sc.titleAccent, W / 2, 165, '700 54px IBMPlexSansThai, sans-serif', INK, CRIMSON);
    ctx.font = '600 28px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = '#4a4843';
    ctx.textAlign = 'center';
    ctx.fillText(sc.subtitle, W / 2, 224);

    // 23 stick figures arranged in organic circular room + animated red match arc!
    const pts = [];
    const total = 23;
    for (let i = 0; i < total; i++) {
      const ring = i < 1 ? 0 : i < 8 ? 1 : 2;
      const r = ring === 0 ? 0 : ring === 1 ? 115 : 225;
      const count = ring === 0 ? 1 : ring === 1 ? 7 : 15;
      const k = ring === 0 ? 0 : ring === 1 ? i - 1 : i - 8;
      const ang = (k / count) * Math.PI * 2 - Math.PI / 2 + t * 0.08 * (ring === 1 ? -1 : 1);
      pts.push({ x: W / 2 + Math.cos(ang) * r, y: 585 + Math.sin(ang) * r * 0.92 });
    }
    // Floating mathematical formulas subtly around crowd
    ctx.font = '600 22px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = 'rgba(30,30,30,0.34)';
    ctx.fillText('n = 23', 120, 350);
    ctx.fillText('365 วัน', W - 125, 360);
    ctx.fillText('P(ซ้ำ) = 50.7%', W / 2, 855);

    // Draw animated connecting crimson arc between two matching birthdays
    if (u > 0.35) {
      const a = pts[3], b = pts[15];
      ctx.save();
      ctx.strokeStyle = CRIMSON;
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(W / 2, 520, b.x, b.y);
      ctx.stroke();
      ctx.restore();
    }

    pts.forEach((p, i) => {
      const appear = kit.easeOutBack(kit.clamp01((localT - i * 0.04) / 0.35));
      if (appear <= 0) return;
      const isMatch = u > 0.35 && (i === 3 || i === 15);
      drawStickFigure(ctx, p.x, p.y, 0.92 * appear, isMatch ? CRIMSON : INK, isMatch);
    });
  } else if (sc.type === 'pairs_demo') {
    kit.drawHighlightedText(ctx, sc.title, sc.titleAccent, W / 2, 165, '700 46px IBMPlexSansThai, sans-serif', INK, CRIMSON);
    ctx.font = '700 32px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = CRIMSON;
    ctx.textAlign = 'center';
    ctx.fillText(sc.subtitle, W / 2, 226);

    // 23 nodes on a clean circle showing pairwise comparison web exploding from 22 -> 253!
    const R = 215;
    const cx = W / 2, cy = 560;
    const nodes = [];
    for (let i = 0; i < 23; i++) {
      const ang = (i / 23) * Math.PI * 2 - Math.PI / 2;
      nodes.push({ x: cx + Math.cos(ang) * R, y: cy + Math.sin(ang) * R });
    }
    const maxPairs = u < 0.38 ? Math.floor(kit.lerp(1, 22, u / 0.38)) : Math.floor(kit.lerp(22, 253, (u - 0.38) / 0.55));
    let drawn = 0;
    for (let i = 0; i < 23 && drawn < maxPairs; i++) {
      for (let j = i + 1; j < 23 && drawn < maxPairs; j++) {
        const isFirstNode = i === 0;
        ctx.strokeStyle = isFirstNode ? 'rgba(148,27,60,0.48)' : 'rgba(30,30,30,0.16)';
        ctx.lineWidth = isFirstNode ? 2.1 : 1.05;
        ctx.beginPath();
        ctx.moveTo(nodes[i].x, nodes[i].y);
        ctx.lineTo(nodes[j].x, nodes[j].y);
        ctx.stroke();
        drawn++;
      }
    }
    nodes.forEach((p, i) => {
      ctx.fillStyle = i === 0 ? CRIMSON : INK;
      ctx.beginPath();
      ctx.arc(p.x, p.y, i === 0 ? 10 : 6.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Live pair counter badge below circle
    ctx.fillStyle = '#ffffff';
    kit.rrect(ctx, W / 2 - 155, 818, 310, 74, 16);
    ctx.fill();
    ctx.strokeStyle = CRIMSON;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.font = '700 34px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = CRIMSON;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${Math.min(253, maxPairs)} คู่เทียบ`, W / 2, 855);
  } else if (sc.type === 'term_card') {
    ctx.font = '600 28px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = '#4a4843';
    ctx.textAlign = 'center';
    ctx.fillText(sc.eyebrow, W / 2, 250);

    // Decorative floating algebra symbols
    ctx.font = '600 26px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = 'rgba(30,30,30,0.32)';
    ctx.fillText('n = 23', 130, 390);
    ctx.fillText('365!', W - 130, 415);
    ctx.fillText('C(23, 2) = 253', 175, 760);
    ctx.fillText('1 − P(ต่าง)', W - 155, 745);

    ctx.save();
    ctx.translate(W / 2, 535);
    ctx.scale(0.9 + 0.1 * pop, 0.9 + 0.1 * pop);
    ctx.font = '700 72px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = INK;
    ctx.fillText(sc.bigTitle, 0, -34);
    ctx.fillStyle = CRIMSON;
    ctx.fillText(sc.bigAccent, 0, 50);
    ctx.restore();

    // Formula card
    ctx.fillStyle = '#ffffff';
    kit.rrect(ctx, 56, 650, W - 112, 68, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,30,30,0.18)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.font = '600 22px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = INK;
    ctx.fillText(sc.formula, W / 2, 691);
  } else if (sc.type === 'curve_proof') {
    kit.drawHighlightedText(ctx, sc.title, sc.titleAccent, W / 2, 165, '700 56px IBMPlexSansThai, sans-serif', INK, CRIMSON);
    ctx.font = '600 28px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = '#4a4843';
    ctx.textAlign = 'center';
    ctx.fillText(sc.subtitle, W / 2, 228);

    // Exact Birthday Paradox probability curve P(n) for n=1..75
    const gx = 92, gy = 340, gw = W - 150, gh = 430;
    // Axes
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh);
    ctx.stroke();

    // Grid & Y labels (50%, 100%)
    ctx.font = '600 18px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = MUTED;
    ctx.textAlign = 'right';
    for (const pct of [0, 50, 100]) {
      const yy = gy + gh - (pct / 100) * gh;
      ctx.fillText(`${pct}%`, gx - 12, yy + 6);
      if (pct > 0) {
        ctx.strokeStyle = 'rgba(30,30,30,0.12)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.moveTo(gx, yy); ctx.lineTo(gx + gw, yy); ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.textAlign = 'center';
    for (const nv of [0, 23, 50, 70]) {
      const xx = gx + (nv / 75) * gw;
      ctx.fillStyle = nv === 23 ? CRIMSON : MUTED;
      ctx.fillText(`${nv} คน`, xx, gy + gh + 32);
    }

    // Plot curve progressively up to nMax
    const nMax = Math.max(2, Math.floor(kit.lerp(2, 75, kit.easeOutCubic(kit.clamp01(u / 0.8)))));
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    let pNoMatch = 1.0;
    let pt23 = null, pt70 = null;
    for (let n = 1; n <= nMax; n++) {
      if (n > 1) pNoMatch *= (365 - (n - 1)) / 365;
      const pMatch = 1 - pNoMatch;
      const xx = gx + (n / 75) * gw;
      const yy = gy + gh - pMatch * gh;
      if (n === 1) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
      if (n === 23) pt23 = { x: xx, y: yy };
      if (n === 70) pt70 = { x: xx, y: yy };
    }
    ctx.stroke();

    // Mark n=23 (50.7%) with crimson vertical dashed line & ring
    if (pt23) {
      ctx.strokeStyle = CRIMSON;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(pt23.x, gy + gh); ctx.lineTo(pt23.x, pt23.y); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = BG;
      ctx.beginPath(); ctx.arc(pt23.x, pt23.y, 10, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = CRIMSON; ctx.lineWidth = 4; ctx.stroke();
      ctx.font = '700 26px IBMPlexSansThai, sans-serif';
      ctx.fillStyle = CRIMSON;
      ctx.fillText('50.7%', pt23.x + 56, pt23.y - 18);
    }
    if (pt70) {
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(pt70.x, pt70.y, 8, 0, Math.PI * 2); ctx.fill();
      ctx.font = '700 22px IBMPlexSansThai, sans-serif';
      ctx.fillText('99.9%', pt70.x - 16, pt70.y + 30);
    }
  } else {
    // matrix_100: 10x10 Monte Carlo probability grid (51 crimson hits out of 100!)
    kit.drawHighlightedText(ctx, sc.title, sc.titleAccent, W / 2, 165, '700 50px IBMPlexSansThai, sans-serif', INK, CRIMSON);
    ctx.font = '600 25px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = '#4a4843';
    ctx.textAlign = 'center';
    ctx.fillText(sc.subtitle, W / 2, 224);

    // Deterministic pseudo-random 51 hits out of 100
    const revealN = Math.floor(kit.lerp(1, 100, kit.clamp01(u / 0.72)));
    const hits = new Set([0,2,3,5,7,9,11,13,14,16,18,20,21,24,25,27,29,31,32,35,37,39,40,42,44,46,48,50,52,53,55,58,60,62,64,66,68,70,71,73,76,78,80,82,84,86,88,90,92,95,98]);
    const cell = 52;
    const gx = (W - cell * 10) / 2 + cell / 2;
    const gy = 315;
    for (let i = 0; i < 100; i++) {
      const r = Math.floor(i / 10);
      const c = i % 10;
      const x = gx + c * cell;
      const y = gy + r * cell;
      const shown = i < revealN;
      const isHit = shown && hits.has(i);
      ctx.beginPath();
      ctx.arc(x, y, 17, 0, Math.PI * 2);
      if (isHit) {
        ctx.fillStyle = CRIMSON;
        ctx.fill();
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = shown ? INK : '#cfc9be';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }
    }
    ctx.font = '700 28px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = CRIMSON;
    ctx.fillText('● วันเกิดซ้ำ ≈ 51%   ○ ไม่ซ้ำ ≈ 49%', W / 2, 878);
  }

  drawCaptionPill(ctx, W, H, cap);
}

async function main() {
  const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  await kit.renderToMp4({ plan, outMp4: process.argv[3], drawScene, previewPath: process.argv[4] || null, previewSceneIdx: 3, lightWatermark: true });
  console.log('RENDERED:', process.argv[3]);
}
main().catch((e) => { console.error(e); process.exit(1); });
