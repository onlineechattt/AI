// EP.2 (Krasue): the floating head with its glowing entrails, Nuan's long hair, and the body under the blanket.
// The ghost gets more detail than the living  and its face is never covered: sunken cheeks, veins, bloodshot eyes that glow,
// a heart, lungs and a stomach on the trailing gut, all lit from inside in green and red. Stylised, never gory.
import { C, rr, poly, shade, glow, mulberry, lerp, clamp } from './engine.js';

const SKIN = '#ddd6c4', SKIN_D = '#b8b09c', HAIR = '#0b0a10', HAIR_HI = '#2a2638';
function strand(c, x0, y0, len, sway, w, col, seed = 0) {
  c.strokeStyle = col; c.lineCap = 'round'; let px = x0, py = y0;
  for (let i = 1; i <= 5; i++) { const u = i / 5, x = x0 + sway * u * u + Math.sin(u * 5 + seed) * w * 1.3, y = y0 + len * u; c.lineWidth = w * (1.15 - .65 * u); c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo((px + x) / 2 + Math.sin(u * 9 + seed) * w * .7, (py + y) / 2, x, y); c.stroke(); px = x; py = y; }
}
const STR = (() => { const r = mulberry(17); return Array.from({ length: 22 }, (_, i) => ({ x: -30 + i * 60 / 21 + (r() - .5) * 4, len: .7 + r() * .5, w: 2 + r() * 3, ph: r() * 6, hi: r() < .25 })); })();

/* krasue(c, x, y, s, o) — the head's centre at (x, y), ~70 px wide at s = 1, the gut trailing ~260 px below.
   o: { t, eyes 0..1, mouth 0..1, snag {x, y, k} (the gut pulled toward a thorn point, k 0..1), glow }. The face is always shown. */
export function krasue(c, x, y, s, o = {}) {
  const t = o.t || 0;
  c.save(); c.translate(x, y); c.scale(s, s);
  glow(c, 0, 120, 260, '150,255,180', .45 * (o.glow ?? 1));
  // the gut: a heart, lungs, a stomach and long loops of intestine, each with a lit core
  const sw = k => 12 * Math.sin(t * 2.2 + k);
  const snag = o.snag, sk = snag ? snag.k : 0;
  const tail = [];
  for (let i = 0; i <= 10; i++) { const u = i / 10; let px = sw(u * 4) * u * 1.5 + Math.sin(u * 7 + t) * 10, py = 60 + u * 230; if (sk > 0) { px = lerp(px, (snag.x - x) / s, sk * u * u); py = lerp(py, (snag.y - y) / s, sk * u * u); } tail.push([px, py]); }
  for (const [col, w] of [['rgba(120,255,170,.25)', 22], ['#b7505a', 9], ['#e98a8a', 4]]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); tail.forEach(([px, py], i) => i ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke(); }
  for (const k of [-1, 1]) { c.strokeStyle = '#a8434d'; c.lineWidth = 6; c.beginPath(); c.moveTo(k * 10, 70); c.bezierCurveTo(k * 40, 110 + sw(k), k * 30, 170, k * 14 + sw(k * 2), 200); c.stroke(); }
  // lungs, heart, stomach
  for (const k of [-1, 1]) { c.fillStyle = '#e7a0a6'; c.beginPath(); c.ellipse(k * 20, 66, 15, 24, k * .2, 0, 7); c.fill(); shade(c, '#cf8088', () => c.ellipse(k * 26, 74, 12, 20, 0, 0, 7)); }
  const beat = 1 + .08 * Math.max(0, Math.sin(t * 7));
  c.save(); c.translate(-2, 84); c.scale(beat, beat); glow(c, 0, 0, 40, '255,90,90', .6); c.fillStyle = '#c2343f'; c.beginPath(); c.moveTo(0, 16); c.bezierCurveTo(-22, 2, -14, -18, 0, -8); c.bezierCurveTo(14, -18, 22, 2, 0, 16); c.fill(); c.restore();
  c.fillStyle = '#c9707a'; c.beginPath(); c.ellipse(10, 112, 18, 13, .4, 0, 7); c.fill();
  // the neck: a short ragged stump under the jaw, where the throat runs down into the organs
  c.fillStyle = SKIN_D; poly(c, [[-13, 30], [13, 30], [11, 54], [-11, 54]]); c.fill();
  c.fillStyle = '#7a2630'; poly(c, [[-11, 50], [-7, 56], [-3, 51], [1, 57], [5, 51], [9, 56], [11, 50], [11, 54], [-11, 54]]); c.fill();
  // hair behind, parted in the middle and falling down the back
  for (const h of STR) strand(c, h.x * 1.25, -30, 160 * h.len, sw(h.ph) * .6, h.w, h.hi ? HAIR_HI : HAIR, h.ph);
  // the face is never covered : pale grey skin, sunken cheeks, veins, bloodshot eyes that glow green,
  // a furrowed brow, dark lips, teeth and a trickle of blood when the mouth opens
  const facePath = () => { c.beginPath(); c.moveTo(-34, -8); c.quadraticCurveTo(-36, -50, 0, -52); c.quadraticCurveTo(36, -50, 34, -8); c.quadraticCurveTo(32, 18, 18, 34); c.quadraticCurveTo(8, 45, 0, 45); c.quadraticCurveTo(-8, 45, -18, 34); c.quadraticCurveTo(-32, 18, -34, -8); };
  c.fillStyle = SKIN; facePath(); c.fill();
  shade(c, 'rgba(120,112,100,.35)', () => c.ellipse(34, 2, 12, 56, 0, 0, 7));                                          // the far edge in shadow
  shade(c, 'rgba(70,60,60,.32)', () => { for (const k of [-1, 1]) c.ellipse(k * 21, 17, 7, 13, k * .25, 0, 7); });   // hollow cheeks
  shade(c, 'rgba(140,200,160,.18)', () => c.rect(-40, 22, 80, 30));                                                    // green light from below
  c.strokeStyle = 'rgba(80,60,100,.5)'; c.lineWidth = 1.1;                                                               // veins at the temples and the jaw
  for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 31, -30); c.quadraticCurveTo(k * 26, -24, k * 29, -16); c.moveTo(k * 28, -24); c.lineTo(k * 22, -27); c.moveTo(k * 24, 24); c.quadraticCurveTo(k * 18, 30, k * 20, 37); c.stroke(); }
  const e = o.eyes ?? 1;
  for (const k of [-1, 1]) {
    const ex = k * 14;
    c.fillStyle = 'rgba(70,50,62,.35)'; c.beginPath(); c.ellipse(ex, -9, 13, 10.5, 0, 0, 7); c.fill();                 // sunken socket: a soft bruise
    c.fillStyle = 'rgba(38,26,38,.55)'; c.beginPath(); c.ellipse(ex, -10, 10.5, 7.5, 0, 0, 7); c.fill();
    c.fillStyle = '#e8e0c4'; c.beginPath(); c.ellipse(ex, -10, 8.5, 5.4, 0, 0, 7); c.fill();                            // yellowed white
    c.save(); c.beginPath(); c.ellipse(ex, -10, 8.5, 5.4, 0, 0, 7); c.clip();
    c.strokeStyle = 'rgba(190,40,50,.75)'; c.lineWidth = .9; for (const [a, b] of [[-8, -11], [8, -9], [-7, -7], [7, -12]]) { c.beginPath(); c.moveTo(ex + a, -10 + (b + 10)); c.lineTo(ex + a * .45, -10 + (b + 10) * .4); c.stroke(); }
    if (e > .05) glow(c, ex, -10, 14, '170,255,190', .7 * e);
    c.fillStyle = '#5fe39a'; c.beginPath(); c.arc(ex + k * .5, -10, 3.8, 0, 7); c.fill();
    c.fillStyle = '#071a0e'; c.beginPath(); c.arc(ex + k * .5, -10, 1.5, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(ex - 1.5, -11.5, .9, 0, 7); c.fill();
    c.restore();
    c.strokeStyle = 'rgba(40,28,38,.8)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(ex, -10, 9, 5.8, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke();   // upper lid
    c.strokeStyle = 'rgba(70,50,60,.45)'; c.lineWidth = 1.2; c.beginPath(); c.arc(ex, -6, 8, .2 * Math.PI, .8 * Math.PI); c.stroke();                       // the bag under it
    c.strokeStyle = '#1e1418'; c.lineWidth = 3; c.beginPath(); c.moveTo(k * 27, -25); c.quadraticCurveTo(k * 16, -27, k * 5, -20); c.stroke();          // furrowed brow
  }
  c.strokeStyle = 'rgba(60,40,40,.45)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-3, -20); c.lineTo(-2, -14); c.moveTo(3, -20); c.lineTo(2, -14); c.stroke();
  // nose: the bridge's shadow and the nostrils
  c.strokeStyle = 'rgba(90,75,70,.6)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(3, -6); c.quadraticCurveTo(6, 6, 3, 12); c.stroke();
  c.fillStyle = 'rgba(40,26,30,.8)'; for (const nx of [-4, 4]) { c.beginPath(); c.ellipse(nx, 13, 2.4, 1.4, nx * .05, 0, 7); c.fill(); }
  // mouth
  const m = o.mouth || 0;
  if (m > .1) {
    const mw = 9 + 5 * m, mh = 3 + 10 * m;
    c.fillStyle = '#5a1f2a'; c.beginPath(); c.ellipse(0, 27, mw + 2.5, mh + 2.5, 0, 0, 7); c.fill();
    c.fillStyle = '#16070b'; c.beginPath(); c.ellipse(0, 27, mw, mh, 0, 0, 7); c.fill();
    c.save(); c.beginPath(); c.ellipse(0, 27, mw, mh, 0, 0, 7); c.clip(); c.fillStyle = '#e4dcc4';
    for (let i = -3; i <= 3; i++) { rr(c, i * 3.3 - 1.5, 27 - mh - 1, 3, 4.5, 1); c.fill(); rr(c, i * 3.3 - 1.5, 27 + mh - 3.5, 3, 4.5, 1); c.fill(); }
    poly(c, [[-8, 27 - mh], [-5, 27 - mh], [-6.5, 27 - mh + 6]]); c.fill(); poly(c, [[5, 27 - mh], [8, 27 - mh], [6.5, 27 - mh + 6]]); c.fill();   // two long canines
    c.restore();
    c.strokeStyle = '#6e0f18'; c.lineWidth = 2; c.beginPath(); c.moveTo(mw * .8, 27 + mh * .5); c.quadraticCurveTo(mw * .9, 27 + mh + 6, mw * .7, 27 + mh + 12); c.stroke();   // a trickle of blood
  } else {
    c.fillStyle = '#5a1f2a'; c.beginPath(); c.moveTo(-10, 27); c.quadraticCurveTo(0, 23, 10, 27); c.quadraticCurveTo(0, 31, -10, 27); c.fill();
    c.strokeStyle = '#2a0c12'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-10, 27); c.quadraticCurveTo(0, 28.5, 10, 27); c.stroke();
  }
  // hair in front: the crown with a middle parting, and curtains down the sides of the face — never across it
  c.fillStyle = HAIR; c.beginPath(); c.moveTo(-36, -6); c.quadraticCurveTo(-40, -56, 0, -58); c.quadraticCurveTo(40, -56, 36, -6); c.quadraticCurveTo(30, -38, 2, -44); c.lineTo(0, -40); c.lineTo(-2, -44); c.quadraticCurveTo(-30, -38, -36, -6); c.fill();
  c.strokeStyle = HAIR_HI; c.lineWidth = 1.3; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 4, -52); c.quadraticCurveTo(k * 26, -50, k * 33, -24); c.stroke(); }
  if (o.flower) { c.fillStyle = '#fff6e6'; for (let i = 0; i < 5; i++) { const q = i * Math.PI * 2 / 5; c.beginPath(); c.ellipse(-30 + Math.cos(q) * 6, -44 + Math.sin(q) * 6, 6, 3.4, q, 0, 7); c.fill(); } c.fillStyle = '#f2c94c'; c.beginPath(); c.arc(-30, -44, 3.2, 0, 7); c.fill(); }   // Nuan's frangipani
  if (o.pin) { c.save(); c.translate(28, -58); c.rotate(-.25); c.fillStyle = '#d4483b'; c.fillRect(-12, -2.5, 26, 5); c.beginPath(); c.arc(14, 0, 5, 0, 7); c.fill(); c.restore(); }   // tucked into the hair above the parting   // Muay's red hairpin
  if (o.tears) { c.strokeStyle = 'rgba(160,210,255,.85)'; c.lineWidth = 2.4; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 14, -4); c.quadraticCurveTo(k * 17, 12, k * 15, 26 + 4 * Math.sin(t * 3)); c.stroke(); } }
  for (const h of STR) { if (Math.abs(h.x) < 12) continue; const x0 = Math.sign(h.x) * (33 + Math.abs(h.x) * .25); strand(c, x0, -30, 125 * h.len, Math.sign(h.x) * Math.abs(sw(h.ph)) * .5 + Math.sign(h.x) * 6, h.w * .9, h.hi ? HAIR_HI : HAIR, h.ph); }
  c.restore();
}
// Nuan's long hair and a frangipani flower, drawn in the head's frame (radius 31, facing +x)
export const nuanHead = h => {
  h.fillStyle = HAIR;
  h.beginPath(); h.moveTo(-30, -14); h.quadraticCurveTo(-46, 40, -36, 96); h.lineTo(-10, 96); h.quadraticCurveTo(-16, 40, -4, 6); h.closePath(); h.fill();
  h.strokeStyle = HAIR_HI; h.lineWidth = 1.5; for (const x of [-30, -22]) { h.beginPath(); h.moveTo(x, 0); h.quadraticCurveTo(x - 6, 50, x - 2, 92); h.stroke(); }
  h.fillStyle = '#fff6e6'; for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; h.beginPath(); h.ellipse(-22 + Math.cos(a) * 6, -26 + Math.sin(a) * 6, 5, 3, a, 0, 7); h.fill(); } h.fillStyle = '#f2c94c'; h.beginPath(); h.arc(-22, -26, 3, 0, 7); h.fill();
};
export const buzzHead = h => { h.fillStyle = '#1f1a1c'; h.beginPath(); h.arc(0, -4, 32, Math.PI * 1.02, Math.PI * 1.98); h.closePath(); h.fill(); };
// the body under the blanket, seen from the foot of the mat: the blue blouse, the lanyard with her name card, the blanket edge;
// where the head should be, only the pillow and a faint green light (the head is out flying). u 0..1: the blanket lifted back
export function headlessBody(c, x, y, s, t, u) {
  c.save(); c.translate(x, y); c.scale(s, s);
  // mat and pillow
  c.fillStyle = '#b8a27a'; rr(c, -260, -40, 520, 120, 10); c.fill(); c.strokeStyle = 'rgba(80,60,40,.35)'; c.lineWidth = 2; for (let i = 1; i < 10; i++) { c.beginPath(); c.moveTo(-260 + i * 52, -40); c.lineTo(-260 + i * 52, 80); c.stroke(); }
  c.fillStyle = '#e9e1cf'; rr(c, -250, -30, 120, 70, 24); c.fill();
  glow(c, -190, 0, 150, '150,255,180', .5 + .15 * Math.sin(t * 3));   // the head is out flying: only its light is left on the pillow
  // the body: shoulders and blouse; the collar ends in shadow
  c.fillStyle = '#5e7aa0'; rr(c, -150, -26, 260, 74, 30); c.fill(); shade(c, '#4e6788', () => c.rect(-150, 20, 270, 30));
  c.fillStyle = 'rgba(10,10,20,.75)'; c.beginPath(); c.ellipse(-150, 10, 16, 30, 0, 0, 7); c.fill();
  c.strokeStyle = '#d4483b'; c.lineWidth = 4; c.beginPath(); c.moveTo(-140, -10); c.quadraticCurveTo(-80, 30, -40, 34); c.stroke();
  c.fillStyle = '#f4f1ea'; rr(c, -56, 22, 54, 38, 4); c.fill(); c.fillStyle = '#2b2a33'; c.font = '700 20px Kanit'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('หมวย', -29, 42); c.textAlign = 'left';
  c.fillStyle = '#e8b48f'; rr(c, -40, 44, 70, 18, 9); c.fill();   // a hand at rest
  // the blanket, folded back by u
  const bx = lerp(-160, 60, u);
  c.fillStyle = '#7a3b3b'; poly(c, [[bx, -36], [260, -36], [260, 76], [bx - 10, 76]]); c.fill(); shade(c, '#652f2f', () => c.rect(bx, 40, 300, 40));
  c.fillStyle = '#9a5050'; c.fillRect(bx - 6, -36, 14, 112);
  c.restore();
}
