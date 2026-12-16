// Closed captions in the style of tape-era Line 21 (CEA-608): white text, one black box per row, untouched by tape noise.
// In this vertical film they sit in the black band under the picture, so they never cover the image.
// Sounds in square brackets (SDH), the operator's barely audible whispers marked (กระซิบ); voices through a door or from up the corridor are named.
import { T, W } from './story.js';

export const BOX = { x: 0, y: 555, w: 1080, h: 810 };
export function buildCaps() {
  const C = [
    { t0: 0.7, t1: 5.4, text: '[เสียงไฟนีออนดังหึ่ง — ไฟเหลือดวงเดียว]' },
    { t0: 5.6, t1: 9.0, text: '(กระซิบ) …เธอ ยังยืนอยู่ตรงนั้น', it: true },
    { t0: T.knockA - .1, t1: 11.7, text: '[เสียงเคาะ — ห้อง 312]' },
    { t0: T.knockB - .1, t1: 13.9, text: '[เสียงเคาะ — ห้อง 310]' },
    { t0: 14.0, t1: 16.6, text: '(กระซิบ) …ไม่ใช่เธอหรอก', it: true },
    { t0: T.knockC - .1, t1: 20.3, text: '[เสียงเคาะ — ห้อง 308 ข้างหลังเขา]' },
    { t0: T.knockD - .1, t1: 22.5, text: '[เคาะช้าๆ 3 ครั้ง]' },
    { t0: T.speak, t1: 25.0, text: '(เสียงผู้หญิง) …อย่าตอบนะ', woman: true },
    { t0: T.call, t1: 32.4, text: '(เสียงจากในห้อง 308) …เปิดประตูหน่อย ผมเอง', room: true },
    { t0: T.last[0], t1: 35.4, text: '[ไฟดวงสุดท้ายดับ]' },
    { t0: T.latch, t1: T.back[0], text: '[เสียงกลอนประตู… ประตูค่อยๆ เปิด]' },
    { t0: T.back[0], t1: T.recOff, text: '[ไฟกลับมาติด]' },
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
  { id: 'ep', text: 'EP.4', font: "600 38px 'Plex Thai'", col: '#9d9a90', y: 330 },
  { id: 'title', text: 'ผู้หญิงปลายทางเดิน', font: "700 76px 'Plex Thai'", col: '#f2f2ec', y: 400 },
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
