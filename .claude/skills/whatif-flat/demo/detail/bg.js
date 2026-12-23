// Detailed flat sets for Part 4: the battlefield at dusk (storm-able), the night soi of Mom's flashback,
// the King's floating mirror and soft close-up grounds. Flat fills + one shadow plane each; gradients only in sky and light.
import { W, H, C, rr, poly, shade, vgrad, glow, mulberry, lerp, clamp } from './engine.js';

const mix = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',')})`; };
export function ridge(seed, y0, amp, n = 9) { const r = mulberry(seed), pts = []; for (let i = 0; i <= n; i++) pts.push([-200 + i * (W + 400) / n, y0 - r() * amp]); return pts; }
const RIDGES = [ridge(3, 900, 260), ridge(5, 960, 200), ridge(7, 1020, 150), ridge(9, 1080, 90)];
const CLOUDS = (() => { const r = mulberry(13); return Array.from({ length: 6 }, (_, i) => ({ x: r() * 1300 - 100, y: 140 + r() * 420, s: .7 + r() * .8, v: 6 + r() * 10 })); })();
const BLADES = (() => { const r = mulberry(21); return Array.from({ length: 220 }, () => ({ x: r() * (W + 200) - 100, y: 1170 + Math.pow(r(), .7) * 760, h: 14 + r() * 26, k: r() })); })();
const MOTES = (() => { const r = mulberry(31); return Array.from({ length: 36 }, () => [r() * W, r() * 1500 + 200, r() * 6, .6 + r()]); })();

export function cloud(c, x, y, s, top, under) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); for (const [cx, cy, r] of [[-70, 10, 46], [-20, -12, 62], [44, -2, 52], [96, 14, 38], [10, 22, 50]]) { c.moveTo(cx + r, cy); c.arc(cx, cy, r, 0, 7); } c.fillStyle = top; c.fill();
  shade(c, under, () => c.rect(-140, 20, 280, 80));
  c.restore();
}
function palace(c, x, y, col) {
  c.fillStyle = col;
  for (const [dx, w, h] of [[-90, 40, 150], [-40, 60, 210], [30, 46, 170], [80, 34, 120]]) { c.fillRect(x + dx, y - h, w, h); poly(c, [[x + dx - 6, y - h], [x + dx + w / 2, y - h - 46], [x + dx + w + 6, y - h]]); c.fill(); c.fillRect(x + dx + w / 2 - 1, y - h - 70, 2, 26); }
  c.fillRect(x - 100, y - 90, 230, 90);
  c.fillStyle = mix('#7d6f94', '#f6d58e', .6); for (const [dx, dy] of [[-30, 150], [44, 120], [-80, 100]]) c.fillRect(x + dx, y - dy, 6, 10);
}
function coop(c, x, base) {
  rr(c, x, base - 170, 210, 170, 6); c.fillStyle = '#a07650'; c.fill(); shade(c, '#8a6444', () => c.rect(x + 150, base - 180, 70, 190));
  c.strokeStyle = '#8a6444'; c.lineWidth = 3; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(x, base - 170 + i * 28); c.lineTo(x + 210, base - 170 + i * 28); c.stroke(); }
  poly(c, [[x - 24, base - 166], [x + 105, base - 250], [x + 234, base - 166]]); c.fillStyle = '#7a3b3b'; c.fill(); shade(c, '#673131', () => c.rect(x + 105, base - 260, 140, 100));
  rr(c, x + 70, base - 100, 70, 100, [30, 30, 0, 0]); c.fillStyle = '#2b2026'; c.fill();
  c.fillStyle = '#c9a85c'; poly(c, [[x + 70, base], [x + 140, base], [x + 170, base + 30], [x + 50, base + 30]]); c.fill();
  c.fillStyle = '#efe6d2'; rr(c, x + 40, base - 150, 130, 34, 6); c.fill(); c.fillStyle = '#7a3b3b'; c.font = '700 26px Kanit'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('เล้าไก่', x + 105, base - 132); c.textAlign = 'left';
}
function ruins(c, x, base) {
  for (const [dx, w, h] of [[0, 120, 160], [130, 70, 100], [210, 110, 190]]) {
    poly(c, [[x + dx, base], [x + dx, base - h], [x + dx + w * .4, base - h + 18], [x + dx + w * .7, base - h - 10], [x + dx + w, base - h + 30], [x + dx + w, base]]); c.fillStyle = '#a39a8a'; c.fill();
    shade(c, '#8e8676', () => c.rect(x + dx + w * .65, base - h - 20, w, h + 30));
    c.strokeStyle = 'rgba(80,72,62,.45)'; c.lineWidth = 2; for (let row = 0; row * 26 < h - 20; row++) { const y = base - 14 - row * 26; c.beginPath(); c.moveTo(x + dx + 4, y); c.lineTo(x + dx + w - 4, y); c.stroke(); for (let b = (row % 2) * 22; b < w - 10; b += 44) { c.beginPath(); c.moveTo(x + dx + b + 10, y); c.lineTo(x + dx + b + 10, y - 26); c.stroke(); } }
  }
}
function banner(c, x, base, t) {
  c.fillStyle = '#3a3046'; c.fillRect(x - 4, base - 330, 8, 330);
  const w = 6 * Math.sin(t * 3 + x); c.fillStyle = '#5a2a6a'; poly(c, [[x + 4, base - 320], [x + 110 + w, base - 312], [x + 104 + w, base - 230], [x + 60 + w * .5, base - 250], [x + 4, base - 230]]); c.fill();
  c.fillStyle = '#e2c27a'; c.beginPath(); c.arc(x + 54 + w * .5, base - 276, 14, 0, 7); c.fill();
}

// the battlefield; storm 0..1 darkens and cools it
export function battlefield(c, t, storm = 0) {
  const s = clamp(storm, 0, 1);
  c.fillStyle = vgrad(c, 0, 1150, [[0, mix('#4a3f6a', '#141428', s)], [.55, mix('#c98a7c', '#3a2f55', s)], [1, mix('#f0c49a', '#6a4a6a', s)]]); c.fillRect(-300, -300, W + 600, 1500);
  glow(c, 760, 760, 520, s > .5 ? '160,90,255' : '255,214,160', .45 * (1 - s * .4));
  if (s < .9) { c.beginPath(); c.arc(760, 760, 90, 0, 7); c.fillStyle = `rgba(255,236,200,${.9 * (1 - s)})`; c.fill(); }
  // light shafts from the sun
  c.save(); c.globalAlpha = .1 * (1 - s); c.fillStyle = '#fff6d8'; for (const a of [-.5, -.2, .15]) { c.beginPath(); c.moveTo(760, 760); c.lineTo(760 + Math.cos(a + 2.2) * 1600 - 60, 760 + Math.sin(a + 2.2) * 1600); c.lineTo(760 + Math.cos(a + 2.2) * 1600 + 60, 760 + Math.sin(a + 2.2) * 1600); c.fill(); } c.restore();
  for (const cl of CLOUDS) cloud(c, ((cl.x + t * cl.v) % 1500) - 200, cl.y, cl.s, mix('#f3d9c6', '#3a3450', s), mix('#d9b4a6', '#2a2440', s));
  const RC = [['#a596b2', '#4a4268'], ['#8f82a2', '#3e385a'], ['#7a7090', '#34304e'], ['#685f7e', '#2c2842']];
  RIDGES.forEach((pts, i) => { if (i === 2) palace(c, 880, 980, mix('#7d6f94', '#2a2440', s)); poly(c, [...pts, [W + 200, 1300], [-200, 1300]]); c.fillStyle = mix(RC[i][0], RC[i][1], s); c.fill(); });
  c.fillStyle = mix('#b6b07a', '#4a4660', s); c.fillRect(-300, 1100, W + 600, H);
  c.fillStyle = mix('#a4a56e', '#424058', s); c.fillRect(-300, 1300, W + 600, H);
  c.fillStyle = mix('#92985f', '#3a384e', s); c.fillRect(-300, 1560, W + 600, H);
  ruins(c, 700, 1150); banner(c, 470, 1150, t); banner(c, 640, 1140, t + 1);
  coop(c, 20, 1190);
  for (const b of BLADES) { const sway = 3 * Math.sin(t * 2 + b.x * .01); c.fillStyle = mix(b.k < .33 ? '#7f8f5c' : b.k < .66 ? '#93a06a' : '#a9b37a', '#36344a', s); poly(c, [[b.x - 4, b.y], [b.x + sway, b.y - b.h], [b.x + 4, b.y]]); c.fill(); if (b.k > .93) { c.fillStyle = b.k > .97 ? '#f6d58e' : '#f3ead8'; c.beginPath(); c.arc(b.x + sway, b.y - b.h, 4, 0, 7); c.fill(); } }
  for (const [x, y, r] of [[260, 1500, 40], [930, 1620, 56], [600, 1780, 34]]) { c.beginPath(); c.ellipse(x, y, r * 1.4, r, 0, Math.PI, 0); c.fillStyle = mix('#9c9486', '#3e3c50', s); c.fill(); shade(c, mix('#867e70', '#33313f', s), () => c.rect(x, y - r, r * 2, r)); }
  for (const [x, y, p, k] of MOTES) { c.fillStyle = `rgba(255,246,220,${(.25 + .2 * Math.sin(t * 2 + p)) * (1 - s * .5)})`; c.beginPath(); c.arc(x + 20 * Math.sin(t * .5 + p), y - (t * 12 * k) % 300, 2.5 * k, 0, 7); c.fill(); }
}
// dark grass tufts across the very bottom, drawn after the actors
export function foreground(c, t, storm = 0) {
  const r = mulberry(77); c.fillStyle = mix('#4a5a3a', '#1c1a28', storm);
  for (let i = 0; i < 26; i++) { const x = i * 46 - 20 + r() * 20, h = 60 + r() * 70, sw = 6 * Math.sin(t * 1.6 + i); poly(c, [[x - 18, 1940], [x + sw, 1940 - h], [x + 18, 1940]]); c.fill(); }
}
// a soft ground for close-ups: two-tone radial light, a few out-of-focus discs
export function closeGround(c, t, inner, outer, seed = 1) {
  const g = c.createRadialGradient(540, 820, 60, 540, 820, 1300); g.addColorStop(0, inner); g.addColorStop(1, outer); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const r = mulberry(seed); for (let i = 0; i < 14; i++) { c.fillStyle = `rgba(255,240,220,${.06 + r() * .08})`; c.beginPath(); c.arc(r() * W, r() * H, 40 + r() * 90, 0, 7); c.fill(); }
}
// the night soi of the flashback: shophouses, shutters, a pole and its wires, a lamp, the bus stop
export function nightSoi(c, t, head) {
  c.fillStyle = vgrad(c, 0, 1100, [[0, '#0f1530'], [1, '#2b2f55']]); c.fillRect(-300, -300, W + 600, 1500);
  const r = mulberry(19);
  for (let i = 0; i < 6; i++) {
    const x = -120 + i * 230, h = 640 + r() * 140;
    c.fillStyle = ['#3a3a5a', '#33334f', '#403d60'][i % 3]; c.fillRect(x, 1180 - h, 222, h); shade(c, 'rgba(0,0,0,.18)', () => c.rect(x + 160, 1180 - h, 70, h));
    c.fillStyle = r() < .6 ? '#f6d58e' : 'rgba(0,0,0,.25)'; c.fillRect(x + 30, 1180 - h + 70, 70, 90); c.fillRect(x + 122, 1180 - h + 70, 70, 90);
    c.fillStyle = '#4d4b6a'; c.fillRect(x + 12, 1180 - 300, 198, 300); c.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 0; k < 14; k++) c.fillRect(x + 12, 1180 - 300 + k * 21, 198, 4);
    c.fillStyle = ['#7a3b3b', '#5e7aa0', '#b9a57a'][i % 3]; c.fillRect(x + 20, 1180 - 360, 180, 46);
  }
  c.fillStyle = '#2a2838'; c.fillRect(150, 280, 18, 900); c.strokeStyle = '#1c1a28'; c.lineWidth = 3; for (const k of [0, 1, 2]) { c.beginPath(); c.moveTo(-100, 330 + k * 26); c.quadraticCurveTo(160, 420 + k * 30, 1200, 300 + k * 24); c.stroke(); }
  glow(c, 860, 520, 360, '255,214,140', .5); c.fillStyle = '#2a2838'; c.fillRect(852, 520, 14, 660); rr(c, 820, 500, 70, 22, 8); c.fill();
  c.fillStyle = '#57505f'; c.fillRect(-300, 1180, W + 600, H); c.fillStyle = '#4b4656'; c.fillRect(-300, 1320, W + 600, H);
  // the bus stop
  c.fillStyle = '#5e7aa0'; c.fillRect(560, 1000, 380, 22); c.fillStyle = '#2a2838'; c.fillRect(570, 1022, 10, 300); c.fillRect(920, 1022, 10, 300); c.fillStyle = '#7f93a6'; c.fillRect(600, 1180, 300, 14);
  c.fillStyle = 'rgba(255,214,140,.25)'; c.beginPath(); c.ellipse(860, 1500, 260, 40, 0, 0, 7); c.fill();
  if (head > 0) glow(c, 1150, 1260, 300 + 900 * head * head, '255,240,190', .85 * head);
}
// the King's mirror: ornate gold oval, violet glass, crack lines when broken
export function mirror(c, x, y, s, t, drawInside, crack = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  glow(c, 0, 0, 420, '160,90,255', .45);
  c.beginPath(); c.ellipse(0, 0, 230, 300, 0, 0, 7); c.fillStyle = '#e2c27a'; c.fill();
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; c.beginPath(); c.arc(Math.cos(a) * 236, Math.sin(a) * 306, 16, 0, 7); c.fill(); }
  c.beginPath(); c.ellipse(0, 0, 200, 268, 0, 0, 7); c.fillStyle = '#8a7448'; c.fill();
  c.save(); c.beginPath(); c.ellipse(0, 0, 186, 254, 0, 0, 7); c.clip();
  c.fillStyle = vgrad(c, -260, 260, [[0, '#3a2a5a'], [1, '#6a4a8a']]); c.fillRect(-200, -270, 400, 540);
  drawInside(c);
  c.fillStyle = 'rgba(255,255,255,.12)'; poly(c, [[-150, -200], [-90, -240], [60, 240], [0, 250]]); c.fill();
  if (crack > 0) { c.strokeStyle = `rgba(255,255,255,${.9 * crack})`; c.lineWidth = 5; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .3; c.beginPath(); c.moveTo(10, -20); c.lineTo(10 + Math.cos(a) * 120 * crack, -20 + Math.sin(a) * 160 * crack); c.lineTo(10 + Math.cos(a + .2) * 260 * crack, -20 + Math.sin(a + .2) * 320 * crack); c.stroke(); } }
  c.restore(); c.restore();
}
