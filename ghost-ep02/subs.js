// Closed captions in the style of tape-era Line 21 (CEA-608): white text, one black box per row, untouched by tape noise.
// In this vertical film they sit in the black band under the picture, so they never cover the image.
// Sounds in square brackets (SDH), the operator's barely audible whispers marked (กระซิบ).
import { T, W } from './story.js';

export const BOX = { x: 0, y: 555, w: 1080, h: 810 };
export function buildCaps() {
  const C = [
    { t0: 0.7, t1: T.knock1 - .05, text: '[เสียงไฟนีออนดังหึ่ง]' },
    { t0: T.knock1, t1: 4.9, text: '[ก๊อก… ก๊อก… ก๊อก — จากในห้อง 308]' },
    { t0: 10.2, t1: 12.8, text: '(กระซิบ) …มีคนอยู่ในห้องผม', it: true },
    { t0: T.lampOff - .05, t1: 16.0, text: '[แกร๊ก — สวิตช์ไฟ]' },
    { t0: T.handle[0], t1: T.open[0], text: '[แกร๊ก — มือจับประตูขยับ]' },
    { t0: T.open[0], t1: T.open[1], text: '[ประตูค่อยๆ เปิด เอี๊ยด…]' },
    { t0: 26.4, t1: 29.0, text: '(กระซิบ) …มันถ่ายผมอยู่', it: true },
    { t0: T.shut, t1: T.turnBack[1], text: '[ปึก — ประตูห้อง 308 ปิด]' },
    { t0: T.knock2, t1: T.recOff, text: '[ก๊อก ก๊อก ก๊อก — จากในห้อง 308]' },
  ];
  C.sort((a, b) => a.t0 - b.t0);
  for (let k = 0; k < C.length - 1; k++) C[k].t1 = Math.min(C[k].t1, C[k + 1].t0);
  return C;
}
export function drawCaps(x, caps, t) {
  const c = caps.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  const fs = 46, rh = 70, y = BOX.y + BOX.h + 92;
  x.font = `600 ${fs}px 'Plex Thai'`; x.textBaseline = 'middle'; x.textAlign = 'left';
  const w = x.measureText(c.text).width + fs * 1.2, x0 = Math.round(540 - w / 2);
  x.fillStyle = '#000'; x.fillRect(x0, y - rh / 2, w, rh);
  x.fillStyle = c.it ? '#d9d9d2' : '#f2f2f2';
  x.fillText(c.text, x0 + fs * .6, y + 3);
}
// the series header in the top band (constant for the whole tape)
export const HEAD = [
  { id: 'ep', text: 'EP.2', font: "600 38px 'Plex Thai'", col: '#9d9a90', y: 330 },
  { id: 'title', text: 'ใครอยู่ในห้อง 308?', font: "700 76px 'Plex Thai'", col: '#f2f2ec', y: 400 },
  { id: 'sub', text: 'เทปบันทึกจากหอพัก ชั้น 3', font: "400 34px 'Plex Thai'", col: '#8f8c82', y: 474 },
];
export function drawHead(x, a = 1) {
  x.save(); x.globalAlpha = a; x.textAlign = 'center'; x.textBaseline = 'middle';
  for (const h of HEAD) { x.font = h.font; x.fillStyle = h.col; x.fillText(h.text, 540, h.y); }
  x.restore();
}
export function headBoxes(x) {
  return HEAD.map(h => { x.font = h.font; const w = x.measureText(h.text).width; return { id: h.id, text: h.text, x0: 540 - w / 2, y0: h.y - 40, x1: 540 + w / 2, y1: h.y + 40 }; });
}
