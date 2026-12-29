---
name: precision-scale-blueprint-reel
description: สร้างคลิปสอนอ่านเครื่องมือวัดแนวตั้งแบบบลูปรินต์ภาษาไทย ใช้ภาพเครื่องมือ ป้ายชี้ชิ้นส่วน ภาพซูมขีดจริงและคำตอบที่ตรวจย้อนกลับได้ เหมาะกับไมโครมิเตอร์ เวอร์เนียร์ และสเกลที่ต้องอ่านหลายส่วน
---

# สอนอ่านขีดบนเครื่องมือวัด

1. ระบุชนิดและรุ่นสมมติหรือรุ่นจริง พร้อมหน่วย ขั้นสเกล และแหล่งคู่มือ รุ่นที่หน้าตาคล้ายกันอาจอ่านต่างกัน ให้ตารางและภาพใช้สเกลของรุ่นเดียวกัน
2. เปิดด้วยค่าที่ดูยาก แนะนำชิ้นส่วนเฉพาะจุดที่ต้องใช้ จากนั้นตัดใกล้ตามลำดับ ค่าบนสเกลหลัก ขีดที่ตรงเส้นอ้างอิง ผลรวม และกรณีที่คนมักพลาด
3. กำหนดพิกัดของขีดจากค่าที่ใช้จริงก่อนวาด ทำภาพมองตรงให้ขีดอ้างอิงไม่เหลื่อมเพราะมุมกล้อง ตรวจค่าด้วยเลขแยกจากการวาด เปิดสีเน้นขีดสำคัญในจังหวะที่พากย์ถึง
4. ใช้ภาพแบบบลูปรินต์ สีกรมและฟ้าสำหรับชิ้นส่วน สีเหลืองสำหรับสเกลหลัก สีเขียวอมฟ้าสำหรับขีดตรงกัน ให้หน่วยแสดงใกล้ผลลัพธ์ ค้างเฟรมให้อ่าน ก่อนตัดไปยังข้อผิดพลาดที่พบบ่อย
5. พากย์ Gemini 2.5 Flash TTS หนึ่งเทกด้วยเสียงประจำบท อ่านหน่วยและทศนิยมชัด ตัดตามคำพากย์จริง ใช้เสียงคลิกเบา ๆ ตามการชี้และใส่ลายน้ำเมื่อผู้ใช้กำหนด
6. ตรวจไฟล์จริงตาม [เกณฑ์เทียบ](references/review.md) เลือกเฟรมซูมแล้วอ่านจากขีดโดยยังไม่ดูเฉลย ถ้าค่าที่อ่านได้ไม่ตรง ให้แก้พิกัดภาพและเรนเดอร์ใหม่

ดู [การอ่านไมโครมิเตอร์ 7.28 มม.](references/example.md) สำหรับผังขีด ตัวอย่างครึ่งมิลลิเมตร และคำสั่งเรนเดอร์

## Quality, Voice & Anti-Flicker Standards
- **Verified Math & Data First:** Compute and verify every number, unit, and ranking in a script before drafting the narration. Spell out all Thai numbers and units in full words in the voiceover script.
- **Voice & Neutral Thai Phrasing:** Synthesize narration in one continuous pass (`gemini-2.5-flash-preview-tts`, default temperature, natural `1.0x` speed — never speed up). **Avoid `ครับ`, `คะ`, `ค่ะ` in narration scripts** to reduce TTS pronunciation/tone errors unless explicitly requested. Proof the actual WAV audio and duck BGM to `-16 dB` (`volume=0.13–0.14`) under `-15 LUFS` speech.
- **Typography, Optional Watermark & Zero Flicker:** Use crisp **Noto Sans Thai** (`font-display: block`), apply an optional watermark only when requested (blank by default), never display raw timestamps (`00:00`), and verify the exported MP4 with `python3 scripts/verify_flicker.py <output.mp4>` (**0 non-transition flicker frames**).

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
