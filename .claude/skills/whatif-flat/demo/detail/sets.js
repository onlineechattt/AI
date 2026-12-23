// More sets in the detailed pass of What-If Flat (first made for the finale of "ถ้าเอไปต่างโลก"): the palace gate, the throne room,
// the home street at sunset, a dinner table, the grill cart and a portal. Flat fills + one shadow plane; gradients only in sky and light.
import { W, H, C, rr, poly, shade, vgrad, glow, mulberry, lerp } from './engine.js';
import { cloud, ridge } from './bg.js';

const mix = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',')})`; };
const CLOUDS = (() => { const r = mulberry(17); return Array.from({ length: 5 }, () => ({ x: r() * 1300 - 100, y: 120 + r() * 380, s: .7 + r() * .7, v: 5 + r() * 8 })); })();
const BLADES = (() => { const r = mulberry(23); return Array.from({ length: 160 }, () => ({ x: r() * (W + 200) - 100, y: 1220 + Math.pow(r(), .7) * 700, h: 14 + r() * 24, k: r() })); })();
const R1 = ridge(41, 880, 160), R2 = ridge(43, 960, 110);

function crown(c, x, y, s, col = '#e2c27a') {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col;
  poly(c, [[-30, 14], [30, 14], [34, -18], [16, -2], [0, -26], [-16, -2], [-34, -18]]); c.fill();
  c.fillStyle = C.red; c.beginPath(); c.arc(0, 2, 5, 0, 7); c.fill(); c.restore();
}
function bricks(c, x, y, w, h, col, row = 30) {
  c.strokeStyle = col; c.lineWidth = 2;
  for (let r = 0; r * row < h; r++) { const yy = y + h - r * row; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); for (let b = (r % 2) * 30; b < w; b += 60) { c.beginPath(); c.moveTo(x + b, yy); c.lineTo(x + b, yy - row); c.stroke(); } }
}
function crenel(c, x, y, w, col) { c.fillStyle = col; for (let b = 0; b < w; b += 44) c.fillRect(x + b, y - 26, 26, 28); }
function tower(c, x, base, w, h, roof, t, flagCol) {
  c.fillStyle = '#b8ac98'; c.fillRect(x, base - h, w, h); shade(c, '#a2967f', () => c.rect(x + w * .66, base - h, w, h));
  bricks(c, x, base - h, w, h, 'rgba(90,80,66,.28)', 34);
  for (const wy of [.3, .55]) { rr(c, x + w * .36, base - h * (1 - wy), w * .28, 54, [16, 16, 2, 2]); c.fillStyle = '#3a2f3a'; c.fill(); c.fillStyle = 'rgba(246,213,142,.75)'; c.fillRect(x + w * .4, base - h * (1 - wy) + 24, w * .2, 26); }
  poly(c, [[x - 18, base - h], [x + w / 2, base - h - w * 1.25], [x + w + 18, base - h]]); c.fillStyle = roof; c.fill();
  shade(c, 'rgba(0,0,0,.18)', () => c.rect(x + w / 2, base - h - w * 1.3, w, w * 1.3));
  const fx = x + w / 2, fy = base - h - w * 1.25; c.fillStyle = '#3a3046'; c.fillRect(fx - 2, fy - 70, 4, 72);
  const wv = 8 * Math.sin(t * 4 + x); c.fillStyle = flagCol; poly(c, [[fx + 2, fy - 70], [fx + 70 + wv, fy - 60 + wv * .3], [fx + 2, fy - 40]]); c.fill();
}

// the King's palace seen from the road: two towers, a keep, the gate with its portcullis, torches, a stone road
export function palaceGate(c, t) {
  c.fillStyle = vgrad(c, 0, 1200, [[0, '#6f8fbf'], [.6, '#c8b4b0'], [1, '#f2d4a8']]); c.fillRect(-300, -300, W + 600, 1600);
  glow(c, 880, 520, 420, '255,226,170', .5);
  c.save(); c.globalAlpha = .1; c.fillStyle = '#fff6d8'; for (const a of [-.4, -.1, .2]) { c.beginPath(); c.moveTo(880, 520); c.lineTo(880 + Math.cos(a + 2.3) * 1700 - 60, 520 + Math.sin(a + 2.3) * 1700); c.lineTo(880 + Math.cos(a + 2.3) * 1700 + 60, 520 + Math.sin(a + 2.3) * 1700); c.fill(); } c.restore();
  for (const cl of CLOUDS) cloud(c, ((cl.x + t * cl.v) % 1500) - 200, cl.y, cl.s, '#f4e3d6', '#d8bfb6');
  poly(c, [...R1, [W + 200, 1300], [-200, 1300]]); c.fillStyle = '#9c95b6'; c.fill();
  poly(c, [...R2, [W + 200, 1300], [-200, 1300]]); c.fillStyle = '#857ea3'; c.fill();
  // walls and keep
  const base = 1190;
  c.fillStyle = '#c4b8a3'; c.fillRect(-300, base - 300, W + 600, 300); shade(c, '#ada18b', () => c.rect(-300, base - 60, W + 600, 70));
  bricks(c, -300, base - 300, W + 600, 300, 'rgba(90,80,66,.25)'); crenel(c, -290, base - 300, W + 600, '#c4b8a3');
  c.fillStyle = '#cbbfa9'; c.fillRect(330, base - 560, 420, 560); shade(c, '#b3a790', () => c.rect(620, base - 560, 140, 560));
  bricks(c, 330, base - 560, 420, 560, 'rgba(90,80,66,.25)', 32); crenel(c, 336, base - 560, 420, '#cbbfa9');
  for (const x of [400, 640]) { c.fillStyle = '#7a2333'; poly(c, [[x, base - 520], [x + 60, base - 520], [x + 60, base - 330], [x + 30, base - 352], [x, base - 330]]); c.fill(); crown(c, x + 30, base - 450, .7); }
  tower(c, 170, base, 140, 760, '#7a3b3b', t, C.red); tower(c, 770, base, 140, 760, '#7a3b3b', t + 1, C.red);
  // the gate
  rr(c, 450, base - 270, 180, 270, [90, 90, 0, 0]); c.fillStyle = '#2b2026'; c.fill();
  c.strokeStyle = '#5a5060'; c.lineWidth = 6; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(450 + i * 30, base - 260); c.lineTo(450 + i * 30, base); c.stroke(); } for (let j = 1; j < 6; j++) { c.beginPath(); c.moveTo(452, base - 270 + j * 46); c.lineTo(628, base - 270 + j * 46); c.stroke(); }
  c.fillStyle = '#e2c27a'; crown(c, 540, base - 300, .9);
  for (const x of [410, 670]) { const f = .8 + .2 * Math.sin(t * 9 + x); glow(c, x, base - 190, 120, '255,150,60', .5 * f); c.fillStyle = '#3a3046'; c.fillRect(x - 6, base - 180, 12, 50); c.fillStyle = '#f28c28'; poly(c, [[x - 12, base - 180], [x, base - 180 - 40 * f], [x + 12, base - 180]]); c.fill(); }
  // ground: grass bands and the stone road
  c.fillStyle = '#a9ad74'; c.fillRect(-300, base, W + 600, H); c.fillStyle = '#9ba06a'; c.fillRect(-300, 1420, W + 600, H); c.fillStyle = '#8e955f'; c.fillRect(-300, 1650, W + 600, H);
  poly(c, [[450, base], [630, base], [1020, H + 40], [60, H + 40]]); c.fillStyle = '#c9bca4'; c.fill(); shade(c, '#b6a98f', () => poly(c, [[560, base], [630, base], [1020, H + 40], [700, H + 40]]));
  c.strokeStyle = 'rgba(90,80,66,.3)'; c.lineWidth = 2; for (let i = 1; i < 12; i++) { const k = i / 12, y = lerp(base, H + 40, k * k); const x0 = lerp(450, 60, k * k), x1 = lerp(630, 1020, k * k); c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); }
  for (const b of BLADES) { if (b.x > 380 && b.x < 760 && b.y < 1500) continue; const sw = 3 * Math.sin(t * 2 + b.x * .01); c.fillStyle = b.k < .5 ? '#7f8f5c' : '#93a06a'; poly(c, [[b.x - 4, b.y], [b.x + sw, b.y - b.h], [b.x + 4, b.y]]); c.fill(); if (b.k > .94) { c.fillStyle = '#f3ead8'; c.beginPath(); c.arc(b.x + sw, b.y - b.h, 4, 0, 7); c.fill(); } }
  for (const [x, y, r] of [[120, 1520, 46], [990, 1580, 54]]) { c.beginPath(); c.ellipse(x, y, r * 1.4, r, 0, Math.PI, 0); c.fillStyle = '#9c9486'; c.fill(); shade(c, '#867e70', () => c.rect(x, y - r, r * 2, r)); }
}

// the throne room: pillars, tall windows with light shafts, banners, a chandelier, the dais and the throne, a red carpet
const MOTES = (() => { const r = mulberry(37); return Array.from({ length: 30 }, () => [r() * W, r() * 1300 + 200, r() * 6, .6 + r()]); })();
export function throneRoom(c, t) {
  c.fillStyle = vgrad(c, 0, 1320, [[0, '#2c1f36'], [1, '#5a2c3c']]); c.fillRect(-300, -300, W + 600, 1700);
  // windows and their light
  for (const x of [150, 930]) {
    rr(c, x - 70, 240, 140, 560, [70, 70, 0, 0]); c.fillStyle = '#f2d9a6'; c.fill();
    c.fillStyle = 'rgba(122,59,59,.55)'; c.fillRect(x - 4, 240, 8, 560); c.fillRect(x - 70, 500, 140, 8);
    c.save(); c.globalAlpha = .13; c.fillStyle = '#fff1cc'; poly(c, [[x - 70, 300], [x + 70, 300], [x + (x < 540 ? 420 : -150), 1700], [x + (x < 540 ? 120 : -450), 1700]]); c.fill(); c.restore();
  }
  // banners
  for (const x of [330, 690]) { c.fillStyle = '#8a2b2b'; poly(c, [[x, 120], [x + 70, 120], [x + 70, 640], [x + 35, 600], [x, 640]]); c.fill(); shade(c, '#702222', () => c.rect(x + 46, 110, 40, 540)); crown(c, x + 35, 260, .8); c.fillStyle = '#e2c27a'; c.fillRect(x - 6, 112, 82, 10); }
  // the chandelier
  c.strokeStyle = '#8a7448'; c.lineWidth = 3; c.beginPath(); c.moveTo(540, -10); c.lineTo(540, 150); c.stroke();
  c.fillStyle = '#c9a95e'; rr(c, 430, 150, 220, 16, 8); c.fill();
  for (let i = 0; i < 5; i++) { const x = 445 + i * 47.5, f = .85 + .15 * Math.sin(t * 8 + i); glow(c, x, 128, 70, '255,200,120', .35 * f); c.fillStyle = '#f3ead8'; c.fillRect(x - 5, 124, 10, 26); c.fillStyle = '#f28c28'; poly(c, [[x - 5, 124], [x, 124 - 18 * f], [x + 5, 124]]); c.fill(); }
  // pillars
  for (const [x, w] of [[-30, 120], [990, 120], [240, 80], [760, 80]]) {
    c.fillStyle = '#6a5a74'; c.fillRect(x, 160, w, 1180); shade(c, '#594a63', () => c.rect(x + w * .65, 150, w, 1200));
    c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 3; for (const k of [.3, .5]) { c.beginPath(); c.moveTo(x + w * k, 200); c.lineTo(x + w * k, 1300); c.stroke(); }
    c.fillStyle = '#7d6c88'; c.fillRect(x - 16, 150, w + 32, 40); c.fillRect(x - 16, 1300, w + 32, 40);
  }
  // the dais, steps edged in gold
  for (let i = 0; i < 3; i++) { const y = 1190 + i * 36, w = 520 + i * 90; c.fillStyle = ['#4a3550', '#55405c', '#604a68'][i]; c.fillRect(540 - w / 2, y, w, 38); c.fillStyle = '#c9a95e'; c.fillRect(540 - w / 2, y, w, 5); }
  // the throne
  c.fillStyle = '#c9a95e'; rr(c, 430, 760, 220, 440, [110, 110, 10, 10]); c.fill(); shade(c, '#ad8f4c', () => c.rect(590, 740, 80, 480));
  c.fillStyle = '#8a2b2b'; rr(c, 460, 800, 160, 360, [80, 80, 6, 6]); c.fill(); shade(c, '#702222', () => c.rect(580, 790, 60, 380));
  crown(c, 540, 730, 1.2); c.fillStyle = '#c9a95e'; c.fillRect(410, 1060, 50, 140); c.fillRect(620, 1060, 50, 140); c.fillStyle = '#8a2b2b'; c.fillRect(430, 1140, 220, 50);
  // floor: two-tone tiles toward the camera, the red carpet edged in gold
  c.fillStyle = '#3a2a40'; c.fillRect(-300, 1298, W + 600, H);
  for (let i = 0; i < 8; i++) { const k0 = i / 8, k1 = (i + 1) / 8, y0 = lerp(1298, H + 40, k0 * k0), y1 = lerp(1298, H + 40, k1 * k1); if (i % 2) { c.fillStyle = '#33243a'; c.fillRect(-300, y0, W + 600, y1 - y0); } }
  poly(c, [[440, 1298], [640, 1298], [900, H + 40], [180, H + 40]]); c.fillStyle = '#8a2b2b'; c.fill(); shade(c, '#742424', () => poly(c, [[560, 1298], [640, 1298], [900, H + 40], [600, H + 40]]));
  c.strokeStyle = '#c9a95e'; c.lineWidth = 6; c.beginPath(); c.moveTo(452, 1298); c.lineTo(205, H + 40); c.moveTo(628, 1298); c.lineTo(875, H + 40); c.stroke();
  for (const [x, y, p, k] of MOTES) { c.fillStyle = `rgba(255,236,200,${.18 + .15 * Math.sin(t * 2 + p)})`; c.beginPath(); c.arc(x + 16 * Math.sin(t * .5 + p), y - (t * 10 * k) % 260, 2.4 * k, 0, 7); c.fill(); }
}

// the home street at sunset: shophouses, a pole and its wires, Mom's front door, a lamp, a cat on the wall
export function homeSoi(c, t, lamp = 1) {   // lamp 0..1: the street lamp coming on
  c.fillStyle = vgrad(c, 0, 1150, [[0, '#6d5f93'], [.45, '#e58b7a'], [1, '#f6c27e']]); c.fillRect(-300, -300, W + 600, 1500);
  glow(c, 760, 900, 520, '255,210,150', .55); c.fillStyle = 'rgba(255,236,190,.9)'; c.beginPath(); c.arc(760, 900, 70, 0, 7); c.fill();
  for (const cl of CLOUDS.slice(0, 3)) cloud(c, ((cl.x + t * cl.v * .5) % 1500) - 200, cl.y + 80, cl.s * .8, '#f3c2a8', '#d99a8e');
  // far rooftops
  const r = mulberry(29); c.fillStyle = '#7a5f7a'; for (let i = 0; i < 9; i++) { const x = -100 + i * 150, h = 160 + r() * 140; c.fillRect(x, 1000 - h, 140, h + 200); if (r() < .5) { c.fillRect(x + 40, 1000 - h - 40, 10, 40); } }
  // shophouses on the right
  for (let i = 0; i < 3; i++) {
    const x = 560 + i * 250, h = 620 + i * 20;
    c.fillStyle = ['#d9b28f', '#cfa585', '#e0bd99'][i]; c.fillRect(x, 1180 - h, 244, h); shade(c, 'rgba(0,0,0,.12)', () => c.rect(x + 180, 1180 - h, 70, h));
    for (const wx of [30, 136]) { c.fillStyle = r() < .6 ? '#f6d58e' : '#6a5a6e'; c.fillRect(x + wx, 1180 - h + 70, 78, 96); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(x + wx, 1180 - h + 70, 78, 8); }
    c.fillStyle = '#6a6070'; c.fillRect(x + 12, 1180 - 280, 220, 280); c.fillStyle = 'rgba(0,0,0,.15)'; for (let k = 0; k < 12; k++) c.fillRect(x + 12, 1180 - 280 + k * 23, 220, 4);
  }
  // Mom's house on the left: a two-storey row house, the door open and lit, plants, a small table with dinner
  c.fillStyle = '#efe0c4'; c.fillRect(-40, 420, 520, 760); shade(c, '#dccca9', () => c.rect(380, 410, 110, 780));
  c.fillStyle = '#7a3b3b'; poly(c, [[-80, 430], [500, 430], [470, 380], [-50, 380]]); c.fill();
  c.fillStyle = '#7f93a6'; rr(c, 40, 500, 150, 150, 6); c.fill(); rr(c, 250, 500, 150, 150, 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(48, 508, 30, 134); c.fillRect(258, 508, 30, 134);
  c.fillStyle = C.wood; c.fillRect(-40, 700, 520, 14);
  rr(c, 120, 820, 200, 360, 6); c.fillStyle = '#f6d58e'; c.fill(); glow(c, 220, 1000, 240, '255,214,140', .45);
  c.fillStyle = 'rgba(122,59,59,.35)'; c.fillRect(120, 820, 200, 20);
  for (const x of [40, 370]) { c.fillStyle = '#a0634a'; poly(c, [[x - 30, 1180], [x + 30, 1180], [x + 22, 1120], [x - 22, 1120]]); c.fill(); c.fillStyle = '#6f8f5a'; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x - 20 + k * 10, 1100 - (k % 2) * 16, 14, 26, (k - 2) * .3, 0, 7); c.fill(); } }
  // the pole, its wires and the lamp
  c.fillStyle = '#4a4252'; c.fillRect(520, 260, 22, 920); c.fillRect(470, 300, 120, 12);
  c.strokeStyle = '#3a3242'; c.lineWidth = 3; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-100, 330 + k * 24); c.quadraticCurveTo(260, 420 + k * 20, 531, 306 + k * 4); c.quadraticCurveTo(820, 410 + k * 20, 1200, 320 + k * 24); c.stroke(); }
  lamp = .55 + .45 * lamp; glow(c, 600, 470, 300, '255,214,140', .5 * lamp); c.fillStyle = '#4a4252'; c.fillRect(531, 450, 70, 10); c.fillStyle = `rgba(255,236,190,${lamp})`; rr(c, 580, 456, 40, 16, 6); c.fill();
  // the cat on the wall
  c.fillStyle = '#3a3242'; c.fillRect(470, 1080, 120, 100); c.fillStyle = '#2b2530'; c.beginPath(); c.ellipse(530, 1066, 26, 16, 0, 0, 7); c.fill(); c.beginPath(); c.arc(552, 1052, 12, 0, 7); c.fill(); poly(c, [[544, 1044], [548, 1030], [554, 1042]]); c.fill(); poly(c, [[556, 1042], [562, 1030], [564, 1046]]); c.fill();
  c.strokeStyle = '#2b2530'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(506, 1070); c.quadraticCurveTo(490, 1100 + 6 * Math.sin(t * 2), 500, 1110); c.stroke();
  // street
  c.fillStyle = '#b8a28e'; c.fillRect(-300, 1180, W + 600, 70); c.fillStyle = '#6a6070'; c.fillRect(-300, 1250, W + 600, H); c.fillStyle = '#5e5566'; c.fillRect(-300, 1520, W + 600, H);
  c.fillStyle = 'rgba(243,234,216,.55)'; for (let i = 0; i < 8; i++) c.fillRect(-60 + i * 160, 1500, 90, 10);
}
// a small dinner table with rice and two dishes, for the street in front of the house
export function dinnerTable(c, x, y) {
  c.fillStyle = '#9a7656'; c.fillRect(x - 110, y - 110, 220, 16); c.fillRect(x - 96, y - 96, 12, 96); c.fillRect(x + 84, y - 96, 12, 96); shade(c, '#7f5f44', () => c.rect(x + 40, y - 112, 80, 20));
  for (const [dx, col] of [[-60, '#f7f5ef'], [0, '#e9a23b'], [60, '#7fae5a']]) { c.fillStyle = '#efe9dc'; c.beginPath(); c.ellipse(x + dx, y - 116, 30, 10, 0, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(x + dx, y - 122, 22, 9, 0, Math.PI, 0); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x - 60 + i * 6, y - 140 - i * 16, 8 + i * 3, 0, 7); c.fill(); }   // steam off the rice
}
// the uncle's grill cart: wheels, a blue body, the glowing grill with skewers, smoke, a red sign
export function grillCart(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const wx of [-90, 90]) { c.fillStyle = '#3a3646'; c.beginPath(); c.arc(wx, -28, 28, 0, 7); c.fill(); c.fillStyle = '#8c8a93'; c.beginPath(); c.arc(wx, -28, 10, 0, 7); c.fill(); }
  rr(c, -150, -170, 300, 120, 8); c.fillStyle = '#5e7aa0'; c.fill(); shade(c, '#4e6788', () => c.rect(60, -180, 100, 140));
  c.fillStyle = '#2b2a33'; c.fillRect(-140, -190, 280, 22); glow(c, 0, -190, 160, '255,140,60', .4 + .1 * Math.sin(t * 9));
  for (let i = 0; i < 7; i++) { const sx = -120 + i * 38; c.strokeStyle = '#d8c39a'; c.lineWidth = 4; c.beginPath(); c.moveTo(sx, -192); c.lineTo(sx + 12, -230); c.stroke(); c.fillStyle = '#8a4a2a'; for (let j = 0; j < 3; j++) { rr(c, sx + 2 + j * 3, -210 - j * 9, 13, 10, 3); c.fill(); } }
  for (let i = 0; i < 4; i++) { const q = ((t * .6 + i / 4) % 1); c.fillStyle = `rgba(240,236,228,${.45 * (1 - q)})`; c.beginPath(); c.arc(-60 + i * 40 + 20 * Math.sin(t + i), -240 - q * 220, 26 + q * 30, 0, 7); c.fill(); }
  c.fillStyle = C.red; rr(c, -110, -140, 220, 56, 6); c.fill();
  c.fillStyle = '#fff'; c.font = '700 34px Kanit'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('หมูปิ้ง', 0, -110); c.textAlign = 'left';
  c.restore();
}
// the way home: a swirling ring, and inside it two headlights that grow (it's the truck again)
export function portal(c, x, y, r, t, a = 1, lights = 0) {
  glow(c, x, y, r * 2.2, '190,227,255', .5 * a);
  c.save(); c.translate(x, y); c.rotate(t * 2); for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(230,240,255,${(.8 - i * .2) * a})`; c.lineWidth = 18; c.beginPath(); c.arc(0, 0, r - i * r * .25, i, i + 4.5); c.stroke(); } c.restore();
  c.save(); c.beginPath(); c.arc(x, y, r * .7, 0, 7); c.fillStyle = `rgba(30,34,60,${.8 * a})`; c.fill(); c.restore();
  if (lights > 0) for (const dx of [-r * .25, r * .25]) { glow(c, x + dx, y + 10, r * (.3 + .9 * lights), '255,236,170', .9 * a); c.fillStyle = `rgba(255,246,216,${a})`; c.beginPath(); c.arc(x + dx, y + 10, r * (.06 + .12 * lights), 0, 7); c.fill(); }
}
