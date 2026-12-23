// Mae Nak, drawn with more detail than the human cast .
// Still flat and outline-free, but layered: grey-green skin with a shadow plane and veins, a sabai with a woven border,
// a tube skirt with pattern bands, folds and a torn hem, waist-length hair as many separate swaying strands that
// curtain the face, sunken eye sockets with small pale pupils, dark lips, a black tear streak, long dark nails, a cold aura.
import { C, rr, poly, shade, glow, mulberry, lerp, clamp } from './engine.js';

const SKIN = '#cdd5c6', SKIN_D = '#a9b2a3', SKIN_DD = '#8d978a', VEIN = 'rgba(90,110,140,.55)';
const CLOTH = '#5a2a32', CLOTH_D = '#45202a', SKIRT = '#3a2f3d', SKIRT_D = '#2c2330', GOLD = '#9a7a4a', HAIR = '#09080d', HAIR_HI = '#2a2638';
const STRANDS = (() => { const r = mulberry(77); return Array.from({ length: 30 }, (_, i) => ({ x: -34 + (i / 29) * 68 + (r() - .5) * 6, len: .75 + r() * .35, ph: r() * 6, w: 2 + r() * 3.5, hi: r() < .25 })); })();

// one long strand of hair from (x0, y0), falling in direction dir (1 = toward the feet), swaying in the draft
// it tapers toward the tip and wavers a little, so it reads as hair at any size (not as a bar)
function strand(c, x0, y0, len, sway, w, col, dir = 1, seed = 0) {
  c.strokeStyle = col; c.lineCap = 'round';
  let px = x0, py = y0;
  for (let i = 1; i <= 5; i++) {
    const u = i / 5, x = x0 + sway * u * u + Math.sin(u * 5 + seed) * w * 1.3, y = y0 + dir * len * u;
    c.lineWidth = w * (1.15 - .65 * u); c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo((px + x) / 2 + Math.sin(u * 9 + seed) * w * .7, (py + y) / 2, x, y); c.stroke();
    px = x; py = y;
  }
}
// a hand with long fingers and dark nails, at (0,0) pointing along +y
function hand(c, s = 1, grab = 0) {
  c.save(); c.scale(s, s);
  c.fillStyle = SKIN; c.beginPath(); c.ellipse(0, 6, 9, 12, 0, 0, 7); c.fill();
  for (let i = 0; i < 4; i++) {
    const fx = -6 + i * 4, a = (i - 1.5) * .12 + grab * .5, L = 22 + (i === 1 || i === 2 ? 6 : 0);
    c.strokeStyle = SKIN; c.lineWidth = 3.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(fx, 14); const ex = fx + Math.sin(a) * L, ey = 14 + Math.cos(a) * L; c.quadraticCurveTo(fx + Math.sin(a) * L * .6 + grab * 4, 14 + L * .55, ex, ey); c.stroke();
    c.strokeStyle = '#1b1418'; c.lineWidth = 3; c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex + Math.sin(a) * 7, ey + Math.cos(a) * 7); c.stroke();
    c.fillStyle = SKIN_DD; c.beginPath(); c.arc(fx + Math.sin(a) * L * .45, 14 + L * .45, 1.4, 0, 7); c.fill();   // knuckle
  }
  c.strokeStyle = SKIN; c.lineWidth = 3.4; c.beginPath(); c.moveTo(8, 8); c.quadraticCurveTo(15, 16, 12, 26); c.stroke();
  c.restore();
}
// an arm from the shoulder (x, y) of length L at angle a (0 = straight down), thin, with veins and a bony elbow
export function longArm(c, x, y, L, a, t, grab = 0) {
  c.save(); c.translate(x, y); c.rotate(-a);
  const bend = Math.sin(t * 1.3) * 4;
  c.strokeStyle = SKIN; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(bend, L * .5, 0, L); c.stroke();
  c.strokeStyle = SKIN_D; c.lineWidth = 4; c.beginPath(); c.moveTo(3, 4); c.quadraticCurveTo(bend + 3, L * .5, 3, L - 6); c.stroke();
  c.strokeStyle = VEIN; c.lineWidth = 1.4; for (let i = 0; i < 4; i++) { const y0 = L * (.15 + i * .2); c.beginPath(); c.moveTo(-2, y0); c.quadraticCurveTo(2, y0 + 14, -1, y0 + 30); c.stroke(); }
  for (let i = 1; i < Math.floor(L / 120); i++) { c.fillStyle = SKIN_D; c.beginPath(); c.ellipse(bend * .5, i * 120, 7, 5, 0, 0, 7); c.fill(); }   // extra joints: it bends where an arm should not
  c.translate(0, L); hand(c, 1, grab);
  c.restore();
}

/* nak(c, x, y, s, o) — feet at (x, y), ~350 tall at s = 1.
   o: { t, back (seen from behind), turn 0..1 (head turning round to face us), float (px up), aura 0..1, eyes 0..1 (pupil glow),
        mouth 0..1, armOut { L, a, grab } (the near arm, stretched), lean, hairDir (1 hangs to the feet; -1 when hung upside down),
        noLegs (no skirt or hanging arms), headOnly (just the head and hair: hanging upside down from a tree), alpha } */
export function nak(c, x, y, s, o = {}) {
  const t = o.t || 0, back = !!o.back, fl = o.float || 0, dir = o.hairDir || 1;   // she stands on the ground; no hovering unless asked
  c.save(); c.globalAlpha *= o.alpha ?? 1; c.translate(x, y - fl * s); c.scale(s, s);
  if (o.aura !== 0) glow(c, 0, -190, 260, '170,220,200', .22 * (o.aura ?? 1));
  if (!o.noLegs) { c.fillStyle = 'rgba(10,14,20,.25)'; c.beginPath(); c.ellipse(0, fl, 46, 9, 0, 0, 7); c.fill(); }
  c.rotate(o.lean || 0);
  const sway = k => 6 * Math.sin(t * 1.1 + k);
  // hair behind the body (seen from the front)
  const ho = !!o.headOnly;
  if (!back && !ho) for (const h of STRANDS) strand(c, h.x * .9, -300, 230 * h.len, sway(h.ph) - h.x * .15, h.w, h.hi ? HAIR_HI : HAIR, dir, h.ph);
  if (!o.noLegs && !ho) {
    // bare feet, barely touching
    c.fillStyle = SKIN_D; for (const fx of [-12, 12]) { c.beginPath(); c.ellipse(fx, -4, 10, 5, 0, 0, 7); c.fill(); }
    // the tube skirt: folds, two woven bands, a torn hem
    poly(c, [[-30, -176], [30, -176], [44, -16], [30, -10], [20, -18], [6, -8], [-8, -16], [-22, -8], [-44, -16]]); c.fillStyle = SKIRT; c.fill();
    shade(c, SKIRT_D, () => c.rect(10, -180, 40, 180));
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (const fx of [-18, -4, 14]) { c.beginPath(); c.moveTo(fx * .7, -170); c.quadraticCurveTo(fx, -90, fx * 1.25, -20); c.stroke(); }
    for (const [by, bw] of [[-150, 60], [-46, 80]]) { c.fillStyle = GOLD; c.fillRect(-bw / 2 - 2, by, bw + 4, 10); c.fillStyle = SKIRT_D; for (let i = 0; i < 8; i++) { const dx = -bw / 2 + 4 + i * bw / 8; poly(c, [[dx, by + 5], [dx + 3.5, by + 1], [dx + 7, by + 5], [dx + 3.5, by + 9]]); c.fill(); } }
    c.fillStyle = 'rgba(30,10,15,.45)'; c.beginPath(); c.ellipse(-14, -40, 14, 22, .3, 0, 7); c.fill();   // a dark stain
  }
  // torso and the sabai: a cloth band from the right hip over the left shoulder, a woven border, the end hanging behind
  if (!ho) {
  c.fillStyle = SKIN; poly(c, [[-22, -270], [24, -270], [28, -176], [-30, -176]]); c.fill();
  shade(c, SKIN_D, () => c.rect(10, -280, 30, 110));
  c.strokeStyle = SKIN_DD; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-14, -262); c.quadraticCurveTo(0, -256, 14, -262); c.stroke();   // collarbone
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-18, -228 + i * 9); c.quadraticCurveTo(-10, -224 + i * 9, -4, -228 + i * 9); c.stroke(); }   // ribs under the skin
  poly(c, [[-32, -186], [30, -250], [32, -222], [-20, -168]]); c.fillStyle = CLOTH; c.fill();
  poly(c, [[24, -272], [36, -266], [34, -214], [26, -222]]); c.fill();
  c.fillStyle = GOLD; poly(c, [[-32, -186], [30, -250], [31, -244], [-31, -180]]); c.fill();
  c.fillStyle = CLOTH_D; poly(c, [[-26, -178], [-20, -168], [26, -220], [30, -228]]); c.fill();
  if (back) { c.fillStyle = CLOTH; poly(c, [[26, -268], [44, -250], [40, -150], [26, -170]]); c.fill(); }
  // far arm hanging (hidden when she hangs upside down: her arms would point the wrong way)
  if (!o.noLegs) {
  c.strokeStyle = SKIN_D; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-22, -262); c.quadraticCurveTo(-30, -210, -26, -150); c.stroke();
  c.save(); c.translate(-26, -150); hand(c, .85); c.restore();
  }
  // neck with tendons
  c.fillStyle = SKIN_D; c.fillRect(-7, -292, 15, 26); c.strokeStyle = SKIN_DD; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-3, -290); c.lineTo(-5, -270); c.moveTo(4, -290); c.lineTo(6, -270); c.stroke();
  }
  // head: the turn squashes it to an edge and opens on the other side
  const turn = o.turn || 0, faceShown = !back || turn > .5, squash = back ? Math.abs(Math.cos(turn * Math.PI)) : 1;
  c.save(); c.translate(0, -318); c.scale(Math.max(.06, squash), 1);
  c.fillStyle = SKIN; c.beginPath(); c.ellipse(0, 0, 27, 33, 0, 0, 7); c.fill();
  shade(c, SKIN_D, () => c.ellipse(14, 6, 22, 32, 0, 0, 7));
  if (faceShown) face(c, t, o.eyes ?? .8, o.mouth || 0);
  // the hair: crown, centre parting, two curtains over the face; from behind, one sheet to the waist
  c.fillStyle = HAIR; c.beginPath(); c.ellipse(0, -10, 30, 28, 0, Math.PI, 0); c.fill();
  c.strokeStyle = HAIR_HI; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -38); c.lineTo(0, -18); c.stroke();
  if (faceShown) {
    // parted: the curtains start beside the eyes, so the face shows between them
    for (const h of STRANDS) { if (Math.abs(h.x) < 9) continue; const x0 = Math.sign(h.x) * clamp(Math.abs(h.x) * .75 + 8, 19, 34); strand(c, x0, -24, (Math.abs(h.x) < 20 ? 90 : 250) * h.len, sway(h.ph) * .6 + (h.x > 0 ? 2 : -2), h.w * .9, h.hi ? HAIR_HI : HAIR, dir, h.ph); }
  } else {
    c.fillStyle = HAIR; poly(c, [[-31, -12], [31, -12], [36, 220], [-36, 220]]); c.fill();
    for (const h of STRANDS) strand(c, h.x * .95, -12, 250 * h.len, sway(h.ph), h.w, h.hi ? HAIR_HI : HAIR, dir, h.ph);
  }
  c.restore();
  // the near arm: hanging, or stretched out impossibly far
  if (o.armOut && !ho) longArm(c, 22, -262, o.armOut.L, o.armOut.a, t, o.armOut.grab || 0);
  else if (!o.noLegs && !ho) { c.strokeStyle = SKIN; c.lineWidth = 9.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(22, -262); c.quadraticCurveTo(30, -210, 26, -150); c.stroke(); c.save(); c.translate(26, -150); hand(c, .9); c.restore(); }
  c.restore();
}
// the face, in head coordinates (radius ~30), facing the viewer
function face(c, t, eyes, mouth) {
  // sunken sockets
  for (const ex of [-11, 11]) { c.fillStyle = 'rgba(40,30,48,.85)'; c.beginPath(); c.ellipse(ex, -4, 9.5, 7.5, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(40,30,48,.35)'; c.beginPath(); c.ellipse(ex, 4, 9, 5, 0, 0, 7); c.fill(); }
  // pale pupils that glow, looking straight at you
  for (const ex of [-11, 11]) { if (eyes > .05) glow(c, ex, -4, 14, '220,255,240', .5 * eyes); c.fillStyle = `rgba(235,250,240,${.4 + .6 * eyes})`; c.beginPath(); c.arc(ex, -4, 2.6, 0, 7); c.fill(); }
  // a black tear streak from one eye
  c.strokeStyle = 'rgba(20,10,16,.8)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-12, 2); c.quadraticCurveTo(-14, 14, -11, 26); c.stroke();
  // nose and hollow cheeks
  c.strokeStyle = 'rgba(80,90,85,.6)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(-2, 9); c.lineTo(2, 10); c.stroke();
  c.fillStyle = 'rgba(80,90,85,.25)'; for (const cx of [-15, 15]) { c.beginPath(); c.ellipse(cx, 10, 5, 8, 0, 0, 7); c.fill(); }
  // dark lips; the mouth can open into a black hole
  if (mouth > .1) { c.fillStyle = '#120a0e'; c.beginPath(); c.ellipse(0, 19, 7 + 4 * mouth, 3 + 11 * mouth, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(230,230,220,.8)'; c.fillRect(-5, 19 - 3 - 9 * mouth, 10, 2.5); }
  else { c.fillStyle = '#4a2a35'; c.beginPath(); c.ellipse(0, 19, 7, 2.6, 0, 0, 7); c.fill(); }
}

// the cradle that hangs from the beam, rocking
export function cradle(c, x, y, s, t) {
  const a = .12 * Math.sin(t * 1.4);
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(a);
  c.strokeStyle = '#6e5a44'; c.lineWidth = 3; for (const dx of [-40, 40]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(dx, 150); c.stroke(); }
  c.fillStyle = '#b8a27a'; poly(c, [[-56, 150], [56, 150], [44, 190], [-44, 190]]); c.fill(); shade(c, '#9c8762', () => c.rect(10, 140, 60, 60));
  c.strokeStyle = 'rgba(80,60,40,.5)'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-50 + i * 20, 152); c.lineTo(-40 + i * 16, 188); c.stroke(); }
  c.fillStyle = '#e9e1cf'; c.beginPath(); c.ellipse(0, 150, 50, 10, 0, 0, 7); c.fill();
  c.restore();
}
