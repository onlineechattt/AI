// Game-style windows for Part 3: menu/status window, quest window (objectives, reward, buttons, cursor),
// SYSTEM / WARNING boxes (red frame), a quest tracker HUD, a choice menu and a follow button.
// They replace the cream info card for this film only .
import { W, C, seg, eo, back, clamp, lerp, rr, poly, icon, font, reg } from './engine.js';

export const G = { body: 'rgba(22,26,48,.95)', head: '#2f3c5c', gold: '#e2c27a', goldD: '#8a7448', text: '#f3ead8', dim: '#a9a2b8', red: C.red, green: C.green, orange: C.orange, blue: '#6d8fd6' };

// window open/close: unfolds vertically (back-ease), folds on close
export function openT(t, t0, t1, d = .24) {
  if (t < t0 || t > t1) return null;
  const a = seg(t, t0, t0 + d), c = seg(t, t1 - .16, t1);
  return { sy: Math.max(.02, back(a, 1.6) * (1 - c)), a: Math.min(1, a * 3) * (1 - c * .6) };
}
function frame(ctx, x, y, w, h, danger) {
  const gold = danger ? G.red : G.gold;
  rr(ctx, x + 6, y + 12, w, h, 16); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill();
  rr(ctx, x, y, w, h, 16); ctx.fillStyle = G.body; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = gold; ctx.stroke();
  rr(ctx, x + 10, y + 10, w - 20, h - 20, 10); ctx.lineWidth = 2; ctx.strokeStyle = danger ? 'rgba(212,72,59,.55)' : G.goldD; ctx.stroke();
  for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { ctx.fillStyle = gold; poly(ctx, [[cx, cy - 13], [cx + 13, cy], [cx, cy + 13], [cx - 13, cy]]); ctx.fill(); ctx.fillStyle = G.body; poly(ctx, [[cx, cy - 5], [cx + 5, cy], [cx, cy + 5], [cx - 5, cy]]); ctx.fill(); }
}
function header(ctx, x, y, w, title, en, danger, badge) {
  rr(ctx, x + 18, y + 18, w - 36, 78, 8); ctx.fillStyle = danger ? '#5a1f22' : G.head; ctx.fill();
  let tx = x + 44;
  if (badge) { ctx.fillStyle = danger ? G.red : G.orange; poly(ctx, [[tx + 22, y + 30], [tx + 44, y + 57], [tx + 22, y + 84], [tx, y + 57]]); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = font(700, 38); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(badge, tx + 22, y + 60); ctx.textAlign = 'left'; tx += 64; }
  ctx.fillStyle = G.text; ctx.font = font(700, 44); ctx.textBaseline = 'middle'; ctx.fillText(title, tx, y + 58);
  if (en) { ctx.font = font(600, 22); ctx.fillStyle = danger ? '#f0a59c' : G.gold; ctx.letterSpacing = '3px'; const ew = ctx.measureText(en).width; ctx.fillText(en, x + w - 44 - ew, y + 60); ctx.letterSpacing = '0px'; }
}
function bar(ctx, x, y, w, h, frac, col) {
  rr(ctx, x, y, w, h, h / 2); ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fill();
  if (frac > 0) { rr(ctx, x, y, Math.max(h, w * frac), h, h / 2); ctx.fillStyle = col; ctx.fill(); }
  rr(ctx, x, y, w, h, h / 2); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.stroke();
}
export function cursorHand(ctx, x, y, press = 0) {
  ctx.save(); ctx.translate(x, y); const s = 1 - .15 * press; ctx.scale(s, s);
  ctx.fillStyle = '#fff'; ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  poly(ctx, [[0, 0], [0, 52], [13, 40], [24, 64], [34, 59], [23, 36], [40, 36]]); ctx.fill(); ctx.stroke();
  if (press > .3) { ctx.strokeStyle = `rgba(255,255,255,${press})`; ctx.lineWidth = 4; for (let i = 0; i < 5; i++) { const a = -2.4 + i * .35; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26); ctx.lineTo(Math.cos(a) * 44, Math.sin(a) * 44); ctx.stroke(); } }
  ctx.restore();
}

/* gameWin(ctx, t, t0, t1, cfg, cy)
   cfg: { title, en, badge, danger, w, lines:[ ... ] } where each line is one of
     { k, v, t, col }                     key → value row
     { bar: label, v, max, from, t, col, txt }   progress bar (value rolls from `from`)
     { obj: text, t, done }               objective with a checkbox (ticks at `done`)
     { skill: name, lv, t, isNew }        skill row with a level tag
     { text, t, col, size }               plain line
     { reward: text, t }                  reward strip
     { stamp: text, t }                   red framed stamp
     { buttons: [a, b], t, press }        two buttons, the first pressed at `press`
*/
export function gameWin(ctx, t, t0, t1, cfg, cy = 760) {
  const o = openT(t, t0, t1); if (!o) return;
  const w = cfg.w || 940, x = (W - w) / 2;
  const LH = { k: 76, bar: 84, obj: 78, skill: 74, text: 62, reward: 96, stamp: 120, buttons: 112 };
  const kind = l => l.k !== undefined ? 'k' : l.bar !== undefined ? 'bar' : l.obj !== undefined ? 'obj' : l.skill !== undefined ? 'skill' : l.reward !== undefined ? 'reward' : l.stamp !== undefined ? 'stamp' : l.buttons ? 'buttons' : 'text';
  const h = 130 + cfg.lines.reduce((s, l) => s + LH[kind(l)], 0) + 20, y = cy - h / 2;
  ctx.save(); ctx.globalAlpha *= o.a; ctx.translate(0, cy); ctx.scale(1, o.sy); ctx.translate(0, -cy);
  frame(ctx, x, y, w, h, cfg.danger); header(ctx, x, y, w, cfg.title, cfg.en, cfg.danger, cfg.badge);
  let ly = y + 122;
  for (const l of cfg.lines) {
    const k = kind(l), lh = LH[k], a = l.t === undefined ? 1 : seg(t, l.t, l.t + .22);
    if (a > 0) {
      ctx.save(); ctx.globalAlpha *= a; ctx.translate((1 - eo(a)) * 24, 0); ctx.textBaseline = 'middle';
      const my = ly + lh / 2;
      if (k === 'k') {
        ctx.fillStyle = G.gold; poly(ctx, [[x + 48, my - 8], [x + 60, my], [x + 48, my + 8]]); ctx.fill();
        ctx.fillStyle = G.dim; ctx.font = font(400, 36); ctx.fillText(l.k, x + 74, my + 2);
        const st = back(seg(t, (l.t || 0) + .05, (l.t || 0) + .3), 2.6);
        ctx.save(); ctx.translate(x + 300, my); ctx.scale(.7 + .3 * st, .7 + .3 * st); ctx.fillStyle = l.col || G.text; ctx.font = font(700, 42); ctx.fillText(l.v, 0, 2); ctx.restore();
        reg('win-' + l.k, l.k + ' ' + l.v, x, ly, x + w, ly + lh);
      } else if (k === 'bar') {
        const f = eo(seg(t, l.t || 0, (l.t || 0) + .8)), val = Math.round(lerp(l.from ?? l.v, l.v, f));
        ctx.fillStyle = G.dim; ctx.font = font(600, 30); ctx.fillText(l.bar, x + 48, my - 16);
        bar(ctx, x + 48, my + 6, w - 300, 22, val / l.max, l.col || G.green);
        ctx.fillStyle = l.col === G.orange ? G.orange : G.text; ctx.font = font(700, 36); const txt = l.txt ? l.txt(val) : `${val}/${l.max}`; const tw = ctx.measureText(txt).width; ctx.fillText(txt, x + w - 48 - tw, my + 14);
        reg('win-' + l.bar, l.bar + ' ' + (l.txt ? l.txt(l.v) : `${l.v}/${l.max}`), x, ly, x + w, ly + lh);
      } else if (k === 'obj') {
        const d = l.done !== undefined && t >= l.done, dk = back(seg(t, l.done ?? 1e9, (l.done ?? 1e9) + .25), 2.4);
        rr(ctx, x + 48, my - 20, 40, 40, 8); ctx.lineWidth = 3; ctx.strokeStyle = d ? G.green : G.gold; ctx.stroke();
        if (d) { ctx.fillStyle = G.green; rr(ctx, x + 48, my - 20, 40, 40, 8); ctx.fill(); icon(ctx, 'check', x + 68, my, 32 * dk, '#fff'); }
        ctx.fillStyle = d ? G.dim : G.text; ctx.font = font(400, 38); ctx.fillText(l.obj, x + 108, my + 2);
        if (d) { const tw = ctx.measureText(l.obj).width; ctx.fillStyle = G.dim; ctx.fillRect(x + 108, my, tw * dk, 3); }
        reg('win-obj-' + l.obj, l.obj, x, ly, x + w, ly + lh);
      } else if (k === 'skill') {
        rr(ctx, x + 40, ly + 6, w - 80, lh - 12, 10); ctx.fillStyle = l.isNew ? 'rgba(242,140,40,.18)' : 'rgba(255,255,255,.05)'; ctx.fill();
        icon(ctx, 'star', x + 74, my, 30, l.isNew ? G.orange : G.gold);
        ctx.fillStyle = G.text; ctx.font = font(600, 36); ctx.fillText(l.skill, x + 104, my + 2);
        ctx.font = font(700, 28); const lw = ctx.measureText(l.lv).width + 28; rr(ctx, x + w - 64 - lw, my - 20, lw, 40, 20); ctx.fillStyle = l.isNew ? G.orange : G.head; ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(l.lv, x + w - 50 - lw, my + 2);
        if (l.isNew) { const p = .5 + .5 * Math.sin(t * 10); ctx.fillStyle = `rgba(255,255,255,${.6 + .4 * p})`; ctx.font = font(700, 22); ctx.fillText('NEW!', x + w - 150 - lw, my + 2); }
        reg('win-sk-' + l.skill, l.skill + ' ' + l.lv, x, ly, x + w, ly + lh);
      } else if (k === 'reward') {
        rr(ctx, x + 40, ly + 8, w - 80, lh - 16, 12); ctx.fillStyle = 'rgba(226,194,122,.14)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = G.goldD; ctx.stroke();
        ctx.fillStyle = G.gold; ctx.font = font(600, 24); ctx.letterSpacing = '3px'; ctx.fillText('REWARD', x + 64, my + 2); ctx.letterSpacing = '0px';
        ctx.fillStyle = G.text; ctx.font = font(700, 38); ctx.fillText(l.reward, x + 210, my + 2);
        reg('win-rw', 'REWARD ' + l.reward, x, ly, x + w, ly + lh);
      } else if (k === 'stamp') {
        const s = back(seg(t, l.t, l.t + .25), 3);
        ctx.save(); ctx.translate(W / 2, my); ctx.rotate(-.06); ctx.scale(.6 + .4 * s, .6 + .4 * s);
        ctx.font = font(700, 60); const sw = ctx.measureText(l.stamp).width + 70;
        rr(ctx, -sw / 2, -46, sw, 92, 10); ctx.fillStyle = 'rgba(212,72,59,.15)'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = G.red; ctx.stroke();
        ctx.fillStyle = G.red; ctx.textAlign = 'center'; ctx.fillText(l.stamp, 0, 4); ctx.textAlign = 'left'; ctx.restore();
        reg('win-stamp', l.stamp, x, ly, x + w, ly + lh);
      } else if (k === 'buttons') {
        const bw = (w - 136) / 2, pr = l.press ? seg(t, l.press, l.press + .12) * (1 - seg(t, l.press + .2, l.press + .4)) : 0, done = l.press && t >= l.press + .12;
        l.buttons.forEach((b, i) => {
          const bx = x + 48 + i * (bw + 40), sq = i === 0 ? pr * 6 : 0;
          rr(ctx, bx, ly + 18 + sq, bw, lh - 36, 14); ctx.fillStyle = i === 0 ? (done ? G.green : '#c9803f') : 'rgba(255,255,255,.08)'; ctx.fill();
          ctx.lineWidth = 3; ctx.strokeStyle = i === 0 ? '#f6d58e' : G.goldD; ctx.stroke();
          ctx.fillStyle = i === 0 ? '#fff' : G.dim; ctx.font = font(700, 40); ctx.textAlign = 'center'; ctx.fillText(i === 0 && done ? '✓ ' + b : b, bx + bw / 2, ly + lh / 2 + 2 + sq); ctx.textAlign = 'left';
        });
        if (l.cursorFrom) { const m = eo(seg(t, l.cursorFrom, l.press)); cursorHand(ctx, lerp(x + w - 120, x + 48 + bw * .6, m), lerp(ly + 230, ly + lh / 2, m), pr); }
        reg('win-btn', l.buttons.join(' '), x, ly, x + w, ly + lh);
      } else {
        ctx.fillStyle = l.col || G.text; ctx.font = font(l.size ? 700 : 400, l.size || 36); ctx.fillText(l.text, x + 48, my + 2);
        reg('win-tx-' + l.text, l.text, x, ly, x + w, ly + lh);
      }
      ctx.restore();
    }
    ly += lh;
  }
  ctx.restore();
  reg('win-title', cfg.title + (cfg.en ? ' ' + cfg.en : ''), x, y, x + w, y + 100);
}

// small HUD in the top-right corner: the main quest's objectives
export function questTracker(ctx, t, t0, t1, title, items) {
  const o = openT(t, t0, t1); if (!o) return;
  const w = 470, lh = 50, h = 74 + items.length * lh, x = W - 30 - w, y = 180;
  ctx.save(); ctx.globalAlpha *= o.a; ctx.translate(0, y); ctx.scale(1, o.sy); ctx.translate(0, -y);
  rr(ctx, x, y, w, h, 12); ctx.fillStyle = 'rgba(22,26,48,.86)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = G.gold; ctx.stroke();
  ctx.fillStyle = G.orange; poly(ctx, [[x + 30, y + 18], [x + 44, y + 36], [x + 30, y + 54], [x + 16, y + 36]]); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = font(700, 24); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', x + 30, y + 38); ctx.textAlign = 'left';
  ctx.fillStyle = G.gold; ctx.font = font(600, 30); ctx.fillText(title, x + 58, y + 38);
  items.forEach((it, i) => {
    const iy = y + 74 + i * lh + lh / 2, d = it.done !== undefined && t >= it.done, k = back(seg(t, it.done ?? 1e9, (it.done ?? 1e9) + .25), 2.4);
    rr(ctx, x + 18, iy - 14, 28, 28, 6); ctx.lineWidth = 2; ctx.strokeStyle = d ? G.green : G.dim; ctx.stroke();
    if (d) { rr(ctx, x + 18, iy - 14, 28, 28, 6); ctx.fillStyle = G.green; ctx.fill(); icon(ctx, 'check', x + 32, iy, 22 * k, '#fff'); }
    ctx.fillStyle = d ? G.dim : G.text; ctx.font = font(400, 30); ctx.fillText(it.text, x + 60, iy + 2);
    if (d && k > .2) { const tw = ctx.measureText(it.text).width; ctx.fillStyle = G.dim; ctx.fillRect(x + 60, iy, tw * Math.min(1, k), 2); }
  });
  ctx.restore();
  reg('tracker', title + ' ' + items.map(i => i.text).join(' '), x, y, x + w, y + h);
}

// the final decision: a dialog with three options and a ▶ cursor that follows the narration
export function choiceMenu(ctx, t, t0, t1, opts, sel, cy = 470) {
  const o = openT(t, t0, t1); if (!o) return;
  const w = 960, lh = 118, h = 120 + opts.length * lh + 20, x = (W - w) / 2, y = cy - h / 2;
  ctx.save(); ctx.globalAlpha *= o.a; ctx.translate(0, cy); ctx.scale(1, o.sy); ctx.translate(0, -cy);
  frame(ctx, x, y, w, h); header(ctx, x, y, w, 'เลือกการกระทำ', 'CHOOSE YOUR ACTION', 0, '?');
  opts.forEach((op, i) => {
    const oy = y + 122 + i * lh, on = sel(t) === i, a = seg(t, op.t, op.t + .22);
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    rr(ctx, x + 40, oy + 8, w - 80, lh - 16, 12); ctx.fillStyle = on ? 'rgba(242,140,40,.22)' : 'rgba(255,255,255,.05)'; ctx.fill(); if (on) { ctx.lineWidth = 3; ctx.strokeStyle = G.orange; ctx.stroke(); }
    ctx.fillStyle = G.orange; ctx.beginPath(); ctx.arc(x + 96, oy + lh / 2, 30, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = font(700, 38); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), x + 96, oy + lh / 2 + 2); ctx.textAlign = 'left';
    ctx.fillStyle = G.text; ctx.font = font(600, 38); ctx.fillText(op.th, x + 146, oy + lh / 2 - 14);
    ctx.fillStyle = G.dim; ctx.font = font(400, 24); ctx.fillText(op.en, x + 148, oy + lh / 2 + 28);
    if (on) { const b = 6 * Math.sin(t * 9); ctx.fillStyle = G.gold; poly(ctx, [[x + 14 + b, oy + lh / 2 - 18], [x + 38 + b, oy + lh / 2], [x + 14 + b, oy + lh / 2 + 18]]); ctx.fill(); }
    ctx.restore();
    reg('choice' + i, (i + 1) + ' ' + op.th + ' ' + op.en, x, oy, x + w, oy + lh);
  });
  ctx.restore();
}

// "+ ติดตาม" button pressed by the cursor, then a bell rings
export function followBtn(ctx, t, t0, t1, press, cy = 1640) {
  const o = openT(t, t0, t1); if (!o) return;
  const done = t >= press + .1, pr = seg(t, press, press + .1) * (1 - seg(t, press + .2, press + .35));
  const label = done ? '✓ ติดตามแล้ว' : '+ ติดตาม';
  ctx.font = font(700, 50); const w = Math.max(ctx.measureText('✓ ติดตามแล้ว').width, ctx.measureText('+ ติดตาม').width) + 150, h = 104, x = (W - w) / 2, y = cy - h / 2;
  ctx.save(); ctx.globalAlpha *= o.a; ctx.translate(W / 2, cy); ctx.scale(1 - .06 * pr, (1 - .06 * pr) * o.sy); ctx.translate(-W / 2, -cy);
  rr(ctx, x + 4, y + 10, w, h, 52); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill();
  rr(ctx, x, y, w, h, 52); ctx.fillStyle = done ? G.head : C.red; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = done ? G.gold : '#f6b3a9'; ctx.stroke();
  // bell
  const bx = x + 62, by = cy, sw = done ? .5 * Math.sin((t - press) * 30) * Math.exp(-(t - press) * 2.5) : 0;
  ctx.save(); ctx.translate(bx, by - 18); ctx.rotate(sw); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-18, 20); ctx.quadraticCurveTo(-18, -14, 0, -16); ctx.quadraticCurveTo(18, -14, 18, 20); ctx.lineTo(24, 28); ctx.lineTo(-24, 28); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.arc(0, 34, 6, 0, 7); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, W / 2 + 34, cy + 3); ctx.textAlign = 'left';
  ctx.restore();
  if (t > press - .7 && t < press + .8) { const m = eo(seg(t, press - .7, press)); cursorHand(ctx, lerp(W - 140, W / 2 + 40, m), lerp(cy + 260, cy + 10, m), pr); }
  reg('follow', 'ติดตาม', x, y, x + w, y + h);
}
