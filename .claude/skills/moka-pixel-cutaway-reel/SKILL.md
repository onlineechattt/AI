---
name: moka-pixel-cutaway-reel
description: หมวดกลไกความร้อนและของไหลแบบพิกเซล — สร้างคลิปแนวตั้งภาพพิกเซลตัดข้างอธิบายแรงดัน ไอน้ำ และการไหลของของเหลวในเครื่องครัวหรือเครื่องใช้ไฟฟ้าในบ้าน รองรับทุกอุปกรณ์ โดยมีสคริปต์ตัวอย่างหม้อโมก้าพร้อมรันทันที
---

# moka-pixel-cutaway-reel

ภาพพิกเซลตัดข้างหม้อโมก้า อธิบายแรงดัน น้ำผ่านผงกาแฟ และการไหลเข้าสู่ห้องบน

ติดตั้ง Python 3.10+, Pillow, NumPy, FFmpeg, Fontconfig และ Pango (`pango-view`) พร้อมฟอนต์ Noto Sans Thai หรือ Thonburi ใช้ `REEL_THAI_FONT` เลือกฟอนต์ตามชื่อ

```bash
python3 scripts/render.py --output example.mp4
```

ใช้ `GEMINI_API_KEY` ของผู้รันเพื่อพากย์ด้วย `gemini-2.5-flash-preview-tts` เสียง Kore โทนเดียวทั้งคลิปและสร้างรวดเดียว โปรแกรมจับช่วงพักเสียงจริงก่อนตัดภาพ และคงเสียงที่ 1.0x และตรวจความยาวกับช่องว่างผิดปกติ หากเสียงเสียจะขอใหม่ทั้งบทหนึ่งครั้ง หากต้องการคลิปข้อความอย่างเดียวให้ใช้ `--silent`

นี่เป็นภาพอธิบายกลไก ปรับคำพากย์ให้ตรงกับชิ้นส่วนในภาพ

[หลักการทำงานของหม้อโมก้าจาก Bialetti](https://www.bialetti.com/us_en/learn-and-brew/post/how-the-moka-works-lift-the-lid-and-discover-all-its-secrets)

ผลลัพธ์คือ MP4 แนวตั้ง 1080×1920 ที่ 30 fps ตรวจวรรณยุกต์ ขอบตัวอักษร และความตรงกันของจังหวะภาพกับเสียงก่อนส่ง

## ลายน้ำของผู้สร้าง

ใช้ข้อความลายน้ำที่ผู้สร้างระบุในโจทย์ โดยส่งผ่าน `--handle` ถ้าไม่ได้ส่ง ระบบจะใช้ `VIDEO_HANDLE` ที่ผู้สร้างตั้งไว้ ค่าเริ่มต้นเมื่อไม่ได้ตั้งทั้งสองอย่างคือไม่แสดงลายน้ำ ใช้ `--handle ""` เพื่อปิดลายน้ำเฉพาะงาน


## ภาพถ่ายและเสียง

ใช้ภาพถ่ายในช่วงเปิดก่อนเข้าแผนภาพ เพื่อให้ผู้ชมเห็นตัวอย่างจริงและแยกออกจากภาพกลไกจำลอง เครดิตและลิงก์สิทธิ์อยู่ใน [ข้อมูลภาพ](assets/reference-photo.json) และเครดิตปรากฏบนภาพ ชุดเสียงติดตามจังหวะของเรื่องและไม่กลบเสียงหลัก

## Quality, Voice & Anti-Flicker Standards
- **Verified Math & Data First:** Compute and verify every number, unit, and ranking in a script before drafting the narration. Spell out all Thai numbers and units in full words in the voiceover script.
- **Voice & Neutral Thai Phrasing:** Synthesize narration in one continuous pass (`gemini-2.5-flash-preview-tts`, default temperature, natural `1.0x` speed — never speed up). **Avoid `ครับ`, `คะ`, `ค่ะ` in narration scripts** to reduce TTS pronunciation/tone errors unless explicitly requested. Proof the actual WAV audio and duck BGM to `-16 dB` (`volume=0.13–0.14`) under `-15 LUFS` speech.
- **Typography, Optional Watermark & Zero Flicker:** Use crisp **Noto Sans Thai** (`font-display: block`), apply an optional watermark only when requested (blank by default), never display raw timestamps (`00:00`), and verify the exported MP4 with `python3 scripts/verify_flicker.py <output.mp4>` (**0 non-transition flicker frames**).
## การขยายใช้กับหัวข้ออื่นในหมวดความร้อนและของไหลในเครื่องใช้บ้าน (Broad Category Scope)
- **หมวดหมู่:** กลไกความร้อนและของไหลแบบพิกเซล (Thermal & Fluid Appliance Pixel Cutaway)
- **หัวข้อที่รองรับได้กว้างขึ้น:** หม้อโมก้า, เครื่องชงเอสเพรสโซ, หม้ออัดแรงดัน, หม้อหุงข้าวไฟฟ้า, กาต้มน้ำตัดไฟอัตโนมัติ, หม้อทอดไร้น้ำมัน, กระติกสุญญากาศ, หรือตู้เย็นระบบคอมเพรสเซอร์
- **โมชันกราฟิกตามเนื้อหา:** ออกแบบภาพพิกเซลตัดข้างและอนุภาคความร้อน/แรงดัน/ของเหลวให้ตรงกับโครงสร้างจริงของอุปกรณ์นั้น (เช่น น้ำเดือดเป็นไอน้ำ ลมร้อนหมุนเวียน หรือแถบไบเมทัลตัดไฟ)

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
