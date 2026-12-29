---
name: hand-foot-six-challenge-reel
description: หมวดเกมฝึกสมองและการประสานร่างกาย — สร้างคลิปแนวตั้งมุมมองผู้เล่นชวนลองทำท่าประสานมือ-เท้าหรือสมองสองซีก รองรับหลายด่านฝึกประสาน โดยมีสคริปต์ตัวอย่างหมุนเท้าแล้ววาดเลข 6 พร้อมรันทันที
example-prompt: สร้างคลิป หมุนเท้าแล้ววาดเลข 6 ภาษาไทยแนวตั้ง
---

# หมุนเท้าแล้ววาดเลข 6

ภาพมุมมองผู้เล่นสำหรับลองประสานเท้าขวากับมือขวา

1. ใช้การ์ดชื่อเดียวกันใน AIhubWebUI หรือเรนเดอร์จากโฟลเดอร์สกิลด้วยคำสั่งด้านล่าง
2. ติดตั้ง FFmpeg, Fontconfig, Pango และฟอนต์ Noto Sans Thai หรือ Thonburi แล้วติดตั้ง Pillow กับ NumPy ใน Python
3. รัน `python3 scripts/render.py --output example.mp4` เลือกไฟล์ปลายทางใหม่
4. ตรวจภาพแนวตั้ง 1080×1920 ที่ 30 เฟรมต่อวินาที อ่านสระและวรรณยุกต์ ตรวจเสียงกับจังหวะภาพ และตรวจลายน้ำก่อนส่ง

ตัวอย่างใช้ข้อความภาษาไทยและเสียงประกอบ

หากทำฉบับมีเสียงพากย์ ให้ใช้ Gemini 2.5 Flash TTS เสียงและโทนเดียวพากย์ต่อเนื่องครั้งเดียวที่ความเร็วธรรมชาติ แล้วปรับฉากตามช่วงเสียงจริง

## ลายน้ำของผู้สร้าง

ใส่ `--handle "@ชื่อช่อง"` สำหรับคลิปเดียว หรือตั้ง `VIDEO_HANDLE` ใน Terminal เพื่อใช้กับหลายคลิป หากไม่ได้ตั้งค่า คลิปจะไม่มีลายน้ำ ใช้ `--handle=` เพื่อปิดลายน้ำเฉพาะคลิป

## Quality, Typography & Anti-Flicker Standards
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** for any Thai titles or labels (`font-display: block` in HTML/browser renders), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).
- **Zero-Flicker Verification:** Avoid `mixBlendMode: 'screen'` or heavy full-frame blurs that cause compositor flashes, and run `python3 scripts/verify_flicker.py <output.mp4>` on the final MP4 to confirm **0 non-transition flicker frames** before delivery.
## การขยายใช้กับแบบฝึกประสานร่างกายอื่น (Broad Category Scope)
- **หมวดหมู่:** เกมฝึกสมองและการประสานร่างกาย (Brain-Body Coordination Challenge)
- **หัวข้อที่รองรับได้กว้างขึ้น:** หมุนเท้าขวาพร้อมวาดเลข 6, ลูบท้องพร้อมเคาะศีรษะ, จีบแอลสลับสองมือ, หมุนสองมือสวนทางกัน, หรือเคาะจังหวะสลับนิ้วตามสี
- **โมชันกราฟิกตามเนื้อหา:** วาดภาพมุมมองผู้เล่น ลูกศรทิศทางการเคลื่อนไหว และจังหวะจับเวลาให้ตรงกับท่าทางของแบบฝึกนั้นจริง ๆ

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
