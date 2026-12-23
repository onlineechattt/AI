// What-If Flat fauna, 2D: a water buffalo, a hen and a rooster, a village dog. Side views drawn facing +x (dir -1 flips them).
// The style's rules: flat fills, no outlines, one darker shadow plane clipped inside each form on the side away from the light (the
// light is high and to the left), a soft lighter top plane, a ground shadow. Animals are built the way the creature-artist skill says:
// silhouette first, then a skeleton that moves: four two-bone legs (upper + lower) that swing in a walk, a head on a neck that bobs and
// droops to graze, a tail that sways. Every part touches the ground or its parent, so nothing floats.
// buffalo(c, x, y, s, o) · hen(c, x, y, s, o) · rooster(c, x, y, s, o) · dog(c, x, y, s, o) — (x, y) = the ground under the body; s = 1 is
// ~3 m for the buffalo (300 px long); o = { t, dir, walk 0..1, graze 0..1 (head down), peck 0..1, sit 0..1 }
import { rr, poly, shade, glow, lerp, clamp } from './engine.js';

const BUF = { body: '#4d5a69', hi: '#6a7a8e', dark: '#38424e', face: '#566474', muzzle: '#8a93a0', horn: '#e4dac2', hornD: '#bdb197', hoof: '#2c2c34' };
const HEN = { body: '#cf9142', dark: '#a8702c', light: '#e6b566', comb: '#d6342a', beak: '#f0b43c', ink: '#2a2230' };
const ROO = { body: '#a8431f', dark: '#7e2e14', light: '#cf6a3a', tail: '#2f6b5a', tailD: '#1f4a3e' };
const DOG = { body: '#cfa467', dark: '#a47e45', white: '#f1e8d4', ink: '#2a2230' };

function ground(c, rx, a = .22) { c.fillStyle = `rgba(30,25,35,${a})`; c.beginPath(); c.ellipse(0, 2, rx, rx * .09, 0, 0, 7); c.fill(); }

export function buffalo(c, x, y, s = 1, o = {}) {
  const t = o.t || 0, walk = o.walk ?? 0, graze = o.graze ?? 0, dir = o.dir ?? 1, ph = t * 4.2, sw = Math.sin(ph) * .34 * walk, bob = Math.sin(ph * 2) * 2.5 * walk;
  c.save(); c.translate(x, y); c.scale(dir * s, s); ground(c, 165);
  const leg = (lx, a, far) => {                                   // hip at y = -80: an upper bone 40 long and a lower bone 40 long ending on the ground
    c.save(); c.translate(lx, -80 + bob); c.rotate(a); c.fillStyle = far ? BUF.dark : BUF.body;
    poly(c, [[-15, -4], [15, -4], [11, 40], [-11, 40]]); c.fill(); c.translate(0, 40); c.rotate(-a * .9 + Math.max(0, a) * .5);
    poly(c, [[-11, -2], [11, -2], [8, 40], [-8, 40]]); c.fill(); c.fillStyle = BUF.hoof; rr(c, -11, 28, 22, 14, 4); c.fill(); c.restore();
  };
  leg(-84, -sw, 1); leg(86, sw, 1);
  // tail: hangs from the rump and sways; a dark tuft
  c.save(); c.translate(-124, -138 + bob); c.rotate(.12 + Math.sin(t * 2.2) * .12); c.strokeStyle = BUF.dark; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-14, 34, -8, 78); c.stroke(); c.fillStyle = BUF.dark; c.beginPath(); c.ellipse(-8, 88, 9, 18, .05, 0, 7); c.fill(); c.restore();
  // the body: a barrel with a high shoulder; the shadow plane is the lower belly, the light plane the back
  c.save(); c.translate(0, bob); c.fillStyle = BUF.body; c.beginPath(); c.moveTo(-122, -112); c.bezierCurveTo(-128, -162, -62, -180, 0, -178); c.bezierCurveTo(52, -184, 108, -172, 134, -144); c.bezierCurveTo(150, -124, 146, -94, 124, -78); c.bezierCurveTo(96, -62, 30, -60, -36, -62); c.bezierCurveTo(-92, -64, -126, -80, -122, -112); c.closePath(); c.fill();
  shade(c, BUF.dark, () => { c.beginPath(); c.rect(-140, -102, 300, 60); });
  shade(c, BUF.hi, () => { c.beginPath(); c.ellipse(10, -182, 120, 18, 0, 0, 7); });
  c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.ellipse(60, -150, 38, 16, -.2, 0, 7); c.fill();   // a soft sheen on the shoulder
  c.restore();
  leg(-66, sw, 0); leg(68, -sw, 0);
  // neck, head, muzzle, ear, horns, eye: one group that droops from the shoulder to graze
  c.save(); c.translate(112, -140 + bob); c.rotate(.05 + graze * .55 + Math.sin(ph) * .03 * walk);
  c.fillStyle = BUF.body; c.beginPath(); c.moveTo(-14, -34); c.bezierCurveTo(30, -38, 62, -12, 78, 24); c.lineTo(46, 52); c.bezierCurveTo(32, 26, 10, 14, -20, 16); c.closePath(); c.fill(); shade(c, BUF.dark, () => { c.beginPath(); c.rect(-30, 26, 120, 40); });
  c.save(); c.translate(86, 46); c.rotate(.5); c.fillStyle = BUF.face; c.beginPath(); c.ellipse(0, 0, 44, 25, 0, 0, 7); c.fill(); shade(c, BUF.dark, () => { c.beginPath(); c.rect(-50, 8, 100, 30); }); c.restore();
  c.fillStyle = BUF.muzzle; c.beginPath(); c.ellipse(126, 70, 24, 18, .6, 0, 7); c.fill(); c.fillStyle = BUF.dark; c.beginPath(); c.ellipse(138, 66, 4, 6, .6, 0, 7); c.fill();   // nostril
  c.fillStyle = BUF.dark; c.beginPath(); c.ellipse(60, 30, 20, 8, -.7, 0, 7); c.fill();                                                                                               // the ear
  c.fillStyle = '#16141a'; c.beginPath(); c.ellipse(96, 38, 5, 4, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(97.5, 36.5, 1.4, 0, 7); c.fill();                       // the eye
  c.fillStyle = BUF.horn; c.beginPath(); c.moveTo(74, 22); c.bezierCurveTo(60, -52, -10, -84, -62, -52); c.bezierCurveTo(-8, -58, 36, -30, 54, 34); c.closePath(); c.fill(); shade(c, BUF.hornD, () => { c.beginPath(); c.rect(-80, -20, 170, 60); });   // a wide, swept-back horn
  c.restore(); c.restore();
}

function feather(c, x, y, len, ang, w, col) { c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * .5, -w, len, 0); c.quadraticCurveTo(len * .5, w, 0, 0); c.fill(); c.restore(); }
function fowl(c, x, y, s, o, rooster) {
  const t = o.t || 0, dir = o.dir ?? 1, pk = Math.max(0, Math.sin(t * 3.3 + (o.seed || 0))) ** 3 * (o.peck ?? 1), P = rooster ? ROO : HEN, step = Math.sin(t * 5 + (o.seed || 0)) * (o.walk ?? 0) * 7;
  c.save(); c.translate(x, y); c.scale(dir * s, s); ground(c, 34, .2);
  c.strokeStyle = HEN.beak; c.lineWidth = 3.5; c.lineCap = 'round';                                   // legs and toes: two, on the ground
  for (const [lx, k] of [[-4, -1], [6, 1]]) { const a = step * k; c.beginPath(); c.moveTo(lx, -22); c.lineTo(lx + a * .5, -2); c.moveTo(lx + a * .5 - 4, -1); c.lineTo(lx + a * .5 + 6, -1); c.moveTo(lx + a * .5, -2); c.lineTo(lx + a * .5 + 3, -6); c.stroke(); }
  if (rooster) { for (let i = 0; i < 4; i++) feather(c, -22, -44, 56 - i * 6, -2.0 + i * .22, 7 - i, i % 2 ? ROO.tailD : ROO.tail); }   // long arching sickle tail
  else for (let i = 0; i < 3; i++) feather(c, -22, -40, 30, -2.5 + i * .35, 6, i === 1 ? P.dark : P.body);
  c.fillStyle = P.body; c.beginPath(); c.ellipse(0, -34, 27, 19, -.15, 0, 7); c.fill(); shade(c, P.dark, () => { c.beginPath(); c.ellipse(-2, -20, 34, 12, 0, 0, 7); });
  c.fillStyle = P.light; c.beginPath(); c.ellipse(12, -38, 13, 11, 0, 0, 7); c.fill();                // the breast
  c.fillStyle = P.dark; c.beginPath(); c.ellipse(-6, -36, 15, 9, -.4, 0, 7); c.fill();                // the wing
  c.save(); c.translate(18, -48); c.rotate(pk * .9); c.fillStyle = P.body; c.beginPath(); c.ellipse(4, -10, 8, 17, -.3, 0, 7); c.fill();   // neck, leaning into a peck
  c.translate(8 + pk * 8, -26 + pk * 6); c.fillStyle = P.body; c.beginPath(); c.arc(0, 0, 8.5, 0, 7); c.fill();                                    // head
  c.fillStyle = HEN.beak; poly(c, [[7, -2], [17, 2], [7, 4]]); c.fill(); c.fillStyle = '#16141a'; c.beginPath(); c.arc(2, -2, 1.8, 0, 7); c.fill();
  c.fillStyle = HEN.comb; for (const [cx, cy, r] of [[-4, -9, 4], [0, -11, 4.6], [4, -9, 4]].slice(0, rooster ? 3 : 2)) { c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); }
  c.beginPath(); c.ellipse(8, 6, 3.4, 5, .2, 0, 7); c.fill(); c.restore(); c.restore();               // the wattle
}
export const hen = (c, x, y, s = 1, o = {}) => fowl(c, x, y, s, o, false);
export const rooster = (c, x, y, s = 1, o = {}) => fowl(c, x, y, s * 1.2, o, true);

export function dog(c, x, y, s = 1, o = {}) {
  const t = o.t || 0, dir = o.dir ?? 1, walk = o.walk ?? 0, sit = o.sit ?? 0, sw = Math.sin(t * 7) * .5 * walk, wag = Math.sin(t * 9) * .25;
  c.save(); c.translate(x, y); c.scale(dir * s, s); ground(c, 62, .2);
  const leg = (lx, a, far) => { c.save(); c.translate(lx, -42); c.rotate(a); c.fillStyle = far ? DOG.dark : DOG.body; poly(c, [[-6, 0], [6, 0], [4.5, 38], [-4.5, 38]]); c.fill(); c.fillStyle = DOG.white; rr(c, -5.5, 32, 11, 8, 3); c.fill(); c.restore(); };
  leg(-30, -sw, 1); leg(30, sw, 1);
  c.save(); c.translate(-46, -62); c.rotate(-.5 + wag); c.strokeStyle = DOG.body; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-16, -12, -8, -30); c.quadraticCurveTo(-2, -36, 4, -28); c.stroke(); c.restore();   // a curled tail
  c.fillStyle = DOG.body; c.beginPath(); c.ellipse(0, -58, 52, 22, 0, 0, 7); c.fill(); shade(c, DOG.dark, () => { c.beginPath(); c.rect(-70, -52, 150, 30); });
  c.fillStyle = DOG.white; c.beginPath(); c.ellipse(20, -46, 26, 12, 0, 0, 7); c.fill();               // chest patch
  leg(-28, sw, 0); leg(32, -sw, 0);
  c.save(); c.translate(46, -76); c.rotate(-.1 + sit * .1); c.fillStyle = DOG.body; c.beginPath(); c.ellipse(8, 0, 20, 17, 0, 0, 7); c.fill();   // head
  c.fillStyle = DOG.white; c.beginPath(); c.ellipse(26, 6, 13, 9, .1, 0, 7); c.fill(); c.fillStyle = DOG.ink; c.beginPath(); c.ellipse(36, 2, 4, 3.4, 0, 0, 7); c.fill();   // snout and nose
  c.fillStyle = '#16141a'; c.beginPath(); c.arc(16, -4, 2.6, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(16.8, -5, .9, 0, 7); c.fill();
  c.fillStyle = DOG.dark; c.beginPath(); c.ellipse(2, -2, 7, 15, .25 + Math.sin(t * 7) * .06 * walk, 0, 7); c.fill();   // a floppy ear
  c.restore(); c.restore();
}
