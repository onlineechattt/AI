// What-If Flat puppet rig: tall proportions (head ≈ 1/6 of height), expressive faces, poses.
import { C, rr, poly, shade, groundShadow } from './engine.js';

// angle 0 = limb straight down; + = forward (toward facing). Ground at y=0, ~340 tall at s=1.
function limb(ctx, x, y, a1, l1, a2, l2, w, c1, c2, endR, endC) {
  const kx = x + Math.sin(a1) * l1, ky = y + Math.cos(a1) * l1, ex = kx + Math.sin(a2) * l2, ey = ky + Math.cos(a2) * l2;
  ctx.lineCap = 'round'; ctx.lineWidth = w;
  ctx.strokeStyle = c2; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(ex, ey); ctx.stroke();
  ctx.strokeStyle = c1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(kx, ky); ctx.stroke();
  if (endR) { ctx.fillStyle = endC; ctx.beginPath(); ctx.ellipse(ex + endR * .45, ey, endR, endR * .62, 0, 0, 7); ctx.fill(); }
}

export function pose(kind, ph) {
  const s = Math.sin(ph), c = Math.cos(ph), s2 = Math.sin(ph * 2);
  if (kind === 'run') return { l: [.95 * s, -.95 * s], k: [.25 + 1.3 * Math.max(0, -c), .25 + 1.3 * Math.max(0, c)], ar: [-1.0 * s, 1.0 * s], el: [1.5, 1.5], bob: -Math.abs(c) * 14, lean: .2 + .03 * s2, head: -.08 + .04 * Math.sin(ph * 2 - .6) };
  if (kind === 'walk') return { l: [.45 * s, -.45 * s], k: [.15 + .45 * Math.max(0, -c), .15 + .45 * Math.max(0, c)], ar: [-.4 * s, .4 * s], el: [.3, .3], bob: -Math.abs(c) * 7, lean: .04 + .015 * s2, head: .02 * s2 };
  if (kind === 'shamble') return { l: [.32 * s, -.3 * s], k: [.25 + .35 * Math.max(0, -c), .55 + .2 * Math.max(0, c)], ar: [1.45 + .1 * s, 1.62 - .1 * s], el: [.12, -.06], bob: -Math.abs(c) * 6, lean: .16 + .04 * s, head: .28 + .1 * Math.sin(ph * .7) };
  if (kind === 'recoil') return { l: [.18, -.32], k: [.12, .28], ar: [2.0 + .05 * s, 2.3 - .05 * s], el: [1.25, 1.05], bob: 0, lean: -.16 + .015 * s, head: -.18 + .02 * s };
  return { l: [.05, -.07], k: [.06, .1], ar: [.1 + .03 * s, -.12 - .03 * s], el: [.18, .25], bob: s * 2, lean: .015 * s, head: .04 * s - .05 };
}

// face on a head of radius 29 centred at (0,0), facing +x. emo: neutral | fear | panic | worry | calm
const BROWS = {
  fear: [[-4, -12, 8, -18], [16, -18, 28, -12]], panic: [[-5, -11, 8, -19], [16, -19, 29, -11]], worry: [[-4, -13, 8, -17], [16, -17, 28, -13]],
  grim: [[-4, -18, 8, -13], [16, -13, 28, -18]], calm: [[-4, -16, 8, -18], [16, -18, 28, -16]], neutral: [[-4, -16, 8, -16], [16, -16, 28, -16]],
};
function face(ctx, emo, zom, t, seed) {
  const blink = !zom && ((t + seed * 1.7) % 3.3) < .11, wide = emo === 'panic' || emo === 'fear';
  const pr = zom ? 2 : emo === 'panic' ? 2.6 : emo === 'fear' ? 3.4 : 4.2, eyeRy = wide ? 9.5 : 8;
  for (const ex of [3, 21]) {
    if (blink) { ctx.strokeStyle = '#2a2224'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(ex - 6, -1); ctx.quadraticCurveTo(ex, 3, ex + 6, -1); ctx.stroke(); continue; }
    ctx.fillStyle = zom ? '#e4e6b8' : '#fbf8f2'; ctx.beginPath(); ctx.ellipse(ex, -2, 7, eyeRy, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#231f24'; ctx.beginPath(); ctx.arc(ex + 2, -1, pr, 0, 7); ctx.fill();
    if (zom) { ctx.fillStyle = 'rgba(70,90,60,.6)'; ctx.beginPath(); ctx.ellipse(ex, -2 - eyeRy * .55, 7.5, 4, 0, 0, 7); ctx.fill(); }
    else { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + 3.4, -3, 1.2, 0, 7); ctx.fill(); }
  }
  ctx.strokeStyle = zom ? '#3d4a35' : '#2a2224'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
  for (const [a, b, c, d] of BROWS[zom ? 'grim' : emo] || BROWS.neutral) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); }
  ctx.fillStyle = 'rgba(150,80,60,.35)'; ctx.beginPath(); ctx.ellipse(13, 7, 2.6, 2, 0, 0, 7); ctx.fill();
  const mx = 13, my = 15;
  if (zom) { ctx.fillStyle = '#3a2424'; poly(ctx, [[mx - 9, my - 1], [mx - 4, my - 4], [mx + 1, my - 1], [mx + 6, my - 4], [mx + 9, my], [mx + 6, my + 8], [mx - 6, my + 8]]); ctx.fill(); return; }
  if (wide) {
    const rx = emo === 'panic' ? 8 : 5.5, ry = emo === 'panic' ? 9 : 6.5;
    ctx.fillStyle = '#5a2a2e'; ctx.beginPath(); ctx.ellipse(mx, my + 1, rx, ry, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#d9787a'; ctx.beginPath(); ctx.ellipse(mx, my + ry * .55, rx * .6, ry * .35, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(mx - rx * .6, my - ry + 2, rx * 1.2, 2.6);
  } else {
    const cv = emo === 'calm' ? 4 : emo === 'worry' ? -3.5 : 0;
    ctx.strokeStyle = '#7a3b3b'; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.moveTo(mx - 6, my); ctx.quadraticCurveTo(mx, my + cv * 1.6, mx + 6, my); ctx.stroke();
  }
  if (emo === 'calm') { ctx.fillStyle = 'rgba(230,120,120,.3)'; ctx.beginPath(); ctx.ellipse(-4, 8, 6, 3.5, 0, 0, 7); ctx.ellipse(26, 8, 5, 3.5, 0, 0, 7); ctx.fill(); }
  if (emo === 'panic') { ctx.fillStyle = '#9fd3f0'; ctx.beginPath(); ctx.moveTo(-22, -24); ctx.quadraticCurveTo(-14, -10, -22, -6); ctx.quadraticCurveTo(-30, -10, -22, -24); ctx.fill(); }
}

const dk = (h, f = .78) => { const n = parseInt(h.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255; return `rgb(${r * f | 0},${g * f | 0},${b * f | 0})`; };

// o: {kind, ph, dir, shirt, pants, hair, skin, zombie, emo, t, seed, look (head turned back), tilt}
export function person(ctx, x, y, sc, o) {
  const P = pose(o.kind, o.ph), zom = o.zombie, skin = zom ? C.zomb : (o.skin || C.skin), skinD = zom ? C.zombD : C.skinD;
  const shirt = o.shirt || '#f4f1ea', pants = o.pants || C.navy, hair = o.hair || '#2a2224';
  groundShadow(ctx, x, y, 58 * sc);
  ctx.save(); ctx.translate(x, y + P.bob * sc); ctx.scale(sc * (o.dir || 1), sc);
  ctx.translate(0, -150); ctx.rotate(P.lean); ctx.translate(0, 150);
  // far limbs (darker)
  limb(ctx, -2, -244, P.ar[1], 58, P.ar[1] + P.el[1], 54, 14, dk(shirt), dk(skin), 8, dk(skin));
  limb(ctx, -5, -150, P.l[1], 74, P.l[1] - P.k[1], 72, 20, dk(pants), dk(pants), 13, '#1d1b22');
  // torso: slight taper, collar, belt
  ctx.beginPath(); ctx.moveTo(-23, -262); ctx.lineTo(27, -262); ctx.quadraticCurveTo(30, -262, 29, -250); ctx.lineTo(25, -150); ctx.lineTo(-21, -150); ctx.lineTo(-25, -250); ctx.quadraticCurveTo(-26, -262, -23, -262); ctx.closePath();
  ctx.fillStyle = shirt; ctx.fill();
  shade(ctx, dk(shirt, .86), () => ctx.rect(-30, -270, 18, 130));
  if (zom) {
    ctx.fillStyle = dk(shirt, .6); poly(ctx, [[-23, -160], [-12, -174], [-2, -158], [10, -176], [20, -156], [28, -170], [27, -150], [-23, -150]]); ctx.fill();
    ctx.fillStyle = 'rgba(120,40,40,.55)'; ctx.beginPath(); ctx.ellipse(10, -210, 7, 10, .3, 0, 7); ctx.fill();
  } else { ctx.fillStyle = dk(shirt, .8); poly(ctx, [[-6, -262], [4, -246], [14, -262]]); ctx.fill(); }
  rr(ctx, -23, -162, 50, 16, 6); ctx.fillStyle = pants; ctx.fill();
  // near leg
  limb(ctx, 4, -150, P.l[0], 74, P.l[0] - P.k[0], 72, 21, pants, pants, 13, '#1d1b22');
  // neck + head
  ctx.fillStyle = skinD; ctx.fillRect(-2, -276, 12, 18);
  ctx.save(); ctx.translate(4, -300); ctx.rotate(P.head + (o.tilt || 0)); if (o.look) ctx.scale(-1, 1);
  ctx.beginPath(); ctx.arc(0, 0, 29, 0, 7); ctx.fillStyle = skin; ctx.fill();
  shade(ctx, skinD, () => ctx.arc(-14, 4, 26, 0, 7));
  ctx.fillStyle = skinD; ctx.beginPath(); ctx.ellipse(-20, 2, 5, 7, 0, 0, 7); ctx.fill();
  ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(0, -2, 30.5, Math.PI * .78, Math.PI * 1.92); ctx.quadraticCurveTo(12, -18, 2, -12); ctx.lineTo(-6, -18); ctx.lineTo(-18, 2); ctx.closePath(); ctx.fill();
  face(ctx, o.emo || 'neutral', zom, o.t || 0, o.seed || 0);
  ctx.restore();
  // near arm
  limb(ctx, 5, -244, P.ar[0], 58, P.ar[0] + P.el[0], 54, 15, shirt, skin, 8.5, skin);
  ctx.restore();
  return [x, y + (P.bob - 340) * sc]; // head top
}
