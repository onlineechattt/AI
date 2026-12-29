---
name: storage-read-comparison-reel
description: หมวดเปรียบเทียบเทคโนโลยีและฮาร์ดแวร์ — สร้างคลิปแนวตั้งเปรียบเทียบการทำงานของสองเทคโนโลยีแบบเห็นภาพภายในจริง (เช่น HDD vs SSD, RAM vs SSD, Wi-Fi vs 5G, OLED vs LCD) โดยมีสคริปต์ตัวอย่างฮาร์ดดิสก์เทียบเอสเอสดีพร้อมรันทันที
---

# storage-read-comparison-reel

ภาพอธิบายการอ่านไฟล์ของฮาร์ดดิสก์เทียบเอสเอสดี แสดงหัวอ่าน จานหมุน ชิป และความต่างระหว่างการอ่านต่อเนื่องกับการอ่านแบบสุ่ม

ติดตั้ง Python 3.10+, Pillow, NumPy, FFmpeg, Fontconfig และ Pango (`pango-view`) พร้อมฟอนต์ Noto Sans Thai หรือ Thonburi ใช้ `REEL_THAI_FONT` เลือกฟอนต์ตามชื่อ

```bash
python3 scripts/render.py --output example.mp4
```

ใช้ `GEMINI_API_KEY` ของผู้รันเพื่อพากย์ด้วย `gemini-2.5-flash-preview-tts` เสียง Kore โทนเดียวทั้งคลิปและสร้างรวดเดียว โปรแกรมจับช่วงพักเสียงจริงก่อนตัดภาพ และคงเสียงที่ 1.0x และตรวจความยาวกับช่องว่างผิดปกติ หากเสียงเสียจะขอใหม่ทั้งบทหนึ่งครั้ง หากต้องการคลิปข้อความอย่างเดียวให้ใช้ `--silent`

อธิบายเชิงหลักการด้วยภาพจำลอง หลีกเลี่ยงการอ้างตัวเลขความเร็วเมื่อไม่มีผลวัดของรุ่นที่ระบุ

[เอกสาร Intel เรื่อง latency ของ HDD และ SSD](https://www.intel.com/content/dam/www/public/us/en/documents/technology-briefs/ssd-dc-s3700-quality-of-service-tech-brief.pdf)

ผลลัพธ์คือ MP4 แนวตั้ง 1080×1920 ที่ 30 fps ตรวจวรรณยุกต์ ขอบตัวอักษร และความตรงกันของจังหวะภาพกับเสียงก่อนส่ง

## ลายน้ำของผู้สร้าง

ใช้ข้อความลายน้ำที่ผู้สร้างระบุในโจทย์ โดยส่งผ่าน `--handle` ถ้าไม่ได้ส่ง ระบบจะใช้ `VIDEO_HANDLE` ที่ผู้สร้างตั้งไว้ ค่าเริ่มต้นเมื่อไม่ได้ตั้งทั้งสองอย่างคือไม่แสดงลายน้ำ ใช้ `--handle ""` เพื่อปิดลายน้ำเฉพาะงาน


## ภาพถ่ายและเสียง

ใช้ภาพถ่ายในช่วงเปิดก่อนเข้าแผนภาพ เพื่อให้ผู้ชมเห็นตัวอย่างจริงและแยกออกจากภาพกลไกจำลอง เครดิตและลิงก์สิทธิ์อยู่ใน [ข้อมูลภาพ](assets/reference-photo.json) และเครดิตปรากฏบนภาพ ชุดเสียงติดตามจังหวะของเรื่องและไม่กลบเสียงหลัก

## Quality, Voice & Anti-Flicker Standards
- **Verified Math & Data First:** Compute and verify every number, unit, and ranking in a script before drafting the narration. Spell out all Thai numbers and units in full words in the voiceover script.
- **Voice & Neutral Thai Phrasing:** Synthesize narration in one continuous pass (`gemini-2.5-flash-preview-tts`, default temperature, natural `1.0x` speed — never speed up). **Avoid `ครับ`, `คะ`, `ค่ะ` in narration scripts** to reduce TTS pronunciation/tone errors unless explicitly requested. Proof the actual WAV audio and duck BGM to `-16 dB` (`volume=0.13–0.14`) under `-15 LUFS` speech.
- **Typography, Optional Watermark & Zero Flicker:** Use crisp **Noto Sans Thai** (`font-display: block`), apply an optional watermark only when requested (blank by default), never display raw timestamps (`00:00`), and verify the exported MP4 with `python3 scripts/verify_flicker.py <output.mp4>` (**0 non-transition flicker frames**).
## การขยายใช้กับหัวข้ออื่นในหมวดเปรียบเทียบเทคโนโลยี (Broad Category Scope)
- **หมวดหมู่:** เปรียบเทียบเทคโนโลยีและระบบคอมพิวเตอร์ (Tech Hardware & System Comparison)
- **หัวข้อที่รองรับได้กว้างขึ้น:** HDD vs SSD, RAM vs ROM/SSD, Wi-Fi 6 vs 5G, OLED vs LCD, USB-C vs Lightning, CPU vs GPU, หรือชาร์จเร็วแบบสาย vs ไร้สาย
- **โมชันกราฟิกตามเนื้อหา:** สร้างภาพจำลองการทำงานภายในของทั้งสองฝั่งแบบเคียงข้างกัน (เช่น จานหมุนกับชิปแฟลช หรือพิกเซลเปล่งแสงเองกับไฟแบ็กไลต์) พร้อมเทียบประสิทธิภาพทั้งแบบต่อเนื่องและแบบสุ่ม/ใช้งานจริง

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
