// What-If Flat engine: flat vector helpers, camera, labels, cards, subtitles, TEXTS registry.
import { clamp, lerp, seg, back, eo, ss, mulberry } from '/core/lib.js';
export { clamp, lerp, seg, back, eo, ss, mulberry };

// ---- camera ----
// zoom k about the focus (fx, fy) while sliding the focus toward (tx, ty) by a (0 = stays put, 1 = arrives)
export function cam(c, fx, fy, k, a = 1, tx = 540, ty = 760) { c.translate(lerp(fx, tx, a), lerp(fy, ty, a)); c.scale(k, k); c.translate(-fx, -fy); }
// punch-in envelope: in fast at t0, hold, ease out after t1
export function punch(t, t0, t1, din = .22, dout = .4) { return Math.min(eo(seg(t, t0, t0 + din)), 1 - ss(seg(t, t1, t1 + dout))); }
// decaying shake offset [x, y] for a shock at t0
export function shake(t, t0, amp = 16, d = .35) { const u = t - t0; if (u < 0 || u > d) return [0, 0]; const e = (1 - u / d) ** 2 * amp; return [Math.sin(u * 90) * e, Math.cos(u * 73) * e * .7]; }

export const W = 1080, H = 1920;
export const C = {
  cream: '#f3ead8', creamD: '#e2d5bc', ink: '#2b2a33', red: '#d4483b', yellow: '#ffd23f', orange: '#f28c28',
  green: '#7fae5a', zomb: '#9bb08a', zombD: '#7b8f6b', navy: '#2f3c5c', maroon: '#7a3b3b', khaki: '#b9a57a',
  skin: '#e8b48f', skinD: '#c98f6b', grey: '#8c8a93',
};

// ---- text registry for readcheck ----
let TX = [];
export const resetTexts = () => { TX = []; };
export const texts = () => TX;
function reg(id, text, x0, y0, x1, y1) { TX.push({ id, text, x0: Math.round(x0), y0: Math.round(y0), x1: Math.round(x1), y1: Math.round(y1) }); }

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
export function groundShadow(ctx, x, y, rx, a = .22) { ctx.fillStyle = `rgba(20,20,30,${a})`; ctx.beginPath(); ctx.ellipse(x, y, rx, rx * .22, 0, 0, Math.PI * 2); ctx.fill(); }

// ---- icons (paths, no glyph fonts) ----
export function icon(ctx, kind, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 24, s / 24); ctx.fillStyle = col; ctx.strokeStyle = col;
  if (kind === 'pin') { ctx.beginPath(); ctx.arc(0, -4, 8, Math.PI, 0); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill(); ctx.fillStyle = C.cream; ctx.beginPath(); ctx.arc(0, -4, 3.2, 0, 7); ctx.fill(); }
  if (kind === 'warn') { poly(ctx, [[0, -11], [12, 10], [-12, 10]]); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(-1.6, -4, 3.2, 8); ctx.fillRect(-1.6, 6, 3.2, 2.6); }
  if (kind === 'check') { ctx.lineWidth = 3.6; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(-2, 6); ctx.lineTo(8, -6); ctx.stroke(); }
  if (kind === 'mount') { poly(ctx, [[-12, 9], [-3, -7], [3, 2], [6, -2], [12, 9]]); ctx.fill(); }
  if (kind === 'user') { ctx.beginPath(); ctx.arc(0, -5, 5.5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 9, 9, 6, 0, Math.PI, 0); ctx.fill(); }
  ctx.restore();
}

// ---- pop-in helper: scale 0.85→1 back-ease + fade ----
export function popT(t, t0, t1, d = .3) { if (t < t0 || t > t1) return null; const a = seg(t, t0, t0 + d), o = 1 - seg(t, t1 - .2, t1); return { k: .85 + .15 * back(a, 2.2), a: Math.min(eo(a * 1.4), o) }; }
function popWrap(ctx, p, cx, cy, fn) { ctx.save(); ctx.globalAlpha *= p.a; ctx.translate(cx, cy); ctx.scale(p.k, p.k); ctx.translate(-cx, -cy); fn(); ctx.restore(); }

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
  ctx.font = font(600, 36); const w = ctx.measureText(text).width + 84, h = 62, x = hx - w / 2, y = hy - 150;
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
export function pill(ctx, t, t0, t1, text, cy) {
  const p = popT(t, t0, t1, .22); if (!p) return;
  ctx.font = font(700, 62); const w = ctx.measureText(text).width + 64, h = 100, x = (W - w) / 2, y = cy - h / 2;
  const [sx, sy] = shake(t, t0, 12, .3); ctx.save(); ctx.translate(sx, sy);
  popWrap(ctx, p, W / 2, cy, () => {
    rr(ctx, x, y + 8, w, h, 18); ctx.fillStyle = 'rgba(80,10,10,.35)'; ctx.fill();
    rr(ctx, x, y, w, h, 18); ctx.fillStyle = C.red; ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, W / 2, cy + 4); ctx.textAlign = 'left';
  });
  ctx.restore();
  reg('pill', text, x, y, x + w, y + h);
}
// small source tag on a scene
export function sourceTag(ctx, t, t0, t1, text, cx, y) {
  const p = popT(t, t0, t1); if (!p) return;
  ctx.font = font(600, 24); const lw = ctx.measureText('SOURCE').width + 28; ctx.font = font(400, 28);
  const tw = ctx.measureText(text).width, w = lw + tw + 28, h = 48, x = cx - w / 2;
  popWrap(ctx, p, cx, y + h / 2, () => {
    rr(ctx, x, y, w, h, 10); ctx.fillStyle = 'rgba(243,234,216,.92)'; ctx.fill();
    rr(ctx, x + 6, y + 6, lw, h - 12, 7); ctx.fillStyle = C.ink; ctx.fill();
    ctx.textBaseline = 'middle'; ctx.font = font(600, 24); ctx.fillStyle = C.cream; ctx.fillText('SOURCE', x + 20, y + h / 2 + 1);
    ctx.font = font(400, 28); ctx.fillStyle = C.ink; ctx.fillText(text, x + lw + 18, y + h / 2 + 2);
  });
  reg('src', text, x, y, x + w, y + h);
}

// ---- info card: {title, en, items:[{text,t}], source} ----
export function card(ctx, t, t0, t1, c, cy = 760) {
  const p = popT(t, t0, t1, .35); if (!p) return;
  const w = 900, x = (W - w) / 2, rowH = 104, h = 210 + c.items.length * rowH + 90, y = cy - h / 2;
  popWrap(ctx, p, W / 2, cy, () => {
    rr(ctx, x, y + 14, w, h, 18); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fill();
    rr(ctx, x, y, w, h, 18); ctx.fillStyle = C.cream; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#c9b99a'; ctx.stroke();
    ctx.save(); rr(ctx, x, y, w, h, 18); ctx.clip(); ctx.fillStyle = C.red; ctx.fillRect(x, y, 8, h); ctx.restore();
    // header
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(x + 74, y + 78, 30, 0, 7); ctx.fill(); icon(ctx, c.icon || 'mount', x + 74, y + 80, 36, '#fff');
    ctx.textBaseline = 'alphabetic'; ctx.fillStyle = C.ink; ctx.font = font(600, 50); ctx.fillText(c.title, x + 124, y + 82);
    ctx.font = font(600, 22); ctx.fillStyle = '#8a7f6c'; ctx.letterSpacing = '3px'; ctx.fillText(c.en, x + 126, y + 122); ctx.letterSpacing = '0px';
    ctx.fillStyle = '#d6c8ab'; ctx.fillRect(x + 44, y + 160, w - 88, 2);
    // checklist
    c.items.forEach((it, i) => {
      const ry = y + 200 + i * rowH, a = seg(t, it.t, it.t + .25); if (a <= 0) return;
      ctx.save(); ctx.globalAlpha *= a; ctx.translate((1 - eo(a)) * 30, 0);
      rr(ctx, x + 44, ry, w - 88, rowH - 18, 12); ctx.fillStyle = '#ebe0c8'; ctx.fill();
      const ck = back(seg(t, it.t + .12, it.t + .38), 2.4);
      ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(x + 98, ry + (rowH - 18) / 2, 26 * ck, 0, 7); ctx.fill();
      if (ck > .5) icon(ctx, 'check', x + 98, ry + (rowH - 18) / 2, 34, '#fff');
      ctx.fillStyle = C.ink; ctx.font = font(400, 42); ctx.textBaseline = 'middle'; ctx.fillText(it.text, x + 146, ry + (rowH - 18) / 2 + 3);
      ctx.restore();
      reg('item' + i, it.text, x + 44, ry, x + w - 44, ry + rowH - 18);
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

// ---- subtitle: parts = [[text, key?, delay?], …]; key 1 = yellow word, key 2 = red alarm box (wipes in at t0 + delay
// with a punch and a shake: use it on the scary / shocking / tense word); en = English line ----
export function subtitle(ctx, t, t0, t1, parts, en, id = 'sub') {
  if (t < t0 || t > t1) return;
  const a = Math.min(seg(t, t0, t0 + .15), 1 - seg(t, t1 - .15, t1)), y = Math.round(H * .68);
  ctx.save(); ctx.globalAlpha = a; ctx.font = font(700, 66); ctx.textBaseline = 'alphabetic';
  const ws = parts.map(([s, key]) => ctx.measureText(s).width + (key === 2 ? 36 : 0)), tw = ws.reduce((p, q) => p + q, 0);
  let x = (W - tw) / 2;
  parts.forEach(([s, key, d = 0], i) => {
    const ta = t0 + d;
    if (key === 2 && t >= ta) {
      const wipe = eo(seg(t, ta, ta + .18)), k = 1 + .25 * (1 - back(seg(t, ta, ta + .3), 2.4)), [sx, sy] = shake(t, ta, 8, .3);
      ctx.save(); ctx.translate(x + ws[i] / 2 + sx, y - 22 + sy); ctx.scale(k, k); ctx.translate(-(x + ws[i] / 2), -(y - 22));
      rr(ctx, x + 4, y - 66 + 6, (ws[i] - 8) * wipe, 92, 14); ctx.fillStyle = 'rgba(70,8,8,.4)'; ctx.fill();
      rr(ctx, x + 4, y - 66, (ws[i] - 8) * wipe, 92, 14); ctx.fillStyle = C.red; ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillText(s, x + 18, y); ctx.restore();
    } else {
      ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 3;
      ctx.fillStyle = key === 1 ? C.yellow : '#fff'; ctx.fillText(s, x + (key === 2 ? 18 : 0), y);
      ctx.shadowColor = 'transparent';
    }
    x += ws[i];
  });
  if (en) {
    ctx.font = font(400, 32); const ew = ctx.measureText(en).width + 40;
    rr(ctx, (W - ew) / 2, y + 34, ew, 54, 10); ctx.fillStyle = 'rgba(20,20,28,.62)'; ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(en, W / 2, y + 62); ctx.textAlign = 'left';
    reg(id + '-en', en, (W - ew) / 2, y + 34, (W + ew) / 2, y + 88);
  }
  ctx.restore();
  reg(id, parts.map(p => p[0]).join(''), (W - tw) / 2, y - 70, (W + tw) / 2, y + 22);
}
