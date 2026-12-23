// Sets for "เอหลุดเข้าไปในตำนานผี" EP.1 (Mae Nak, Phra Khanong): the city and the floating towers, the globe, the
// convenience store, the canal at night with the stilt house, the house's terrace, the space under the floor, the banana
// grove, the temple gate at dawn. Detailed pass of What-If Flat: flat fills + one shadow plane; gradients only in sky, light, mist.
import { W, H, C, rr, poly, shade, vgrad, glow, mulberry, lerp, clamp, seg, eo } from './engine.js';
import { cloud } from './bg.js';

const mix = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * clamp(k, 0, 1))).join(',')})`; };
const FLIES = (() => { const r = mulberry(91); return Array.from({ length: 34 }, () => [r() * W, 600 + r() * 1100, r() * 6, .6 + r() * .8]); })();
export function fireflies(c, t, a = 1) { for (const [x, y, p, k] of FLIES) { const b = .5 + .5 * Math.sin(t * 2.3 + p * 3); if (b < .2) continue; const fx = x + 30 * Math.sin(t * .4 + p), fy = y + 20 * Math.cos(t * .5 + p); glow(c, fx, fy, 22 * k, '210,255,150', .5 * b * a); c.fillStyle = `rgba(230,255,180,${b * a})`; c.beginPath(); c.arc(fx, fy, 2.6 * k, 0, 7); c.fill(); } }
export function mist(c, t, y0, y1, a = .25, col = '200,215,230') {
  for (let i = 0; i < 4; i++) { const y = lerp(y0, y1, i / 3), dx = ((t * (12 + i * 5)) % 1600) - 400; const g = c.createLinearGradient(0, y - 90, 0, y + 90); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.5, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; for (const ox of [-1600, 0]) { c.beginPath(); c.ellipse(dx + ox + 800, y, 900, 90, 0, 0, 7); c.fill(); } }
}

// ---- the floating tower: a black stone spindle, rings of violet runes, rocks orbiting, a trail of mist ----
export function spire(c, x, y, s, t, eyes = 0) {
  c.save(); c.translate(x, y + 10 * Math.sin(t * .8 + x)); c.scale(s, s);
  glow(c, 0, 0, 260, '150,90,255', .35);
  poly(c, [[0, -360], [46, -150], [60, 0], [40, 160], [0, 330], [-40, 160], [-60, 0], [-46, -150]]); c.fillStyle = '#16121f'; c.fill();
  shade(c, '#0c0a12', () => c.rect(0, -380, 80, 740));
  c.strokeStyle = 'rgba(190,140,255,.7)'; c.lineWidth = 3; for (const [y0, w] of [[-120, 44], [0, 58], [130, 42]]) { c.beginPath(); c.ellipse(0, y0, w + 22, 10, 0, 0, 7); c.stroke(); }
  c.fillStyle = 'rgba(200,160,255,.9)'; for (let i = 0; i < 9; i++) { const yy = -260 + i * 60, w2 = 6 + (i % 3) * 3; c.fillRect(-w2 / 2, yy, w2, 14); }
  // cracks that open into eyes (the world of ghosts inside)
  if (eyes > 0) for (const [ex, ey, r] of [[-22, -60, 9], [18, 20, 11], [-14, 90, 8], [22, -170, 7], [-30, 40, 7]]) { const o = clamp(eyes * 1.4 - Math.abs(ey) / 400, 0, 1); if (o <= 0) continue; c.fillStyle = '#efe7d6'; c.beginPath(); c.ellipse(ex, ey, r * 1.6, r * o, 0, 0, 7); c.fill(); c.fillStyle = '#1a0a0a'; c.beginPath(); c.arc(ex + Math.sin(t * 2 + ex) * 3, ey, r * .55 * o, 0, 7); c.fill(); }
  const r = mulberry(5); for (let i = 0; i < 6; i++) { const a = t * .5 + i * 1.05, rx = Math.cos(a) * 130, ry = Math.sin(a) * 26 + (r() - .5) * 200; c.fillStyle = '#231d2e'; poly(c, [[rx - 14, ry], [rx, ry - 12], [rx + 16, ry - 2], [rx + 6, ry + 12]]); c.fill(); }
  c.restore();
}
// a city at day; dark 0..1 brings the storm-dark sky; towers 0..1 lowers the spires out of the clouds
export function city(c, t, dark = 0, towers = 0) {
  c.fillStyle = vgrad(c, 0, 1250, [[0, mix('#8fb8d8', '#1c1630', dark)], [1, mix('#e9e2cf', '#4a3a5a', dark)]]); c.fillRect(-300, -300, W + 600, 1600);
  for (const [x, y, s] of [[160, 300, 1], [720, 220, .8], [960, 420, .7]]) cloud(c, x + t * 6, y, s, mix('#f6f1e6', '#3a3050', dark), mix('#ddd4c4', '#2a2240', dark));
  if (towers > 0) for (const [x, y, s] of [[260, -200, .9], [820, -260, 1.1], [560, -420, .6]]) spire(c, x, lerp(y - 500, y + 380, eo(towers)), s, t);
  const r = mulberry(11);
  for (let layer = 0; layer < 2; layer++) for (let i = 0; i < 9; i++) {
    const w = 110 + r() * 60, h = (layer ? 380 : 560) + r() * 260, x = -60 + i * 140 + layer * 60, base = 1300 + layer * 60;
    const col = layer ? mix('#a7b3bf', '#3a3448', dark) : mix('#c5ccd2', '#4a4458', dark);
    c.fillStyle = col; c.fillRect(x, base - h, w, h); shade(c, 'rgba(0,0,0,.12)', () => c.rect(x + w * .7, base - h, w, h));
    c.fillStyle = dark > .5 ? 'rgba(246,213,142,.7)' : 'rgba(80,100,120,.35)'; for (let yy = base - h + 30; yy < base - 40; yy += 46) for (let xx = x + 14; xx < x + w - 20; xx += 30) if (r() < .7) c.fillRect(xx, yy, 14, 22);
  }
  c.fillStyle = mix('#8a8f96', '#2c2836', dark); c.fillRect(-300, 1360, W + 600, H); c.fillStyle = mix('#6a6e75', '#221f2b', dark); c.fillRect(-300, 1480, W + 600, H);
  c.fillStyle = 'rgba(243,234,216,.5)'; for (let i = 0; i < 8; i++) c.fillRect(-60 + i * 160, 1560, 90, 10);
}
// the Earth with the ring of towers around it
export function globe(c, t, k = 1, eyes = 0) {
  c.fillStyle = '#05060f'; c.fillRect(0, 0, W, H);
  const r = mulberry(3); for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(255,255,255,${.2 + r() * .6})`; c.fillRect(r() * W, r() * H, 2, 2); }
  const cx = 540, cy = 900, R = 330 * k;
  const ring = (front) => { for (let i = 0; i < 9; i++) { const a = t * .25 + i * Math.PI * 2 / 9, sx = cx + Math.cos(a) * R * 1.55, sy = cy + Math.sin(a) * R * .38 - 40; if ((Math.sin(a) > 0) === front) spire(c, sx, sy, .22 * k * (Math.sin(a) > 0 ? 1.1 : .8), t + i, eyes); } };
  ring(false);
  glow(c, cx, cy, R * 1.35, '120,170,255', .45);
  c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.clip();
  c.fillStyle = '#2a5a9a'; c.fillRect(cx - R, cy - R, R * 2, R * 2);
  c.fillStyle = '#5f8f4a'; for (const [dx, dy, a, b, rot] of [[-.35, -.3, .32, .2, .3], [.2, -.05, .28, .4, -.2], [-.1, .35, .22, .14, .5], [.45, .4, .14, .1, 0]]) { c.beginPath(); c.ellipse(cx + dx * R, cy + dy * R, a * R, b * R, rot + t * .02, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(cx + (i * .37 - .8) * R + t * 8 % 60, cy + (i % 3 - 1) * .4 * R, .3 * R, .05 * R, -.2, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(5,6,20,.55)'; c.beginPath(); c.arc(cx + R * .55, cy + R * .2, R * 1.1, 0, 7); c.fill();
  c.restore();
  ring(true);
}
// the convenience store at night (no brand: a plain "24 ชม." sign); beam 0..1 brings the pale column from the sky
export function store(c, t, beam = 0) {
  c.fillStyle = vgrad(c, 0, 1300, [[0, '#0c0f22'], [1, '#2a2a44']]); c.fillRect(-300, -300, W + 600, 1700);
  c.fillStyle = '#1c1c2c'; c.fillRect(-300, 300, 340, 1100); c.fillRect(860, 360, 400, 1040);
  rr(c, 60, 560, 900, 760, 6); c.fillStyle = '#e8e6df'; c.fill(); shade(c, '#cfcdc4', () => c.rect(800, 540, 200, 800));
  c.fillStyle = '#3f8f6a'; c.fillRect(60, 560, 900, 120); c.fillStyle = '#fff'; c.font = '700 70px Kanit'; c.textBaseline = 'middle'; c.fillText('ร้านสะดวกซื้อ · 24 ชม.', 120, 624);
  glow(c, 500, 1000, 520, '230,245,255', .5);
  c.fillStyle = '#dff1ff'; c.fillRect(100, 720, 820, 560); c.fillStyle = 'rgba(80,100,120,.25)'; for (let row = 0; row < 4; row++) { c.fillRect(140, 780 + row * 120, 740, 10); const r = mulberry(row + 1); for (let i = 0; i < 20; i++) { c.fillStyle = ['#d4483b', '#f2c94c', '#6d8fd6', '#7fae5a'][Math.floor(r() * 4)]; c.fillRect(150 + i * 36, 740 + row * 120, 24, 40); } c.fillStyle = 'rgba(80,100,120,.25)'; }
  c.fillStyle = 'rgba(255,255,255,.35)'; poly(c, [[120, 720], [260, 720], [140, 1280], [100, 1280]]); c.fill();
  c.fillStyle = '#3a3a4a'; c.fillRect(-300, 1320, W + 600, 30); c.fillStyle = '#4a4656'; c.fillRect(-300, 1350, W + 600, H);
  c.fillStyle = 'rgba(223,241,255,.18)'; poly(c, [[100, 1350], [920, 1350], [1100, 1700], [-60, 1700]]); c.fill();
  if (beam > 0) { const bw = 220 * eo(beam); c.save(); c.globalAlpha = beam; const g = c.createLinearGradient(0, 0, 0, 1700); g.addColorStop(0, 'rgba(200,170,255,.0)'); g.addColorStop(.4, 'rgba(210,190,255,.55)'); g.addColorStop(1, 'rgba(230,220,255,.85)'); c.fillStyle = g; poly(c, [[400 - bw * .4, -100], [400 + bw * .4, -100], [400 + bw, 1700], [400 - bw, 1700]]); c.fill(); c.restore(); glow(c, 400, 1600, 300 * beam, '220,200,255', .6 * beam); }
}

// ---- Phra Khanong at night ----
function bananaTree(c, x, base, s, t, col = '#16241c') {
  c.save(); c.translate(x, base); c.scale(s, s); c.fillStyle = col;
  poly(c, [[-12, 0], [12, 0], [8, -320], [-8, -320]]); c.fill();
  for (let i = 0; i < 6; i++) { const a = -2.6 + i * .5 + .05 * Math.sin(t + i), L = 220 + (i % 2) * 40; c.save(); c.translate(0, -310); c.rotate(a); poly(c, [[0, -6], [L * .45, -34], [L, -10], [L * .9, 8], [L * .5, 26], [0, 6]]); c.fill(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2; for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(L * k / 5, -20 + k); c.lineTo(L * k / 5 - 8, 14); c.stroke(); } c.restore(); }
  c.restore();
}
function palm(c, x, base, s, t, col) {
  c.save(); c.translate(x, base); c.scale(s, s); c.strokeStyle = col; c.lineWidth = 14; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(30, -260, 10, -520); c.stroke();
  c.fillStyle = col; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .1 * Math.sin(t * .7 + i); c.save(); c.translate(10, -520); c.rotate(a); poly(c, [[0, -5], [150, -30], [240, 30], [150, 6], [0, 5]]); c.fill(); c.restore(); }
  c.restore();
}
// a Thai house on stilts: a steep gable roof with curled finials, plank walls, posts, a ladder, a lit window
export function stiltHouse(c, x, base, s, t, lamp = 1) {
  c.save(); c.translate(x, base); c.scale(s, s);
  c.fillStyle = '#3a2a22'; for (const px of [-170, -60, 60, 170]) c.fillRect(px - 9, -230, 18, 230);
  c.fillStyle = '#4a3528'; c.fillRect(-200, -250, 400, 24);
  c.fillStyle = '#5a4030'; c.fillRect(-180, -500, 360, 252); shade(c, '#48331f', () => c.rect(80, -510, 120, 270));
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let i = 1; i < 12; i++) { c.beginPath(); c.moveTo(-180 + i * 30, -500); c.lineTo(-180 + i * 30, -250); c.stroke(); }
  if (lamp > 0) { glow(c, -60, -390, 220, '255,190,110', .45 * lamp); c.fillStyle = `rgba(255,200,120,${.85 * lamp})`; c.fillRect(-100, -440, 80, 110); c.fillStyle = '#3a2a22'; c.fillRect(-62, -440, 6, 110); }
  else { c.fillStyle = '#120c0c'; c.fillRect(-100, -440, 80, 110); }
  poly(c, [[-240, -490], [0, -760], [240, -490]]); c.fillStyle = '#2a1e1a'; c.fill(); shade(c, '#1e1512', () => c.rect(0, -770, 260, 300));
  c.strokeStyle = '#2a1e1a'; c.lineWidth = 10; c.lineCap = 'round'; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 240, -490); c.quadraticCurveTo(k * 262, -500, k * 258, -530); c.stroke(); }
  c.beginPath(); c.moveTo(0, -760); c.quadraticCurveTo(10, -800, -6, -812); c.stroke();
  c.fillStyle = '#3a2a22'; for (let i = 0; i < 6; i++) c.fillRect(190 + i * 14, -238 + i * 40, 50, 8); c.fillRect(186, -250, 8, 250); c.fillRect(250, -250, 8, 250);
  c.restore();
}
export function canal(c, t, o = {}) {
  const dawn = o.dawn || 0;
  c.fillStyle = vgrad(c, 0, 1250, [[0, mix('#070a1a', '#3a4a7a', dawn)], [.7, mix('#141a36', '#e8a58a', dawn)], [1, mix('#22284a', '#f6d0a0', dawn)]]); c.fillRect(-300, -300, W + 600, 1600);
  if (dawn < .9) { glow(c, 820, 330, 300, '200,220,255', .35 * (1 - dawn)); c.fillStyle = `rgba(235,240,255,${.95 * (1 - dawn)})`; c.beginPath(); c.arc(820, 330, 70, 0, 7); c.fill(); c.fillStyle = `rgba(190,200,220,${.3 * (1 - dawn)})`; c.beginPath(); c.arc(800, 315, 14, 0, 7); c.arc(840, 350, 9, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(180,190,220,.12)'; for (const [x, y, w] of [[200, 260, 300], [700, 420, 260]]) { c.beginPath(); c.ellipse(x + t * 5, y, w, 26, 0, 0, 7); c.fill(); }
  // far tree line, a temple roof far right
  const far = mix('#0d1226', '#5a4a6a', dawn);
  c.fillStyle = far; poly(c, [[-100, 1060], [80, 990], [200, 1010], [320, 960], [460, 1000], [620, 970], [760, 1000], [900, 950], [1180, 1010], [1180, 1240], [-100, 1240]]); c.fill();
  palm(c, 140, 1060, .8, t, far); palm(c, 640, 1050, .7, t + 1, far);
  c.fillStyle = far; poly(c, [[880, 1000], [930, 860], [980, 1000]]); c.fill(); c.fillRect(870, 960, 120, 60); poly(c, [[920, 870], [930, 780], [940, 870]]); c.fill();
  c.fillStyle = 'rgba(255,200,120,.7)'; for (const lx of [890, 930, 970]) { c.beginPath(); c.arc(lx, 1004, 4, 0, 7); c.fill(); }
  // water
  c.fillStyle = mix('#0b1024', '#7a6a8a', dawn); c.fillRect(-300, 1180, W + 600, 300);
  for (let i = 0; i < 18; i++) { const y = 1196 + i * 15, w = 40 + 140 * Math.abs(Math.sin(i * 1.3)); c.fillStyle = `rgba(220,230,255,${(.25 - i * .01) * (1 - dawn * .5)})`; c.fillRect(820 - w / 2 + 14 * Math.sin(t * 1.5 + i), y, w, 3); }
  c.fillStyle = mix('#1a1a24', '#5a4a40', dawn); c.fillRect(-300, 1470, W + 600, H);
  c.fillStyle = mix('#1e2a20', '#6a7a50', dawn); poly(c, [[-300, 1470], [1380, 1470], [1380, 1520], [-300, 1540]]); c.fill();
  if (!o.noHouse) stiltHouse(c, 270, 1250, .95, t, o.lamp ?? 1);
  bananaTree(c, 740, 1500, 1.2, t, mix('#0e1a14', '#3a5030', dawn)); bananaTree(c, 980, 1520, 1.0, t + 2, mix('#0e1a14', '#3a5030', dawn)); bananaTree(c, -40, 1520, 1.1, t + 4, mix('#0e1a14', '#3a5030', dawn));
  // a little boat at the pier
  c.fillStyle = mix('#2a1e18', '#5a4030', dawn); poly(c, [[480, 1230], [700, 1230], [680, 1262], [500, 1262]]); c.fill();
  mist(c, t, 1100, 1550, .22 * (1 - dawn * .5));
  if (!dawn) fireflies(c, t, .9);
}
// the terrace of the house: plank floor (with gaps), the house wall and its dark door, the beam with the cradle, the oil lamp,
// a mortar, a basket of limes. lamp 0..1; moon rim light stays when the lamp goes out
export function terrace(c, t, lamp = 1, flick = 0) {
  const L = clamp(lamp, 0, 1) * (1 - flick * (Math.sin(t * 61) > 0 ? .4 : 0));
  c.fillStyle = vgrad(c, 0, 900, [[0, '#060814'], [1, '#141a34']]); c.fillRect(-300, -300, W + 600, 1300);
  c.fillStyle = 'rgba(235,240,255,.9)'; c.beginPath(); c.arc(860, 220, 46, 0, 7); c.fill(); glow(c, 860, 220, 200, '200,220,255', .3);
  // the house wall and door
  c.fillStyle = mix('#140e0c', '#5a4030', L); c.fillRect(-100, 300, 760, 900); shade(c, mix('#0e0a08', '#48331f', L), () => c.rect(520, 290, 160, 920));
  c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2; for (let i = 1; i < 26; i++) { c.beginPath(); c.moveTo(-100 + i * 30, 300); c.lineTo(-100 + i * 30, 1200); c.stroke(); }
  c.fillStyle = '#06040a'; c.fillRect(140, 640, 220, 560);
  c.fillStyle = mix('#0e0a08', '#2a1e1a', L); poly(c, [[-160, 320], [740, 320], [700, 250], [-120, 250]]); c.fill();
  // beam and posts
  c.fillStyle = mix('#120c0a', '#3a2a22', L); c.fillRect(-100, 400, 1300, 26); c.fillRect(680, 300, 26, 1000); c.fillRect(1010, 330, 26, 970);
  // floor in perspective, the gaps between planks
  c.fillStyle = mix('#140e0c', '#6a4a34', L); poly(c, [[-200, 1200], [1280, 1200], [1500, 1920], [-420, 1920]]); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 5; for (let i = 0; i < 16; i++) { const x0 = -200 + i * 100, x1 = -420 + i * 130; c.beginPath(); c.moveTo(x0, 1200); c.lineTo(x1, 1920); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,.35)'; for (let k = 1; k < 5; k++) { const y = 1200 + k * k * 45; c.fillRect(-500, y, 2100, 4); }
  // railing toward the night
  c.fillStyle = mix('#0e0a08', '#4a3528', L); c.fillRect(700, 1050, 600, 20); for (let i = 0; i < 6; i++) c.fillRect(730 + i * 70, 1060, 10, 140);
  // the lamp, the mortar, the basket
  if (L > 0) glow(c, 420, 1240, 620, '255,180,100', .55 * L);
  c.fillStyle = '#3a2a22'; rr(c, 400, 1210, 40, 50, 8); c.fill(); c.fillStyle = 'rgba(255,230,180,.6)'; rr(c, 404, 1170, 32, 44, 10); c.fill();
  if (L > 0) { c.fillStyle = `rgba(255,170,80,${L})`; c.beginPath(); c.ellipse(420, 1188, 6, 14 * (0.9 + .1 * Math.sin(t * 13)), 0, 0, 7); c.fill(); }
  c.fillStyle = mix('#1a1414', '#7a6a5a', L); c.beginPath(); c.ellipse(560, 1290, 56, 22, 0, 0, Math.PI); c.fill(); c.fillRect(504, 1250, 112, 40); c.fillStyle = mix('#0e0a0a', '#4a3a30', L); c.beginPath(); c.ellipse(560, 1250, 56, 14, 0, 0, 7); c.fill();
  c.fillStyle = mix('#14100c', '#8a6a44', L); rr(c, 640, 1250, 110, 48, 10); c.fill(); c.fillStyle = mix('#2a3a10', '#b8d36a', L); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(662 + i * 22, 1248, 13, 0, 7); c.fill(); }
}
// under the floor: posts, the planks above with lamplight leaking through the gaps, mud, a puddle; a lime on the ground
export function underHouse(c, t, lamp = 1, limeX = 600, limeY = 1560, lime = 1) {
  c.fillStyle = '#05060c'; c.fillRect(0, 0, W, H);
  c.fillStyle = vgrad(c, 400, 1300, [[0, '#0a0e1e'], [1, '#18203a']]); c.fillRect(0, 380, W, 1000);
  glow(c, 900, 900, 400, '160,180,230', .18);
  // the floor above
  c.fillStyle = '#1a120e'; c.fillRect(0, 0, W, 400);
  for (let i = 0; i < 9; i++) { const x = i * 130 + 40; c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(x, 0, 6, 400); if (lamp > 0) { const a = lamp * (.5 + .2 * Math.sin(t * 7 + i)); c.fillStyle = `rgba(255,190,110,${a})`; c.fillRect(x + 1, 0, 4, 400); c.save(); c.globalAlpha = .12 * lamp; c.fillStyle = '#ffbe6e'; poly(c, [[x, 400], [x + 6, 400], [x + 60, 1500], [x - 40, 1500]]); c.fill(); c.restore(); } }
  c.fillStyle = '#120c0a'; c.fillRect(0, 380, W, 30);
  // posts
  for (const [x, w, k] of [[120, 50, .7], [430, 40, .55], [760, 46, .6], [980, 70, 1]]) { c.fillStyle = k > .9 ? '#0c0806' : '#1e1612'; c.fillRect(x - w / 2, 400, w, 1500); shade(c, 'rgba(0,0,0,.35)', () => c.rect(x, 400, w, 1500)); }
  // ground: mud, a puddle with the moon in it, weeds
  c.fillStyle = '#16140f'; poly(c, [[0, 1350], [W, 1300], [W, H], [0, H]]); c.fill();
  c.fillStyle = '#0e1426'; c.beginPath(); c.ellipse(320, 1640, 220, 40, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(200,215,240,.35)'; c.beginPath(); c.ellipse(360, 1636, 40, 6, 0, 0, 7); c.fill();
  c.fillStyle = '#1c2418'; for (let i = 0; i < 30; i++) { const x = (i * 97) % W, y = 1380 + (i * 53) % 480; poly(c, [[x - 4, y], [x, y - 22], [x + 4, y]]); c.fill(); }
  if (lime) { glow(c, limeX, limeY, 60, '200,240,120', .3); c.fillStyle = '#b8d36a'; c.beginPath(); c.ellipse(limeX, limeY, 22, 18, 0, 0, 7); c.fill(); c.fillStyle = '#8fae4a'; c.beginPath(); c.ellipse(limeX + 6, limeY + 5, 13, 10, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(limeX - 8, limeY - 6, 4, 0, 7); c.fill(); }
  mist(c, t, 1450, 1800, .16);
}
// the banana grove at night (px slides the trees for a tracking run)
export function grove(c, t, px = 0) {
  c.fillStyle = vgrad(c, 0, 1300, [[0, '#04060f'], [1, '#121a2a']]); c.fillRect(-300, -300, W + 600, 1700);
  glow(c, 760, 300, 260, '190,210,255', .25); c.fillStyle = 'rgba(230,236,255,.85)'; c.beginPath(); c.arc(760, 300, 40, 0, 7); c.fill();
  for (let layer = 0; layer < 3; layer++) { const sp = [.3, .6, 1][layer], col = ['#0b1410', '#0f1c15', '#14261c'][layer], sc = [.8, 1.05, 1.4][layer], base = [1250, 1400, 1700][layer];
    for (let i = -1; i < 6; i++) { const x = ((i * 260 + layer * 90 - px * sp) % 1560 + 1560) % 1560 - 240; bananaTree(c, x, base, sc, t + i, col); } }
  c.fillStyle = '#100e0c'; poly(c, [[-300, 1500], [1380, 1460], [1380, H], [-300, H]]); c.fill();
  c.fillStyle = '#1e1a16'; poly(c, [[380, 1480], [700, 1470], [1100, H], [-40, H]]); c.fill();
  mist(c, t, 1200, 1700, .2);
  fireflies(c, t, .7);
}
// the temple gate: white walls, a tiered gate roof with chofa finials, the ordination hall behind, a chedi, lanterns,
// the sacred white thread along the boundary posts; dawn 0..1 warms the sky
export function templeGate(c, t, dawn = 0) {
  c.fillStyle = vgrad(c, 0, 1250, [[0, mix('#070a1a', '#4a5a8a', dawn)], [.7, mix('#1a1a36', '#f0a07a', dawn)], [1, mix('#2a2444', '#ffd8a0', dawn)]]); c.fillRect(-300, -300, W + 600, 1600);
  if (dawn > 0) glow(c, 540, 1180, 700, '255,200,140', .6 * dawn);
  const hall = mix('#1a1626', '#c9a07a', dawn * .7);
  poly(c, [[160, 900], [540, 600], [920, 900]]); c.fillStyle = mix('#2a1414', '#a0402a', dawn * .7); c.fill();
  poly(c, [[230, 960], [540, 700], [850, 960]]); c.fill(); c.fillStyle = hall; c.fillRect(260, 940, 560, 260);
  c.strokeStyle = mix('#3a3020', '#e2c27a', dawn); c.lineWidth = 8; c.lineCap = 'round'; for (const [x, y] of [[160, 900], [920, 900], [540, 600]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (x < 540 ? -20 : x > 540 ? 20 : 0), y - 40, x, y - 60); c.stroke(); }
  c.fillStyle = mix('#14121e', '#e9dcc4', dawn * .8); poly(c, [[940, 1200], [960, 760], [1000, 620], [1040, 760], [1060, 1200]]); c.fill();
  // walls and gate
  const wall = mix('#2a2a36', '#efe8da', dawn * .9);
  c.fillStyle = wall; c.fillRect(-300, 1100, W + 600, 200); shade(c, 'rgba(0,0,0,.12)', () => c.rect(-300, 1260, W + 600, 50));
  c.fillStyle = mix('#3a3448', '#f7f2e8', dawn * .9); c.fillRect(360, 900, 360, 400); c.fillStyle = mix('#05040a', '#7a5a48', dawn); rr(c, 430, 1010, 220, 290, [110, 110, 0, 0]); c.fill();
  poly(c, [[330, 910], [540, 790], [750, 910]]); c.fillStyle = mix('#2a1414', '#a0402a', dawn * .7); c.fill();
  // lanterns
  for (const lx of [300, 780]) { glow(c, lx, 1080, 120, '255,190,110', .6 - .3 * dawn); c.fillStyle = '#d4483b'; rr(c, lx - 18, 1060, 36, 46, 12); c.fill(); }
  // the ground from the wall's foot (no gap for a stale frame to show through), then the sacred thread on its posts
  c.fillStyle = mix('#14121a', '#8a7a6a', dawn); c.fillRect(-300, 1300, W + 600, 100);
  c.fillStyle = mix('#3a3448', '#c9b99a', dawn); for (let i = 0; i < 9; i++) c.fillRect(-20 + i * 140, 1290, 10, 120);
  c.strokeStyle = 'rgba(250,250,240,.9)'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 9; i++) { const x = -15 + i * 140; if (i) c.quadraticCurveTo(x - 70, 1312, x, 1300); else c.moveTo(x, 1300); } c.stroke();
  c.fillStyle = mix('#14121a', '#8a7a6a', dawn); c.fillRect(-300, 1400, W + 600, H + 600); c.fillStyle = mix('#1e1c26', '#b8a88a', dawn); poly(c, [[440, 1400], [640, 1400], [900, H], [180, H]]); c.fill();
  mist(c, t, 1300, 1700, .18 * (1 - dawn * .6));
}
