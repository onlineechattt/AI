// Two UI families for the ghost-legend series, kept apart on purpose :
// 1. SYSTEM (blue): what the tower's system tells เอ alone — quests, rules, warnings, results, the reward choice. Chamfered
//    dark-navy panels with a glowing cyan edge, a scan-line unfold and a flicker, like a game HUD.
// 2. LORE (cream): the legend explained to the viewer — the style's cream card with the red bar, a book icon and a SOURCE line.
import { W, H, C, seg, eo, back, clamp, lerp, rr, poly, font, reg, mulberry } from './engine.js';

export const B = { body: 'rgba(7,18,40,.92)', head: 'rgba(16,44,86,.95)', edge: '#4fb3ff', glow: 'rgba(79,179,255,.75)', text: '#e6f2ff', dim: '#8fb3d9', cyan: '#7fe0ff', red: '#ff5a5a', redD: 'rgba(120,20,30,.9)', gold: '#ffd27a' };

function chamfer(c, x, y, w, h, k = 22) { poly(c, [[x + k, y], [x + w - k, y], [x + w, y + k], [x + w, y + h - k], [x + w - k, y + h], [x + k, y + h], [x, y + h - k], [x, y + k]]); }
// open: a bright scan line appears, then the panel unfolds from it; a short flicker; close folds back to the line
function sysOpen(t, t0, t1) {
  if (t < t0 || t > t1) return null;
  const a = seg(t, t0, t0 + .12), b = seg(t, t0 + .1, t0 + .34), c = seg(t, t1 - .18, t1);
  const flick = t - t0 < .5 ? (Math.sin((t - t0) * 90) > .2 ? 1 : .55) : 1;
  return { line: a * (1 - c), sy: Math.max(.015, eo(b) * (1 - eo(c))), a: Math.min(1, a * 2) * flick * (1 - c * .5) };
}
function frame(c, x, y, w, h, red) {
  const edge = red ? B.red : B.edge;
  c.save(); c.shadowColor = red ? 'rgba(255,90,90,.8)' : B.glow; c.shadowBlur = 28;
  chamfer(c, x, y, w, h); c.fillStyle = red ? 'rgba(40,8,14,.92)' : B.body; c.fill(); c.restore();
  chamfer(c, x, y, w, h); c.lineWidth = 3.5; c.strokeStyle = edge; c.stroke();
  chamfer(c, x + 10, y + 10, w - 20, h - 20, 16); c.lineWidth = 1.5; c.strokeStyle = red ? 'rgba(255,90,90,.35)' : 'rgba(127,224,255,.3)'; c.stroke();
  // corner brackets
  c.strokeStyle = edge; c.lineWidth = 6; c.lineCap = 'square';
  for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) { c.beginPath(); c.moveTo(cx + sx * 4, cy + sy * 46); c.lineTo(cx + sx * 4, cy + sy * 4 + sy * 18); c.lineTo(cx + sx * 4 + sx * 18, cy + sy * 4); c.lineTo(cx + sx * 46, cy + sy * 4); c.stroke(); }
  // faint scan lines
  c.save(); chamfer(c, x, y, w, h); c.clip(); c.fillStyle = 'rgba(127,224,255,.035)'; for (let yy = y; yy < y + h; yy += 5) c.fillRect(x, yy, w, 2); c.restore();
}
function header(c, x, y, w, title, en, red, icon = '!') {
  chamfer(c, x + 18, y + 18, w - 36, 76, 14); c.fillStyle = red ? 'rgba(110,20,30,.95)' : B.head; c.fill();
  const hx = x + 66, hy = y + 56; c.fillStyle = red ? B.red : B.cyan;
  poly(c, Array.from({ length: 6 }, (_, i) => [hx + Math.cos(i * Math.PI / 3) * 24, hy + Math.sin(i * Math.PI / 3) * 24])); c.fill();
  c.fillStyle = red ? '#2a0a10' : '#06142c'; c.font = font(700, 32); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(icon, hx, hy + 2); c.textAlign = 'left';
  c.fillStyle = B.text; c.font = font(700, 44); c.fillText(title, x + 104, y + 58);
  if (en) { c.font = font(600, 22); c.fillStyle = red ? '#ffb0b0' : B.cyan; c.letterSpacing = '4px'; const ew = c.measureText(en).width; c.fillText(en, x + w - 44 - ew, y + 60); c.letterSpacing = '0px'; }
}

/* sysWin(c, t, t0, t1, cfg, cy)
   cfg: { title, en, red, icon, w, lines: [...] }, each line one of
     { text, t, col, size }         a plain line
     { k, v, t, col }               key → value
     { rule: n, text, t }           a numbered rule (chip "กฎข้อ n")
     { obj: text, t, done, fail }   objective with a box (ticked at done, crossed at fail)
     { bar: label, v, max, from, t, txt, col }
     { stamp: text, t, red }        a framed stamp
     { opt: n, th, en, t, sel }     a choice row; sel(t) → highlighted */
export function sysWin(c, t, t0, t1, cfg, cy = 760) {
  const o = sysOpen(t, t0, t1); if (!o) return;
  const w = cfg.w || 940, x = (W - w) / 2;
  const LH = { text: 64, k: 74, rule: 92, obj: 74, bar: 84, stamp: 116, opt: 112 };
  const kind = l => l.rule !== undefined ? 'rule' : l.k !== undefined ? 'k' : l.obj !== undefined ? 'obj' : l.bar !== undefined ? 'bar' : l.stamp !== undefined ? 'stamp' : l.opt !== undefined ? 'opt' : 'text';
  const h = 128 + cfg.lines.reduce((s, l) => s + LH[kind(l)], 0) + 24, y = cy - h / 2;
  c.save(); c.globalAlpha *= o.a;
  if (o.sy < .99) { c.fillStyle = cfg.red ? B.red : B.cyan; c.fillRect(x - 20 + (1 - o.line) * w / 2, cy - 2, (w + 40) * o.line, 4); }
  c.translate(0, cy); c.scale(1, o.sy); c.translate(0, -cy);
  frame(c, x, y, w, h, cfg.red); header(c, x, y, w, cfg.title, cfg.en, cfg.red, cfg.icon);
  let ly = y + 118;
  for (const l of cfg.lines) {
    const k = kind(l), lh = LH[k], a = l.t === undefined ? 1 : seg(t, l.t, l.t + .2);
    if (a > 0) {
      c.save(); c.globalAlpha *= a; c.translate((1 - eo(a)) * 20, 0); c.textBaseline = 'middle';
      const my = ly + lh / 2;
      if (k === 'text') { c.fillStyle = l.col || B.text; c.font = font(l.size ? 700 : 400, l.size || 38); c.fillText(l.text, x + 50, my + 2); reg('sys-' + l.text, l.text, x, ly, x + w, ly + lh); }
      else if (k === 'k') {
        c.fillStyle = B.cyan; poly(c, [[x + 50, my - 8], [x + 62, my], [x + 50, my + 8]]); c.fill();
        c.fillStyle = B.dim; c.font = font(400, 36); c.fillText(l.k, x + 76, my + 2);
        const st = back(seg(t, (l.t || 0) + .05, (l.t || 0) + .3), 2.4); c.save(); c.translate(x + 330, my); c.scale(.7 + .3 * st, .7 + .3 * st); c.fillStyle = l.col || B.text; c.font = font(700, 40); c.fillText(l.v, 0, 2); c.restore();
        reg('sys-' + l.k, l.k + ' ' + l.v, x, ly, x + w, ly + lh);
      } else if (k === 'rule') {
        c.font = font(700, 30); const chipT = typeof l.rule === 'string' ? 'กฎ' + l.rule : 'กฎข้อ ' + l.rule, cw = c.measureText(chipT).width + 34;
        chamfer(c, x + 44, my - 26, cw, 52, 10); c.fillStyle = B.cyan; c.fill(); c.fillStyle = '#06142c'; c.fillText(chipT, x + 61, my + 2);
        c.fillStyle = B.text; c.font = font(700, 40); c.fillText(l.text, x + 64 + cw, my + 2);
        reg('sys-rule' + l.rule, chipT + ' ' + l.text, x, ly, x + w, ly + lh);
      } else if (k === 'obj') {
        const d = l.done !== undefined && t >= l.done, f = l.fail !== undefined && t >= l.fail, dk = back(seg(t, l.done ?? l.fail ?? 1e9, (l.done ?? l.fail ?? 1e9) + .25), 2.4);
        chamfer(c, x + 50, my - 19, 38, 38, 8); c.lineWidth = 3; c.strokeStyle = f ? B.red : d ? B.cyan : B.dim; c.stroke();
        if (d) { c.strokeStyle = B.cyan; c.lineWidth = 5; c.beginPath(); c.moveTo(x + 58, my); c.lineTo(x + 66, my + 8 * dk); c.lineTo(x + 66 + 14 * dk, my - 10 * dk); c.stroke(); }
        if (f) { c.strokeStyle = B.red; c.lineWidth = 5; c.beginPath(); c.moveTo(x + 58, my - 9); c.lineTo(x + 58 + 22 * dk, my - 9 + 18 * dk); c.moveTo(x + 80, my - 9); c.lineTo(x + 80 - 22 * dk, my - 9 + 18 * dk); c.stroke(); }
        c.fillStyle = f ? B.red : B.text; c.font = font(400, 38); c.fillText(l.obj, x + 108, my + 2);
        reg('sys-obj' + l.obj, l.obj, x, ly, x + w, ly + lh);
      } else if (k === 'bar') {
        const f = eo(seg(t, l.t || 0, (l.t || 0) + .8)), val = Math.round(lerp(l.from ?? l.v, l.v, f));
        c.fillStyle = B.dim; c.font = font(600, 30); c.fillText(l.bar, x + 50, my - 16);
        rr(c, x + 50, my + 6, w - 300, 20, 4); c.fillStyle = 'rgba(127,224,255,.12)'; c.fill();
        rr(c, x + 50, my + 6, Math.max(6, (w - 300) * val / l.max), 20, 4); c.fillStyle = l.col || B.cyan; c.fill();
        c.fillStyle = B.text; c.font = font(700, 36); const tx = l.txt ? l.txt(val) : `${val}/${l.max}`; c.fillText(tx, x + w - 50 - c.measureText(tx).width, my + 14);
        reg('sys-bar' + l.bar, l.bar + ' ' + (l.txt ? l.txt(l.v) : l.v), x, ly, x + w, ly + lh);
      } else if (k === 'stamp') {
        const s = back(seg(t, l.t, l.t + .25), 3), col = l.red ? B.red : B.cyan;
        c.save(); c.translate(W / 2, my); c.rotate(-.04); c.scale(.6 + .4 * s, .6 + .4 * s); c.font = font(700, 58); const sw = c.measureText(l.stamp).width + 70;
        chamfer(c, -sw / 2, -44, sw, 88, 14); c.fillStyle = l.red ? 'rgba(255,90,90,.14)' : 'rgba(127,224,255,.12)'; c.fill(); c.lineWidth = 5; c.strokeStyle = col; c.stroke();
        c.fillStyle = col; c.textAlign = 'center'; c.fillText(l.stamp, 0, 4); c.textAlign = 'left'; c.restore();
        reg('sys-stamp' + l.stamp, l.stamp, x, ly, x + w, ly + lh);
      } else if (k === 'opt') {
        const on = l.sel && l.sel(t);
        chamfer(c, x + 36, ly + 8, w - 72, lh - 16, 14); c.fillStyle = on ? 'rgba(127,224,255,.16)' : 'rgba(127,224,255,.05)'; c.fill(); if (on) { c.lineWidth = 3; c.strokeStyle = B.cyan; c.stroke(); }
        c.fillStyle = on ? B.cyan : 'rgba(127,224,255,.35)'; poly(c, Array.from({ length: 6 }, (_, i) => [x + 92 + Math.cos(i * Math.PI / 3) * 30, my + Math.sin(i * Math.PI / 3) * 30])); c.fill();
        c.fillStyle = '#06142c'; c.font = font(700, 36); c.textAlign = 'center'; c.fillText(String(l.opt), x + 92, my + 2); c.textAlign = 'left';
        c.fillStyle = B.text; c.font = font(600, 38); c.fillText(l.th, x + 142, my - 14);
        c.fillStyle = B.dim; c.font = font(400, 24); c.fillText(l.en, x + 144, my + 28);
        if (on) { const b = 6 * Math.sin(t * 9); c.fillStyle = B.cyan; poly(c, [[x + 6 + b, my - 16], [x + 28 + b, my], [x + 6 + b, my + 16]]); c.fill(); }
        reg('sys-opt' + l.opt, l.opt + ' ' + l.th + ' ' + l.en, x, ly, x + w, ly + lh);
      }
      c.restore();
    }
    ly += lh;
  }
  c.restore();
  reg('sys-title-' + cfg.title, cfg.title + (cfg.en ? ' ' + cfg.en : ''), x, y, x + w, y + 100);
}
// a one-line system banner near the top: info (blue), deny / death (red)
export function sysToast(c, t, t0, t1, text, red = 0, y = 250) {
  const o = sysOpen(t, t0, t1); if (!o) return;
  c.font = font(700, 40); const w = c.measureText(text).width + 140, x = (W - w) / 2, h = 86;
  c.save(); c.globalAlpha *= o.a; c.translate(0, y + h / 2); c.scale(1, o.sy); c.translate(0, -(y + h / 2));
  c.save(); c.shadowColor = red ? 'rgba(255,90,90,.85)' : B.glow; c.shadowBlur = 24; chamfer(c, x, y, w, h, 18); c.fillStyle = red ? 'rgba(40,8,14,.94)' : B.body; c.fill(); c.restore();
  chamfer(c, x, y, w, h, 18); c.lineWidth = 3; c.strokeStyle = red ? B.red : B.edge; c.stroke();
  c.fillStyle = red ? B.red : B.cyan; c.font = font(700, 30); c.textBaseline = 'middle'; c.fillText('!', x + 34, y + h / 2 + 2);
  c.fillStyle = red ? '#ffd0d0' : B.text; c.font = font(700, 40); c.fillText(text, x + 76, y + h / 2 + 2);
  c.restore();
  reg('toast-' + text, text, x, y, x + w, y + h);
}
// the quest tracker (top right): a title and one live line (a distance that counts down, a time)
export function sysTracker(c, t, t0, t1, title, line, sub, regText) {   // regText: a stable label for readcheck when the line counts down
  const o = sysOpen(t, t0, t1); if (!o) return;
  const w = 470, h = sub ? 150 : 112, x = W - 30 - w, y = 180;
  c.save(); c.globalAlpha *= o.a; c.translate(0, y); c.scale(1, o.sy); c.translate(0, -y);
  c.save(); c.shadowColor = B.glow; c.shadowBlur = 18; chamfer(c, x, y, w, h, 14); c.fillStyle = 'rgba(7,18,40,.86)'; c.fill(); c.restore();
  chamfer(c, x, y, w, h, 14); c.lineWidth = 2.5; c.strokeStyle = B.edge; c.stroke();
  c.fillStyle = B.cyan; c.font = font(600, 28); c.textBaseline = 'middle'; c.fillText(title, x + 24, y + 34);
  c.fillStyle = B.text; c.font = font(700, 38); c.fillText(line, x + 24, y + 78);
  if (sub) { c.fillStyle = B.dim; c.font = font(400, 28); c.fillText(sub, x + 24, y + 120); }
  c.restore();
  reg('tracker', regText || title + ' ' + line + (sub ? ' ' + sub : ''), x, y, x + w, y + h);
}

// ---- LORE: the cream card with the red bar ----
function book(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#fff';
  poly(c, [[-14, -10], [-1, -6], [-1, 12], [-14, 8]]); c.fill(); poly(c, [[14, -10], [1, -6], [1, 12], [14, 8]]); c.fill();
  c.restore();
}
export function loreCard(c, t, t0, t1, cfg, cy = 760) {
  if (t < t0 || t > t1) return;
  const a = seg(t, t0, t0 + .35), out = 1 - seg(t, t1 - .25, t1), k = .85 + .15 * back(a, 2.2);
  const rows = cfg.rows, w = 940, x = (W - w) / 2, rowH = 92, h = 190 + rows.length * rowH + 84, y = cy - h / 2;
  c.save(); c.globalAlpha *= Math.min(eo(a * 1.4), out); c.translate(W / 2, cy); c.scale(k, k); c.translate(-W / 2, -cy);
  rr(c, x, y + 14, w, h, 18); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill();
  rr(c, x, y, w, h, 18); c.fillStyle = C.cream; c.fill(); c.lineWidth = 2; c.strokeStyle = '#c9b99a'; c.stroke();
  c.save(); rr(c, x, y, w, h, 18); c.clip(); c.fillStyle = C.red; c.fillRect(x, y, 8, h); c.restore();
  c.fillStyle = C.red; c.beginPath(); c.arc(x + 74, y + 78, 30, 0, 7); c.fill(); book(c, x + 74, y + 78, 1.3);
  c.textBaseline = 'alphabetic'; c.fillStyle = C.ink; c.font = font(600, 48); c.fillText(cfg.title, x + 124, y + 82);
  c.font = font(600, 22); c.fillStyle = '#8a7f6c'; c.letterSpacing = '3px'; c.fillText(cfg.en, x + 126, y + 120); c.letterSpacing = '0px';
  c.fillStyle = '#d6c8ab'; c.fillRect(x + 44, y + 154, w - 88, 2);
  rows.forEach((r, i) => {
    const ry = y + 174 + i * rowH, ra = seg(t, r.t, r.t + .25); if (ra <= 0) return;
    c.save(); c.globalAlpha *= ra; c.translate((1 - eo(ra)) * 24, 0);
    c.fillStyle = C.red; c.beginPath(); c.arc(x + 70, ry + 40, 8, 0, 7); c.fill();
    c.fillStyle = C.ink; c.font = font(400, 38); c.textBaseline = 'middle'; c.fillText(r.text, x + 96, ry + 42);
    c.restore(); reg('lore' + i, r.text, x + 44, ry, x + w - 44, ry + rowH);
  });
  const sy = y + h - 70; c.font = font(600, 22); const lw = c.measureText('SOURCE').width + 26;
  rr(c, x + 44, sy, lw, 40, 7); c.fillStyle = C.ink; c.fill(); c.fillStyle = C.cream; c.textBaseline = 'middle'; c.fillText('SOURCE', x + 57, sy + 21);
  c.font = font(400, 28); c.fillStyle = '#5d5547'; c.fillText(cfg.source, x + 60 + lw, sy + 22);
  c.restore();
  reg('lore-title', cfg.title, x, y, x + w, y + 160); reg('lore-src', cfg.source, x, sy, x + w, sy + 44);
}
