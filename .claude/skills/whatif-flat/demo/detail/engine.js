// What-If Flat engine for "ถ้าเอไปต่างโลก": flat vector helpers, labels, cards, subtitles, TEXTS registry.
// Base helpers adapted from the What-If Flat style demo (~/lemo-my-styles/whatif-flat/demo/engine.js).
import { clamp, lerp, seg, back, eo, eio, ss, mulberry, hash } from '/core/lib.js';
export { clamp, lerp, seg, back, eo, eio, ss, mulberry, hash };

export const W = 1080, H = 1920;
export const C = {
  cream: '#f3ead8', creamD: '#e2d5bc', ink: '#2b2a33', red: '#d4483b', yellow: '#ffd23f', orange: '#f28c28',
  green: '#7fae5a', slime: '#9bb08a', slimeD: '#7b8f6b', navy: '#2f3c5c', maroon: '#7a3b3b', khaki: '#b9a57a',
  skin: '#e8b48f', skinD: '#c98f6b', grey: '#8c8a93', wood: '#9a7656', woodD: '#7f5f44',
};

// ---- text registry for readcheck ----
let TX = [];
export const resetTexts = () => { TX = []; TS = []; PN = []; };
export const texts = () => TX;
// every on-scene text (not inside a panel) registers its fill and outline colours, so contrastcheck.mjs can prove it is legible on any background
let TS = []; export const textStyles = () => TS;
export function regStyle(what, fill, outline, lw, x0, y0, x1, y1, halo = null) { TS.push({ what, fill, outline, lw, halo, x0: Math.round(x0), y0: Math.round(y0), x1: Math.round(x1), y1: Math.round(y1) }); }   // halo: a dark soft shadow under the fill (subtitles)
// every menu panel registers its rectangle (screen px, after the open animation) so layoutcheck.mjs can prove no text leaves its panel
let PN = []; export const panels = () => PN;
export function regPanel(id, x0, y0, x1, y1) { PN.push({ id, x0: Math.round(x0), y0: Math.round(y0), x1: Math.round(x1), y1: Math.round(y1) }); }
export function reg(id, text, x0, y0, x1, y1) { TX.push({ id, text, x0: Math.round(x0), y0: Math.round(y0), x1: Math.round(x1), y1: Math.round(y1) }); }

// ---- fonts ----
const THAI = 'U+0E01-0E5B, U+200C-200D, U+25CC';
export async function loadFonts(base = 'fonts/') {
  const fs = [];
  for (const w of [400, 600, 700]) {
    fs.push(new FontFace('Kanit', `url(${base}kanit-thai-${w}-normal.woff2)`, { weight: String(w), unicodeRange: THAI }));
    fs.push(new FontFace('Kanit', `url(${base}kanit-latin-${w}-normal.woff2)`, { weight: String(w), unicodeRange: 'U+0000-00FF, U+2000-206F' }));
  }
  for (const f of fs) document.fonts.add(await f.load());
}
export const font = (w, px) => `${w} ${px}px Kanit`;

// ---- shapes ----
export function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
export function poly(ctx, pts) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); }
// one darker plane clipped inside the current path
export function shade(ctx, col, fn) { ctx.save(); ctx.clip(); ctx.fillStyle = col; ctx.beginPath(); fn(); ctx.fill(); ctx.restore(); }
export function vgrad(ctx, y0, y1, stops) { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
export function glow(ctx, x, y, r, rgb, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
export function groundShadow(ctx, x, y, rx, a = .22) { ctx.fillStyle = `rgba(20,20,30,${a})`; ctx.beginPath(); ctx.ellipse(x, y, rx, rx * .22, 0, 0, Math.PI * 2); ctx.fill(); }
export function vignette(ctx, a = .45) { const v = ctx.createRadialGradient(540, 960, 520, 540, 960, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); }
// radial speed lines for reaction close-ups
export function speedLines(ctx, t, cx, cy, col = 'rgba(255,248,230,.55)', n = 34) {
  ctx.save(); ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + hash(i) * .2, r0 = 520 + 260 * hash(i * 3 + Math.floor(t * 20)), r1 = 1500, w = .012 + .01 * hash(i * 7);
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a - w) * r1, cy + Math.sin(a - w) * r1); ctx.lineTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a + w) * r1, cy + Math.sin(a + w) * r1); ctx.fill();
  }
  ctx.restore();
}

// ---- icons (paths, no glyph fonts) ----
export function icon(ctx, kind, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 24, s / 24); ctx.fillStyle = col; ctx.strokeStyle = col;
  if (kind === 'pin') { ctx.beginPath(); ctx.arc(0, -4, 8, Math.PI, 0); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill(); ctx.fillStyle = C.cream; ctx.beginPath(); ctx.arc(0, -4, 3.2, 0, 7); ctx.fill(); }
  if (kind === 'warn') { poly(ctx, [[0, -11], [12, 10], [-12, 10]]); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(-1.6, -4, 3.2, 8); ctx.fillRect(-1.6, 6, 3.2, 2.6); }
  if (kind === 'check') { ctx.lineWidth = 3.6; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(-2, 6); ctx.lineTo(8, -6); ctx.stroke(); }
  if (kind === 'user') { ctx.beginPath(); ctx.arc(0, -5, 5.5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 9, 9, 6, 0, Math.PI, 0); ctx.fill(); }
  if (kind === 'star') { ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 5 : 12, a = i * Math.PI / 5 - Math.PI / 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); }
  if (kind === 'shield') { ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(10, -8); ctx.lineTo(9, 3); ctx.quadraticCurveTo(6, 10, 0, 13); ctx.quadraticCurveTo(-6, 10, -9, 3); ctx.lineTo(-10, -8); ctx.closePath(); ctx.fill(); }
  if (kind === 'coin') { ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(-2, -6, 4, 12); }
  ctx.restore();
}

// ---- pop-in helper: scale 0.85→1 back-ease + fade ----
export function popT(t, t0, t1, d = .3) { if (t < t0 || t > t1) return null; const a = seg(t, t0, t0 + d), o = 1 - seg(t, t1 - .2, t1); return { k: .85 + .15 * back(a, 2.2), a: Math.min(eo(a * 1.4), o) }; }
export function popWrap(ctx, p, cx, cy, fn) { ctx.save(); ctx.globalAlpha *= p.a; ctx.translate(cx, cy); ctx.scale(p.k, p.k); ctx.translate(-cx, -cy); fn(); ctx.restore(); }

// ---- labels ----
export function chip(ctx, t, t0, t1, text, x = 48, y = 92) {
  const p = popT(t, t0, t1); if (!p) return;
  ctx.font = font(600, 34); const w = ctx.measureText(text).width + 92, h = 64;
  popWrap(ctx, p, x, y + h / 2, () => {
    rr(ctx, x, y, w, h, 32); ctx.fillStyle = 'rgba(243,234,216,.94)'; ctx.fill();
    icon(ctx, 'pin', x + 38, y + 32, 30, C.red);
    ctx.fillStyle = C.ink; ctx.textBaseline = 'middle'; ctx.fillText(text, x + 64, y + 34);
  });
  reg('chip', text, x, y, x + w, y + h);
}
export function hazard(ctx, t, t0, t1, text, y = 92) {
  const p = popT(t, t0, t1); if (!p) return;
  ctx.font = font(700, 34); const w = ctx.measureText(text).width + 88, h = 64, x = W - 48 - w;
  popWrap(ctx, p, x + w, y + h / 2, () => {
    rr(ctx, x, y, w, h, 14); ctx.fillStyle = C.red; ctx.fill();
    icon(ctx, 'warn', x + 36, y + 32, 34, '#fff');
    ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(text, x + 64, y + 34);
  });
  reg('hazard', text, x, y, x + w, y + h);
}
// name pin above a head; (hx, hy) = top of the head
export function namePin(ctx, t, t0, t1, text, hx, hy, col = C.yellow) {
  const p = popT(t, t0, t1); if (!p) return;
  ctx.font = font(600, 36); const w = ctx.measureText(text).width + 84, h = 62, x = clamp(hx - w / 2, 24, W - 24 - w), y = hy - 150;
  popWrap(ctx, p, hx, hy, () => {
    ctx.strokeStyle = 'rgba(243,234,216,.9)'; ctx.lineWidth = 4; ctx.setLineDash([2, 9]); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hx, y + h); ctx.lineTo(hx, hy - 14); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = C.cream; ctx.beginPath(); ctx.arc(hx, hy - 12, 7, 0, 7); ctx.fill();
    rr(ctx, x, y, w, h, 31); ctx.fillStyle = C.cream; ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + 32, y + 31, 20, 0, 7); ctx.fill();
    icon(ctx, 'user', x + 32, y + 32, 26, C.ink);
    ctx.fillStyle = C.ink; ctx.textBaseline = 'middle'; ctx.fillText(text, x + 60, y + 33);
  });
  reg('pin-' + text, text, x, y, x + w, y + h);
}
// red emphasis pill
export function pill(ctx, t, t0, t1, text, cy, px = 62) {
  const p = popT(t, t0, t1, .22); if (!p) return;
  ctx.font = font(700, px); const w = ctx.measureText(text).width + 64, h = px * 1.6, x = (W - w) / 2, y = cy - h / 2;
  popWrap(ctx, p, W / 2, cy, () => {
    rr(ctx, x, y + 8, w, h, 18); ctx.fillStyle = 'rgba(80,10,10,.35)'; ctx.fill();
    rr(ctx, x, y, w, h, 18); ctx.fillStyle = C.red; ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, W / 2, cy + 4); ctx.textAlign = 'left';
  });
  reg('pill', text, x, y, x + w, y + h);
}
// numbered choice tag: orange disc + cream label
export function choiceTag(ctx, t, t0, t1, n, text, cx, cy, en = '') {
  const p = popT(t, t0, t1); if (!p) return;
  ctx.font = font(600, 38); let w = ctx.measureText(text).width + 120; const h = en ? 104 : 76;
  if (en) { ctx.font = font(400, 24); w = Math.max(w, ctx.measureText(en).width + 120); }
  const x = clamp(cx - w / 2, 24, W - 24 - w), y = cy - h / 2;
  popWrap(ctx, p, cx, cy, () => {
    rr(ctx, x, y + 6, w, h, 38); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fill();
    rr(ctx, x, y, w, h, 38); ctx.fillStyle = C.cream; ctx.fill();
    ctx.fillStyle = C.orange; ctx.beginPath(); ctx.arc(x + 46, cy, 32, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = font(700, 42); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), x + 46, cy + 2);
    ctx.textAlign = 'left'; ctx.fillStyle = C.ink; ctx.font = font(600, 38); ctx.fillText(text, x + 92, en ? cy - 14 : cy + 3);
    if (en) { ctx.fillStyle = '#7d7262'; ctx.font = font(400, 24); ctx.fillText(en, x + 94, cy + 28); }
  });
  reg('choice' + n, n + ' ' + text + (en ? ' ' + en : ''), x, y, x + w, y + h);
}
// big orange number / word stamped over a scene
export const TEXT_INK = '#0e0a1a';   // the outline of every on-scene text: near-black, so white and yellow fills read on light AND dark scenes
export function bigText(ctx, t, t0, t1, text, cx, cy, px, col = C.orange, rot = 0) {
  const p = popT(t, t0, t1, .25); if (!p) return;
  ctx.font = font(700, px); const w = ctx.measureText(text).width;
  popWrap(ctx, p, cx, cy, () => {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.miterLimit = 2; ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
    ctx.lineWidth = px * .22; ctx.strokeStyle = TEXT_INK; ctx.strokeText(text, 0, px * .06); ctx.shadowColor = 'transparent';
    ctx.fillStyle = col; ctx.fillText(text, 0, px * .06); ctx.restore();
  });
  reg('big-' + text, text, cx - w / 2, cy - px / 2, cx + w / 2, cy + px / 2); regStyle('big-' + text, col, TEXT_INK, .22, cx - w / 2, cy - px / 2, cx + w / 2, cy + px / 2);
}

// ---- info card: {title, en, icon, rows:[{k, v, t, red?}] | items:[{text,t}], big:{n, unit, t}, source} ----
export function card(ctx, t, t0, t1, c, cy = 760) {
  const p = popT(t, t0, t1, .35); if (!p) return;
  const rows = c.rows || c.items || [], rowH = 104, bigH = c.big ? 230 : 0;
  const w = 920, x = (W - w) / 2, h = 210 + bigH + rows.length * rowH + 90, y = cy - h / 2;
  popWrap(ctx, p, W / 2, cy, () => {
    rr(ctx, x, y + 14, w, h, 18); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fill();
    rr(ctx, x, y, w, h, 18); ctx.fillStyle = C.cream; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#c9b99a'; ctx.stroke();
    ctx.save(); rr(ctx, x, y, w, h, 18); ctx.clip(); ctx.fillStyle = C.red; ctx.fillRect(x, y, 8, h); ctx.restore();
    // header
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(x + 74, y + 78, 30, 0, 7); ctx.fill(); icon(ctx, c.icon || 'star', x + 74, y + 79, 34, '#fff');
    ctx.textBaseline = 'alphabetic'; ctx.fillStyle = C.ink; ctx.font = font(600, 50); ctx.fillText(c.title, x + 124, y + 82);
    ctx.font = font(600, 22); ctx.fillStyle = '#8a7f6c'; ctx.letterSpacing = '3px'; ctx.fillText(c.en, x + 126, y + 122); ctx.letterSpacing = '0px';
    ctx.fillStyle = '#d6c8ab'; ctx.fillRect(x + 44, y + 160, w - 88, 2);
    // big rolling number
    if (c.big) {
      const a = seg(t, c.big.t, c.big.t + .6), n = Math.round(c.big.n * eo(a)), by = y + 190;
      ctx.save(); ctx.globalAlpha *= Math.min(1, a * 3);
      for (let i = 0; i < c.big.n; i++) { const k = back(seg(t, c.big.t + .15 * i, c.big.t + .15 * i + .3), 2.4); if (k > 0) icon(ctx, 'coin', x + 560 + i * 90, by + 110, 70 * k, '#c9803f'); }
      ctx.font = font(700, 190); ctx.fillStyle = C.orange; ctx.textBaseline = 'alphabetic'; ctx.fillText(String(n), x + 70, by + 180);
      ctx.font = font(600, 44); ctx.fillStyle = C.ink; ctx.fillText(c.big.unit, x + 200, by + 168);
      ctx.restore();
    }
    // rows: checklist items or key → value
    rows.forEach((it, i) => {
      const ry = y + 200 + bigH + i * rowH, a = seg(t, it.t, it.t + .25); if (a <= 0) return;
      ctx.save(); ctx.globalAlpha *= a; ctx.translate((1 - eo(a)) * 30, 0);
      rr(ctx, x + 44, ry, w - 88, rowH - 18, 12); ctx.fillStyle = '#ebe0c8'; ctx.fill();
      const my = ry + (rowH - 18) / 2;
      if (it.k !== undefined) {
        ctx.fillStyle = '#7d7262'; ctx.font = font(400, 38); ctx.textBaseline = 'middle'; ctx.fillText(it.k, x + 76, my + 3);
        const st = back(seg(t, it.t + .05, it.t + .3), 2.6), vx = x + 300;
        ctx.save(); ctx.translate(vx, my); ctx.scale(.7 + .3 * st, .7 + .3 * st);
        ctx.fillStyle = it.red ? C.red : C.ink; ctx.font = font(700, 44); ctx.fillText(it.v, 0, 3); ctx.restore();
        reg('row' + i, it.k + ' ' + it.v, x + 44, ry, x + w - 44, ry + rowH - 18);
      } else {
        const ck = back(seg(t, it.t + .12, it.t + .38), 2.4);
        ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(x + 98, my, 26 * ck, 0, 7); ctx.fill();
        if (ck > .5) icon(ctx, 'check', x + 98, my, 34, '#fff');
        ctx.fillStyle = C.ink; ctx.font = font(400, 42); ctx.textBaseline = 'middle'; ctx.fillText(it.text, x + 146, my + 3);
        reg('item' + i, it.text, x + 44, ry, x + w - 44, ry + rowH - 18);
      }
      ctx.restore();
    });
    // source
    const sy = y + h - 74; ctx.font = font(600, 22); const lw = ctx.measureText('SOURCE').width + 26;
    rr(ctx, x + 44, sy, lw, 40, 7); ctx.fillStyle = C.ink; ctx.fill();
    ctx.fillStyle = C.cream; ctx.textBaseline = 'middle'; ctx.fillText('SOURCE', x + 57, sy + 21);
    ctx.font = font(400, 28); ctx.fillStyle = '#5d5547'; ctx.fillText(c.source, x + 60 + lw, sy + 22);
  });
  reg('card-title', c.title, x, y, x + w, y + 170);
  reg('card-src', c.source, x, y + h - 80, x + w, y + h);
}

// ---- subtitle: Thai line, key words in yellow; shrinks to fit; split on Thai word boundaries ----
const SEGR = new Intl.Segmenter('th', { granularity: 'word' });
// alarm = [word, at]: on a frightening beat the word gets the red alarm box (§4): it POPS in at once (no wipe), never over a yellow key word s at
// time `at`, with a punch 1.25→1 and a small decaying shake; the word turns white on red
// SUB.y is set ONCE per film (fixed position, ≈ 1320, STYLE.md §14), never per shot; SUB.px is the Thai size (smaller since the 2026-11 brief)
export const SUB = { y: H * .68, px: 50 };
// SC = the colour scheme chosen for the background (STYLE §4 and §14): { fill, key, shadow, plate } — see pickScheme() in film.js
export const SCHEME = { light: { fill: '#ffffff', key: '#ffd23f', shadow: 'rgba(0,0,0,.6)' }, dark: { fill: '#15122a', key: '#a8470a', shadow: 'rgba(255,255,255,.6)' }, plated: { fill: '#ffffff', key: '#ffd23f', shadow: 'rgba(0,0,0,.4)', plate: 'rgba(16,12,32,.78)' } };
export function subtitle(ctx, t, t0, t1, text, keys = [], en = '', alarm = null, SC = SCHEME.light) {
  if (t < t0 || t > t1) return;
  const a = Math.min(seg(t, t0, t0 + .12), 1 - seg(t, t1 - .12, t1)), y = Math.round(SUB.y);
  // mark key spans, then break into word pieces so a key never splits a word
  const mark = new Array(text.length).fill(false), red = new Array(text.length).fill(false);
  for (const k of keys) { const i = text.indexOf(k); if (i >= 0) for (let j = i; j < i + k.length; j++) mark[j] = true; }
  // red never on or around yellow : a character already in a yellow key word can never turn red, so no red box
  // is ever drawn behind or around yellow text, whatever lines.js says
  if (alarm) { const i = text.indexOf(alarm[0]); if (i >= 0) for (let j = i; j < i + alarm[0].length; j++) red[j] = !mark[j]; }
  const parts = [];
  // auto-prevention: a key or alarm that starts or ends inside a Thai word lights the WHOLE word (never half a word), and a word
  // that is yellow anywhere is never red (red never on or around yellow)
  const any = (arr, s) => { for (let j = s.index; j < s.index + s.segment.length; j++) if (arr[j]) return true; return false; };
  for (const s of SEGR.segment(text)) { const k = any(mark, s); parts.push([s.segment, k, !k && any(red, s)]); }
  // the subtitle stays inside the safe width: 100 px margins left and right (TikTok's buttons sit on the right)
  let px = SUB.px; ctx.font = font(700, px);
  let tw = parts.reduce((q, [s]) => q + ctx.measureText(s).width, 0);
  if (tw > W - 200) { px = Math.floor(px * (W - 200) / tw); ctx.font = font(700, px); tw = parts.reduce((q, [s]) => q + ctx.measureText(s).width, 0); }
  ctx.save(); ctx.globalAlpha = a; ctx.textBaseline = 'alphabetic';
  let x = (W - tw) / 2;
  const on = alarm && t >= alarm[1];
  if (on) {   // the red box behind the alarm word
    let rx0 = null, rx1 = 0, xx = x;
    for (const [s, kk, r] of parts) { const w = ctx.measureText(s).width; if (r && !kk) { if (rx0 === null) rx0 = xx; rx1 = xx + w; } xx += w; }   // never a red box over a yellow key word
    if (rx0 !== null) {
      const wipe = 1, k = 1 + .25 * (1 - back(seg(t, alarm[1], alarm[1] + .2), 2.4)), u = t - alarm[1], sh = u < .2 ? (1 - u / .2) ** 2 * 6 : 0;
      const cx = (rx0 + rx1) / 2; ctx.save(); ctx.translate(cx + Math.sin(u * 90) * sh, y - px * .3 + Math.cos(u * 73) * sh * .7); ctx.scale(k, k); ctx.translate(-cx, -(y - px * .3));
      rr(ctx, rx0 - 14, y - px * 1.05 + 6, (rx1 - rx0 + 28) * wipe, px * 1.45, 14); ctx.fillStyle = 'rgba(70,8,8,.45)'; ctx.fill();
      rr(ctx, rx0 - 14, y - px * 1.05, (rx1 - rx0 + 28) * wipe, px * 1.45, 14); ctx.fillStyle = C.red; ctx.fill();
      ctx.restore();
    }
  }
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 3;
  { // subtitles have NO stroke : a soft dark halo (two blurred shadow passes of the fill) carries the
    // contrast on light and dark scenes alike. Titles (bigText) keep their near-black stroke. The alarm word keeps its red box.
    ctx.save(); ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0; ctx.shadowColor = 'rgba(0,0,0,.9)';
    for (const bl of [px * .34, px * .14]) { ctx.shadowBlur = bl; let ox = x; for (const [s, key, r] of parts) { if (!(r && on)) { ctx.fillStyle = key ? SC.key : SC.fill; ctx.fillText(s, ox, y); } ox += ctx.measureText(s).width; } }
    ctx.restore();
  }
  ctx.shadowColor = SC.shadow;
  for (const [s, key, r] of parts) { const red = r && on && !key; ctx.fillStyle = red ? '#fff' : key ? SC.key : SC.fill; if (red) ctx.shadowColor = 'transparent'; ctx.fillText(s, x, y); ctx.shadowColor = SC.shadow; x += ctx.measureText(s).width; }
  regStyle('sub', SC.fill, null, 0, (W - tw) / 2, y - px, (W + tw) / 2, y + px * .3, 'rgba(0,0,0,.9)');
  ctx.shadowColor = 'transparent';
  // English line: white on a translucent dark pill, just under the Thai line
  if (en) {
    let ep = 26; ctx.font = font(400, ep); let ew = ctx.measureText(en).width;
    if (ew > W - 140) { ep = Math.floor(ep * (W - 140) / ew); ctx.font = font(400, ep); ew = ctx.measureText(en).width; }
    rr(ctx, (W - ew) / 2 - 20, y + 30, ew + 40, ep + 24, 10); ctx.fillStyle = 'rgba(20,20,28,.62)'; ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(en, W / 2, y + 30 + (ep + 24) / 2 + 1); ctx.textAlign = 'left';
  }
  ctx.restore();
}
