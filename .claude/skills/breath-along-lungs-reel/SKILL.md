---
name: breath-along-lungs-reel
description: หมวดสุขภาพและการฝึกหายใจ — สร้างคลิปแนวตั้งฝึกหายใจและผ่อนคลายพร้อมภาพเคลื่อนไหวปอด กระบังลม และจังหวะเข้า-พัก-ออก รองรับทุกรูปแบบ (3-3-3-3, Box 4-4-4-4, 4-7-8, 4-6 คลายเครียด) โดยมีสคริปต์ตัวอย่างจังหวะ 3 วินาทีพร้อมรันทันที
example-prompt: สร้างคลิป หายใจตามปอดการ์ตูน ภาษาไทยแนวตั้ง
---

# หายใจตามปอดการ์ตูน

ติดตามภาพปอดและจังหวะเข้า พัก ออก พัก ช่วงละสามวินาที

1. ใช้การ์ดชื่อเดียวกันใน AIhubWebUI หรือเรนเดอร์จากโฟลเดอร์สกิลด้วยคำสั่งด้านล่าง
2. ติดตั้ง FFmpeg, Fontconfig, Pango และฟอนต์ Noto Sans Thai หรือ Thonburi แล้วติดตั้ง Pillow กับ NumPy ใน Python
3. รัน `python3 scripts/render.py --output example.mp4` เลือกไฟล์ปลายทางใหม่
4. ตรวจภาพแนวตั้ง 1080×1920 ที่ 30 เฟรมต่อวินาที อ่านสระและวรรณยุกต์ ตรวจเสียงกับจังหวะภาพ และตรวจลายน้ำก่อนส่ง

ตัวอย่างใช้ข้อความภาษาไทยและเสียงประกอบ ใช้จังหวะสบาย ๆ และข้ามช่วงพักได้ หากเวียนหัวให้หยุด

หากทำฉบับมีเสียงพากย์ ให้ใช้ Gemini 2.5 Flash TTS เสียงและโทนเดียวพากย์ต่อเนื่องครั้งเดียวที่ความเร็วธรรมชาติ แล้วปรับฉากตามช่วงเสียงจริง

## ลายน้ำของผู้สร้าง

ใส่ `--handle "@ชื่อช่อง"` สำหรับคลิปเดียว หรือตั้ง `VIDEO_HANDLE` ใน Terminal เพื่อใช้กับหลายคลิป หากไม่ได้ตั้งค่า คลิปจะไม่มีลายน้ำ ใช้ `--handle=` เพื่อปิดลายน้ำเฉพาะคลิป

## Quality, Typography & Anti-Flicker Standards
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** for any Thai titles or labels (`font-display: block` in HTML/browser renders), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).
- **Zero-Flicker Verification:** Avoid `mixBlendMode: 'screen'` or heavy full-frame blurs that cause compositor flashes, and run `python3 scripts/verify_flicker.py <output.mp4>` on the final MP4 to confirm **0 non-transition flicker frames** before delivery.
## การขยายใช้กับหัวข้ออื่นในหมวดสุขภาพและการฝึกหายใจ (Broad Category Scope)
- **หมวดหมู่:** สุขภาพและการผ่อนคลาย (Guided Breathing & Calm Pacing)
- **หัวข้อที่รองรับได้กว้างขึ้น:** ฝึกหายใจแบบ Box Breathing (4-4-4-4), หายใจหลับง่าย (4-7-8), ผ่อนลมออกยาวลดเครียด (4-6), หายใจสม่ำเสมอ (5-5), หรือฝึกควบคุมจังหวะสำหรับนักวิ่งและนักร้อง
- **โมชันกราฟิกตามเนื้อหา:** ปรับภาพเคลื่อนไหวอวัยวะ (ปอด กระบังลม ซี่โครง คลื่นอัตราการเต้นหัวใจ หรือแสงนำจังหวะ) สีพื้นหลัง และตัวจับจังหวะให้ตรงกับเป้าหมายของแต่ละแบบฝึก เช่น โทนฟ้าอุ่นสำหรับก่อนนอน หรือโทนเขียวเสจสำหรับคลายเครียดระหว่างวัน

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
