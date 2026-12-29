---
name: cordless-drill-cutaway-reel
description: หมวดกลไกเครื่องมือไฟฟ้าและระบบหมุน — สร้างคลิปแนวตั้งภาพตัดข้างอธิบายมอเตอร์ ชุดเฟือง คลัตช์ และกลไกขับเคลื่อนของเครื่องมือช่างหรือเครื่องใช้ไฟฟ้า รองรับทุกอุปกรณ์ โดยมีสคริปต์ตัวอย่างสว่านไร้สายพร้อมรันทันที
example-prompt: สร้างคลิป ข้างในสว่านไร้สาย ภาษาไทยแนวตั้ง
---

# ข้างในสว่านไร้สาย

ภาพตัดข้างมอเตอร์ ชุดเฟือง คลัตช์ และหัวจับดอกสว่านสี่ช่วง

1. ใช้การ์ดชื่อเดียวกันใน AIhubWebUI หรือเรนเดอร์จากโฟลเดอร์สกิลด้วยคำสั่งด้านล่าง
2. ติดตั้ง FFmpeg, Fontconfig, Pango และฟอนต์ Noto Sans Thai หรือ Thonburi แล้วติดตั้ง Pillow กับ NumPy ใน Python
3. รัน `python3 scripts/render.py --output example.mp4` เลือกไฟล์ปลายทางใหม่
4. ตรวจภาพแนวตั้ง 1080×1920 ที่ 30 เฟรมต่อวินาที อ่านสระและวรรณยุกต์ ตรวจเสียงกับจังหวะภาพ และตรวจลายน้ำก่อนส่ง

ตัวอย่างใช้ข้อความภาษาไทยและเสียงประกอบ

หากทำฉบับมีเสียงพากย์ ให้ใช้ Gemini 2.5 Flash TTS เสียงและโทนเดียวพากย์ต่อเนื่องครั้งเดียวที่ความเร็วธรรมชาติ แล้วปรับฉากตามช่วงเสียงจริง

## ลายน้ำของผู้สร้าง

ใส่ `--handle "@ชื่อช่อง"` สำหรับคลิปเดียว หรือตั้ง `VIDEO_HANDLE` ใน Terminal เพื่อใช้กับหลายคลิป หากไม่ได้ตั้งค่า คลิปจะไม่มีลายน้ำ ใช้ `--handle=` เพื่อปิดลายน้ำเฉพาะคลิป


## ภาพถ่ายและเสียง

ใช้ภาพถ่ายในช่วงเปิดก่อนเข้าแผนภาพ เพื่อให้ผู้ชมเห็นตัวอย่างจริงและแยกออกจากภาพกลไกจำลอง เครดิตและลิงก์สิทธิ์อยู่ใน [ข้อมูลภาพ](assets/reference-photo.json) และเครดิตปรากฏบนภาพ ชุดเสียงติดตามจังหวะของเรื่องและไม่กลบเสียงหลัก

## Quality, Voice & Anti-Flicker Standards
- **Lightweight 3D & Zero-Flicker Rendering:** Pre-render heavy 3D backdrops to optimized JPEG (50–400 KB) instead of live per-frame WebGL where possible. Avoid `mixBlendMode: 'screen'` and full-frame `filter: blur(...)`. When rendering via Chromium/Remotion/HyperFrames, use `--gl=angle --concurrency=1` and run `python3 scripts/verify_flicker.py <output.mp4>` to confirm **0 non-transition flicker frames** before delivery.
- **Voice & Neutral Thai Phrasing:** Synthesize narration in one continuous pass (`gemini-2.5-flash-preview-tts`, default temperature, natural `1.0x` speed — never speed up). Spell out Thai numbers and technical terms in words. **Avoid `ครับ`, `คะ`, `ค่ะ` in narration scripts** to reduce TTS pronunciation/tone errors unless explicitly requested. Proof the actual WAV audio and duck BGM to `-16 dB` (`volume=0.13–0.14`) under `-15 LUFS` speech.
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** (`font-display: block`), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).
## การขยายใช้กับหัวข้ออื่นในหมวดเครื่องมือไฟฟ้าและกลไกหมุน (Broad Category Scope)
- **หมวดหมู่:** กลไกเครื่องมือไฟฟ้าและระบบหมุน (Power Tool & Rotary Mechanism Cutaway)
- **หัวข้อที่รองรับได้กว้างขึ้น:** สว่านไร้สาย, หินเจียร, เครื่องปั่นน้ำผลไม้, แปรงสีฟันไฟฟ้า, พัดลมไร้ใบพัด, มอเตอร์เครื่องซักผ้า, หรือชุดเกียร์ดาวเคราะห์ในจักรยานไฟฟ้า
- **โมชันกราฟิกตามเนื้อหา:** วาดภาพตัดข้าง 4 ช่วงให้ตรงกับชิ้นส่วนจริงของอุปกรณ์นั้น ๆ (แหล่งพลังงาน → มอเตอร์/ขดลวด → ระบบส่งกำลัง/เฟือง → หัวทำงาน) พร้อมทิศทางการหมุนและป้ายชี้เฉพาะอุปกรณ์

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
