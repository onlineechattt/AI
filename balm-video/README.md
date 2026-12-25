# วิดีโอ "กว่าจะมาเป็นโลชั่น" — Lil Bulle omega+ Organic Lotion

วิดีโอแนวตั้ง 9:16 (1080x1920) สไตล์กระดาษตัดแปะ

## ไฟล์
- `lotion-with-sound.mp4` — ฉบับล่าสุด มีเสียงพากย์ + เพลง (57.6 วินาที)
- `lotion-booth-16x9.mp4` — ฉบับเปิดทีวีหน้าบูธ จอแนวนอน 1920x1080 จัดวางใหม่ทุกฉาก (ข้อความซ้าย ภาพขวา) สร้างจาก `tv.html` ด้วย `node render.cjs out.mp4 --tv` แล้วใส่เสียง `soundtrack.m4a`
- `lotion-silent.mp4` — ภาพอย่างเดียว (ใช้ตอนต้องการมิกซ์เสียงใหม่)
- `soundtrack.m4a` — เสียงพากย์ + เพลงที่มิกซ์แล้ว
- `balm-example.mp4` — ฉบับแรก (บาล์ม) เก็บไว้อ้างอิง
- `index.html` — ตัววาดภาพเคลื่อนไหว เปิดในเบราว์เซอร์เพื่อดูแบบสด
- `render.cjs` — สร้าง MP4 จาก `index.html`
- `lotion.jpg`, `lotion_cut.png`, `logo.png` และรูปสินค้าอื่น ๆ — รูปที่ใช้ในวิดีโอ

## สร้างวิดีโอใหม่
```bash
node render.cjs lotion-silent.mp4          # ภาพอย่างเดียว
ffmpeg -i lotion-silent.mp4 -i soundtrack.m4a -map 0:v -map 1:a -c:v copy -c:a copy -shortest lotion-with-sound.mp4
```
ต้องมี Node.js, Playwright (Chromium), ffmpeg และฟอนต์ไทย (fonts-thai-tlwg)

เสียงพากย์: ElevenLabs เสียง "Thrisha" (ภาษาไทย) — เพลง: ElevenLabs Music
