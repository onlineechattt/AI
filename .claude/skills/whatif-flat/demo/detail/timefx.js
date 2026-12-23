// What-If Flat: stopped time and rewinding (first made for the finale of "ถ้าเอไปต่างโลก").
// Stopped time: the scene is drawn twice — everything frozen into an offscreen canvas, greyed and cooled; whoever can
// still move is drawn on top in colour, so nobody is drawn twice. A translucent clock sits over the grey.
// Rewinding: play the scene's own timeline backwards and lay tape lines and a ◀◀ label over it.
import { W, H, mulberry, poly, font, reg } from './engine.js';
import { timeClock } from './creatures.js';

let buf = null;
// drawLayer(ctx, layer) draws the whole scene under its own camera; layer is 'all', 'still' (only what is frozen)
// or 'mover' (only who moves through stopped time). fz 0..1 is how far time has stopped.
// clock: { t, t0, x, y, r } — the clock's hands spin from t0, then stop.
export function frozenFrame(c, fz, drawLayer, clock) {
  if (fz <= 0) { drawLayer(c, 'all'); return; }
  if (!buf) { buf = document.createElement('canvas'); buf.width = W; buf.height = H; }
  const b = buf.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, W, H);
  drawLayer(b, 'still');
  c.filter = `grayscale(${.88 * fz}) contrast(${1 + .1 * fz})`; c.drawImage(buf, 0, 0); c.filter = 'none';
  c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = .8 * fz; c.fillStyle = 'rgb(196,210,240)'; c.fillRect(0, 0, W, H); c.restore();
  if (clock) timeClock(c, clock.x ?? 540, clock.y ?? 760, clock.r ?? 330, clock.t, clock.t0, .4 * fz);
  drawLayer(c, 'mover');
}
// time stops and starts with an eased ramp: up over 0.4 s from t0, back down over 0.15 s at t1
export const freezeRamp = (t, t0, t1) => t < t0 || t > t1 + .15 ? 0 : Math.min(1, (t - t0) / .4) * (t > t1 ? 1 - (t - t1) / .15 : 1);

// tape lines, flicker bands and a ◀◀ label; k 0..1 fades it. label = '' draws the arrows alone (for a flash under half a second,
// too short to read)
export function tapeRewind(c, t, k, label = 'ย้อนเวลา') {
  if (k <= 0) return;
  c.save(); c.globalAlpha = k;
  c.fillStyle = 'rgba(255,255,255,.06)'; for (let y = 0; y < H; y += 6) c.fillRect(0, y, W, 2);
  const r = mulberry(Math.floor(t * 30)); for (let i = 0; i < 3; i++) { const y = r() * H; c.fillStyle = `rgba(255,255,255,${.15 + r() * .2})`; c.fillRect(0, y, W, 6 + r() * 20); }
  c.fillStyle = 'rgba(255,255,255,.95)'; for (const dx of [0, 52]) { poly(c, [[110 + dx, 180], [60 + dx, 215], [110 + dx, 250]]); c.fill(); }
  if (label) { c.font = font(700, 54); c.textBaseline = 'middle'; c.fillText(label, 190, 218); reg('rewind', label, 60, 180, 460, 256); }
  c.restore();
}
