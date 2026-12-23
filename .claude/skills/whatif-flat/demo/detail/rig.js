// What-If Flat puppet rig, detailed pass (Part 4): the same flat, outline-free puppet, with richer faces
// (irises, lids, lashes, tapered brows, mouths with teeth and tongue), ears, hair with a highlight band,
// collar, fold, belt buckle, shoe soles, thumbs, an apron option, and emotion marks (vein, tears, gloom, dizzy, sparkle).
import { C, rr, poly, shade, groundShadow } from './engine.js';
import { lerp } from '/core/lib.js';

// colours come in as '#rrggbb' or as 'rgb(…)' (far limbs pass an already darkened colour back in)
const rgb = h => { if (h[0] !== '#') return h.match(/\d+/g).slice(0, 3).map(Number); const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const dk = (h, f = .78) => { const [r, g, b] = rgb(h); return `rgb(${r * f | 0},${g * f | 0},${b * f | 0})`; };
const lt = (h, f = .25) => { const [r, g, b] = rgb(h); return `rgb(${r + (255 - r) * f | 0},${g + (255 - g) * f | 0},${b + (255 - b) * f | 0})`; };

// angle 0 = limb straight down; + = forward (toward facing). Ground at y=0, ~340 tall at s=1.
function limb(ctx, x, y, a1, l1, a2, l2, w, c1, c2, endR, endC, kind) {
  const kx = x + Math.sin(a1) * l1, ky = y + Math.cos(a1) * l1, ex = kx + Math.sin(a2) * l2, ey = ky + Math.cos(a2) * l2;
  ctx.lineCap = 'round'; ctx.lineWidth = w;
  ctx.strokeStyle = c2; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(ex, ey); ctx.stroke();
  ctx.strokeStyle = c1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(kx, ky); ctx.stroke();
  if (kind === 'arm') {   // cuff at the wrist, a palm and a thumb
    ctx.strokeStyle = dk(c1, .85); ctx.lineWidth = w + 2; ctx.beginPath(); ctx.moveTo(lerp(kx, ex, .08), lerp(ky, ey, .08)); ctx.lineTo(lerp(kx, ex, .02), lerp(ky, ey, .02)); ctx.stroke();
    ctx.fillStyle = endC; ctx.beginPath(); ctx.ellipse(ex + endR * .35, ey, endR, endR * .75, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(ex + endR * .9, ey - endR * .55, endR * .38, 0, 7); ctx.fill();
  } else if (kind === 'leg') {   // shoe with a lighter sole
    ctx.fillStyle = endC; ctx.beginPath(); ctx.ellipse(ex + endR * .5, ey, endR * 1.05, endR * .62, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#d8d2c4'; ctx.fillRect(ex - endR * .55, ey + endR * .3, endR * 2.1, endR * .3);
  } else if (endR) { ctx.fillStyle = endC; ctx.beginPath(); ctx.ellipse(ex + endR * .45, ey, endR, endR * .62, 0, 0, 7); ctx.fill(); }
  return [ex, ey, a2];
}

export function pose(kind, ph = 0) {
  const s = Math.sin(ph), c = Math.cos(ph), s2 = Math.sin(ph * 2);
  if (kind === 'run') return { l: [.95 * s, -.95 * s], k: [.25 + 1.3 * Math.max(0, -c), .25 + 1.3 * Math.max(0, c)], ar: [-1.0 * s, 1.0 * s], el: [1.5, 1.5], bob: -Math.abs(c) * 14, lean: .2 + .03 * s2, head: -.08 + .04 * Math.sin(ph * 2 - .6) };
  if (kind === 'walk') return { l: [.45 * s, -.45 * s], k: [.15 + .45 * Math.max(0, -c), .15 + .45 * Math.max(0, c)], ar: [-.4 * s, .4 * s], el: [.3, .3], bob: -Math.abs(c) * 7, lean: .04 + .015 * s2, head: .02 * s2 };
  if (kind === 'recoil') return { l: [.18, -.32], k: [.12, .28], ar: [2.0 + .05 * s, 2.3 - .05 * s], el: [1.25, 1.05], bob: 0, lean: -.16 + .015 * s, head: -.18 + .02 * s };
  if (kind === 'thrust') return { l: [.28, -.22], k: [.05, .2], ar: [1.55, .3], el: [0, .3], bob: 0, lean: .1, head: -.05 };
  if (kind === 'point') return { l: [.18, -.14], k: [.05, .1], ar: [1.5, .2], el: [-.1, .4], bob: s * 2, lean: .04, head: 0 };
  if (kind === 'finger') return { l: [.1, -.1], k: [.05, .08], ar: [2.75, -.1], el: [.1, .5], bob: s * 2, lean: -.02, head: -.04 };   // one finger up: "หนึ่ง"
  if (kind === 'raise') return { l: [.12, -.14], k: [.05, .08], ar: [2.75 + .05 * s, 2.6 - .05 * s], el: [.15, .25], bob: s * 2, lean: -.08, head: -.3 };
  if (kind === 'cheer') return { l: [.12, -.14], k: [.05, .08], ar: [2.6 + .25 * s, 2.4 - .25 * s], el: [.3 + .2 * c, .3 - .2 * c], bob: -Math.abs(s) * 16, lean: -.04, head: -.15 };
  if (kind === 'windup') return { l: [.35, -.3], k: [.1, .35], ar: [-2.5, .9], el: [-.6, .4], bob: 4, lean: -.18, head: -.12 };
  if (kind === 'throw') return { l: [.4, -.35], k: [.35, .1], ar: [1.9, -.6], el: [-.1, .2], bob: 6, lean: .28, head: .05 };
  if (kind === 'read') return { l: [.05, -.07], k: [.06, .1], ar: [.9, .7], el: [1.2, 1.3], bob: s * 1.5, lean: .04, head: .28 };    // reading a receipt
  if (kind === 'crouch') return { l: [1.2, .9], k: [2.0, 1.8], ar: [.9, .6], el: [.9, 1.0], bob: 70, lean: .32, head: .2 };
  if (kind === 'hug') return { l: [.15, -.1], k: [.1, .1], ar: [1.35, 1.25], el: [1.1, 1.2], bob: 0, lean: .12, head: .12 };
  if (kind === 'shrug') return { l: [.05, -.07], k: [.06, .1], ar: [.5, -.4], el: [1.6, 1.4], bob: s * 2, lean: 0, head: .1 };
  return { l: [.05, -.07], k: [.06, .1], ar: [.1 + .03 * s, -.12 - .03 * s], el: [.18, .25], bob: s * 2, lean: .015 * s, head: .04 * s - .05 };
}
export function blend(a, b, k) {
  const L = (p, q) => Array.isArray(p) ? p.map((v, i) => lerp(v, q[i], k)) : lerp(p, q, k);
  const o = {}; for (const key in a) o[key] = L(a[key], b[key]); return o;
}

// ---------- the face (head radius 31, centre 0,0, looking toward +x) ----------
// brows: [inner y, outer y] per eye, relative; lids: how far the upper lid comes down (0..1); slant for angry lids
const EMO = {
  neutral: { br: [-17, -17], lid: .1, pupil: 3.0 },
  calm: { br: [-18, -20], lid: .25, pupil: 3.0, blush: 1 },
  happy: { br: [-21, -19], lid: 0, squint: 1, pupil: 3.0, blush: 1 },
  determined: { br: [-14, -20], lid: .15, pupil: 3.2, sparkle: 1 },
  worry: { br: [-21, -15], lid: .1, pupil: 2.8, sweat: 1 },
  fear: { br: [-23, -15], lid: 0, pupil: 2.2, sweat: 1, wide: 1 },
  panic: { br: [-24, -14], lid: 0, pupil: 1.7, sweat: 2, wide: 1 },
  shock: { br: [-25, -21], lid: 0, pupil: 1.4, wide: 1, gloom: 1 },
  angry: { br: [-12, -22], lid: .25, slant: 1, pupil: 2.6, vein: 1 },
  stern: { br: [-13, -19], lid: .35, slant: .5, pupil: 2.8 },
  sly: { br: [-15, -21], lid: .38, pupil: 3.0 },
  deadpan: { br: [-16, -16], lid: .5, pupil: 2.8, sweat: 1 },
  cry: { br: [-22, -15], lid: .2, pupil: 3.0, tears: 1, blush: 1 },
  dizzy: { br: [-20, -16], lid: 0, pupil: 0, dizzy: 1 },
};
const MOUTH = { neutral: 'line', calm: 'smile', happy: 'grin', determined: 'grit', worry: 'frown', fear: 'o', panic: 'shout', shock: 'o', angry: 'grit', stern: 'tight', sly: 'smirk', deadpan: 'line', cry: 'wail', dizzy: 'wave' };

function face(ctx, emo, t, seed, skin, mouthOpen) {
  const E = EMO[emo] || EMO.neutral, blink = ((t + seed * 1.7) % 3.6) < .1 && !E.dizzy;
  // eyes
  for (const [ex, side] of [[6, 0], [24, 1]]) {
    const ry = E.wide ? 10.5 : 9, rx = 7.6;
    if (blink || E.squint) {
      ctx.strokeStyle = '#2a2224'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
      if (E.squint) { ctx.moveTo(ex - 7, 1); ctx.quadraticCurveTo(ex, -9, ex + 7, 1); } else { ctx.moveTo(ex - 7, -1); ctx.quadraticCurveTo(ex, 4, ex + 7, -1); }
      ctx.stroke(); continue;
    }
    ctx.save(); ctx.beginPath(); ctx.ellipse(ex, -2, rx, ry, 0, 0, 7); ctx.fillStyle = '#fbf8f2'; ctx.fill(); ctx.clip();
    if (E.dizzy) {
      ctx.strokeStyle = '#2a2224'; ctx.lineWidth = 2; ctx.beginPath(); for (let a = 0; a < 14; a += .3) { const r = a * .55; ctx.lineTo(ex + Math.cos(a + t * 8) * r, -2 + Math.sin(a + t * 8) * r); } ctx.stroke();
    } else {
      const px = ex + 2, py = -1;
      ctx.fillStyle = '#5a3a28'; ctx.beginPath(); ctx.arc(px, py, Math.max(E.pupil + 2.6, 4.2), 0, 7); ctx.fill();
      ctx.fillStyle = '#1d1517'; ctx.beginPath(); ctx.arc(px, py, E.pupil, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px + 2.2, py - 2.6, 1.7, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(px - 1.6, py + 2, .8, 0, 7); ctx.fill();
      if (E.sparkle) { ctx.fillStyle = '#fff'; poly(ctx, [[px + 2, py - 6], [px + 3, py - 3], [px + 6, py - 2], [px + 3, py - 1], [px + 2, py + 2], [px + 1, py - 1], [px - 2, py - 2], [px + 1, py - 3]]); ctx.fill(); }
    }
    // upper lid (skin) — straight or slanted toward the nose for anger
    if (E.lid > 0) { const d = ry * 2 * E.lid, sl = (E.slant || 0) * (side ? -1 : 1) * 4; ctx.fillStyle = skin; poly(ctx, [[ex - 9, -2 - ry - 2], [ex + 9, -2 - ry - 2], [ex + 9, -2 - ry + d - sl], [ex - 9, -2 - ry + d + sl]]); ctx.fill(); }
    ctx.restore();
    // lash line along the upper edge (follows the lid)
    const top = -2 - ry + ry * 2 * E.lid, sl = (E.slant || 0) * (side ? -1 : 1) * 4;
    ctx.strokeStyle = '#1d1517'; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.beginPath();
    if (E.lid > 0) { ctx.moveTo(ex - 7.5, top + sl * .8); ctx.lineTo(ex + 7.5, top - sl * .8); } else { ctx.ellipse(ex, -2, rx, ry, 0, Math.PI * 1.1, Math.PI * 1.9); }
    ctx.stroke(); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(ex + 7, top - sl * .8 + 1); ctx.lineTo(ex + 10, top - sl * .8 - 2); ctx.stroke();
  }
  // tapered brows
  for (const [ex, side] of [[6, 0], [24, 1]]) {
    const yi = E.br[0], yo = E.br[1], xi = side ? ex - 8 : ex + 8, xo = side ? ex + 9 : ex - 9;
    ctx.fillStyle = '#231a1c'; poly(ctx, [[xi, yi - 2.4], [xo, yo - 1.6], [xo, yo + .6], [xi, yi + 2.4]]); ctx.fill();
  }
  // nose
  ctx.strokeStyle = 'rgba(120,60,45,.55)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(17, 2); ctx.quadraticCurveTo(21, 8, 16, 9); ctx.stroke();
  // mouth
  const mx = 15, my = 17, m = MOUTH[emo] || 'line', op = mouthOpen || 0;
  const open = (w, h) => { ctx.fillStyle = '#4a1f24'; ctx.beginPath(); ctx.ellipse(mx, my + h * .2, w, h, 0, 0, 7); ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(mx - w, my - h * .8 - 2, w * 2, h * .45); ctx.fillStyle = '#d9787a'; ctx.beginPath(); ctx.ellipse(mx, my + h * .9, w * .7, h * .5, 0, 0, 7); ctx.fill(); ctx.restore(); };
  if (m === 'shout') open(9, 10);
  else if (m === 'o') open(5.5, 6.5);
  else if (m === 'wail') { open(8, 7); }
  else if (m === 'grin') { ctx.fillStyle = '#4a1f24'; ctx.beginPath(); ctx.moveTo(mx - 10, my - 3); ctx.quadraticCurveTo(mx, my + 14, mx + 10, my - 3); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(mx - 8, my - 3, 16, 3.5); }
  else if (m === 'grit') { rr(ctx, mx - 9, my - 4, 18, 9, 3); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#4a1f24'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.beginPath(); ctx.moveTo(mx - 9, my + .5); ctx.lineTo(mx + 9, my + .5); for (const x of [-4, 0, 4]) { ctx.moveTo(mx + x, my - 4); ctx.lineTo(mx + x, my + 5); } ctx.stroke(); }
  else if (op > .2) open(4 + 5 * op, 3 + 6 * op);
  else {
    ctx.strokeStyle = '#7a3b3b'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
    if (m === 'smile') { ctx.moveTo(mx - 7, my - 1); ctx.quadraticCurveTo(mx, my + 6, mx + 7, my - 1); }
    else if (m === 'frown') { ctx.moveTo(mx - 7, my + 2); ctx.quadraticCurveTo(mx, my - 5, mx + 7, my + 2); }
    else if (m === 'smirk') { ctx.moveTo(mx - 7, my + 1); ctx.quadraticCurveTo(mx + 2, my + 5, mx + 9, my - 4); }
    else if (m === 'tight') { ctx.moveTo(mx - 7, my + 1); ctx.lineTo(mx + 7, my + 2); ctx.moveTo(mx + 7, my + 2); ctx.lineTo(mx + 9, my + 4); }
    else if (m === 'wave') { ctx.moveTo(mx - 8, my); for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(mx - 6 + i * 4, my + (i % 2 ? 3 : -3), mx - 4 + i * 4, my); }
    else { ctx.moveTo(mx - 6, my + 1); ctx.lineTo(mx + 6, my + 1); }
    ctx.stroke();
  }
  // marks
  if (E.blush) { ctx.fillStyle = 'rgba(230,120,120,.35)'; ctx.beginPath(); ctx.ellipse(0, 9, 6, 3.5, 0, 0, 7); ctx.ellipse(28, 9, 5, 3.5, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(200,90,90,.5)'; ctx.lineWidth = 1.2; for (const x of [-3, 0, 3]) { ctx.beginPath(); ctx.moveTo(x - 1, 7); ctx.lineTo(x + 1, 11); ctx.stroke(); } }
  if (E.sweat) for (let i = 0; i < E.sweat; i++) { const x = -24 + i * 7, y = -26 + i * 10; ctx.fillStyle = '#9fd3f0'; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8, y + 14, x, y + 18); ctx.quadraticCurveTo(x - 8, y + 14, x, y); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(x - 1.5, y + 11, 1.6, 0, 7); ctx.fill(); }
  if (E.tears) { ctx.fillStyle = 'rgba(159,211,240,.9)'; for (const ex of [6, 24]) { const k = (t * 2 + ex * .1) % 1; rr(ctx, ex - 2, 6, 4, 10 + 14 * k, 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(ex, 18 + 14 * k, 3, 4, 0, 0, 7); ctx.fill(); } }
  if (E.vein) { ctx.strokeStyle = C.red; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; const vx = -8, vy = -26; for (const [a, b, c2, d] of [[-6, -2, -1, -1], [1, -1, 6, -2], [-6, 2, -1, 1], [1, 1, 6, 2]]) { ctx.beginPath(); ctx.moveTo(vx + a, vy + b * 3); ctx.quadraticCurveTo(vx + (a + c2) / 2, vy, vx + c2, vy + d * 3); ctx.stroke(); } }
  if (E.gloom) { ctx.strokeStyle = 'rgba(80,90,150,.55)'; ctx.lineWidth = 2; for (let i = 0; i < 7; i++) { const x = -18 + i * 6; ctx.beginPath(); ctx.moveTo(x, -28); ctx.lineTo(x, -14 + (i % 3) * 3); ctx.stroke(); } }
  if (E.dizzy) { for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; const x = Math.cos(a) * 34, y = -40 + Math.sin(a) * 9; ctx.fillStyle = '#ffd23f'; poly(ctx, Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? 3 : 7, q = k * Math.PI / 5; return [x + Math.cos(q) * r, y + Math.sin(q) * r]; })); ctx.fill(); } }
}

// hair, drawn over the back/top of the head
function hair(ctx, style, col) {
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.arc(0, -2, 32.5, Math.PI * .8, Math.PI * 1.93); ctx.quadraticCurveTo(14, -20, 3, -13); ctx.lineTo(-6, -19); ctx.lineTo(-19, 3); ctx.closePath(); ctx.fill();
  if (style === 'spike') { poly(ctx, [[-24, -18], [-17, -44], [-8, -29], [0, -48], [8, -31], [19, -42], [24, -22], [12, -16], [0, -15]]); ctx.fill(); poly(ctx, [[18, -24], [30, -26], [22, -14]]); ctx.fill(); }
  if (style === 'bun') { ctx.beginPath(); ctx.arc(-27, -22, 14, 0, 7); ctx.fill(); ctx.fillStyle = C.red; ctx.save(); ctx.translate(-27, -22); ctx.rotate(-.6); ctx.fillRect(-18, -2, 36, 4); ctx.beginPath(); ctx.arc(18, 0, 4, 0, 7); ctx.fill(); ctx.restore(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(26, -14); ctx.quadraticCurveTo(34, 0, 28, 12); ctx.lineTo(25, 12); ctx.quadraticCurveTo(29, 0, 22, -12); ctx.fill(); }
  // highlight band and a few strands
  ctx.fillStyle = lt(col, .28); ctx.beginPath(); ctx.ellipse(-8, -22, 13, 4, -.35, 0, 7); ctx.fill();
  ctx.strokeStyle = dk(col, .7); ctx.lineWidth = 1.4; for (const [a, b] of [[-14, -6], [-4, -2], [6, 2]]) { ctx.beginPath(); ctx.moveTo(a, -28); ctx.quadraticCurveTo(a + 4, -20, b, -14); ctx.stroke(); }
}

// held props, drawn at the hand (hx, hy) with the forearm angle a (0 = pointing down); the fingers are drawn over them
const along = (ctx, hx, hy, a) => { ctx.save(); ctx.translate(hx, hy); ctx.rotate(-a); };   // local +y continues the forearm
const PROPS = {
  watch(ctx, hx, hy, a, t) {   // the King's gold pocket watch, hanging from its chain
    const sw = .12 * Math.sin(t * 2.4), wx = hx + Math.sin(sw) * 40, wy = hy + Math.cos(sw) * 40;
    ctx.strokeStyle = '#c9a95e'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(wx, wy - 15); ctx.stroke();
    ctx.fillStyle = '#e2c27a'; ctx.beginPath(); ctx.arc(wx, wy, 17, 0, 7); ctx.fill(); shade(ctx, '#c9a95e', () => ctx.arc(wx + 8, wy + 6, 14, 0, 7));
    ctx.fillStyle = '#fbf6e8'; ctx.beginPath(); ctx.arc(wx, wy, 12, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2b2a33'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + Math.sin(t * 3) * 8, wy - Math.cos(t * 3) * 8); ctx.moveTo(wx, wy); ctx.lineTo(wx + 5, wy + 2); ctx.stroke();
    ctx.fillStyle = '#e2c27a'; ctx.fillRect(wx - 3, wy - 22, 6, 6);
  },
  clock(ctx, hx, hy) {   // the uncle's old twin-bell alarm clock
    const cx = hx + 4, cy = hy - 22;
    ctx.fillStyle = '#b5584b'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + k * 15, cy - 22, 9, Math.PI, 0); ctx.fill(); }
    ctx.fillStyle = '#7a3b3b'; ctx.fillRect(cx - 14, cy + 20, 5, 8); ctx.fillRect(cx + 9, cy + 20, 5, 8);
    ctx.fillStyle = '#d4483b'; ctx.beginPath(); ctx.arc(cx, cy, 23, 0, 7); ctx.fill(); shade(ctx, '#b5584b', () => ctx.arc(cx + 10, cy + 8, 20, 0, 7));
    ctx.fillStyle = '#fbf6e8'; ctx.beginPath(); ctx.arc(cx, cy, 17, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2b2a33'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 11); ctx.moveTo(cx, cy); ctx.lineTo(cx + 8, cy + 3); ctx.stroke();
  },
  spear(ctx, hx, hy) {   // a guard's spear, held upright
    ctx.fillStyle = '#7f5f44'; ctx.fillRect(hx - 2.5, hy - 190, 5, 300);
    ctx.fillStyle = '#c9ced6'; poly(ctx, [[hx, hy - 232], [hx + 10, hy - 196], [hx, hy - 188], [hx - 10, hy - 196]]); ctx.fill();
    ctx.fillStyle = '#d4483b'; poly(ctx, [[hx - 2, hy - 188], [hx + 2, hy - 188], [hx + 10, hy - 168], [hx - 10, hy - 168]]); ctx.fill();
  },
  club(ctx, hx, hy, a) {   // a goblin's club, continuing the forearm
    along(ctx, hx, hy, a); ctx.fillStyle = '#8a6444'; poly(ctx, [[-4, -6], [4, -6], [9, 52], [-9, 52]]); ctx.fill(); ctx.beginPath(); ctx.arc(0, 52, 11, 0, 7); ctx.fill();
    ctx.fillStyle = '#6e4f36'; ctx.beginPath(); ctx.arc(4, 40, 3, 0, 7); ctx.arc(-3, 54, 3, 0, 7); ctx.fill(); ctx.restore();
  },
  skewer(ctx, hx, hy, a) {   // grilled pork on a bamboo stick
    along(ctx, hx, hy, a); ctx.fillStyle = '#d8c39a'; ctx.fillRect(-1.5, -8, 3, 66);
    ctx.fillStyle = '#8a4a2a'; for (let i = 0; i < 3; i++) { rr(ctx, -7, 16 + i * 14, 14, 12, 3); ctx.fill(); } ctx.fillStyle = 'rgba(255,220,160,.5)'; for (let i = 0; i < 3; i++) ctx.fillRect(-5, 18 + i * 14, 8, 2.5);
    ctx.restore();
  },
  phone(ctx, hx, hy, a, t) {   // a phone held up, its screen glowing
    ctx.save(); ctx.translate(hx + 2, hy - 14); ctx.rotate(-.1); rr(ctx, -10, -18, 20, 36, 4); ctx.fillStyle = '#1d1b22'; ctx.fill();
    rr(ctx, -8, -15, 16, 28, 2); ctx.fillStyle = `rgba(190,220,255,${.8 + .2 * Math.sin(t * 3)})`; ctx.fill(); ctx.restore();
  },
  cupnoodle(ctx, hx, hy) {   // an instant-noodle cup with steam
    ctx.save(); ctx.translate(hx + 2, hy - 22); ctx.fillStyle = '#f4f1ea'; poly(ctx, [[-15, -18], [15, -18], [11, 18], [-11, 18]]); ctx.fill();
    ctx.fillStyle = '#d4483b'; ctx.fillRect(-14, -6, 28, 9); ctx.fillStyle = '#e8e2d2'; ctx.fillRect(-16, -21, 32, 5);
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(-4, -34, 6, 0, 7); ctx.arc(4, -46, 7, 0, 7); ctx.fill(); ctx.restore();
  },
  talisman(ctx, hx, hy, a, t) {   // a cream cloth with a red yantra grid, hanging from the hand
    ctx.save(); ctx.translate(hx + 2, hy + 4); ctx.rotate(.06 * Math.sin(t * 2));
    poly(ctx, [[-26, 0], [26, 0], [24, 56], [0, 62], [-24, 56]]); ctx.fillStyle = '#f3ead8'; ctx.fill(); shade(ctx, '#e2d5bc', () => ctx.rect(8, 0, 30, 70));
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2; ctx.strokeRect(-18, 8, 36, 36); ctx.beginPath(); ctx.moveTo(-18, 26); ctx.lineTo(18, 26); ctx.moveTo(0, 8); ctx.lineTo(0, 44); ctx.moveTo(-18, 8); ctx.lineTo(18, 44); ctx.moveTo(18, 8); ctx.lineTo(-18, 44); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 26, 7, 0, 7); ctx.stroke(); ctx.restore();
  },
  jar(ctx, hx, hy) {   // a clay water jar held at the hip
    ctx.save(); ctx.translate(hx + 10, hy - 6); ctx.fillStyle = '#b5653b'; ctx.beginPath(); ctx.ellipse(0, 0, 30, 26, 0, 0, 7); ctx.fill();
    shade(ctx, '#984f2c', () => ctx.ellipse(12, 6, 26, 24, 0, 0, 7)); ctx.fillStyle = '#a65a33'; ctx.fillRect(-12, -36, 24, 14); ctx.fillStyle = '#7a3b22'; ctx.beginPath(); ctx.ellipse(0, -36, 13, 4, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,200,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 20, 3.6, 4.6); ctx.stroke(); ctx.restore();
  },
  cup(ctx, hx, hy) {   // a coconut-shell cup of water
    ctx.save(); ctx.translate(hx + 4, hy - 12); ctx.fillStyle = '#6e4a2e'; ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#9fd3f0'; ctx.beginPath(); ctx.ellipse(0, 0, 14, 4, 0, 0, 7); ctx.fill(); ctx.restore();
  },
  thorn(ctx, hx, hy, a) {   // a thorny jujube branch
    along(ctx, hx, hy, a); ctx.strokeStyle = '#6e5a3a'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(4, 70); ctx.stroke();
    ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { const y = 8 + i * 11, s = i % 2 ? 1 : -1; ctx.beginPath(); ctx.moveTo(2, y); ctx.lineTo(2 + s * 9, y - 5); ctx.stroke(); }
    ctx.fillStyle = '#7fae5a'; for (const [x, y] of [[-8, 20], [10, 38], [-6, 54]]) { ctx.beginPath(); ctx.ellipse(x, y, 6, 3, .5, 0, 7); ctx.fill(); }
    ctx.restore();
  },
  ladle(ctx, hx, hy, a) {   // Mom's ladle
    along(ctx, hx, hy, a); ctx.fillStyle = '#a9aeb6'; ctx.fillRect(-2.5, -10, 5, 58); ctx.beginPath(); ctx.ellipse(0, 58, 13, 9, 0, 0, 7); ctx.fill();
    shade(ctx, '#8c9099', () => ctx.rect(2, 48, 14, 20)); ctx.restore();
  },
};

// o: {kind, ph, P, dir, shirt, pants, hair, skin, emo, t, seed, look, tilt, prop, hairStyle, cape, tunic, apron, mouth, onHead, noShadow, hand}
export function person(ctx, x, y, sc, o) {
  const P = o.P || pose(o.kind, o.ph), skin = o.skin || C.skin, skinD = dk(skin, .86);
  const shirt = o.shirt || '#f4f1ea', pants = o.pants || C.navy, hairC = o.hair || '#2a2224';
  if (!o.noShadow) groundShadow(ctx, x, y, 58 * sc);
  const M0 = ctx.getTransform();
  ctx.save(); ctx.translate(x, y + P.bob * sc); ctx.scale(sc * (o.dir || 1), sc);
  ctx.translate(0, -150); ctx.rotate(P.lean); ctx.translate(0, 150);
  if (o.cape) {
    const sw = 6 * Math.sin((o.t || 0) * 2.3);
    ctx.beginPath(); ctx.moveTo(-26, -262); ctx.lineTo(30, -262); ctx.quadraticCurveTo(70, -120, 64 + sw, -6); ctx.lineTo(-84 + sw, -6); ctx.quadraticCurveTo(-60, -140, -26, -262); ctx.closePath();
    ctx.fillStyle = o.cape; ctx.fill(); shade(ctx, dk(o.cape, .75), () => ctx.rect(-90, -270, 50, 270));
    ctx.strokeStyle = dk(o.cape, .65); ctx.lineWidth = 2; for (const fx of [-50, -20]) { ctx.beginPath(); ctx.moveTo(fx + 20, -230); ctx.quadraticCurveTo(fx, -120, fx - 6 + sw * .5, -12); ctx.stroke(); }
  }
  // far limbs
  limb(ctx, -2, -244, P.ar[1], 58, P.ar[1] + P.el[1], 54, 14, dk(shirt), dk(skin), 8, dk(skin), 'arm');
  limb(ctx, -5, -150, P.l[1], 74, P.l[1] - P.k[1], 72, 20, dk(pants), dk(pants), 13, '#1d1b22', 'leg');
  // torso
  ctx.beginPath(); ctx.moveTo(-23, -262); ctx.lineTo(27, -262); ctx.quadraticCurveTo(30, -262, 29, -250); ctx.lineTo(25, -150); ctx.lineTo(-21, -150); ctx.lineTo(-25, -250); ctx.quadraticCurveTo(-26, -262, -23, -262); ctx.closePath();
  ctx.fillStyle = shirt; ctx.fill();
  shade(ctx, dk(shirt, .86), () => ctx.rect(-30, -270, 18, 130));
  ctx.strokeStyle = dk(shirt, .8); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(8, -230); ctx.quadraticCurveTo(14, -200, 6, -172); ctx.stroke();           // fold
  if (o.apron) {
    ctx.fillStyle = o.apron; poly(ctx, [[-14, -236], [20, -236], [24, -150], [28, -118], [-24, -118], [-18, -150]]); ctx.fill();
    shade(ctx, dk(o.apron, .9), () => ctx.rect(-30, -240, 12, 130));
    ctx.fillStyle = dk(o.apron, .88); rr(ctx, -6, -180, 24, 20, 4); ctx.fill();
    ctx.strokeStyle = dk(o.apron, .8); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-12, -236); ctx.lineTo(-4, -262); ctx.moveTo(18, -236); ctx.lineTo(10, -262); ctx.stroke();
  }
  if (o.tunic) { ctx.fillStyle = dk(shirt, .7); ctx.fillRect(-24, -168, 52, 10); poly(ctx, [[-21, -150], [25, -150], [30, -128], [-26, -128]]); ctx.fillStyle = shirt; ctx.fill(); shade(ctx, dk(shirt, .86), () => ctx.rect(-30, -150, 18, 30)); }
  else if (!o.apron) {
    rr(ctx, -23, -162, 50, 16, 6); ctx.fillStyle = pants; ctx.fill();
    rr(ctx, 4, -161, 12, 13, 3); ctx.fillStyle = '#c9a95e'; ctx.fill();
  }
  // collar
  ctx.fillStyle = dk(shirt, .78); poly(ctx, [[-8, -262], [3, -244], [14, -262]]); ctx.fill();
  ctx.fillStyle = lt(shirt, .18); poly(ctx, [[-10, -262], [2, -248], [-2, -262]]); ctx.fill(); poly(ctx, [[14, -262], [4, -248], [8, -262]]); ctx.fill();
  // near leg
  limb(ctx, 4, -150, P.l[0], 74, P.l[0] - P.k[0], 72, 21, pants, pants, 13, '#1d1b22', 'leg');
  // neck + head
  ctx.fillStyle = skin; ctx.fillRect(-2, -278, 13, 20);
  ctx.save(); ctx.translate(4, -302); ctx.rotate(P.head + (o.tilt || 0)); if (o.look) ctx.scale(-1, 1);
  ctx.beginPath(); ctx.arc(0, 0, 31, 0, 7); ctx.fillStyle = skin; ctx.fill();
  ctx.beginPath(); ctx.moveTo(8, 22); ctx.quadraticCurveTo(22, 30, 30, 16); ctx.lineTo(20, 6); ctx.closePath(); ctx.fill();          // chin
  // the face is ONE flat skin colour : never a second tone on it
  ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(-20, 3, 6, 8, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(120,60,45,.45)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(-20, 3, 3, -1.2, 1.4); ctx.stroke();   // ear
  hair(ctx, o.hairStyle, hairC);
  face(ctx, o.emo || 'neutral', o.t || 0, o.seed || 0, skin, o.mouth);
  if (o.onHead) o.onHead(ctx);
  ctx.restore();
  // near arm (+ held prop)
  const hand = limb(ctx, 5, -244, P.ar[0], 58, P.ar[0] + P.el[0], 54, 15, shirt, skin, 8.5, skin, 'arm');
  if (o.prop === 'slipper') slipper(ctx, hand[0] + 4, hand[1] - 4, .75, Math.PI - hand[2] + .3, o.glowProp);
  if (o.prop === 'receipt') { ctx.save(); ctx.translate(hand[0] + 6, hand[1] - 18); ctx.rotate(-.15); ctx.fillStyle = '#f7f5ef'; ctx.fillRect(-10, -26, 26, 40); ctx.fillStyle = '#bdb6a6'; for (let i = 0; i < 5; i++) ctx.fillRect(-6, -20 + i * 7, i === 4 ? 10 : 18, 2.5); ctx.restore(); }
  if (o.prop && PROPS[o.prop]) PROPS[o.prop](ctx, hand[0], hand[1], hand[2], o.t || 0);
  // the fingers close over whatever is held, so the item sits in the hand instead of floating in front of it
  if (o.prop) { ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(hand[0] + 3, hand[1], 7.5, 6.5, 0, 0, 7); ctx.fill(); ctx.fillStyle = skinD; ctx.beginPath(); ctx.ellipse(hand[0] + 6, hand[1] + 2, 3.5, 4, 0, 0, 7); ctx.fill(); }
  // where the hand ended up, in the caller's coordinates (for throws that leave the hand)
  if (o.hand) { const p = M0.inverse().multiply(ctx.getTransform()).transformPoint(new DOMPoint(hand[0], hand[1])); o.hand.x = p.x; o.hand.y = p.y; }
  ctx.restore();
  return [x, y + (P.bob - 340) * sc];
}

export function slipper(ctx, x, y, s, rot, glow) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (glow) { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 70); g.addColorStop(0, `rgba(${glow},.7)`); g.addColorStop(1, `rgba(${glow},0)`); ctx.fillStyle = g; ctx.fillRect(-70, -70, 140, 140); }
  rr(ctx, -15, -32, 30, 64, 14); ctx.fillStyle = '#5b8fb0'; ctx.fill();
  shade(ctx, '#4a7896', () => ctx.rect(4, -40, 20, 80));
  rr(ctx, -12, -28, 24, 56, 11); ctx.fillStyle = '#eef0ea'; ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.06)'; for (let i = 0; i < 4; i++) ctx.fillRect(-8, -18 + i * 10, 16, 3);
  ctx.strokeStyle = '#3f6f8e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-11, 2); ctx.lineTo(0, -20); ctx.lineTo(11, 2); ctx.stroke();
  ctx.restore();
}

// a chicken, a little more detailed: wattle, tail feathers, wing shade
export function chicken(ctx, x, y, s, dir, ph, run = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  groundShadow(ctx, 0, 0, 34, .18);
  const hop = run ? -Math.abs(Math.sin(ph)) * 16 : 0; ctx.translate(0, hop);
  ctx.strokeStyle = '#d98a3a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const k of [-1, 1]) { const a = run ? Math.sin(ph + k) * .6 : 0; ctx.beginPath(); ctx.moveTo(k * 6, -22); ctx.lineTo(k * 6 + Math.sin(a) * 20, -2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(k * 6 + Math.sin(a) * 20, -2); ctx.lineTo(k * 6 + Math.sin(a) * 20 + 8, -1); ctx.stroke(); }
  ctx.fillStyle = '#f5f1e6'; poly(ctx, [[-30, -52], [-50, -76], [-44, -58], [-54, -64], [-38, -42]]); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -44, 34, 26, -.15, 0, 7); ctx.fill();
  shade(ctx, '#ddd6c4', () => ctx.ellipse(-8, -34, 30, 18, -.15, 0, 7));
  const fl = run ? Math.sin(ph * 3) * .7 : 0;
  ctx.save(); ctx.translate(-4, -46); ctx.rotate(-.3 - fl); ctx.fillStyle = '#e4ddcb'; ctx.beginPath(); ctx.ellipse(0, 0, 19, 11, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#cfc6b2'; ctx.lineWidth = 1.5; for (const d of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(-12, d); ctx.lineTo(12, d * .6); ctx.stroke(); } ctx.restore();
  ctx.fillStyle = '#f5f1e6'; ctx.beginPath(); ctx.arc(24, -66, 14, 0, 7); ctx.fill();
  ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(20, -82, 6, 0, 7); ctx.arc(26, -84, 6, 0, 7); ctx.arc(32, -80, 5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(31, -55, 4, 7, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#e9a23b'; poly(ctx, [[36, -71], [48, -66], [36, -61]]); ctx.fill();
  ctx.fillStyle = '#231f24'; ctx.beginPath(); ctx.arc(28, -69, 2.8, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(29, -70, .9, 0, 7); ctx.fill();
  ctx.restore();
}
