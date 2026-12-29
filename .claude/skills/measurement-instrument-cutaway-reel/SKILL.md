---
name: measurement-instrument-cutaway-reel
description: สร้าง Reel ไทยอธิบายกลไกและการอ่านเครื่องมือวัดจากภาพตัด เช่น นาฬิกาวัด เวอร์เนียร์ ไมโครมิเตอร์ และเครื่องวัดไฟ วิเคราะห์โครงเรื่อง กลไก สเกล และข้อจำกัดก่อนทำวิดีโอ
---

# เครื่องมือวัดผ่านภาพตัด

1. ถ้ามีคลิปอ้างอิง ให้ตรวจเฟรมและฟังเสียง จดเวลา เป้าหมายช็อต การขยับชิ้นส่วน ลำดับป้าย ฟอนต์ เสียงพูด เอฟเฟกต์ ดนตรี และวิธีปิดเรื่อง ใช้ [ตัวอย่างการถอดโครง](references/reference-analysis.md)
2. ก่อนสร้างภาพหรือเสียง กรอก [แบบวิเคราะห์](references/analysis-template.md) ให้ครบ ระบุสิ่งที่วัด รุ่น อินพุต ลำดับชิ้นส่วน ผลบนหน้าจอ หน่วย ระยะต่อขีดและต่อรอบ ค่าฐาน เงื่อนไขและจุดอ่านผิด พร้อมหลักฐานตามรุ่น เขียนโครงรายฉากพร้อมภาพ การกระทำ คำพากย์และผลที่ต้องตรวจ
3. เปิดด้วยค่าหรือพฤติกรรมที่ชวนสงสัย พาเข้าไปดูด้านในตามเหตุและผล กลับมาอ่านด้วยตัวอย่างที่คำนวณได้ ปิดด้วยกรณีอ่านผิดบ่อยและกฎจำง่าย สำหรับไฟบ้าน ใช้ภาพจำลองอธิบายหลักการและข้อจำกัด อ้างคู่มือรุ่นและ [HSE GS38](https://www.hse.gov.uk/pubns/priced/gs38.pdf#page=6) สำหรับตัวตรวจแรงดันขั้วเดียว
4. ใช้ Noto Sans Thai และโทนสว่างเป็นค่าเริ่มต้น ให้สีแยกอุปกรณ์ ตัวส่งผ่านและผลอ่าน สร้างเข็มและขีดจากค่าจำลองร่วมกัน ระบุเมื่อภาพขยายต่างจากสเกลจริง ให้หัววัดเคลื่อนก่อนผลและค้างเฟรมให้ลองอ่าน
5. สังเคราะห์เสียงไทยหนึ่งเทกด้วย Gemini 2.5 Flash TTS ที่อุณหภูมิเริ่มต้นและความเร็ว 1.0× ล็อกเสียงกับสไตล์ต่อผู้พูด จุดตัดอิงเสียงจริง ตรวจคำเฉพาะ หน่วยและคำลงท้ายบนไฟล์ส่ง ใส่ลายน้ำเมื่อผู้ใช้กำหนด และงดแสดงเลขนับเวลา
6. ตรวจคู่มือ ตรวจขีดและเข็มด้วยอย่างน้อยหนึ่งค่าที่อ่านง่ายและหนึ่งค่าที่มักผิด ตรวจเสียงกับภาพจากไฟล์เรนเดอร์ ประเมินทั้งแปดด้านตาม [เกณฑ์ตรวจ](references/review.md) อ่าน [ตัวอย่างนาฬิกาวัด](references/storyboard.md) สำหรับโครงรายฉากและคำสั่งเรนเดอร์

## Quality, Voice & Anti-Flicker Standards
- **Lightweight 3D & Zero-Flicker Rendering:** Pre-render heavy 3D backdrops to optimized JPEG (50–400 KB) instead of live per-frame WebGL where possible. Avoid `mixBlendMode: 'screen'` and full-frame `filter: blur(...)`. When rendering via Chromium/Remotion/HyperFrames, use `--gl=angle --concurrency=1` and run `python3 scripts/verify_flicker.py <output.mp4>` to confirm **0 non-transition flicker frames** before delivery.
- **Voice & Neutral Thai Phrasing:** Synthesize narration in one continuous pass (`gemini-2.5-flash-preview-tts`, default temperature, natural `1.0x` speed — never speed up). Spell out Thai numbers and technical terms in words. **Avoid `ครับ`, `คะ`, `ค่ะ` in narration scripts** to reduce TTS pronunciation/tone errors unless explicitly requested. Proof the actual WAV audio and duck BGM to `-16 dB` (`volume=0.13–0.14`) under `-15 LUFS` speech.
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** (`font-display: block`), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
