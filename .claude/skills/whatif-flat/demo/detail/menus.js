// What-If Flat menu kit: many kinds of menu, each in several skins, so a film never reuses the same box.
// (The first films all used one window with rows; the user asked for variety.)
//
//   Menus (what the box is):  statusCard · inventoryGrid · skillTree · miniMap · questLog · chatThread · timeline
//                             compareCards · radarChart · countdownRing · choiceCards · calloutDiagram · rankBoard
//                             achievement · tip
//   Skins (how it looks):     SKIN.holo (blue System HUD) · SKIN.parch (old scroll) · SKIN.phone (OS / chat)
//                             SKIN.retro (green terminal) · SKIN.cream (the style's info card, red bar)
//   Pictograms:               pict(c, name, x, y, size, col, cutCol): flat icons for every menu and for explaining things
//
// Every menu has one signature:  menu(c, t, t0, t1, cfg, cy, skin)
//   t = scene time, [t0, t1] = when it is on screen, cy = vertical centre, skin = one of SKIN.*
//   Times inside cfg (a row's `t`) are seconds AFTER t0. Each skin opens its own way (holo: scan-line unfold, parch: unroll,
//   phone: slide up, retro: stepped flicker, cream: pop). Text is registered with reg() for readcheck.
// Pick the menu for what the story needs and the skin for the world it is in (rules in STYLE.md §15); never the same
// menu + skin twice in a row. Panels are 940 px wide by default and sit between y 150 and y 1250 (above the subtitle band).
import { W, H, C, seg, eo, back, clamp, lerp, rr, poly, font, reg, regPanel, mulberry, glow } from './engine.js';

export const SKIN = {
  holo:  { shape: 'chamfer', body: 'rgba(7,18,40,.93)', head: 'rgba(16,44,86,.96)', edge: '#4fb3ff', glow: 'rgba(79,179,255,.7)', text: '#e6f2ff', dim: '#8fb3d9', acc: '#7fe0ff', onAcc: '#06142c', good: '#6ef2a8', bad: '#ff5a5a', gold: '#ffd27a', slot: 'rgba(127,224,255,.09)', bub: 'rgba(127,224,255,.14)' },
  parch: { shape: 'scroll', body: '#efe0bd', head: '#d6bd86', edge: '#6b4a2b', glow: 'rgba(0,0,0,.35)', text: '#3a2a18', dim: '#8a7452', acc: '#a23b2a', onAcc: '#fff3dc', good: '#4a7a3a', bad: '#a23b2a', gold: '#b8892a', slot: 'rgba(107,74,43,.12)', bub: 'rgba(107,74,43,.16)' },
  phone: { shape: 'round', body: '#ffffff', head: '#f1f3f8', edge: '#d3d9e4', glow: 'rgba(20,30,60,.35)', text: '#1c2230', dim: '#7b8496', acc: '#2f7bff', onAcc: '#ffffff', good: '#27b36a', bad: '#e5484d', gold: '#f5a623', slot: 'rgba(47,123,255,.08)', bub: '#eef1f7' },
  retro: { shape: 'block', body: '#06140c', head: '#0b2a18', edge: '#3dff7a', glow: 'rgba(61,255,122,.55)', text: '#b9ffd0', dim: '#4ea36b', acc: '#3dff7a', onAcc: '#04120a', good: '#3dff7a', bad: '#ff5252', gold: '#ffd23d', slot: 'rgba(61,255,122,.09)', bub: 'rgba(61,255,122,.12)' },
  cream: { shape: 'card', body: '#f4ecd8', head: '#efe4c8', edge: '#c9b99a', glow: 'rgba(0,0,0,.3)', text: '#2b2418', dim: '#8a7f6c', acc: '#c0392b', onAcc: '#ffffff', good: '#3f8f4f', bad: '#c0392b', gold: '#d08a1e', slot: 'rgba(0,0,0,.06)', bub: 'rgba(0,0,0,.08)' },
};

// (men-1) SKIN.paper: a printed document: warm white paper, ink, one official blue, a red stamp. Not a game window (STYLE §15.1).
SKIN.paper = { shape: 'card', body: '#fbf8f0', head: '#f1ebdc', edge: '#cfc6b0', glow: 'rgba(0,0,0,.3)', text: '#23201a', dim: '#7d7562', acc: '#2f6fb0', onAcc: '#ffffff', good: '#2f8f5a', bad: '#c0392b', gold: '#d08a1e', slot: 'rgba(0,0,0,.05)', bub: '#efe9da' };

// ---------------------------------------------------------------- pictograms
// Flat icons in a unit box (centre x, y; size = the box's width). col = the body, cut = the colour of cut-outs (the panel's body colour).
export function pict(c, name, x, y, s, col = '#fff', cut = 'rgba(0,0,0,.4)') {
  c.save(); c.translate(x, y); c.scale(s / 2, s / 2); c.fillStyle = col; c.strokeStyle = col; c.lineWidth = .16; c.lineCap = 'round'; c.lineJoin = 'round';
  const P = pts => { poly(c, pts); c.fill(); }, circ = (px, py, r) => { c.beginPath(); c.arc(px, py, r, 0, 7); c.fill(); }, cutc = (px, py, r) => { c.fillStyle = cut; circ(px, py, r); c.fillStyle = col; };
  switch (name) {
    case 'house': P([[-1, -.05], [0, -.92], [1, -.05]]); c.fillRect(-.7, -.05, 1.4, .88); c.fillStyle = cut; c.fillRect(-.16, .2, .32, .63); c.fillRect(.32, .1, .26, .24); break;
    case 'thorn': c.beginPath(); c.moveTo(-.85, .75); c.quadraticCurveTo(-.1, .2, .8, -.75); c.stroke(); for (const [px, py, dx, dy] of [[-.5, .5, .25, .45], [-.1, .28, -.25, -.4], [.25, -.05, .3, .4], [.55, -.4, -.2, -.45]]) { c.lineWidth = .1; c.beginPath(); c.moveTo(px, py); c.lineTo(px + dx, py + dy); c.stroke(); } break;
    case 'cup': c.beginPath(); c.arc(0, -.15, .8, 0, Math.PI); c.fill(); c.fillStyle = cut; c.beginPath(); c.ellipse(0, -.15, .8, .2, 0, 0, 7); c.fill(); c.fillStyle = col; c.fillRect(-.3, .7, .6, .12); break;
    case 'water': case 'drop': c.beginPath(); c.moveTo(0, -.9); c.bezierCurveTo(.7, -.1, .75, .25, .5, .55); c.bezierCurveTo(.25, .9, -.25, .9, -.5, .55); c.bezierCurveTo(-.75, .25, -.7, -.1, 0, -.9); c.fill(); cutc(-.2, .3, .12); break;
    case 'moon': c.beginPath(); c.arc(0, 0, .85, Math.PI * .35, Math.PI * 1.65); c.arc(.42, 0, .66, Math.PI * 1.52, Math.PI * .48, true); c.closePath(); c.fill(); break;
    case 'sun': circ(0, 0, .42); c.lineWidth = .14; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(Math.cos(a) * .62, Math.sin(a) * .62); c.lineTo(Math.cos(a) * .92, Math.sin(a) * .92); c.stroke(); } break;
    case 'clock': c.lineWidth = .14; c.beginPath(); c.arc(0, 0, .8, 0, 7); c.stroke(); c.beginPath(); c.moveTo(0, -.5); c.lineTo(0, 0); c.lineTo(.35, .2); c.stroke(); break;
    case 'ghost': circ(0, -.2, .52); P([[-.58, -.15], [.58, -.15], [.7, .95], [.3, .62], [0, .98], [-.3, .62], [-.7, .95]]); cutc(-.2, -.18, .1); cutc(.2, -.18, .1); break;
    case 'skull': circ(0, -.15, .7); rr(c, -.4, .3, .8, .52, .12); c.fill(); cutc(-.27, -.1, .2); cutc(.27, -.1, .2); c.fillStyle = cut; P([[0, .08], [-.1, .28], [.1, .28]]); c.fillStyle = col; break;
    case 'shield': P([[-.8, -.82], [.8, -.82], [.8, .1], [0, .98], [-.8, .1]]); c.strokeStyle = cut; c.lineWidth = .1; c.beginPath(); c.moveTo(0, -.55); c.lineTo(0, .6); c.moveTo(-.5, -.1); c.lineTo(.5, -.1); c.stroke(); break;
    case 'heart': c.beginPath(); c.moveTo(0, .85); c.bezierCurveTo(-1.1, .1, -.7, -.85, 0, -.3); c.bezierCurveTo(.7, -.85, 1.1, .1, 0, .85); c.fill(); break;
    case 'key': c.lineWidth = .2; c.beginPath(); c.arc(-.45, -.1, .36, 0, 7); c.stroke(); c.beginPath(); c.moveTo(-.1, .05); c.lineTo(.85, .75); c.moveTo(.45, .45); c.lineTo(.3, .72); c.moveTo(.7, .62); c.lineTo(.55, .88); c.stroke(); break;
    case 'scroll': rr(c, -.6, -.7, 1.2, 1.4, .08); c.fill(); rr(c, -.78, -.82, 1.56, .3, .15); c.fill(); rr(c, -.78, .52, 1.56, .3, .15); c.fill(); c.fillStyle = cut; c.fillRect(-.38, -.3, .76, .08); c.fillRect(-.38, -.05, .76, .08); c.fillRect(-.38, .2, .5, .08); break;
    case 'map': P([[-.95, -.6], [-.32, -.8], [.32, -.6], [.95, -.8], [.95, .6], [.32, .8], [-.32, .6], [-.95, .8]]); c.strokeStyle = cut; c.lineWidth = .08; c.beginPath(); c.moveTo(-.32, -.8); c.lineTo(-.32, .6); c.moveTo(.32, -.6); c.lineTo(.32, .8); c.stroke(); break;
    case 'pin': c.beginPath(); c.moveTo(0, .95); c.bezierCurveTo(-.9, -.1, -.7, -.9, 0, -.9); c.bezierCurveTo(.7, -.9, .9, -.1, 0, .95); c.fill(); cutc(0, -.25, .28); break;
    case 'flame': c.beginPath(); c.moveTo(0, -.95); c.bezierCurveTo(.2, -.4, .8, -.15, .7, .4); c.bezierCurveTo(.6, .85, -.6, .85, -.7, .35); c.bezierCurveTo(-.75, -.1, -.3, -.2, 0, -.95); c.fill(); c.fillStyle = cut; c.beginPath(); c.ellipse(0, .45, .26, .32, 0, 0, 7); c.fill(); break;
    case 'eye': c.beginPath(); c.moveTo(-.95, 0); c.quadraticCurveTo(0, -.9, .95, 0); c.quadraticCurveTo(0, .9, -.95, 0); c.fill(); cutc(0, 0, .3); c.fillStyle = col; circ(0, 0, .14); break;
    case 'star': P(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? .4 : .95, a = -Math.PI / 2 + i * Math.PI / 5; return [Math.cos(a) * r, Math.sin(a) * r]; })); break;
    case 'lock': rr(c, -.6, -.05, 1.2, .9, .12); c.fill(); c.lineWidth = .17; c.beginPath(); c.arc(0, -.12, .36, Math.PI, 0); c.stroke(); cutc(0, .38, .13); break;
    case 'bolt': P([[.15, -.95], [-.65, .1], [-.05, .1], [-.2, .95], [.7, -.15], [.08, -.15]]); break;
    case 'bag': rr(c, -.7, -.3, 1.4, 1.2, .26); c.fill(); c.lineWidth = .14; c.beginPath(); c.arc(0, -.3, .38, Math.PI, 0); c.stroke(); c.fillStyle = cut; c.fillRect(-.7, .1, 1.4, .08); break;
    case 'sword': P([[-.08, -.95], [.08, -.95], [.12, .3], [-.12, .3]]); c.fillRect(-.45, .28, .9, .14); c.fillRect(-.07, .4, .14, .5); break;
    case 'book': P([[-.95, -.55], [-.05, -.35], [-.05, .8], [-.95, .6]]); P([[.95, -.55], [.05, -.35], [.05, .8], [.95, .6]]); break;
    case 'person': circ(0, -.5, .32); c.beginPath(); c.arc(0, .75, .75, Math.PI, 0); c.fill(); break;
    case 'warn': P([[0, -.9], [.95, .75], [-.95, .75]]); c.fillStyle = cut; c.fillRect(-.07, -.3, .14, .5); circ(0, .45, .09); break;
    case 'check': c.lineWidth = .24; c.beginPath(); c.moveTo(-.7, 0); c.lineTo(-.2, .55); c.lineTo(.75, -.55); c.stroke(); break;
    case 'cross': c.lineWidth = .24; c.beginPath(); c.moveTo(-.6, -.6); c.lineTo(.6, .6); c.moveTo(.6, -.6); c.lineTo(-.6, .6); c.stroke(); break;
    case 'chest': rr(c, -.85, -.1, 1.7, .9, .1); c.fill(); c.beginPath(); c.arc(0, -.1, .85, Math.PI, 0); c.fill(); c.fillStyle = cut; c.fillRect(-.85, -.12, 1.7, .1); c.fillRect(-.1, .0, .2, .3); break;
    case 'coin': circ(0, 0, .85); c.strokeStyle = cut; c.lineWidth = .1; c.beginPath(); c.arc(0, 0, .6, 0, 7); c.stroke(); break;
    case 'cloth': P([[-.7, -.85], [.7, -.85], [.65, .6], [0, .95], [-.65, .6]]); c.strokeStyle = cut; c.lineWidth = .08; c.strokeRect(-.4, -.55, .8, .8); c.beginPath(); c.moveTo(-.4, -.15); c.lineTo(.4, -.15); c.moveTo(0, -.55); c.lineTo(0, .25); c.stroke(); break;
    default: circ(0, 0, .6);
  }
  c.restore();
}

// ---------------------------------------------------------------- shared parts
const rv = (u, a, d = .25) => seg(u, a, a + d);
const slideIn = (c, a, dx = 22) => { c.globalAlpha *= a; c.translate((1 - eo(a)) * dx, 0); };
// text: draws and registers it; o = { size, wt, col, al, maxW } (maxW shrinks the font to fit)
function T0(c, S, str, x, y, o = {}) {
  let size = o.size || 36; const wt = o.wt || 400; c.font = font(wt, size); let wd = c.measureText(str).width;
  if (o.maxW && wd > o.maxW) { size = Math.max(20, Math.floor(size * o.maxW / wd)); c.font = font(wt, size); wd = c.measureText(str).width; }
  c.fillStyle = o.col || S.text; c.textAlign = o.al || 'left'; c.textBaseline = 'middle'; c.fillText(str, x, y + 2);
  // readcheck boxes go through the current transform (menus slide, scale and sit in translated groups); a rolling number registers a stable text
  const x0 = o.al === 'center' ? x - wd / 2 : o.al === 'right' ? x - wd : x, M = c.getTransform(), p = M.transformPoint(new DOMPoint(x0, y - size * .7)), q = M.transformPoint(new DOMPoint(x0 + wd, y + size * .7));
  const rt = o.regText ?? str; reg('m-' + rt, rt, Math.min(p.x, q.x), Math.min(p.y, q.y), Math.max(p.x, q.x), Math.max(p.y, q.y)); c.textAlign = 'left';
}
function shapePath(c, S, x, y, w, h, k = 22) {
  if (S.shape === 'chamfer') poly(c, [[x + k, y], [x + w - k, y], [x + w, y + k], [x + w, y + h - k], [x + w - k, y + h], [x + k, y + h], [x, y + h - k], [x, y + k]]);
  else if (S.shape === 'block') { c.beginPath(); c.rect(x, y, w, h); }
  else if (S.shape === 'round') rr(c, x, y, w, h, 40);
  else rr(c, x, y, w, h, S.shape === 'scroll' ? 10 : 18);
}
function panel(c, S, x, y, w, h) {
  const soft = S.shape === 'round' || S.shape === 'scroll' || S.shape === 'card';
  c.save(); c.shadowColor = S.glow; c.shadowBlur = soft ? 38 : 28; c.shadowOffsetY = soft ? 16 : 0; shapePath(c, S, x, y, w, h); c.fillStyle = S.body; c.fill(); c.restore();
  shapePath(c, S, x, y, w, h); c.lineWidth = S.shape === 'round' ? 2 : 3.5; c.strokeStyle = S.edge; c.stroke();
  if (S.shape === 'chamfer') {
    shapePath(c, S, x + 10, y + 10, w - 20, h - 20, 16); c.lineWidth = 1.5; c.strokeStyle = 'rgba(127,224,255,.3)'; c.stroke();
    c.strokeStyle = S.edge; c.lineWidth = 6; c.lineCap = 'square';
    for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { c.beginPath(); c.moveTo(cx + sx * 4, cy + sy * 46); c.lineTo(cx + sx * 4, cy + sy * 22); c.lineTo(cx + sx * 22, cy + sy * 4); c.lineTo(cx + sx * 46, cy + sy * 4); c.stroke(); }
    c.save(); shapePath(c, S, x, y, w, h); c.clip(); c.fillStyle = 'rgba(127,224,255,.035)'; for (let yy = y; yy < y + h; yy += 5) c.fillRect(x, yy, w, 2); c.restore();
  } else if (S.shape === 'block') {
    c.save(); c.globalAlpha *= .5; c.lineWidth = 2; c.strokeStyle = S.edge; c.strokeRect(x + 9, y + 9, w - 18, h - 18); c.restore();
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = 'rgba(61,255,122,.05)'; for (let yy = y; yy < y + h; yy += 4) c.fillRect(x, yy, w, 1.5); c.restore();
    c.fillStyle = S.acc; for (const [px, py] of [[x, y], [x + w - 12, y], [x, y + h - 12], [x + w - 12, y + h - 12]]) c.fillRect(px, py, 12, 12);
  } else if (S.shape === 'scroll') {
    c.save(); shapePath(c, S, x, y, w, h); c.clip(); c.fillStyle = 'rgba(107,74,43,.08)'; const r = mulberry(11); for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(x + r() * w, y + r() * h, 10 + r() * 34, 0, 7); c.fill(); } c.restore();
    for (const ry of [y - 24, y + h - 12]) { rr(c, x - 20, ry, w + 40, 36, 18); c.fillStyle = S.head; c.fill(); c.lineWidth = 3; c.strokeStyle = S.edge; c.stroke(); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x - 4, ry + 7, w + 8, 6); }
  } else if (S.shape === 'card') { c.save(); shapePath(c, S, x, y, w, h); c.clip(); c.fillStyle = S.acc; c.fillRect(x, y, 8, h); c.restore(); }
}
// the title area; returns the y where the content starts
function head(c, S, t, x, y, w, cfg) {
  const { title, en, icon = 'star' } = cfg;
  if (S.shape === 'chamfer') {
    shapePath(c, S, x + 18, y + 18, w - 36, 80, 14); c.fillStyle = S.head; c.fill();
    poly(c, Array.from({ length: 6 }, (_, i) => [x + 66 + Math.cos(i * Math.PI / 3) * 26, y + 58 + Math.sin(i * Math.PI / 3) * 26])); c.fillStyle = S.acc; c.fill(); pict(c, icon, x + 66, y + 58, 28, S.onAcc, S.acc);
    c.font = font(600, 22); const ew = en ? c.measureText(en).width : 0;   // the title shrinks so it never touches the English label
    T0(c, S, title, x + 108, y + 58, { size: 44, wt: 700, maxW: w - 108 - 44 - (en ? ew + 36 : 0) }); if (en) T0(c, S, en, x + w - 44, y + 60, { size: 22, wt: 600, col: S.acc, al: 'right' }); return y + 118;
  }
  if (S.shape === 'scroll') {
    c.fillStyle = S.acc; c.beginPath(); c.arc(x + 76, y + 62, 32, 0, 7); c.fill(); pict(c, icon, x + 76, y + 62, 34, S.onAcc, S.acc);
    T0(c, S, title, x + w / 2 + 20, y + 56, { size: 50, wt: 700, al: 'center' }); if (en) T0(c, S, en, x + w / 2 + 20, y + 98, { size: 22, wt: 600, col: S.dim, al: 'center' });
    c.strokeStyle = S.edge; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 50, y + 128); c.lineTo(x + w - 50, y + 128); c.stroke(); c.fillStyle = S.edge; poly(c, [[x + w / 2, y + 120], [x + w / 2 + 9, y + 128], [x + w / 2, y + 136], [x + w / 2 - 9, y + 128]]); c.fill(); return y + 150;
  }
  if (S.shape === 'round') {
    rr(c, x, y, w, 112, [40, 40, 0, 0]); c.fillStyle = S.head; c.fill();
    c.fillStyle = S.acc; c.beginPath(); c.arc(x + 70, y + 56, 30, 0, 7); c.fill(); pict(c, icon, x + 70, y + 56, 32, S.onAcc, S.acc);
    T0(c, S, title, x + 118, y + 42, { size: 42, wt: 700 }); if (en) T0(c, S, en, x + 118, y + 82, { size: 24, col: S.dim });
    c.fillStyle = S.dim; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + w - 70 + i * 22, y + 56, 6, 0, 7); c.fill(); } return y + 128;
  }
  if (S.shape === 'block') {
    c.fillStyle = S.head; c.fillRect(x + 12, y + 12, w - 24, 76); c.font = font(600, 22); const ew2 = en ? c.measureText(en).width : 0; T0(c, S, '> ' + title, x + 36, y + 50, { size: 42, wt: 700, col: S.acc, maxW: w - 72 - 40 - (en ? ew2 + 30 : 0) });
    c.font = font(700, 42); const tw = c.measureText('> ' + title).width; if (Math.sin(t * 6) > 0) { c.fillStyle = S.acc; c.fillRect(x + 36 + tw + 10, y + 30, 22, 38); }
    if (en) T0(c, S, en, x + w - 36, y + 52, { size: 22, wt: 600, col: S.dim, al: 'right' }); return y + 112;
  }
  c.fillStyle = S.acc; c.beginPath(); c.arc(x + 74, y + 74, 32, 0, 7); c.fill(); pict(c, icon, x + 74, y + 74, 34, S.onAcc, S.acc);
  T0(c, S, title, x + 124, y + 62, { size: 48, wt: 600 }); if (en) T0(c, S, en, x + 126, y + 106, { size: 22, wt: 600, col: S.dim });
  c.fillStyle = S.edge; c.fillRect(x + 44, y + 138, w - 88, 2); return y + 158;
}
function openAnim(S, t, t0, t1) {
  if (t < t0 || t > t1) return null;
  const u = seg(t, t0, t0 + .4), d = seg(t, t1 - .22, t1), o = { a: 1, k: 1, sy: 1, dy: 0, line: 0 };
  if (S.shape === 'chamfer') { const a = seg(t, t0, t0 + .12), b = seg(t, t0 + .1, t0 + .34); o.line = a * (1 - d); o.sy = Math.max(.015, eo(b) * (1 - eo(d))); o.a = Math.min(1, a * 2) * (t - t0 < .5 && Math.sin((t - t0) * 90) < .2 ? .55 : 1) * (1 - d * .5); }
  else if (S.shape === 'scroll') { o.sy = Math.max(.05, eo(u) * (1 - eo(d))); o.a = Math.min(1, u * 3) * (1 - d); }
  else if (S.shape === 'round') { o.dy = (1 - eo(u)) * 170 + d * 130; o.a = Math.min(1, u * 2.5) * (1 - d); }
  else if (S.shape === 'block') { o.a = Math.max(.001, Math.floor(seg(t, t0, t0 + .3) * 5) / 5 * (1 - d)); }
  else { o.k = .85 + .15 * back(u, 2.2); o.a = Math.min(eo(u * 1.4), 1 - d); }
  return o;
}
// the frame every menu shares: opens in its skin's way, draws panel + title, then calls body(c, S, t, x, y, w, h, u) for the content area
function shell(c, S, t, t0, t1, cfg, cy, body) {
  const o = openAnim(S, t, t0, t1); if (!o) return;
  const w = cfg.w || 940, h = cfg.h, x = (W - w) / 2, y = cy - h / 2;
  c.save(); c.globalAlpha *= o.a;
  if (S.shape === 'chamfer' && o.sy < .99) { c.fillStyle = S.acc; c.fillRect(x - 20 + (1 - o.line) * w / 2, cy - 2, (w + 40) * o.line, 4); }
  c.translate(W / 2, cy + o.dy); c.scale(o.k, o.k * o.sy); c.translate(-W / 2, -cy);
  panel(c, S, x, y, w, h); { const M = c.getTransform(), p = M.transformPoint(new DOMPoint(x, y)), q = M.transformPoint(new DOMPoint(x + w, y + h)); if (t - t0 > .7 && t1 - t > .3) regPanel('p-' + cfg.title, Math.min(p.x, q.x), Math.min(p.y, q.y), Math.max(p.x, q.x), Math.max(p.y, q.y)); }
  const top = head(c, S, t, x, y, w, cfg);
  c.save(); body(c, S, t, x + 40, top + 8, w - 80, y + h - top - 8 - 34, t - t0); c.restore();
  c.restore();
}
function chip(c, S, str, x, y, o = {}) {   // a rounded label; returns its width
  c.font = font(o.wt || 600, o.size || 28); const w = c.measureText(str).width + (o.pad || 36), h = o.h || 50;
  rr(c, x, y - h / 2, w, h, h / 2); if (o.fill === false) { c.lineWidth = 2; c.strokeStyle = o.edge || S.edge; c.stroke(); } else { c.fillStyle = o.fill || S.acc; c.fill(); }
  T0(c, S, str, x + w / 2, y, { size: o.size || 28, wt: o.wt || 600, col: o.col || S.onAcc, al: 'center' }); return w;
}
function meter(c, S, x, y, w, v, max, col, h = 18) { rr(c, x, y, w, h, h / 2); c.fillStyle = S.slot; c.fill(); if (v > 0) { rr(c, x, y, Math.max(h, w * clamp(v / max, 0, 1)), h, h / 2); c.fillStyle = col || S.acc; c.fill(); } }
const cutOf = S => S.shape === 'chamfer' ? '#0a1a34' : S.body;
// how tall each skin's title area is (head() returns it); panel heights are this plus the content
const HEAD = { chamfer: 118, scroll: 150, round: 128, block: 112, card: 158 };

// ---------------------------------------------------------------- menus
// statusCard: who someone is. cfg { name, role, level, portrait(c, x, y, w, h, t), bars: [{label, v, max, col}] (≤ 2), stats: [{k, v}] (≤ 6), tags: [{p, text}] }
export function statusCard(c, t, t0, t1, cfg, cy = 760, S = SKIN.holo) {
  shell(c, S, t, t0, t1, { h: HEAD[S.shape] + 600, title: 'สถานะ', en: 'STATUS', icon: 'person', ...cfg }, cy, (c, S, t, x, y, w, h, u) => {
    const pw = 230, py = y + 4, x1 = x + pw + 34, w1 = w - pw - 34;
    rr(c, x, py, pw, pw, 22); c.fillStyle = S.slot; c.fill(); c.lineWidth = 3; c.strokeStyle = S.edge; c.stroke();
    if (cfg.portrait) { c.save(); rr(c, x, py, pw, pw, 22); c.clip(); cfg.portrait(c, x, py, pw, pw, t); c.restore(); }
    T0(c, S, cfg.name, x1, py + 30, { size: 52, wt: 700, maxW: w1 - 150 }); T0(c, S, cfg.role || '', x1, py + 80, { size: 28, col: S.dim, maxW: w1 });
    if (cfg.level != null) { const lv = 'LV ' + cfg.level; c.font = font(700, 30); const lw = c.measureText(lv).width + 32; rr(c, x + w - lw, py + 6, lw, 46, 12); c.fillStyle = S.acc; c.fill(); T0(c, S, lv, x + w - lw / 2, py + 29, { size: 30, wt: 700, col: S.onAcc, al: 'center' }); }
    (cfg.bars || []).slice(0, 2).forEach((b, i) => { const a = rv(u, .3 + i * .15), by = py + 118 + i * 58; if (a <= 0) return; c.save(); slideIn(c, a);
      T0(c, S, b.label, x1, by, { size: 26, col: S.dim }); const val = Math.round(lerp(0, b.v, eo(rv(u, .4 + i * .15, .7)))), vt = `${val}/${b.max}`;   // the rolling number is drawn, the final value is what readcheck sees
      c.font = font(600, 26); c.fillStyle = S.text; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(vt, x1 + w1, by + 2); c.textAlign = 'left'; reg('m-bar' + i, `${b.v}/${b.max}`, x1 + w1 - 90, by - 18, x1 + w1, by + 18); meter(c, S, x1, by + 18, w1, val, b.max, b.col, 16); c.restore(); });
    const cols = 3, gap = 18, cw = (w - gap * (cols - 1)) / cols, sy = py + pw + 28;
    (cfg.stats || []).forEach((s, i) => { const a = rv(u, .5 + i * .08), cx = x + (i % cols) * (cw + gap), cyy = sy + Math.floor(i / cols) * 104; if (a <= 0) return; c.save(); slideIn(c, a, 0); c.translate(0, (1 - eo(a)) * 14);
      rr(c, cx, cyy, cw, 90, 16); c.fillStyle = S.slot; c.fill(); T0(c, S, s.k, cx + 18, cyy + 24, { size: 24, col: S.dim, maxW: cw - 30 });
      const num = typeof s.v === 'number' ? String(Math.round(lerp(0, s.v, eo(rv(u, .55 + i * .08, .6))))) : s.v; T0(c, S, num, cx + 18, cyy + 62, { size: 44, wt: 700, col: s.col || S.acc, regText: String(s.v) }); c.restore(); });
    let tx = x; const ty = sy + 2 * 104 + 22; (cfg.tags || []).forEach((g, i) => { const a = rv(u, 1.0 + i * .1); if (a <= 0) return; c.save(); c.globalAlpha *= a; c.font = font(600, 26); const tw = c.measureText(g.text).width + 76;
      rr(c, tx, ty, tw, 52, 26); c.lineWidth = 2; c.strokeStyle = g.col || S.edge; c.stroke(); pict(c, g.p, tx + 32, ty + 26, 28, g.col || S.acc, cutOf(S)); T0(c, S, g.text, tx + 54, ty + 26, { size: 26, wt: 600 }); tx += tw + 12; c.restore(); });
  });
}

// inventoryGrid: what someone carries. cfg { cols (4), slots: [{p, name, desc, n, col, isNew}], sel(t) → slot index }
export function inventoryGrid(c, t, t0, t1, cfg, cy = 760, S = SKIN.parch) {
  const cols = cfg.cols || 4, gap = 18, sz = (860 - gap * (cols - 1)) / cols, rows = Math.ceil(cfg.slots.length / cols);
  shell(c, S, t, t0, t1, { h: HEAD[S.shape] + rows * (sz + gap) + 150, title: 'สิ่งของ', en: 'INVENTORY', icon: 'bag', ...cfg }, cy, (c, S, t, x, y, w, h, u) => {
    const sel = cfg.sel ? cfg.sel(t) : -1;
    cfg.slots.forEach((s, i) => { const cx = x + (i % cols) * (sz + gap), cyy = y + Math.floor(i / cols) * (sz + gap), a = rv(u, .15 + i * .05, .22); if (a <= 0) return;
      c.save(); c.globalAlpha *= a; const k = .8 + .2 * back(a, 2); c.translate(cx + sz / 2, cyy + sz / 2); c.scale(k, k); c.translate(-(cx + sz / 2), -(cyy + sz / 2));
      if (i === sel) { c.shadowColor = S.acc; c.shadowBlur = 20; } rr(c, cx, cyy, sz, sz, 18); c.fillStyle = S.slot; c.fill(); c.shadowBlur = 0; c.lineWidth = i === sel ? 5 : 2; c.strokeStyle = i === sel ? S.acc : S.edge; c.stroke();
      if (s.p) pict(c, s.p, cx + sz / 2, cyy + sz / 2 - 6, sz * .5, s.col || S.acc, cutOf(S));
      if (s.n > 1) { c.font = font(700, 26); const nw = c.measureText('×' + s.n).width + 18; rr(c, cx + sz - nw - 8, cyy + sz - 40, nw, 32, 10); c.fillStyle = S.acc; c.fill(); T0(c, S, '×' + s.n, cx + sz - nw / 2 - 8, cyy + sz - 24, { size: 26, wt: 700, col: S.onAcc, al: 'center' }); }
      if (s.isNew) { c.fillStyle = S.bad; c.beginPath(); c.arc(cx + sz - 16, cyy + 16, 9, 0, 7); c.fill(); }
      c.restore(); });
    const dy = y + rows * (sz + gap) + 4, s = cfg.slots[sel]; rr(c, x, dy, w, 112, 18); c.fillStyle = S.slot; c.fill();
    if (s) { T0(c, S, s.name, x + 24, dy + 34, { size: 40, wt: 700, maxW: w - 48 }); T0(c, S, s.desc || '', x + 24, dy + 80, { size: 28, col: S.dim, maxW: w - 48 }); }
  });
}

// skillTree: what can be unlocked. cfg { nodes: [{id, x, y (0..1), p, state 'on' | 'off' | 'lock', label, t}], links: [[a, b]], active: id }
export function skillTree(c, t, t0, t1, cfg, cy = 760, S = SKIN.retro) {
  shell(c, S, t, t0, t1, { h: 800, title: 'ต้นทักษะ', en: 'SKILLS', icon: 'bolt', ...cfg }, cy, (c, S, t, x, y, w, h, u) => {
    const N = Object.fromEntries(cfg.nodes.map(n => [n.id, n])), pos = n => [x + 70 + n.x * (w - 140), y + 60 + n.y * (h - 150)];
    for (const [a, b] of cfg.links) { const [ax, ay] = pos(N[a]), [bx, by] = pos(N[b]), on = N[a].state !== 'lock' && N[b].state !== 'lock', p = eo(rv(u, .2 + (N[b].t || 0), .5));
      c.strokeStyle = on ? S.acc : S.dim; c.lineWidth = on ? 7 : 3; c.setLineDash(on ? [] : [10, 10]); c.beginPath(); c.moveTo(ax, ay); c.lineTo(lerp(ax, bx, p), lerp(ay, by, p)); c.stroke(); c.setLineDash([]); }
    for (const n of cfg.nodes) { const [px, py] = pos(n), a = rv(u, .15 + (n.t || 0), .3); if (a <= 0) continue; const r = 56, k = .7 + .3 * back(a, 2.2);
      c.save(); c.globalAlpha *= a; c.translate(px, py); c.scale(k, k);
      if (cfg.active === n.id) { c.strokeStyle = S.acc; c.globalAlpha *= .6; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, r + 12 + 7 * Math.sin(t * 5), 0, 7); c.stroke(); c.globalAlpha /= .6; }
      c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = n.state === 'on' ? S.acc : S.slot; c.fill(); c.lineWidth = 4; c.strokeStyle = n.state === 'lock' ? S.dim : S.acc; c.stroke();
      pict(c, n.state === 'lock' ? 'lock' : n.p, 0, 0, 56, n.state === 'on' ? S.onAcc : n.state === 'lock' ? S.dim : S.acc, n.state === 'on' ? S.acc : cutOf(S)); c.restore();
      T0(c, S, n.label, px, py + r + 32, { size: 28, wt: 600, al: 'center', col: n.state === 'lock' ? S.dim : S.text, maxW: 220 }); }
  });
}

// miniMap: where things are. cfg { places: [{x, y (0..1), p, label, col, t}], route: [[x, y]...], me: [x, y], legend: [{p, text}] }
export function miniMap(c, t, t0, t1, cfg, cy = 760, S = SKIN.phone) {
  shell(c, S, t, t0, t1, { h: 930, title: 'แผนที่', en: 'MAP', icon: 'map', ...cfg }, cy, (c, S, t, x, y, w, h, u) => {
    const mh = h - 96, ground = { block: '#04100a', chamfer: '#0a2236', scroll: '#e6d4a6', round: '#e6eee4', card: '#e8dfc6' }[S.shape];
    rr(c, x, y, w, mh, 22); c.fillStyle = ground; c.fill(); c.save(); rr(c, x, y, w, mh, 22); c.clip();
    if (S.shape === 'chamfer' || S.shape === 'block') { c.strokeStyle = S.shape === 'block' ? 'rgba(61,255,122,.13)' : 'rgba(127,224,255,.11)'; c.lineWidth = 1.5; for (let gx = x; gx < x + w; gx += 60) { c.beginPath(); c.moveTo(gx, y); c.lineTo(gx, y + mh); c.stroke(); } for (let gy = y; gy < y + mh; gy += 60) { c.beginPath(); c.moveTo(x, gy); c.lineTo(x + w, gy); c.stroke(); } }
    c.lineCap = 'round'; c.strokeStyle = S.shape === 'block' ? 'rgba(61,255,122,.35)' : 'rgba(95,168,211,.8)'; c.lineWidth = 40; c.beginPath(); c.moveTo(x - 20, y + mh * .74); c.bezierCurveTo(x + w * .3, y + mh * .5, x + w * .55, y + mh * 1.02, x + w + 20, y + mh * .62); c.stroke();
    c.strokeStyle = S.shape === 'scroll' ? 'rgba(107,74,43,.6)' : S.shape === 'chamfer' ? 'rgba(127,224,255,.5)' : S.shape === 'block' ? 'rgba(61,255,122,.55)' : 'rgba(255,255,255,.95)'; c.lineWidth = 14;
    c.beginPath(); c.moveTo(x + w * .02, y + mh * .22); c.lineTo(x + w * .5, y + mh * .36); c.lineTo(x + w * .98, y + mh * .14); c.moveTo(x + w * .5, y + mh * .36); c.lineTo(x + w * .46, y + mh * .9); c.stroke();
    const r = mulberry(7); for (let i = 0; i < 26; i++) { const px = x + 24 + r() * (w - 48), py = y + 24 + r() * (mh - 48); if (i % 3) { c.fillStyle = S.edge; c.globalAlpha = .35; rr(c, px, py, 22 + r() * 14, 18 + r() * 10, 4); c.fill(); } else { c.fillStyle = S.good; c.globalAlpha = .4; c.beginPath(); c.arc(px, py, 12 + r() * 8, 0, 7); c.fill(); } c.globalAlpha = 1; }
    const P = ([fx, fy]) => [x + fx * w, y + fy * mh];
    if (cfg.route && cfg.route.length > 1) { const pts = cfg.route.map(P), segs = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])), tot = segs.reduce((a, b) => a + b, 0); let left = tot * eo(rv(u, cfg.routeT ?? .8, 1.6));
      c.strokeStyle = S.acc; c.lineWidth = 8; c.setLineDash([22, 14]); c.beginPath(); c.moveTo(...pts[0]); for (let i = 0; i < segs.length && left > 0; i++) { const f = Math.min(1, left / segs[i]); c.lineTo(lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)); left -= segs[i]; } c.stroke(); c.setLineDash([]); }
    for (const pl of cfg.places || []) { const [px, py] = P([pl.x, pl.y]), a = rv(u, .3 + (pl.t || 0), .3); if (a <= 0) continue; c.save(); c.globalAlpha *= a; c.translate(px, py - (1 - eo(a)) * 30);
      c.fillStyle = pl.col || S.acc; c.beginPath(); c.arc(0, 0, 36, 0, 7); c.fill(); pict(c, pl.p, 0, 0, 38, S.onAcc, pl.col || S.acc); poly(c, [[-9, 32], [9, 32], [0, 48]]); c.fill();
      c.font = font(700, 26); const lw = c.measureText(pl.label).width + 28; rr(c, -lw / 2, 56, lw, 40, 12); c.fillStyle = S.body; c.fill(); c.lineWidth = 2; c.strokeStyle = S.edge; c.stroke(); T0(c, S, pl.label, 0, 76, { size: 26, wt: 700, al: 'center' }); c.restore(); }
    if (cfg.me) { const [px, py] = P(cfg.me), pr = (t * 1.4) % 1; c.strokeStyle = S.bad; c.globalAlpha = 1 - pr; c.lineWidth = 5; c.beginPath(); c.arc(px, py, 18 + pr * 40, 0, 7); c.stroke(); c.globalAlpha = 1; c.fillStyle = S.bad; c.beginPath(); c.arc(px, py, 15, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); }
    c.restore();
    c.fillStyle = S.body; c.beginPath(); c.arc(x + w - 56, y + 56, 38, 0, 7); c.fill(); c.lineWidth = 2; c.strokeStyle = S.edge; c.stroke(); T0(c, S, 'N', x + w - 56, y + 40, { size: 26, wt: 700, al: 'center' }); c.fillStyle = S.acc; poly(c, [[x + w - 56, y + 54], [x + w - 66, y + 74], [x + w - 46, y + 74]]); c.fill();
    let lx = x; (cfg.legend || []).forEach(g => { pict(c, g.p, lx + 18, y + mh + 50, 30, S.acc, cutOf(S)); T0(c, S, g.text, lx + 42, y + mh + 50, { size: 26, col: S.dim }); c.font = font(400, 26); lx += c.measureText(g.text).width + 82; });
  });
}

// questLog: a list of quests with one opened. cfg { tabs: [text], sel, items: [{title, v, max}], detail: { title, steps: [{text, t, done}], reward: {p, text} } }
export function questLog(c, t, t0, t1, cfg, cy = 760, S = SKIN.holo) {
  const d = cfg.detail, h = HEAD[S.shape] + 76 + cfg.items.length * 94 + 70 + (d ? 64 + d.steps.length * 62 + 92 : 0) + 30;
  shell(c, S, t, t0, t1, { h, title: 'บันทึกภารกิจ', en: 'QUEST LOG', icon: 'scroll', ...cfg }, cy, (c, S, t, x, y, w, h, u) => {
    let tx = x; (cfg.tabs || []).forEach((tb, i) => { c.font = font(600, 28); const tw = c.measureText(tb).width + 44; rr(c, tx, y, tw, 52, 26); if (i === cfg.sel) { c.fillStyle = S.acc; c.fill(); } else { c.lineWidth = 2; c.strokeStyle = S.edge; c.stroke(); } T0(c, S, tb, tx + tw / 2, y + 26, { size: 28, wt: 600, al: 'center', col: i === cfg.sel ? S.onAcc : S.dim }); tx += tw + 14; });
    let ly = y + 74; cfg.items.forEach((it, i) => { const a = rv(u, .2 + i * .12); if (a > 0) { c.save(); slideIn(c, a); T0(c, S, it.title, x + 6, ly + 22, { size: 34, wt: 600, maxW: w - 190 }); T0(c, S, `${it.v}/${it.max}`, x + w - 6, ly + 22, { size: 30, wt: 700, col: S.acc, al: 'right' }); meter(c, S, x + 6, ly + 52, w - 12, lerp(0, it.v, eo(rv(u, .3 + i * .12, .6))), it.max, null, 14); c.restore(); } ly += 94; });
    if (!d) return; const dy = ly + 4, a = rv(u, .7); if (a <= 0) return; c.save(); c.globalAlpha *= a; rr(c, x, dy, w, y + h - dy, 20); c.fillStyle = S.slot; c.fill(); c.lineWidth = 2; c.strokeStyle = S.acc; c.stroke();
    T0(c, S, d.title, x + 26, dy + 38, { size: 38, wt: 700, col: S.acc, maxW: w - 52 });
    d.steps.forEach((s, i) => { const sy = dy + 92 + i * 62, ok = s.done !== undefined && u >= s.done, k = ok ? back(rv(u, s.done, .25), 2.4) : 0; rr(c, x + 26, sy - 17, 34, 34, 8); c.lineWidth = 3; c.strokeStyle = ok ? S.good : S.dim; c.stroke();
      if (ok) { c.strokeStyle = S.good; c.lineWidth = 5; c.beginPath(); c.moveTo(x + 33, sy); c.lineTo(x + 41, sy + 8 * k); c.lineTo(x + 41 + 12 * k, sy - 9 * k); c.stroke(); } T0(c, S, s.text, x + 80, sy, { size: 32, col: ok ? S.dim : S.text, maxW: w - 110 }); });
    if (d.reward) { const ry = y + h - 56; pict(c, d.reward.p, x + 52, ry, 44, S.gold, cutOf(S)); T0(c, S, 'รางวัล', x + 96, ry, { size: 26, col: S.dim }); T0(c, S, d.reward.text, x + 190, ry, { size: 34, wt: 700, col: S.gold, maxW: w - 220 }); }
    c.restore();
  });
}

// chatThread: a phone group chat. cfg { name, sub, msgs: [{who, color, text ('\n' breaks), me, t}], typing: {who, from, to} }
export function chatThread(c, t, t0, t1, cfg, cy = 760, S = SKIN.phone) {
  c.font = font(400, 34); const bw = m => (c.font = font(400, 34), Math.min(660, Math.max(...String(m.text).split('\n').map(l => c.measureText(l).width)) + 56)), bh = m => String(m.text).split('\n').length * 44 + 30;
  const h = HEAD[S.shape] + cfg.msgs.reduce((s, m) => s + bh(m) + (m.me ? 22 : 52), 0) + (cfg.typing ? 90 : 0) + 40;
  shell(c, S, t, t0, t1, { h, title: cfg.name, en: cfg.sub, icon: 'person', ...cfg }, cy, (c, S, t, x, y, w, h, u) => {
    let my = y + 10;
    for (const m of cfg.msgs) { const a = rv(u, m.t ?? 0, .25), hh = bh(m), ww = bw(m); if (a > 0) { c.save(); c.globalAlpha *= a; c.translate(0, (1 - eo(a)) * 24);
      const bx = m.me ? x + w - ww : x + 76, by = my + (m.me ? 0 : 30);
      if (!m.me) { c.fillStyle = m.color || S.acc; c.beginPath(); c.arc(x + 30, by + 28, 28, 0, 7); c.fill(); T0(c, S, String(m.who).slice(0, 1), x + 30, by + 28, { size: 30, wt: 700, col: '#fff', al: 'center' }); T0(c, S, m.who, x + 76, my + 10, { size: 24, col: S.dim }); }
      rr(c, bx, by, ww, hh, 28); c.fillStyle = m.me ? S.acc : S.bub; c.fill(); String(m.text).split('\n').forEach((l, i) => T0(c, S, l, bx + 28, by + 15 + 22 + i * 44, { size: 34, col: m.me ? S.onAcc : S.text })); c.restore(); }
      my += hh + (m.me ? 22 : 52); }
    if (cfg.typing && u >= cfg.typing.from && u <= cfg.typing.to) { rr(c, x + 76, my + 8, 150, 62, 31); c.fillStyle = S.bub; c.fill(); for (let i = 0; i < 3; i++) { c.fillStyle = S.dim; c.beginPath(); c.arc(x + 118 + i * 34, my + 39 - 8 * Math.max(0, Math.sin(u * 9 - i * 1.1)), 8, 0, 7); c.fill(); } T0(c, S, cfg.typing.who + ' กำลังพิมพ์…', x + 250, my + 39, { size: 24, col: S.dim }); }
  });
}

// timeline: what happened, in order. cfg { events: [{when, text, p, t}] }
export function timeline(c, t, t0, t1, cfg, cy = 760, S = SKIN.parch) {
  shell(c, S, t, t0, t1, { h: HEAD[S.shape] + cfg.events.length * 150 + 40, title: 'ลำดับเหตุการณ์', en: 'TIMELINE', icon: 'clock', ...cfg }, cy, (c, S, t, x, y, w, h, u) => {
    const n = cfg.events.length; c.strokeStyle = S.edge; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 44, y + 40); c.lineTo(x + 44, lerp(y + 40, y + 40 + (n - 1) * 150, eo(rv(u, .2, 1.2 + n * .25)))); c.stroke();
    cfg.events.forEach((e, i) => { const ey = y + 40 + i * 150, a = rv(u, .3 + (e.t ?? i * .5), .3); if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate((1 - eo(a)) * 26, 0);
      c.fillStyle = S.acc; c.beginPath(); c.arc(x + 44, ey, 36, 0, 7); c.fill(); c.lineWidth = 5; c.strokeStyle = S.body; c.stroke(); pict(c, e.p || 'star', x + 44, ey, 36, S.onAcc, S.acc);
      T0(c, S, e.when, x + 110, ey - 26, { size: 30, wt: 700, col: S.acc }); T0(c, S, e.text, x + 110, ey + 22, { size: 36, maxW: w - 130 }); c.restore(); });
  });
}

// compareCards: this against that. cfg { left: {title, p, items: [{ok, text}]}, right: {...} }
export function compareCards(c, t, t0, t1, cfg, cy = 760, S = SKIN.cream) {
  const rows = Math.max(cfg.left.items.length, cfg.right.items.length);
  shell(c, S, t, t0, t1, { h: HEAD[S.shape] + 130 + rows * 86 + 60, title: 'เปรียบเทียบ', en: 'COMPARE', icon: 'shield', ...cfg }, cy, (c, S, t, x, y, w, h, u) => {
    const gap = 26, cw = (w - gap) / 2;
    [cfg.left, cfg.right].forEach((side, si) => { const cx = x + si * (cw + gap), a = rv(u, .2 + si * .15, .3); if (a <= 0) return; c.save(); c.globalAlpha *= a;
      rr(c, cx, y, cw, h, 22); c.fillStyle = S.slot; c.fill(); c.lineWidth = 3; c.strokeStyle = side.col || S.edge; c.stroke();
      c.fillStyle = side.col || S.acc; c.beginPath(); c.arc(cx + cw / 2, y + 58, 40, 0, 7); c.fill(); pict(c, side.p, cx + cw / 2, y + 58, 44, S.onAcc, side.col || S.acc);
      T0(c, S, side.title, cx + cw / 2, y + 122, { size: 38, wt: 700, al: 'center', maxW: cw - 30 });
      side.items.forEach((it, i) => { const ia = rv(u, .6 + i * .3 + si * .1), iy = y + 186 + i * 86; if (ia <= 0) return; c.save(); c.globalAlpha *= ia; pict(c, it.ok ? 'check' : 'cross', cx + 40, iy + 30, 34, it.ok ? S.good : S.bad, cutOf(S)); T0(c, S, it.text, cx + 74, iy + 30, { size: 30, maxW: cw - 94 }); c.restore(); });
      c.restore(); });
    const va = back(rv(u, .5, .3), 2.4); c.save(); c.translate(x + w / 2, y + 58); c.scale(va, va); c.fillStyle = S.text; c.beginPath(); c.arc(0, 0, 34, 0, 7); c.fill(); T0(c, S, 'VS', 0, 0, { size: 30, wt: 700, col: S.body, al: 'center' }); c.restore();
  });
}

// radarChart: a profile on 5–6 axes. cfg { axes: [{label, v}], max, name, sub }
export function radarChart(c, t, t0, t1, cfg, cy = 760, S = SKIN.retro) {
  shell(c, S, t, t0, t1, { h: 860, title: cfg.name || 'ค่าพลัง', en: cfg.sub || 'STATS', icon: 'star', ...cfg }, cy, (c, S, t, x, y, w, h, u) => {
    const n = cfg.axes.length, mx = cfg.max || 10, cx = x + w / 2, cyy = y + h / 2 - 10, R = 250, ang = i => -Math.PI / 2 + i * Math.PI * 2 / n, grow = eo(rv(u, .35, 1));
    for (let k = 1; k <= 4; k++) { c.beginPath(); cfg.axes.forEach((_, i) => { const px = cx + Math.cos(ang(i)) * R * k / 4, py = cyy + Math.sin(ang(i)) * R * k / 4; i ? c.lineTo(px, py) : c.moveTo(px, py); }); c.closePath(); c.lineWidth = 2; c.strokeStyle = S.dim; c.globalAlpha = .45; c.stroke(); c.globalAlpha = 1; }
    cfg.axes.forEach((_, i) => { c.strokeStyle = S.dim; c.globalAlpha = .45; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, cyy); c.lineTo(cx + Math.cos(ang(i)) * R, cyy + Math.sin(ang(i)) * R); c.stroke(); c.globalAlpha = 1; });
    c.beginPath(); cfg.axes.forEach((a, i) => { const r = R * a.v / mx * grow, px = cx + Math.cos(ang(i)) * r, py = cyy + Math.sin(ang(i)) * r; i ? c.lineTo(px, py) : c.moveTo(px, py); }); c.closePath(); c.fillStyle = S.acc; c.globalAlpha = .3; c.fill(); c.globalAlpha = 1; c.lineWidth = 5; c.strokeStyle = S.acc; c.stroke();
    cfg.axes.forEach((a, i) => { const r = R * a.v / mx * grow, px = cx + Math.cos(ang(i)) * r, py = cyy + Math.sin(ang(i)) * r; c.fillStyle = S.acc; c.beginPath(); c.arc(px, py, 9, 0, 7); c.fill();
      const lx = cx + Math.cos(ang(i)) * (R + 56), ly = cyy + Math.sin(ang(i)) * (R + 50), al = Math.abs(Math.cos(ang(i))) < .2 ? 'center' : Math.cos(ang(i)) > 0 ? 'left' : 'right'; T0(c, S, a.label, lx + (al === 'left' ? -18 : al === 'right' ? 18 : 0), ly - 14, { size: 28, wt: 600, al, col: S.text }); T0(c, S, String(Math.round(a.v * grow)), lx + (al === 'left' ? -18 : al === 'right' ? 18 : 0), ly + 18, { size: 30, wt: 700, al, col: S.acc, regText: a.label + ' #' }); });
  });
}

// countdownRing: time left. cfg { value(t) → seconds left, total, label, sub, danger, w }
export function countdownRing(c, t, t0, t1, cfg, cy = 760, S = SKIN.holo) {
  shell(c, S, t, t0, t1, { w: cfg.w || 760, h: 780, title: cfg.label || 'เวลาที่เหลือ', en: 'TIME LEFT', icon: 'clock', ...cfg }, cy, (c, S, t, x, y, w, h, u) => {
    const v = Math.max(0, cfg.value(t)), cx = x + w / 2, cyy = y + h / 2 - 4, R = Math.min(w, h) / 2 - 40, low = v <= (cfg.danger ?? 10), col = low ? S.bad : S.acc, pulse = 1 + (low ? .05 : .02) * Math.max(0, Math.sin(Math.PI * (v % 1)));
    c.lineWidth = 26; c.lineCap = 'round'; c.strokeStyle = S.slot; c.beginPath(); c.arc(cx, cyy, R, 0, 7); c.stroke();
    c.strokeStyle = col; c.beginPath(); c.arc(cx, cyy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(v / cfg.total, 0, 1)); c.stroke();
    c.lineWidth = 3; c.strokeStyle = S.dim; for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r0 = R - 36, r1 = R - (i % 5 ? 46 : 58); c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cyy + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a) * r1, cyy + Math.sin(a) * r1); c.stroke(); }
    c.save(); c.translate(cx, cyy); c.scale(pulse, pulse); T0(c, S, cfg.fmt ? cfg.fmt(v) : String(Math.ceil(v)), 0, -10, { size: cfg.fmt ? 130 : 190, maxW: 2 * (R - 70) * .94, wt: 700, col, al: 'center', regText: (cfg.label || 'countdown') + ' #' }); c.restore(); T0(c, S, cfg.sub || 'วินาที', cx, cyy + 100, { size: 34, col: S.dim, al: 'center', maxW: R * 1.2 });
  });
}

// choiceCards: the vote. cfg { prompt, options: [{n, th, en, p}], sel(t) → n }
export function choiceCards(c, t, t0, t1, cfg, cy = 760, S = SKIN.parch) {
  const n = cfg.options.length;
  shell(c, S, t, t0, t1, { h: HEAD[S.shape] + n * 226 + 36, title: cfg.prompt || 'เลือกทางเดิน', en: 'CHOOSE', icon: 'star', ...cfg }, cy, (c, S, t, x, y, w, h, u) => {
    const sel = cfg.sel ? cfg.sel(t) : 0;
    cfg.options.forEach((o, i) => { const a = rv(u, .2 + i * .18, .3), oy = y + i * 226, on = sel === o.n; if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate((1 - eo(a)) * 40 + (on ? 10 : 0), 0);
      if (on) { c.shadowColor = S.acc; c.shadowBlur = 24; } rr(c, x, oy, w, 200, 24); c.fillStyle = on ? S.slot : S.bub; c.fill(); c.shadowBlur = 0; c.lineWidth = on ? 6 : 2; c.strokeStyle = on ? S.acc : S.edge; c.stroke();
      rr(c, x + 20, oy + 20, 160, 160, 20); c.fillStyle = on ? S.acc : S.dim; c.fill(); T0(c, S, String(o.n), x + 100, oy + 98, { size: 110, wt: 700, col: S.onAcc, al: 'center' });
      T0(c, S, o.th, x + 210, oy + 78, { size: 44, wt: 700, maxW: w - 420 }); T0(c, S, o.en || '', x + 212, oy + 134, { size: 26, col: S.dim, maxW: w - 420 });
      pict(c, o.p || 'star', x + w - 90, oy + 100, 96, on ? S.acc : S.dim, S.body); c.restore(); });
  });
}

// calloutDiagram: explain a picture. cfg { draw(c, x, y, w, h, t), labels: [{text, fx, fy (target 0..1 in the picture), side 'l'|'r', ly (0..1), t, col}], note }
export function calloutDiagram(c, t, t0, t1, cfg, cy = 760, S = SKIN.cream) {
  const ph = 640;
  shell(c, S, t, t0, t1, { h: HEAD[S.shape] + ph + (cfg.note ? 100 : 40), title: cfg.title || 'ดูให้ชัด', en: cfg.en || 'DIAGRAM', icon: 'eye', ...cfg }, cy, (c, S, t, x, y, w, h, u) => {
    rr(c, x, y, w, ph, 22); c.fillStyle = S.slot; c.fill(); c.save(); rr(c, x, y, w, ph, 22); c.clip(); if (cfg.draw) cfg.draw(c, x, y, w, ph, t); c.restore();
    (cfg.labels || []).forEach((l, i) => { const a = rv(u, .5 + (l.t ?? i * .5), .3); if (a <= 0) return; const tx = x + l.fx * w, ty = y + l.fy * ph, left = l.side === 'l', col = l.col || S.acc;
      c.font = font(700, 30); const lw = c.measureText(l.text).width + 40, bx = left ? x + 14 : x + w - 14 - lw, by = y + l.ly * ph - 25;
      c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(left ? bx + lw : bx, by + 25); c.lineTo(lerp(left ? bx + lw : bx, tx, eo(a)), lerp(by + 25, ty, eo(a))); c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(lerp(left ? bx + lw : bx, tx, eo(a)), lerp(by + 25, ty, eo(a)), 9, 0, 7); c.fill();
      rr(c, bx, by, lw, 50, 25); c.fillStyle = col; c.fill(); T0(c, S, l.text, bx + lw / 2, by + 25, { size: 30, wt: 700, col: S.onAcc, al: 'center' }); c.restore(); });
    if (cfg.note) T0(c, S, cfg.note, x + w / 2, y + ph + 50, { size: 32, col: S.dim, al: 'center', maxW: w });
  });
}

// rankBoard: a leaderboard. cfg { rows: [{name, score, p, you}], unit }
export function rankBoard(c, t, t0, t1, cfg, cy = 760, S = SKIN.phone) {
  shell(c, S, t, t0, t1, { h: HEAD[S.shape] + cfg.rows.length * 112 + 40, title: 'อันดับ', en: 'RANKING', icon: 'star', ...cfg }, cy, (c, S, t, x, y, w, h, u) => {
    const mx = Math.max(...cfg.rows.map(r => r.score)), medal = ['#f5c242', '#bfc7d1', '#c98a52'];
    cfg.rows.forEach((r, i) => { const a = rv(u, .2 + i * .15, .3), ry = y + i * 112; if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate((1 - eo(a)) * 40, 0);
      rr(c, x, ry, w, 98, 22); c.fillStyle = r.you ? S.slot : S.bub; c.fill(); if (r.you) { c.lineWidth = 4; c.strokeStyle = S.acc; c.stroke(); }
      c.fillStyle = medal[i] || S.dim; c.beginPath(); c.arc(x + 56, ry + 49, 32, 0, 7); c.fill(); T0(c, S, String(i + 1), x + 56, ry + 49, { size: 38, wt: 700, col: '#fff', al: 'center' });
      pict(c, r.p || 'person', x + 140, ry + 49, 44, S.dim, S.body); T0(c, S, r.name, x + 184, ry + 30, { size: 34, wt: 600, maxW: w - 470 }); if (r.you) chip(c, S, 'คุณ', x + 184 + Math.min(260, w - 470) + 14, ry + 30, { size: 22, h: 34, pad: 24 });
      meter(c, S, x + 184, ry + 62, w - 420, lerp(0, r.score, eo(rv(u, .4 + i * .15, .8))), mx, r.you ? S.acc : S.dim, 14);
      T0(c, S, Math.round(lerp(0, r.score, eo(rv(u, .4 + i * .15, .8)))).toLocaleString('en-US') + (cfg.unit ? ' ' + cfg.unit : ''), x + w - 26, ry + 49, { size: 36, wt: 700, al: 'right', regText: r.score + (cfg.unit || '') }); c.restore(); });
  });
}

// achievement: a badge that unlocks. cfg { title, desc, p, col }; a banner, not a window (cy = its centre)
export function achievement(c, t, t0, t1, cfg, cy = 330, S = SKIN.holo) {
  const o = openAnim(S, t, t0, t1); if (!o) return;
  const w = 880, h = 190, x = (W - w) / 2, y = cy - h / 2, u = t - t0, col = cfg.col || S.gold, mx = x + 110;
  c.save(); c.globalAlpha *= o.a; c.translate(W / 2, cy + o.dy); c.scale(o.k, o.k * o.sy); c.translate(-W / 2, -cy);
  panel(c, S, x, y, w, h);
  c.fillStyle = col; c.beginPath(); c.arc(mx, cy, 62, 0, 7); c.fill(); c.lineWidth = 6; c.strokeStyle = S.body; c.stroke(); pict(c, cfg.p || 'star', mx, cy, 70, S.body, col);
  c.save(); c.beginPath(); c.arc(mx, cy, 62, 0, 7); c.clip(); c.fillStyle = 'rgba(255,255,255,.55)'; const sx = lerp(mx - 120, mx + 120, rv(u, .4, .6)); c.beginPath(); c.moveTo(sx, cy - 70); c.lineTo(sx + 26, cy - 70); c.lineTo(sx - 20, cy + 70); c.lineTo(sx - 46, cy + 70); c.fill(); c.restore();
  T0(c, S, 'ปลดล็อก · UNLOCKED', x + 200, cy - 56, { size: 22, wt: 700, col }); T0(c, S, cfg.title, x + 200, cy - 6, { size: 46, wt: 700, maxW: w - 230 }); T0(c, S, cfg.desc || '', x + 200, cy + 48, { size: 28, col: S.dim, maxW: w - 230 });
  c.restore();
}

// tip: a callout bubble that points at something on screen. cfg { text, at: [x, y] (bubble centre), target: [x, y] }
export function tip(c, t, t0, t1, cfg, cy, S = SKIN.cream) {
  const o = openAnim(S, t, t0, t1); if (!o) return; const [bx, by] = cfg.at, [tx, ty] = cfg.target;
  c.font = font(700, 36); const w = Math.min(820, c.measureText(cfg.text).width + 72), h = 92, bounce = 8 * Math.sin((t - t0) * 7);
  c.save(); c.globalAlpha *= Math.min(1, o.a * 1.4); c.translate(0, bounce);
  c.strokeStyle = S.acc; c.lineWidth = 6; c.beginPath(); c.moveTo(bx, by + h / 2); c.lineTo(tx, ty); c.stroke(); c.fillStyle = S.acc; c.beginPath(); c.arc(tx, ty, 14, 0, 7); c.fill();
  c.shadowColor = S.glow; c.shadowBlur = 24; rr(c, bx - w / 2, by - h / 2, w, h, 30); c.fillStyle = S.body; c.fill(); c.shadowBlur = 0; c.lineWidth = 4; c.strokeStyle = S.acc; c.stroke(); T0(c, S, cfg.text, bx, by, { size: 36, wt: 700, al: 'center', maxW: w - 40 });
  c.restore();
}

// docSlip: an official printed result (a test report, a receipt, a certificate): letterhead, name lines, measured rows with a bar and a verdict, a big stamp
// that slams down last. It is what a test result IS in a real-world story; a game status card (levels, 100/100 bars) is only for a story that has a game system.
// cfg { org, title, en, fields: [{k, v}], rows: [{label, v (0..100), unit, verdict, ok}], stamp: { text, sub }, note }
export function docSlip(c, t, t0, t1, cfg, cy = 760, S = SKIN.paper) {
  const o = openAnim(S, t, t0, t1); if (!o) return;
  const w = cfg.w || 900, rows = cfg.rows || [], fields = cfg.fields || [], h = 330 + fields.length * 52 + rows.length * 118 + 210 + (cfg.note ? 70 : 0), x = (W - w) / 2, y = cy - h / 2, u = t - t0;
  c.save(); c.globalAlpha *= o.a; c.translate(W / 2, cy); c.scale(o.k, o.k); c.translate(-W / 2, -cy);
  c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 40; c.shadowOffsetY = 18; rr(c, x, y, w, h, 14); c.fillStyle = S.body; c.fill(); c.restore();
  c.strokeStyle = S.edge; c.lineWidth = 3; rr(c, x, y, w, h, 14); c.stroke();
  { const M = c.getTransform(), p = M.transformPoint(new DOMPoint(x, y)), q = M.transformPoint(new DOMPoint(x + w, y + h)); if (t - t0 > .7 && t1 - t > .3) regPanel('p-' + cfg.title, Math.min(p.x, q.x), Math.min(p.y, q.y), Math.max(p.x, q.x), Math.max(p.y, q.y)); }
  // letterhead: a seal, the (fictional) office, the title and its English line
  c.fillStyle = S.acc; c.beginPath(); c.arc(x + 84, y + 84, 46, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.beginPath(); c.arc(x + 84, y + 84, 37, 0, 7); c.stroke(); pict(c, 'shield', x + 84, y + 84, 40, '#fff', S.acc);
  T0(c, S, cfg.org, x + 156, y + 56, { size: 26, wt: 600, col: S.dim, maxW: w - 190 }); T0(c, S, cfg.title, x + 156, y + 100, { size: 44, wt: 700, maxW: w - 190 });
  if (cfg.en) T0(c, S, cfg.en, x + w - 40, y + 140, { size: 22, wt: 600, col: S.acc, al: 'right' });
  c.fillStyle = S.acc; c.fillRect(x + 40, y + 168, w - 80, 4); c.fillStyle = S.edge; c.fillRect(x + 40, y + 178, w - 80, 2);
  let yy = y + 214;
  fields.forEach((f, i) => { const a = rv(u, .2 + i * .1); if (a <= 0) return; c.save(); c.globalAlpha *= a; T0(c, S, f.k, x + 48, yy, { size: 28, col: S.dim }); T0(c, S, f.v, x + 300, yy, { size: 32, wt: 600, maxW: w - 340 }); c.strokeStyle = S.edge; c.lineWidth = 1.5; c.setLineDash([3, 6]); c.beginPath(); c.moveTo(x + 296, yy + 26); c.lineTo(x + w - 48, yy + 26); c.stroke(); c.setLineDash([]); c.restore(); yy += 52; });
  yy += 22;
  rows.forEach((r, i) => { const a = rv(u, .4 + i * .25, .25); if (a <= 0) { yy += 118; return; } c.save(); slideIn(c, a, 24);
    const col = r.ok === false ? S.bad : S.good, val = lerp(0, r.v, eo(rv(u, .5 + i * .25, .5)));
    T0(c, S, r.label, x + 48, yy + 8, { size: 30, wt: 600, maxW: w - 330 });
    c.font = font(700, 28); const vw = c.measureText(r.verdict).width + 44; rr(c, x + w - 48 - vw, yy - 14, vw, 46, 23); c.fillStyle = col; c.fill(); T0(c, S, r.verdict, x + w - 48 - vw / 2, yy + 9, { size: 28, wt: 700, col: '#fff', al: 'center' });
    rr(c, x + 48, yy + 46, w - 96, 22, 11); c.fillStyle = S.slot; c.fill(); if (val > 0) { rr(c, x + 48, yy + 46, Math.max(22, (w - 96) * clamp(val / 100, 0, 1)), 22, 11); c.fillStyle = col; c.fill(); }
    T0(c, S, r.unit || '', x + 48, yy + 90, { size: 22, col: S.dim, maxW: w - 96 }); c.restore(); yy += 118; });
  if (cfg.note) { T0(c, S, cfg.note, x + w / 2, y + h - 62, { size: 26, col: S.dim, al: 'center', maxW: w - 80 }); }
  // the stamp slams on last: scale from big to 1, a short shake, then it sits slightly rotated
  if (cfg.stamp) { const k = eo(rv(u, .8 + rows.length * .25, .22)); if (k > 0) { const s0 = 1 + (1 - k) * .9, shake = (1 - k) * 6 * Math.sin(t * 90);
    c.save(); c.translate(x + w - 250, y + h - 210); c.rotate(-.2); c.scale(s0, s0); c.translate(shake, 0); c.globalAlpha *= k;
    c.strokeStyle = '#d0285a'; c.fillStyle = '#d0285a'; c.lineWidth = 9; rr(c, -190, -92, 380, 184, 18); c.stroke(); c.lineWidth = 3; rr(c, -178, -80, 356, 160, 12); c.stroke();
    T0(c, { text: '#d0285a' }, cfg.stamp.text, 0, -14, { size: 84, wt: 700, col: '#d0285a', al: 'center', maxW: 330 }); T0(c, { text: '#d0285a' }, cfg.stamp.sub, 0, 52, { size: 30, wt: 700, col: '#d0285a', al: 'center', maxW: 330 }); c.restore(); } }
  c.restore();
}
