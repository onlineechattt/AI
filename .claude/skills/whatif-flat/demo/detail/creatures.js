// What-If Flat cast extras (first made for the finale of "ถ้าเอไปต่างโลก"): head pieces (crown, horns, helmet, goblin ear), the dragon, hearts, the time-stop clock,
// watch gears. Same flat language as rig.js: flat fills, one shadow plane, no outlines.
import { C, rr, poly, shade, glow, groundShadow, lerp, mulberry } from './engine.js';

// ---- head pieces, drawn in the head's frame (radius 31, facing +x) ----
export const horns = (h, col = '#d8cfc0', s = 1) => { h.fillStyle = col; for (const k of [-1, 1]) { h.beginPath(); h.moveTo(-6 + k * 4, -26); h.quadraticCurveTo(-30 + k * 6, -62 * s, -10 + k * 10, -80 * s); h.quadraticCurveTo(-16 + k * 8, -52 * s, 8 + k * 4, -28); h.closePath(); h.fill(); } h.fillStyle = 'rgba(0,0,0,.12)'; for (const k of [-1, 1]) { h.beginPath(); h.moveTo(-10 + k * 10, -78 * s); h.quadraticCurveTo(-14 + k * 8, -52 * s, 6 + k * 4, -28); h.lineTo(8 + k * 4, -28); h.quadraticCurveTo(-12 + k * 8, -52 * s, -8 + k * 10, -78 * s); h.fill(); } };
export const mustache = h => { h.fillStyle = '#3a2a24'; h.beginPath(); h.moveTo(5, 11); h.quadraticCurveTo(15, 5, 26, 11); h.quadraticCurveTo(28, 16, 21, 14); h.quadraticCurveTo(15, 11, 9, 14); h.quadraticCurveTo(3, 16, 5, 11); h.fill(); };
export const uncleHead = h => { horns(h); mustache(h); };
export const bandHead = h => { h.fillStyle = '#2b2238'; rr(h, -32, -24, 64, 9, 4); h.fill(); h.fillStyle = '#e9e4d6'; for (const x of [-16, 14]) { poly(h, [[x - 6, -22], [x + 6, -22], [x + 2, -42]]); h.fill(); } };
export const kingHead = h => {
  h.fillStyle = '#e2c27a'; poly(h, [[-28, -22], [28, -22], [32, -52], [17, -34], [4, -58], [-9, -34], [-24, -52]]); h.fill();
  h.fillStyle = '#c9a95e'; h.fillRect(-28, -26, 56, 6); h.fillStyle = C.red; h.beginPath(); h.arc(4, -38, 4.5, 0, 7); h.fill(); h.fillStyle = '#6d8fd6'; h.beginPath(); h.arc(-14, -30, 3, 0, 7); h.arc(20, -30, 3, 0, 7); h.fill();
  h.fillStyle = '#efe7d6'; h.beginPath(); h.moveTo(-2, 10); h.quadraticCurveTo(15, 50, 32, 10); h.quadraticCurveTo(15, 20, -2, 10); h.fill();
  h.strokeStyle = 'rgba(0,0,0,.08)'; h.lineWidth = 1.5; for (const x of [8, 15, 22]) { h.beginPath(); h.moveTo(x, 16); h.lineTo(x + 1, 34); h.stroke(); }
};
export const helmet = h => {   // a guard's steel helmet with a red plume and a nose guard
  h.fillStyle = '#aab2bd'; h.beginPath(); h.arc(0, -6, 35, Math.PI * 1.02, Math.PI * 1.98); h.lineTo(34, 2); h.lineTo(-34, 2); h.closePath(); h.fill();
  shade(h, '#8f97a3', () => h.rect(-40, -44, 22, 50)); h.fillStyle = '#8f97a3'; h.fillRect(-34, -2, 68, 7); h.fillRect(19, -2, 5, 22);
  h.fillStyle = C.red; h.beginPath(); h.moveTo(-6, -40); h.quadraticCurveTo(-40, -70, -46, -30); h.quadraticCurveTo(-30, -48, -2, -36); h.fill();
};
export const goblinHead = h => {   // one big pointed ear and a hooked nose
  h.fillStyle = '#8fae5a'; poly(h, [[-14, -6], [-62, -30], [-20, 12]]); h.fill(); h.fillStyle = '#7b9a4c'; poly(h, [[-20, -2], [-50, -22], [-22, 6]]); h.fill();
  h.fillStyle = '#7b9a4c'; h.beginPath(); h.moveTo(17, 0); h.quadraticCurveTo(36, 8, 22, 14); h.closePath(); h.fill();
};

// ---- the dragon (faces left, toward the heroes). o: { wing 0..1 flap phase, open 0..1 jaw, sit 0..1, happy, fire 0..1, t } ----
const RED = '#b5453b', REDD = '#943a32', BELLY = '#f0d9a0', MEM = '#e07a5f', HORN = '#efe6d2';
export function dragon(c, x, y, s, o) {
  const t = o.t || 0, sit = o.sit || 0, wf = Math.sin(o.wing || 0);
  groundShadow(c, x, y, 260 * s, .25);
  c.save(); c.translate(x, y); c.scale(s, s);
  const wag = sit * Math.sin(t * 9) * .5, lift = lerp(0, 40, sit);
  // tail
  c.save(); c.translate(180, -150); c.rotate(-.2 + wag * .6);
  c.fillStyle = RED; c.beginPath(); c.moveTo(0, -40); c.quadraticCurveTo(200, -60, 300, -180 - 80 * wag); c.lineTo(320, -160 - 80 * wag); c.quadraticCurveTo(220, 10, 0, 40); c.closePath(); c.fill();
  c.fillStyle = REDD; poly(c, [[296, -186 - 80 * wag], [360, -230 - 90 * wag], [346, -160 - 80 * wag], [322, -150 - 80 * wag]]); c.fill();
  c.restore();
  // far wing
  const wingPts = k => [[0, 0], [160 * k, -260 - 80 * wf], [330, -320 - 120 * wf], [360, -120 - 60 * wf]];
  c.save(); c.translate(60, -380 + lift); c.scale(.85, .85); c.fillStyle = '#c96a52';
  const fw = wingPts(1); poly(c, [fw[0], fw[1], fw[2], fw[3], [250, -60 - 30 * wf], [150, -40 - 10 * wf]]); c.fill(); c.restore();
  // back legs
  c.fillStyle = REDD; rr(c, 90, -170, 80, 170, 30); c.fill(); c.fillStyle = HORN; for (let i = 0; i < 3; i++) poly(c, [[90 + i * 26, 0], [102 + i * 26, -22], [112 + i * 26, 0]]), c.fill();
  // body, tilted up when sitting
  c.save(); c.translate(0, -260 + lift); c.rotate(-.28 * sit);
  c.fillStyle = RED; c.beginPath(); c.ellipse(0, 0, 250, 160, 0, 0, 7); c.fill();
  shade(c, REDD, () => c.ellipse(70, 70, 250, 130, 0, 0, 7));
  c.fillStyle = BELLY; c.beginPath(); c.ellipse(-90, 70, 150, 80, .25, 0, 7); c.fill();
  c.strokeStyle = 'rgba(160,120,60,.4)'; c.lineWidth = 4; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(-90, 70, 150 - i * 4, 80, .25, 2.2 + i * .18, 2.35 + i * .18); c.stroke(); }
  c.fillStyle = REDD; for (let i = 0; i < 6; i++) { const a = -2.6 + i * .32, px = Math.cos(a) * 250, py = Math.sin(a) * 160; poly(c, [[px - 16, py + 6], [px + Math.cos(a) * 46, py + Math.sin(a) * 46], [px + 16, py + 6]]); c.fill(); }
  c.restore();
  // front legs
  c.fillStyle = RED; rr(c, -170, -200 + lift * .5, 70, 200 - lift * .5, 30); c.fill(); rr(c, -80, -190 + lift * .5, 66, 190 - lift * .5, 30); c.fill();
  c.fillStyle = HORN; for (const lx of [-170, -80]) for (let i = 0; i < 3; i++) { poly(c, [[lx + i * 22 - 8, 0], [lx + i * 22 + 2, -20], [lx + i * 22 + 12, 0]]); c.fill(); }
  // neck and head
  const hx = lerp(-300, -250, sit), hy = lerp(-560, -720, sit) + lift;
  c.fillStyle = RED; c.beginPath(); c.moveTo(-150, -330 + lift); c.quadraticCurveTo(-280, -420 + lift, hx + 40, hy + 30); c.lineTo(hx + 110, hy + 60); c.quadraticCurveTo(-180, -360 + lift, -60, -280 + lift); c.closePath(); c.fill();
  c.fillStyle = BELLY; c.beginPath(); c.moveTo(-150, -320 + lift); c.quadraticCurveTo(-260, -400 + lift, hx + 46, hy + 60); c.lineTo(hx + 70, hy + 74); c.quadraticCurveTo(-220, -380 + lift, -110, -300 + lift); c.closePath(); c.fill();
  c.save(); c.translate(hx, hy); c.rotate(lerp(.05, -.25, sit) - .25 * (o.open || 0));
  // horns
  c.fillStyle = HORN; for (const k of [0, 1]) { c.beginPath(); c.moveTo(60 + k * 22, -40); c.quadraticCurveTo(140 + k * 30, -110, 170 + k * 20, -80); c.quadraticCurveTo(130 + k * 26, -80, 82 + k * 22, -22); c.closePath(); c.fill(); }
  // skull and snout; the jaw drops when it roars
  const jaw = (o.open || 0) * .5;
  c.save(); c.translate(40, 30); c.rotate(jaw); c.fillStyle = REDD; rr(c, -150, -10, 170, 46, 20); c.fill();
  c.fillStyle = '#fff'; for (let i = 0; i < 5; i++) poly(c, [[-138 + i * 26, -8], [-130 + i * 26, -26], [-122 + i * 26, -8]]), c.fill();
  if (o.tongue) { c.fillStyle = '#e07a8a'; rr(c, -170, 10, 70, 20, 10); c.fill(); }
  c.restore();
  c.fillStyle = RED; c.beginPath(); c.ellipse(60, 0, 90, 70, 0, 0, 7); c.fill(); rr(c, -120, -30, 200, 70, 30); c.fill();
  shade(c, REDD, () => c.ellipse(90, 40, 90, 50, 0, 0, 7));
  if (o.open > .2) { c.fillStyle = '#fff'; for (let i = 0; i < 5; i++) poly(c, [[-108 + i * 26, 40], [-100 + i * 26, 58], [-92 + i * 26, 40]]), c.fill(); }
  c.fillStyle = REDD; c.beginPath(); c.ellipse(-100, -12, 8, 5, 0, 0, 7); c.fill();
  // eye: a slit pupil, or happy arcs when it sits like a good dog
  if (o.happy) { c.strokeStyle = '#2a2224'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(30, -18, 16, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.fillStyle = 'rgba(240,120,120,.4)'; c.beginPath(); c.ellipse(30, 14, 18, 9, 0, 0, 7); c.fill(); }
  else { c.fillStyle = '#ffd23f'; c.beginPath(); c.ellipse(30, -16, 20, 15, 0, 0, 7); c.fill(); c.fillStyle = '#2a2224'; c.beginPath(); c.ellipse(26, -16, 5, 13, 0, 0, 7); c.fill(); c.fillStyle = REDD; poly(c, [[6, -36], [56, -40], [50, -26], [8, -24]]); c.fill(); }
  c.restore();
  // near wing on top
  c.save(); c.translate(80, -360 + lift); c.fillStyle = MEM;
  const nw = wingPts(1); poly(c, [nw[0], nw[1], nw[2], nw[3], [250, -60 - 30 * wf], [150, -40 - 10 * wf]]); c.fill();
  c.strokeStyle = REDD; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(nw[1][0], nw[1][1]); c.lineTo(nw[2][0], nw[2][1]); c.stroke();
  c.lineWidth = 5; for (const k of [.5, .8]) { c.beginPath(); c.moveTo(nw[2][0] * k, nw[2][1] * k); c.lineTo(lerp(150, 360, k), lerp(-40, -120, k) - 40 * wf * k); c.stroke(); }
  c.restore();
  c.restore();
  // the mouth position in the caller's frame (for fire)
  return [x + (hx - 120) * s, y + (hy + 40) * s];
}
// a cone of fire from the mouth (mx, my) toward (tx, ty); k 0..1 how far it reached
export function fire(c, mx, my, tx, ty, k, t) {
  const ex = lerp(mx, tx, k), ey = lerp(my, ty, k), a = Math.atan2(ey - my, ex - mx), L = Math.hypot(ex - mx, ey - my);
  glow(c, ex, ey, 260, '255,150,60', .6 * k);
  c.save(); c.translate(mx, my); c.rotate(a);
  for (const [w, col] of [[1, '#f28c28'], [.66, '#ffb347'], [.36, '#fff0a0']]) {
    c.fillStyle = col; c.beginPath(); c.moveTo(0, -10 * w);
    for (let i = 0; i <= 10; i++) { const u = i / 10; c.lineTo(u * L, -(14 + 90 * u) * w * (1 + .15 * Math.sin(t * 30 + i * 2))); }
    for (let i = 10; i >= 0; i--) { const u = i / 10; c.lineTo(u * L, (14 + 90 * u) * w * (1 + .15 * Math.sin(t * 27 + i * 3))); }
    c.closePath(); c.fill();
  }
  c.restore();
}

// ---- hearts ----
export function heart(c, x, y, r, col = '#ff5a7a') {
  c.save(); c.translate(x, y); c.scale(r / 20, r / 20); c.fillStyle = col;
  c.beginPath(); c.moveTo(0, 18); c.bezierCurveTo(-30, -2, -18, -26, 0, -10); c.bezierCurveTo(18, -26, 30, -2, 0, 18); c.fill();
  c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(-9, -8, 5, 3, -.6, 0, 7); c.fill(); c.restore();
}

// ---- the time-stop clock: a big translucent face whose hands spin, then stop; a ring that sweeps out ----
export function timeClock(c, x, y, R, t, t0, a = 1) {
  const u = t - t0, spin = u < .5 ? u * 26 : .5 * 26 + (1 - Math.exp(-(u - .5) * 8)) * 2;
  c.save(); c.globalAlpha *= a;
  c.strokeStyle = 'rgba(230,236,255,.75)'; c.lineWidth = 10; c.beginPath(); c.arc(x, y, R, 0, 7); c.stroke();
  c.lineWidth = 3; c.beginPath(); c.arc(x, y, R - 26, 0, 7); c.stroke();
  for (let i = 0; i < 12; i++) { const q = i / 12 * Math.PI * 2; c.lineWidth = i % 3 ? 4 : 10; c.beginPath(); c.moveTo(x + Math.cos(q) * (R - 40), y + Math.sin(q) * (R - 40)); c.lineTo(x + Math.cos(q) * (R - 70), y + Math.sin(q) * (R - 70)); c.stroke(); }
  c.lineCap = 'round'; c.lineWidth = 14; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(spin) * R * .5, y - Math.cos(spin) * R * .5); c.stroke();
  c.lineWidth = 8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(spin * 12) * R * .72, y - Math.cos(spin * 12) * R * .72); c.stroke();
  c.fillStyle = 'rgba(230,236,255,.9)'; c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill();
  if (u > 0 && u < .9) { c.strokeStyle = `rgba(230,236,255,${.8 * (1 - u / .9)})`; c.lineWidth = 16; c.beginPath(); c.arc(x, y, R + u * 1400, 0, 7); c.stroke(); }
  c.restore();
}
// gears and glass flying out of the broken watch
export function gears(c, x, y, g) {
  const r = mulberry(9);
  for (let i = 0; i < 14; i++) {
    const a = r() * 7, v = 200 + r() * 600, px = x + Math.cos(a) * v * g, py = y + Math.sin(a) * v * g + 700 * g * g, s = 6 + r() * 12;
    c.save(); c.translate(px, py); c.rotate(g * 12 * (r() - .5)); c.fillStyle = i % 3 ? '#e2c27a' : 'rgba(230,240,255,.9)';
    if (i % 3) { c.beginPath(); for (let k = 0; k < 16; k++) { const q = k / 16 * Math.PI * 2, rr2 = k % 2 ? s : s * 1.35; c.lineTo(Math.cos(q) * rr2, Math.sin(q) * rr2); } c.closePath(); c.fill(); c.fillStyle = '#8a7448'; c.beginPath(); c.arc(0, 0, s * .35, 0, 7); c.fill(); }
    else { poly(c, [[0, -s], [s * .7, 0], [0, s], [-s * .7, 0]]); c.fill(); }
    c.restore();
  }
}
