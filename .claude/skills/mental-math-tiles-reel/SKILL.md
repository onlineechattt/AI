---
name: mental-math-tiles-reel
description: สร้างคลิปคณิตคิดเร็วภาษาไทยแนวตั้งด้วยช่องตัวเลข ตัวดำเนินการ สีตามหน้าที่ และโจทย์ให้คิดก่อนเฉลย ใช้กับเปอร์เซ็นต์ เศษส่วน หรือสูตรสั้นที่อธิบายได้ด้วยตัวอย่างหลายกรณี
---

# คิดเลขด้วยช่องตัวเลข

1. เปิดด้วยโจทย์และผลที่เข้าใจง่ายในเวลาไม่กี่วินาที แล้วแสดงเหตุผลที่วิธีลัดใช้ได้
2. พิสูจน์สูตรก่อนทำภาพ ทดลองอย่างน้อยสามกรณีที่ต่างกันตรงหลักคิด ระบุขอบเขตของวิธีลัด โดยเฉพาะตัวหาร เศษส่วน เปอร์เซ็นต์ และจุดทศนิยม
3. ให้แต่ละหลักหรือองค์ประกอบมีช่องของตัวเอง เน้นสีโจทย์ ตัวดำเนินการ และผลลัพธ์แยกกัน ทำทีละการแปลงและพักสายตาก่อนเปลี่ยน ตัวอย่างที่มีทศนิยมให้จุดทศนิยมอยู่กับตัวเลขตลอดการเคลื่อน
4. ใช้โจทย์ฝึกใหม่ที่ทดสอบกฎเดิม เว้นให้คิดก่อนเฉลย แล้วแสดงทั้งวิธีและคำตอบ ตรวจว่าแถบสรุปหรือหัวเรื่องยังไม่เปิดผลในช่วงทาย
5. ใช้เสียงไทย Gemini 2.5 Flash TTS หนึ่งเสียง หนึ่งเทกที่ความเร็วธรรมชาติ ให้คำอ่านตรงค่าที่ขึ้นจอ วัดเวลาก่อนทำโมชั่น ใส่เสียงสั้นเฉพาะเมื่อช่องเปลี่ยนหรือเฉลย และใส่ลายน้ำเมื่อผู้ใช้กำหนด
6. ตรวจไฟล์จริงตาม [เกณฑ์เทียบ](references/review.md) ตรวจกรอบตัวเลขและวรรณยุกต์บนจอมือถือ ไล่การคำนวณใหม่ทุกบรรทัดก่อนส่ง

อ่าน [ตัวอย่าง 25%, 12.5% และ 75%](references/example.md) สำหรับวิธีนำบท เสียง และช่องตัวเลขไปเรนเดอร์

## Quality, Voice & Anti-Flicker Standards
- **Verified Math & Data First:** Compute and verify every number, unit, and ranking in a script before drafting the narration. Spell out all Thai numbers and units in full words in the voiceover script.
- **Voice & Neutral Thai Phrasing:** Synthesize narration in one continuous pass (`gemini-2.5-flash-preview-tts`, default temperature, natural `1.0x` speed — never speed up). **Avoid `ครับ`, `คะ`, `ค่ะ` in narration scripts** to reduce TTS pronunciation/tone errors unless explicitly requested. Proof the actual WAV audio and duck BGM to `-16 dB` (`volume=0.13–0.14`) under `-15 LUFS` speech.
- **Typography, Optional Watermark & Zero Flicker:** Use crisp **Noto Sans Thai** (`font-display: block`), apply an optional watermark only when requested (blank by default), never display raw timestamps (`00:00`), and verify the exported MP4 with `python3 scripts/verify_flicker.py <output.mp4>` (**0 non-transition flicker frames**).

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
