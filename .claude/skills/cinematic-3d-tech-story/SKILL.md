---
name: cinematic-3d-tech-story
description: สร้างคลิปอธิบายเทคโนโลยีแนวตั้งภาษาไทย โดยสร้างโมเดล 3 มิติเอง ทำภาพแยกชิ้นส่วน ใช้ภาพถ่ายจริงพร้อมเครดิต และเล่าเรื่องด้วยเสียงพากย์ Gemini ที่พาผู้ชมตามกลไกทีละฉาก
---

# คลิปเล่าเรื่องเทคโนโลยีด้วย 3D และภาพถ่าย

ใช้เมื่อผู้ใช้ต้องการรู้ว่าอุปกรณ์หรือเทคโนโลยีทำงานอย่างไร และต้องการให้เห็นชิ้นส่วนหรือการส่งต่อข้อมูล ใช้ตัวอย่าง AirTag เป็นแม่แบบการผลิต เปลี่ยนโมเดล กลไก และเรื่องเล่าตามหัวข้อ

1. เปิดด้วยชื่อหัวข้อหรือคำถามเดียวกับที่เสียงพากย์พูดจริง เล่าเรื่องจากสถานการณ์จับต้องได้ พาผู้ชมดูชิ้นส่วน ตามกลไกทีละจุด แล้วปิดด้วยผลลัพธ์ที่คนดูจะพบ
2. ตรวจกลไกจากเอกสารผู้ผลิตหรือแหล่งหลัก ตกลงรุ่นอุปกรณ์เดียวกันเมื่อโครงสร้างต่างกัน หาภาพถ่ายที่ยืนยันชิ้นส่วนหรือบริบทได้ ตรวจเครดิตและสิทธิ์จากหน้าต้นทาง ระบุบนภาพและในบันทึกแหล่งที่มา รักษาภาพถ่ายให้แยกจากภาพแผนผังและทำป้ายเมื่อโมเดลเป็นภาพจำลอง
3. สร้างชิ้นส่วนเป็นเมชแยกด้วย Three.js หรือ Blender ทำวัสดุและแสงใหม่ ใช้ภาพแยกชิ้นส่วนเฉพาะตอนช่วยให้เข้าใจ ทำตำแหน่งป้ายจากจุดบนโมเดล และส่งออก GLB เมื่อจะส่งโมเดลต่อ ภาพถ่ายควรตอบคำถามของฉาก เช่น ฝาเปิดอย่างไรหรือแบตอยู่ที่ไหน
4. เขียนบทไทยเป็นย่อหน้าตามฉาก พากย์ด้วย `gemini-2.5-flash-preview-tts` เพียงเสียงเดียวและคำสั่งโทนคงที่ ใช้ความรู้สึกจากถ้อยคำและจังหวะเว้น สังเคราะห์ทั้งคลิปต่อเนื่องในหนึ่งเทก ใช้ค่า temperature เริ่มต้นและคงความเร็วพูด 1× ตรวจจากเสียงจริงก่อนยึดจุดเปลี่ยนฉาก
5. คำนวณภาพทุกเฟรมจากเวลาในไทม์ไลน์ เพื่อให้พัลส์ แสง ป้าย และกล้องตรงกัน เรนเดอร์ 9:16 ตรวจภาษาไทย ป้ายทับโมเดล การตัดขอบรูป เลขและหน่วย ตลอดจนการได้ยินคำเปิดและเสียงทุกฉากจาก MP4 ดนตรีกับเอฟเฟกต์ควรอยู่ใต้เสียงพูด ให้ส่งคลิปและแหล่งภาพควบคู่กัน

ใช้ [ตัวอย่างและขั้นตอนเรียกตัวเรนเดอร์](references/airtag.md) เมื่อต้องการรันงานต้นแบบหรือดัดแปลงไปทำอุปกรณ์อื่น

## Quality, Voice & Anti-Flicker Standards
- **Lightweight 3D & Zero-Flicker Rendering:** Pre-render heavy 3D backdrops to optimized JPEG (50–400 KB) instead of live per-frame WebGL where possible. Avoid `mixBlendMode: 'screen'` and full-frame `filter: blur(...)`. When rendering via Chromium/Remotion/HyperFrames, use `--gl=angle --concurrency=1` and run `python3 scripts/verify_flicker.py <output.mp4>` to confirm **0 non-transition flicker frames** before delivery.
- **Voice & Neutral Thai Phrasing:** Synthesize narration in one continuous pass (`gemini-2.5-flash-preview-tts`, default temperature, natural `1.0x` speed — never speed up). Spell out Thai numbers and technical terms in words. **Avoid `ครับ`, `คะ`, `ค่ะ` in narration scripts** to reduce TTS pronunciation/tone errors unless explicitly requested. Proof the actual WAV audio and duck BGM to `-16 dB` (`volume=0.13–0.14`) under `-15 LUFS` speech.
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** (`font-display: block`), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
