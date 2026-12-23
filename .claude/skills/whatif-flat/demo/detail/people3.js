// What-If Flat · people lying down and hiding, drawn to be read at a glance . sleeperSide: a person lying on their back on a mat, seen from the side, under a blanket that rises with the breath;
// sleeperTop: the same from straight above (face up, pillow, blanket to the chest, arms on top); coveredBody: Muay's headless body
// under the talisman cloth (glowing, burning, spent, lifted); mosquitoNet: a translucent net with a fine mesh, drawn over sleepers.
// Faces: 'sleep' (closed, calm), 'squeeze' (shut tight in fear: brows up, sweat), 'peek' (one eye open), 'snore' (mouth open, Z's).
// Flat fills and one shadow plane, like the rest of the style. s = 1 is a 1.75 m person about 330 px long.
import { rr, poly, shade, glow, lerp, clamp, mulberry } from './engine.js';

const dk = (h, k = .8) => { const n = parseInt(h.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255; return `rgb(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)})`; };

function hairBack(c, style, col, r) {   // hair seen around a head lying on a pillow (drawn under the face)
  c.fillStyle = col;
  if (style === 'bun') { c.beginPath(); c.arc(-r * .9, -r * .15, r * .5, 0, 7); c.fill(); c.fillStyle = '#d4483b'; c.fillRect(-r * 1.25, -r * .25, r * .7, r * .12); c.fillStyle = col; }
  if (style === 'long') { c.beginPath(); c.moveTo(-r * .6, -r * .9); c.quadraticCurveTo(-r * 2.4, -r * .2, -r * 2.2, r * 1.1); c.lineTo(-r * .6, r * .7); c.closePath(); c.fill(); }
  c.beginPath(); c.arc(0, 0, r * 1.06, Math.PI * .55, Math.PI * 1.55); c.fill();
}
function hairTop(c, style, col, r) {    // the hair cap over the forehead side
  c.fillStyle = col; c.beginPath(); c.arc(0, 0, r * 1.04, Math.PI * .8, Math.PI * 1.75); c.lineTo(r * .1, -r * .55); c.quadraticCurveTo(-r * .4, -r * .2, -r * .55, r * .35); c.closePath(); c.fill();
  if (style === 'spike') { poly(c, [[-r * .2, -r * 1.0], [-r * .05, -r * 1.35], [r * .2, -r * .95], [r * .45, -r * 1.2], [r * .55, -r * .8]]); c.fill(); }
  if (style === 'cowlick') { c.beginPath(); c.arc(r * .1, -r * 1.05, r * .2, 0, 7); c.fill(); }
}
// a profile face lying face-up: the head's top points to -x (toward the pillow end), the face looks up (-y)
function profile(c, r, skin, emo, t, mouthOpen) {
  c.fillStyle = skin; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); shade(c, dk(skin, .88), () => { c.beginPath(); c.rect(-r * 1.2, r * .2, r * 2.4, r); });
  c.fillStyle = skin; c.beginPath(); c.moveTo(r * .2, -r * .92); c.quadraticCurveTo(r * .45, -r * 1.25, r * .62, -r * .9); c.fill();   // the nose
  c.fillStyle = dk(skin, .8); c.beginPath(); c.ellipse(-r * .15, r * .05, r * .22, r * .3, 0, 0, 7); c.fill();                       // the ear
  const ex = r * .05, ey = -r * .62; c.strokeStyle = '#2a1e1e'; c.lineWidth = Math.max(1.4, r * .08); c.lineCap = 'round';
  if (emo === 'peek') { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, ey, r * .16, r * .11, 0, 0, 7); c.fill(); c.fillStyle = '#2a1e1e'; c.beginPath(); c.arc(ex + r * .04, ey, r * .07, 0, 7); c.fill(); }
  else { c.beginPath(); if (emo === 'squeeze') { c.moveTo(ex - r * .16, ey - r * .02); c.lineTo(ex, ey + r * .04); c.lineTo(ex + r * .16, ey - r * .03); } else c.arc(ex, ey - r * .06, r * .15, .2, Math.PI - .2); c.stroke(); }
  c.beginPath(); if (emo === 'squeeze') { c.moveTo(ex - r * .2, ey - r * .3); c.lineTo(ex + r * .18, ey - r * .2); } else { c.moveTo(ex - r * .18, ey - r * .26); c.lineTo(ex + r * .18, ey - r * .26); } c.stroke();   // brow
  const my = -r * .3, mx = r * .55;
  if (emo === 'snore' || mouthOpen > .2) { c.fillStyle = '#5a1f2a'; c.beginPath(); c.ellipse(mx, my, r * .12, r * .1 + r * .12 * (mouthOpen || .6), .3, 0, 7); c.fill(); }
  else { c.beginPath(); c.moveTo(mx - r * .1, my - r * .05); c.lineTo(mx + r * .08, my + r * .02); c.stroke(); }
  if (emo === 'squeeze') { c.fillStyle = 'rgba(150,200,255,.9)'; c.beginPath(); c.ellipse(-r * .45, -r * .7, r * .07, r * .12, .4, 0, 7); c.fill(); }
}
// o = { dir 1 (head at -x) | -1, skin, hair, hairStyle, blanket, shirt, emo, t, mouth, ph (breath phase), arm 1 (an arm over the blanket) }
export function sleeperSide(c, x, y, s, o = {}) {
  const t = o.t || 0, br = Math.sin(t * (o.emo === 'snore' ? 2.2 : 1.4) + (o.ph || 0)), skin = o.skin || '#e8b48f', bl = o.blanket || '#7a3b3b', r = 34;
  c.save(); c.translate(x, y); c.scale(s * (o.dir || 1), s);
  c.fillStyle = 'rgba(20,15,25,.25)'; c.beginPath(); c.ellipse(20, 4, 190, 14, 0, 0, 7); c.fill();                                 // contact shadow on the mat
  c.fillStyle = '#e9e1cf'; rr(c, -170, -36, 86, 34, 14); c.fill(); shade(c, '#d2c7b0', () => { c.beginPath(); c.rect(-170, -14, 90, 14); });   // the pillow
  // the body under the blanket: chest mound (breathing), belly, knees, feet
  const ch = 8 * br;
  c.fillStyle = bl; c.beginPath(); c.moveTo(-96, -6); c.quadraticCurveTo(-80, -74 - ch, -20, -70 - ch); c.quadraticCurveTo(40, -64, 70, -52); c.quadraticCurveTo(110, -70, 136, -52); c.quadraticCurveTo(170, -40, 172, -6); c.closePath(); c.fill();
  shade(c, dk(bl, .78), () => { c.beginPath(); c.rect(-110, -24, 300, 26); });
  c.strokeStyle = dk(bl, .7); c.lineWidth = 2.2; for (const fx of [-30, 40, 110]) { c.beginPath(); c.moveTo(fx, -60); c.quadraticCurveTo(fx + 12, -34, fx + 6, -8); c.stroke(); }
  c.fillStyle = dk(bl, 1.12); c.fillRect(-98, -70 - ch, 22, 66);                                                                        // the folded-back edge at the chest
  c.fillStyle = o.shirt || '#e6dfd0'; c.beginPath(); c.moveTo(-112, -8); c.quadraticCurveTo(-112, -52 - ch * .6, -94, -62 - ch); c.lineTo(-92, -6); c.closePath(); c.fill();   // shoulder and collar
  if (o.arm !== 0) { c.fillStyle = o.shirt || '#e6dfd0'; rr(c, -96, -78 - ch, 60, 18, 9); c.fill(); c.fillStyle = skin; rr(c, -44, -80 - ch, 46, 16, 8); c.fill(); }      // an arm across the blanket
  c.save(); c.translate(-128, -34); c.rotate(-.15);                                                                                     // the head on the pillow
  hairBack(c, o.hairStyle, o.hair || '#2a2224', r); profile(c, r, skin, o.emo || 'sleep', t, o.mouth || 0); hairTop(c, o.hairStyle, o.hair || '#2a2224', r); c.restore();
  if (o.emo === 'snore') { c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '700 26px Kanit'; for (let i = 0; i < 3; i++) { const u = ((t * .8 + i / 3) % 1); c.globalAlpha = 1 - u; c.fillText('Z', -110 + u * 60 + i * 6, -110 - u * 80); } c.globalAlpha = 1; }
  c.restore();
}
// from straight above: the head at the top (-y), feet at +y; o.rot turns the whole sleeper on the mat
export function sleeperTop(c, x, y, s, o = {}) {
  const t = o.t || 0, br = 1 + .03 * Math.sin(t * (o.emo === 'snore' ? 2.2 : 1.4) + (o.ph || 0)), skin = o.skin || '#e8b48f', bl = o.blanket || '#7a3b3b', hc = o.hair || '#2a2224', r = 36;
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(s, s);
  c.fillStyle = 'rgba(20,15,25,.22)'; c.beginPath(); c.ellipse(4, 40, 70, 180, 0, 0, 7); c.fill();
  c.fillStyle = '#e9e1cf'; rr(c, -62, -176, 124, 72, 20); c.fill(); shade(c, '#d2c7b0', () => { c.beginPath(); c.rect(30, -180, 40, 80); });   // the pillow
  c.fillStyle = o.shirt || '#e6dfd0'; c.beginPath(); c.ellipse(0, -92, 58 * br, 30, 0, 0, 7); c.fill();                               // shoulders
  c.fillStyle = bl; c.beginPath(); c.moveTo(-60 * br, -80); c.quadraticCurveTo(-70, 60, -44, 190); c.lineTo(44, 190); c.quadraticCurveTo(70, 60, 60 * br, -80); c.closePath(); c.fill();
  shade(c, dk(bl, .8), () => { c.beginPath(); c.rect(20, -90, 60, 290); }); c.fillStyle = dk(bl, 1.12); c.fillRect(-62 * br, -86, 124 * br, 14);
  c.strokeStyle = dk(bl, .7); c.lineWidth = 2; for (const fy of [10, 80, 140]) { c.beginPath(); c.moveTo(-40, fy); c.quadraticCurveTo(0, fy + 14, 40, fy); c.stroke(); }
  c.fillStyle = skin; rr(c, -58, -76, 16, 70, 8); c.fill(); rr(c, 42, -76, 16, 70, 8); c.fill();                                       // arms on the blanket
  c.fillStyle = hc; c.beginPath(); c.arc(0, -134, r * 1.12, 0, 7); c.fill();                                                           // hair spread on the pillow
  if (o.hairStyle === 'long') { c.beginPath(); c.moveTo(-r, -150); c.quadraticCurveTo(-r * 2.2, -180, -r * 1.6, -100); c.lineTo(r * 1.6, -100); c.quadraticCurveTo(r * 2.2, -180, r, -150); c.fill(); }
  if (o.hairStyle === 'bun') { c.beginPath(); c.arc(0, -134 - r * 1.1, r * .5, 0, 7); c.fill(); }
  c.fillStyle = skin; c.beginPath(); c.ellipse(0, -126, r * .86, r * .96, 0, 0, 7); c.fill(); shade(c, dk(skin, .9), () => { c.beginPath(); c.rect(r * .3, -170, r, 90); });
  c.fillStyle = hc; c.beginPath(); c.ellipse(0, -150, r * .82, r * .42, 0, Math.PI, 0); c.fill();                                       // fringe
  const ey = -126, emo = o.emo || 'sleep'; c.strokeStyle = '#2a1e1e'; c.lineWidth = 2.6; c.lineCap = 'round';
  for (const ex of [-12, 12]) {
    if (emo === 'peek' && ex > 0) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ex, ey, 6, 4.5, 0, 0, 7); c.fill(); c.fillStyle = '#2a1e1e'; c.beginPath(); c.arc(ex, ey, 2.6, 0, 7); c.fill(); continue; }
    c.beginPath(); if (emo === 'squeeze') { c.moveTo(ex - 6, ey - 2); c.lineTo(ex, ey + 2); c.lineTo(ex + 6, ey - 2); } else c.arc(ex, ey - 2, 6, .3, Math.PI - .3); c.stroke();
    c.beginPath(); c.moveTo(ex - 7, ey - (emo === 'squeeze' ? 12 : 10)); c.lineTo(ex + 7, ey - (emo === 'squeeze' ? 8 : 10)); c.stroke();
  }
  c.strokeStyle = 'rgba(90,60,50,.6)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -122); c.lineTo(2, -112); c.stroke();
  if (emo === 'snore') { c.fillStyle = '#5a1f2a'; c.beginPath(); c.ellipse(0, -100, 7, 5 + 3 * Math.abs(Math.sin(t * 2.2)), 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '700 30px Kanit'; for (let i = 0; i < 3; i++) { const u = ((t * .8 + i / 3) % 1); c.globalAlpha = 1 - u; c.fillText('Z', 40 + u * 40, -150 - u * 90 - i * 4); } c.globalAlpha = 1; }
  else { c.strokeStyle = '#7a3a3a'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-6, -102); c.lineTo(6, -102); c.stroke(); }
  if (emo === 'squeeze') { c.fillStyle = 'rgba(150,200,255,.9)'; c.beginPath(); c.ellipse(-26, -150, 3.5, 6, .3, 0, 7); c.fill(); }
  c.restore();
}
// Muay's body under the talisman cloth, side view. o = { glow 0..1, burn 0..1 (fire on the cloth), spent 0..1 (grey, the yantra faded), lift 0..1 (the head end lifted), t }
export function coveredBody(c, x, y, s, o = {}) {
  const t = o.t || 0, gl = o.glow ?? 1, sp = o.spent || 0, lift = o.lift || 0;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(20,15,25,.28)'; c.beginPath(); c.ellipse(10, 4, 200, 16, 0, 0, 7); c.fill();
  c.fillStyle = '#e9e1cf'; rr(c, -186, -34, 84, 32, 14); c.fill();
  if (lift > 0) {                                                                                     // what the lifted cloth shows: the collar of the blouse, no head
    c.fillStyle = '#5e7aa0'; c.beginPath(); c.moveTo(-112, -6); c.quadraticCurveTo(-110, -50, -88, -58); c.lineTo(-60, -50); c.lineTo(-60, -6); c.closePath(); c.fill();
    c.fillStyle = 'rgba(10,10,20,.8)'; c.beginPath(); c.ellipse(-112, -30, 10, 20, 0, 0, 7); c.fill(); glow(c, -150, -20, 70 * lift, '150,255,180', .4 * lift);
  }
  const cl = sp > 0 ? `rgb(${Math.round(lerp(243, 150, sp))},${Math.round(lerp(234, 146, sp))},${Math.round(lerp(216, 140, sp))})` : '#f3ead8';
  c.save(); c.translate(-110, 0); c.rotate(-lift * .9); c.translate(110, 0);
  c.fillStyle = cl; c.beginPath(); c.moveTo(-118, -2); c.quadraticCurveTo(-120, -66, -70, -72); c.quadraticCurveTo(20, -70, 72, -56); c.quadraticCurveTo(112, -74, 140, -56); c.quadraticCurveTo(176, -42, 182, -2); c.closePath(); c.fill();
  shade(c, 'rgba(120,100,70,.25)', () => { c.beginPath(); c.rect(-130, -24, 330, 26); });
  c.strokeStyle = `rgba(192,57,43,${1 - sp * .85})`; c.lineWidth = 3;                                  // the red yantra: a grid, diagonals and a ring
  c.strokeRect(-40, -54, 120, 40); c.beginPath(); c.moveTo(-40, -34); c.lineTo(80, -34); c.moveTo(20, -54); c.lineTo(20, -14); c.moveTo(-40, -54); c.lineTo(80, -14); c.moveTo(80, -54); c.lineTo(-40, -14); c.stroke();
  c.beginPath(); c.arc(20, -34, 12, 0, 7); c.stroke(); for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-100 + i * 12, -60 + (i % 2) * 6); c.lineTo(-96 + i * 12, -48); c.stroke(); }
  c.restore();
  if (gl > 0 && sp < 1) { c.save(); c.globalCompositeOperation = 'lighter'; glow(c, 20, -40, 220, '255,214,120', .32 * gl * (1 - sp) * (.85 + .15 * Math.sin(t * 5))); c.restore(); }
  if (o.burn > 0) {                                                                                   // fire licking up from the cloth
    const R = mulberry(7); c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) { const fx = -110 + R() * 290, ph = (t * (2 + R() * 2) + R()) % 1, fy = -60 - ph * (90 + R() * 80) * o.burn, sz = (16 + R() * 18) * (1 - ph) * o.burn;
      c.fillStyle = `rgba(255,${Math.round(150 + 80 * (1 - ph))},60,${.75 * (1 - ph)})`; c.beginPath(); c.ellipse(fx + Math.sin(t * 9 + i) * 6, fy, sz * .6, sz, 0, 0, 7); c.fill(); }
    glow(c, 30, -80, 260, '255,150,60', .5 * o.burn); c.restore();
  }
  c.restore();
}
// a mosquito net: four floor corners (screen px: near-left, near-right, far-right, far-left) and their heights; drawn translucent with a mesh
export function mosquitoNet(c, P, Hs, t, a = 1) {   // Hs: the net's height in px at each corner (perspective)
  const [p0, p1, p2, p3] = P, HH = new Map(P.map((p, i) => [p, Hs[i]])), up = p => [p[0], p[1] - HH.get(p)], sag = 10 * Math.sin(t * .6);
  c.save(); c.globalAlpha *= a;
  const faces = [[p3, p2, up(p2), up(p3)], [p0, p3, up(p3), up(p0)], [p1, p2, up(p2), up(p1)], [p0, p1, up(p1), up(p0)]];
  faces.forEach((f, i) => {
    c.beginPath(); c.moveTo(...f[0]); c.lineTo(...f[1]); c.lineTo(f[2][0], f[2][1] + (i === 3 ? sag : 0)); c.lineTo(f[3][0], f[3][1] + (i === 3 ? sag : 0)); c.closePath();
    c.fillStyle = i === 3 ? 'rgba(235,240,250,.16)' : 'rgba(235,240,250,.1)'; c.fill(); c.save(); c.clip();
    c.strokeStyle = 'rgba(240,244,255,.13)'; c.lineWidth = 1; const x0 = Math.min(...f.map(p => p[0])) - 20, x1 = Math.max(...f.map(p => p[0])) + 20, y0 = Math.min(...f.map(p => p[1])) - 20, y1 = Math.max(...f.map(p => p[1])) + 20;
    for (let x = x0; x < x1; x += 7) { c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke(); } for (let y = y0; y < y1; y += 7) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); }
    c.restore(); c.strokeStyle = 'rgba(245,248,255,.45)'; c.lineWidth = 2; c.stroke();
  });
  c.restore();
}
// first person through the net: the whole frame seen through a fine mesh, softly
export function netPOV(c, W, H, t, a = 1) {
  c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(230,236,250,.10)'; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(240,244,255,.16)'; c.lineWidth = 1.4; const o = Math.sin(t * .5) * 3;
  for (let x = -20; x < W + 20; x += 9) { c.beginPath(); c.moveTo(x + o, 0); c.lineTo(x + o + 30, H); c.stroke(); } for (let y = 0; y < H; y += 9) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y + 12); c.stroke(); }
  c.strokeStyle = 'rgba(245,248,255,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 140 + o * 4); c.quadraticCurveTo(W / 2, 220, W, 120); c.stroke();   // the net's sagging top edge
  c.restore();
}
