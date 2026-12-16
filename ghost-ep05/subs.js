// Closed captions in the style of tape-era Line 21 (CEA-608): white text, one black box per row, untouched by tape noise.
// In this vertical film they sit in the black band under the picture, so they never cover the image.
// Sounds in square brackets (SDH), the operator's barely audible whispers marked (กระซิบ); voices through a door or from up the corridor are named.
import { T, W } from './story.js';

export const BOX = { x: 0, y: 555, w: 1080, h: 810 };
export function buildCaps() {
  const C = [
    { t0: 0.7, t1: T.push[0], text: '[ประตู 308 เปิดค้าง — ข้างในมืด]' },
    { t0: T.push[0], t1: 7.4, text: '[ประตูเอี๊ยด]' },
    { t0: 7.6, t1: 11.8, text: '[ในห้องมืด มีแต่ไฟแดงของกล้องบนโต๊ะ]' },
    { t0: T.shut - .1, t1: T.lamp - .1, text: '[ประตูปิดเองข้างหลัง]' },
    { t0: T.lamp - .1, t1: 14.3, text: '[ไฟโต๊ะเปิดเอง]' },
    { t0: 14.4, t1: 16.6, text: '(กระซิบ) …ไม่มีใครอยู่', it: true },
    { t0: 19.4, t1: 22.2, text: '[เทปวางซ้อนกันเต็มโต๊ะ]' },
    { t0: 22.3, t1: 25.4, text: '(กระซิบ) …ลายมือผม ทั้งหมดเลย', it: true },
    { t0: T.knock - .1, t1: 28.9, text: '[เสียงเคาะ — จากข้างนอกห้อง]' },
    { t0: 29.1, t1: 31.0, text: '(เสียงผู้หญิงข้างนอก) …อย่าตอบนะ', woman: true },
    { t0: 31.1, t1: 34.5, text: '(เสียงเขาเองข้างนอก) …เปิดประตูหน่อย ผมเอง', room: true },
    { t0: 34.7, t1: T.die, text: '(กระซิบ) …คนข้างนอก คือผมเอง', it: true },
    { t0: T.die, t1: T.restart, text: '[แบตเตอรี่หมด]' },
    { t0: T.restart, t1: T.recOff, text: '[เทปเล่นใหม่ — ตีสาม]' },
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
  { id: 'ep', text: 'EP.5', font: "600 38px 'Plex Thai'", col: '#9d9a90', y: 330 },
  { id: 'title', text: 'เทปม้วนสุดท้าย', font: "700 76px 'Plex Thai'", col: '#f2f2ec', y: 400 },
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
