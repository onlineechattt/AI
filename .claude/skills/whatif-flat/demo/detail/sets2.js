// Sets for EP.2 (Krasue): an ordinary village that looks like nothing is wrong — by day, at sunset and at night — the
// village rule board, the thorn bushes, a house inside at night. Flat fills + one shadow plane; gradients only in sky, light, mist.
import { W, H, C, rr, poly, shade, vgrad, glow, mulberry, lerp, clamp, font } from './engine.js';
import { cloud } from './bg.js';
import { stiltHouse, mist, fireflies } from './sets_g.js';

const mix = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * clamp(k, 0, 1))).join(',')})`; };
// tod: 0 day, 1 sunset, 2 night — every colour runs through three keys
const tri = (a, b, c2, tod) => tod <= 1 ? mix(a, b, tod) : mix(b, c2, tod - 1);

function palm(c, x, base, s, t, col) {
  c.save(); c.translate(x, base); c.scale(s, s); c.strokeStyle = col; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(30, -260, 10, -520); c.stroke();
  c.fillStyle = col; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .08 * Math.sin(t * .7 + i); c.save(); c.translate(10, -520); c.rotate(a); poly(c, [[0, -5], [150, -30], [240, 30], [150, 6], [0, 5]]); c.fill(); c.restore(); }
  c.restore();
}
export function thornBush(c, x, base, s, t, tod = 0, picked = 0) {
  c.save(); c.translate(x, base); c.scale(s, s);
  const g = tri('#5f8f4a', '#5a6a3a', '#1c2a1e', tod), gd = tri('#4a7a3a', '#465530', '#141f16', tod);
  for (const [dx, dy, r] of [[-60, -60, 70], [20, -90, 80], [80, -50, 60]]) { c.fillStyle = g; c.beginPath(); c.arc(dx, dy, r, 0, 7); c.fill(); }
  shade(c, gd, () => c.rect(0, -170, 160, 180));
  c.strokeStyle = tri('#6e5a3a', '#5a4a30', '#2a2418', tod); c.lineWidth = 2.5; const r = mulberry(4);
  for (let i = 0; i < 26 - picked * 6; i++) { const a = r() * 7, d = 40 + r() * 50, px = Math.cos(a) * d, py = -70 + Math.sin(a) * d * .7; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a) * 12, py + Math.sin(a) * 12); c.stroke(); }
  c.fillStyle = tod < 1.5 ? '#e2c27a' : '#5a5030'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(-70 + i * 24 + r() * 10, -120 + r() * 90, 6, 0, 7); c.fill(); }
  c.restore();
}
// the village: rice fields, palms, two stilt houses (theirs left, Nuan's right), a big tree, a well, a dirt road, a laundry line
export function village(c, t, o = {}) {
  const tod = o.tod || 0;
  c.fillStyle = vgrad(c, 0, 1150, [[0, tri('#7fb0e0', '#4a3f7a', '#070a1a', tod)], [.7, tri('#cfe4f0', '#e89a7a', '#141a36', tod)], [1, tri('#f2ead0', '#f6c27e', '#22284a', tod)]]); c.fillRect(-300, -300, W + 600, 1600);
  if (tod < 1.5) { const sy = lerp(260, 900, clamp(tod, 0, 1)); glow(c, 820, sy, 360, tod < .5 ? '255,250,220' : '255,190,120', .55); c.fillStyle = tod < .5 ? 'rgba(255,252,236,.95)' : 'rgba(255,214,150,.95)'; c.beginPath(); c.arc(820, sy, 64, 0, 7); c.fill(); }
  else { glow(c, 820, 300, 280, '200,220,255', .3); c.fillStyle = 'rgba(235,240,255,.9)'; c.beginPath(); c.arc(820, 300, 58, 0, 7); c.fill(); }
  if (tod < 1.6) for (const [x, y, sc] of [[180, 300, .9], [620, 200, .7]]) cloud(c, x + t * 5, y, sc, tri('#ffffff', '#f3c2a8', '#2a2a44', tod), tri('#dde8f0', '#d99a8e', '#1e1e34', tod));
  const far = tri('#7f9f6a', '#5a4a5a', '#0d1226', tod);
  c.fillStyle = far; poly(c, [[-100, 1040], [140, 990], [300, 1010], [520, 970], [760, 1000], [960, 960], [1180, 1000], [1180, 1200], [-100, 1200]]); c.fill();
  palm(c, 120, 1040, .7, t, far); palm(c, 960, 1020, .75, t + 1, far);
  // rice field rows
  c.fillStyle = tri('#9cc25e', '#7a8a4a', '#1a2a1e', tod); c.fillRect(-300, 1060, W + 600, 300);
  c.strokeStyle = tri('#86ad4c', '#68783e', '#142218', tod); c.lineWidth = 4; for (let i = 0; i < 9; i++) { const y = 1080 + i * i * 3.5; c.beginPath(); c.moveTo(-50, y); c.lineTo(W + 50, y); c.stroke(); }
  // the houses
  // the houses stand back in the field, so the cast in front never seems to stand inside or under them
  stiltHouse(c, 230, 1200, .72, t, tod > 1.5 ? 1 : 0);
  if (!o.noNuan) stiltHouse(c, 860, 1180, .55, t, tod > 1.5 ? .6 : 0);
  // big tree
  c.fillStyle = tri('#6e5a44', '#5a4436', '#1c1614', tod); poly(c, [[562, 1210], [598, 1210], [594, 990], [566, 990]]); c.fill();
  c.fillStyle = tri('#4f7d3a', '#4a5a34', '#121e14', tod); for (const [dx, dy, r] of [[-60, -30, 80], [30, -80, 95], [100, -20, 70], [0, 10, 80]]) { c.beginPath(); c.arc(580 + dx, 960 + dy, r, 0, 7); c.fill(); }
  // ground, road, well
  c.fillStyle = tri('#c9b48a', '#a8846a', '#1e1c22', tod); c.fillRect(-300, 1340, W + 600, H);
  c.fillStyle = tri('#d8c6a0', '#b8967a', '#26232a', tod); poly(c, [[400, 1340], [700, 1340], [980, H], [120, H]]); c.fill();
  c.fillStyle = tri('#a8a29a', '#8a7a70', '#2a2830', tod); rr(c, 900, 1290, 96, 56, 8); c.fill(); c.fillStyle = tri('#5a4a3a', '#4a3a2e', '#141016', tod); c.fillRect(905, 1216, 7, 80); c.fillRect(984, 1216, 7, 80); c.fillRect(900, 1210, 96, 9);
  if (o.laundry !== undefined) {   // a laundry line between two posts; o.laundry 0..1 how much is still hanging
    c.fillStyle = tri('#6e5a44', '#5a4436', '#1c1614', tod); c.fillRect(20, 1220, 8, 150); c.fillRect(330, 1240, 8, 130);
    c.strokeStyle = tri('#3a3a3a', '#3a3030', '#101014', tod); c.lineWidth = 2; c.beginPath(); c.moveTo(24, 1226); c.quadraticCurveTo(180, 1260, 334, 1246); c.stroke();
    const items = [['#d4483b', 60], ['#f4f1ea', 130], ['#6d8fd6', 200], ['#e2c27a', 270]];
    items.slice(0, Math.round(items.length * o.laundry)).forEach(([col, x]) => { c.fillStyle = mix(col, '#101018', clamp(tod - 1, 0, 1) * .8); rr(c, x - 24, 1240 + Math.sin(x) * 4, 48, 60, 4); c.fill(); });
  }
  if (tod > 1.5) { mist(c, t, 1100, 1500, .18); fireflies(c, t, .7); }
}
// the village rule board: two posts, three planks, painted letters (everyone can read it)
export const RULES = ['ห้ามออกจากบ้านหลังตะวันตกดิน', 'ห้ามตากผ้าทิ้งไว้ข้ามคืน', 'เห็นแสงสีเขียว ห้ามมองตาม'];
export function ruleBoard(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#5a4030'; c.fillRect(-300, -40, 18, 420); c.fillRect(282, -40, 18, 420);
  c.fillStyle = '#a07650'; rr(c, -330, -30, 660, 380, 10); c.fill(); shade(c, '#8a6444', () => c.rect(200, -40, 140, 400));
  c.strokeStyle = 'rgba(60,40,24,.35)'; c.lineWidth = 3; for (const yy of [95, 220]) { c.beginPath(); c.moveTo(-330, yy); c.lineTo(330, yy); c.stroke(); }
  c.fillStyle = '#7a2a22'; c.font = font(700, 56); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('กฎของหมู่บ้าน', 0, 30);
  c.fillStyle = '#2a1a12'; c.font = font(600, 38); RULES.forEach((r, i) => c.fillText(`${i + 1}. ${r}`, 0, 130 + i * 72));
  c.textAlign = 'left'; c.restore();
}
// a house inside at night: plank walls, a window with the moon, a lamp, mats on the floor
export function houseInside(c, t, lamp = .6) {
  c.fillStyle = '#0a0a14'; c.fillRect(0, 0, W, H);
  c.fillStyle = mix('#1a120e', '#4a3324', lamp); c.fillRect(-100, 200, W + 200, 1100);
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; for (let i = 0; i < 20; i++) { c.beginPath(); c.moveTo(-100 + i * 70, 200); c.lineTo(-100 + i * 70, 1300); c.stroke(); }
  c.fillStyle = '#070a1a'; c.fillRect(640, 420, 260, 300); glow(c, 770, 560, 220, '190,210,255', .25); c.fillStyle = 'rgba(235,240,255,.85)'; c.beginPath(); c.arc(820, 500, 34, 0, 7); c.fill();
  c.fillStyle = mix('#140e0a', '#3a2a1e', lamp); c.fillRect(632, 412, 276, 12); c.fillRect(632, 716, 276, 12); c.fillRect(632, 412, 12, 316); c.fillRect(896, 412, 12, 316); c.fillRect(764, 412, 10, 316);
  // the floor runs on well past the frame, so a camera zoomed about a low focus point never shows its end
  const FY = H + 1400, sp = (FY - 1300) / (H - 1300);
  c.fillStyle = mix('#120c0a', '#5a4030', lamp); poly(c, [[-200, 1300], [1280, 1300], [1280 + 220 * sp, FY], [-200 - 220 * sp, FY]]); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 4; for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(-200 + i * 110, 1300); c.lineTo(-200 + (i * 140 - 220) * sp + i * 110 * (1 - sp), FY); c.stroke(); }
  if (lamp > 0) { glow(c, 160, 1240, 520, '255,180,100', .45 * lamp); c.fillStyle = '#3a2a22'; rr(c, 140, 1210, 40, 50, 8); c.fill(); c.fillStyle = `rgba(255,170,80,${lamp})`; c.beginPath(); c.ellipse(160, 1190, 6, 13, 0, 0, 7); c.fill(); }
}
