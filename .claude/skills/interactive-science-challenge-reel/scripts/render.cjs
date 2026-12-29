#!/usr/bin/env node
'use strict';
/**
 * 10. interactive-science-challenge-reel
 * Vintage Cream Paper + Persistent Viewer Challenge Counter Pill + Vermilion/Navy Bold Editorial Science Graphics
 */
const fs = require('fs');
const path = require('path');
const kit = require(path.resolve(__dirname, 'canvas_kit.cjs'));
kit.registerFonts([path.resolve(__dirname, '../assets')]);

const PAPER = '#f4efe4';
const RED = '#cc3619';
const NAVY = '#1b2e4b';

function drawEyeFace(ctx, x, y, r, blinking, skin) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = skin;
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  if (blinking) {
    ctx.beginPath();
    ctx.moveTo(-r * 0.45, -r * 0.1); ctx.lineTo(-r * 0.12, -r * 0.1);
    ctx.moveTo(r * 0.12, -r * 0.1); ctx.lineTo(r * 0.45, -r * 0.1);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-r * 0.28, -r * 0.12, r * 0.2, 0, Math.PI * 2);
    ctx.arc(r * 0.28, -r * 0.12, r * 0.2, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = NAVY;
    ctx.beginPath();
    ctx.arc(-r * 0.28, -r * 0.12, r * 0.09, 0, Math.PI * 2);
    ctx.arc(r * 0.28, -r * 0.12, r * 0.09, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath(); ctx.arc(0, r * 0.24, r * 0.16, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  ctx.restore();
}

function drawScene(ctx, W, H, idx, u, localT, t, env, plan) {
  const sc = plan.scenes[idx];
  const cap = kit.getActiveCaption(plan, idx, t);

  // Textured warm editorial cream paper
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);

  // Persistent Top-Right Interactive Viewer Challenge Pill (Signature ref_10!)
  ctx.save();
  ctx.fillStyle = NAVY;
  kit.rrect(ctx, W - 295, 58, 252, 46, 23);
  ctx.fill();
  ctx.font = '700 20px Prompt, IBMPlexSansThai, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(plan.counterLabel || 'ทำไปแล้ว ___ ครั้ง', W - 169, 81);
  ctx.restore();

  if (sc.visual === 'eyes_grid') {
    ctx.font = '800 58px Prompt, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = NAVY;
    ctx.fillText(sc.headline, W / 2, 200);
    ctx.fillStyle = RED;
    ctx.fillText(sc.headlineAccent, W / 2, 268);

    // 4x4 grid of expressive blinking faces!
    const skins = ['#f7d6b5', '#e9b88a', '#c68a5c', '#f3cfa7'];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const i = r * 4 + c;
        const fx = 144 + c * 144;
        const fy = 400 + r * 124;
        const blink = ((t * 1.4 + i * 0.37) % 2.5) > 2.22;
        const centerPop = (r === 1 && c === 1) ? 1.18 : 1.0;
        drawEyeFace(ctx, fx, fy, 42 * centerPop, blink, skins[i % skins.length]);
      }
    }
  } else if (sc.visual === 'giant_word') {
    // Giant Punchy Vermilion Word Pop (Signature ref_10!)
    const pop = kit.easeOutBack(kit.clamp01(localT / 0.42));
    ctx.save();
    ctx.translate(W / 2, 520);
    ctx.scale(pop, pop);
    ctx.font = '800 132px Prompt, sans-serif';
    ctx.fillStyle = RED;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sc.bigWord, 0, 0);
    ctx.restore();
    ctx.font = '700 30px Prompt, sans-serif';
    ctx.fillStyle = NAVY;
    ctx.textAlign = 'center';
    ctx.fillText(sc.subNote || '', W / 2, 650);
  } else if (sc.visual === 'brain_reset') {
    // Stylized pink brain switching DAN -> DMN + tilted study stamp + horizontal comparison bars!
    ctx.save();
    ctx.translate(W / 2, 315);
    const switchOn = Math.sin(t * 4) > 0;
    ctx.fillStyle = switchOn ? '#fbcfe8' : '#bfdbfe';
    ctx.strokeStyle = NAVY; ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(-44, 0, 56, 0, Math.PI * 2);
    ctx.arc(44, 0, 56, 0, Math.PI * 2);
    ctx.arc(0, -30, 44, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.font = '700 24px Prompt, sans-serif';
    ctx.fillStyle = NAVY; ctx.textAlign = 'center';
    ctx.fillText(switchOn ? 'DMN · พักรีเซ็ต' : 'DAN · โหมดจดจ่อ', 0, 86);
    ctx.restore();

    // Tilted vintage research citation stamp (clean breathing room below brain label)
    ctx.save();
    ctx.translate(W / 2, 488);
    ctx.rotate(-0.04);
    ctx.fillStyle = '#fff9f2';
    kit.rrect(ctx, -145, -25, 290, 50, 8); ctx.fill();
    ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.stroke();
    ctx.font = '700 21px Prompt, sans-serif';
    ctx.fillStyle = RED; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(sc.stamp, 0, 0);
    ctx.restore();

    // Animated Horizontal Comparison Bars (Signature ref_10!)
    [sc.barA, sc.barB].forEach((b, bi) => {
      const by = 585 + bi * 114;
      const prog = kit.easeOutCubic(kit.clamp01((localT - bi * 0.25) / 0.75));
      ctx.font = '700 24px Prompt, IBMPlexSansThai, sans-serif';
      ctx.fillStyle = NAVY; ctx.textAlign = 'left';
      ctx.fillText(b.label, 84, by);
      ctx.fillStyle = '#e5dccb';
      kit.rrect(ctx, 84, by + 22, W - 168, 42, 21); ctx.fill();
      ctx.fillStyle = b.color;
      kit.rrect(ctx, 84, by + 22, (W - 168) * (b.pct / 100) * prog, 42, 21); ctx.fill();
      ctx.font = '700 22px Prompt, sans-serif';
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'right';
      ctx.fillText(`${Math.round(b.pct * prog)}%`, 84 + Math.max(70, (W - 168) * (b.pct / 100) * prog) - 14, by + 44);
    });
  } else if (sc.visual === 'screen_drop') {
    // Age / Screen-Stare Interactive Slider Visualization (Signature ref_10!)
    ctx.save();
    ctx.translate(W / 2, 285);
    ctx.rotate(-0.04);
    ctx.fillStyle = '#fff9f2';
    kit.rrect(ctx, -170, -28, 340, 56, 10); ctx.fill();
    ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.stroke();
    ctx.font = '700 26px Prompt, sans-serif';
    ctx.fillStyle = RED; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(sc.stamp, 0, 0);
    ctx.restore();

    ctx.font = '700 36px Prompt, sans-serif';
    ctx.fillStyle = NAVY; ctx.textAlign = 'center';
    ctx.fillText('ยิ่งจ้องจอนาน ยิ่งกะพริบตาน้อย', W / 2, 395);

    // Animated slider sliding from Normal (18/min) -> Screen (6/min)!
    const slide = kit.easeInOutCubic(kit.clamp01(localT / 1.4));
    const curVal = Math.round(kit.lerp(sc.normalVal, sc.screenVal, slide));
    const sx = 96, sw = W - 192, sy = 520;
    ctx.fillStyle = '#e2d8c5';
    kit.rrect(ctx, sx, sy, sw, 14, 7); ctx.fill();
    const knobX = sx + sw * slide;
    ctx.fillStyle = RED;
    ctx.beginPath(); ctx.arc(knobX, sy + 7, 22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = NAVY; ctx.lineWidth = 3.5; ctx.stroke();

    ctx.font = '600 22px IBMPlexSansThai, sans-serif';
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'left'; ctx.fillText('มองปกติ', sx, sy + 48);
    ctx.textAlign = 'right'; ctx.fillText('จ้องจอมือถือ/คอม', sx + sw, sy + 48);

    // Shrinking golden amber rate bar
    ctx.fillStyle = '#e2d8c5';
    kit.rrect(ctx, sx, sy + 92, sw, 46, 16); ctx.fill();
    ctx.fillStyle = '#f59e0b';
    kit.rrect(ctx, sx, sy + 92, sw * (curVal / 20), 46, 16); ctx.fill();
    ctx.font = '800 54px Prompt, sans-serif';
    ctx.fillStyle = RED; ctx.textAlign = 'center';
    ctx.fillText(`${curVal} ครั้ง / นาที`, W / 2, sy + 205);
  } else {
    // Finale Interactive Tally & Stamp ("แพ้แล้วไหม?")
    ctx.save();
    ctx.globalAlpha = 0.22;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) drawEyeFace(ctx, 144 + c * 144, 340 + r * 124, 38, false, '#e9b88a');
    }
    ctx.restore();

    ctx.save();
    ctx.translate(W - 155, 290);
    ctx.rotate(0.14);
    ctx.fillStyle = '#fff9f2';
    kit.rrect(ctx, -105, -34, 210, 68, 12); ctx.fill();
    ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.stroke();
    ctx.font = '800 32px Prompt, sans-serif';
    ctx.fillStyle = RED; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(sc.stamp, 0, 0);
    ctx.restore();

    ctx.fillStyle = NAVY;
    kit.rrect(ctx, 110, 470, W - 220, 96, 48); ctx.fill();
    ctx.font = '800 38px Prompt, sans-serif';
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(plan.counterLabel, W / 2, 518);

    ctx.font = '700 30px Prompt, sans-serif';
    ctx.fillStyle = NAVY;
    ctx.fillText('เมนต์บอกจำนวนครั้งไว้ข้างล่าง ↓', W / 2, 622);
  }

  // Signature Vermilion Red Pill Subtitle at bottom!
  if (cap) {
    ctx.save();
    const font = '700 28px Prompt, IBMPlexSansThai, sans-serif';
    ctx.font = font;
    const lines = kit.wrapThai(ctx, cap.text, W - 110);
    const mw = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const pw = Math.min(W - 72, mw + 56);
    const ph = lines.length * 40 + 26;
    const py = H - 225;
    ctx.fillStyle = RED;
    kit.rrect(ctx, (W - pw) / 2, py, pw, ph, 26);
    ctx.fill();
    lines.forEach((ln, li) => {
      kit.drawHighlightedText(ctx, ln, cap.highlight, W / 2, py + 31 + li * 40, font, '#ffffff', '#fef08a');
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
