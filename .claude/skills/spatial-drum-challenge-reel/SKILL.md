---
name: spatial-drum-challenge-reel
description: คลิปฟังเสียงกลองเก้าตำแหน่งแบบสเตอริโอ มีผังมองจากด้านบน และวงกระเพื่อมตรงกับเสียงกลอง ใช้หูฟังเล่น
---

# spatial-drum-challenge-reel

คลิปฟังเสียงกลองเก้าตำแหน่งแบบสเตอริโอ มีผังมองจากด้านบน และวงกระเพื่อมตรงกับเสียงกลอง ใช้หูฟังเล่น

ติดตั้ง Python 3.10+, Pillow, NumPy, FFmpeg, Fontconfig และ Pango (`pango-view`) พร้อมฟอนต์ Noto Sans Thai หรือ Thonburi ใช้ `REEL_THAI_FONT` เลือกฟอนต์ตามชื่อ

```bash
python3 scripts/render.py --output example.mp4
```

ไฟล์กลอง floor tom สร้างด้วย [Earshot](https://github.com/Leonxlnx/earshot) ใช้ `--sample` สำหรับเสียงกลองที่มีสิทธิ์ใช้ โมเดลสเตอริโอจำลองทิศทางด้วยระดับเสียง เวลาที่ถึงหู และการกรองเสียง การแยกด้านหน้าและด้านหลังขึ้นอยู่กับผู้ฟัง

ผลลัพธ์คือ MP4 แนวตั้ง 1080×1920 ที่ 30 fps ตรวจวรรณยุกต์ ขอบตัวอักษร และความตรงกันของจังหวะภาพกับเสียงก่อนส่ง

## ลายน้ำของผู้สร้าง

ใช้ข้อความลายน้ำที่ผู้สร้างระบุในโจทย์ โดยส่งผ่าน `--handle` ถ้าไม่ได้ส่ง ระบบจะใช้ `VIDEO_HANDLE` ที่ผู้สร้างตั้งไว้ ค่าเริ่มต้นเมื่อไม่ได้ตั้งทั้งสองอย่างคือไม่แสดงลายน้ำ ใช้ `--handle ""` เพื่อปิดลายน้ำเฉพาะงาน

## Quality, Typography & Anti-Flicker Standards
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** for any Thai titles or labels (`font-display: block` in HTML/browser renders), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).
- **Zero-Flicker Verification:** Avoid `mixBlendMode: 'screen'` or heavy full-frame blurs that cause compositor flashes, and run `python3 scripts/verify_flicker.py <output.mp4>` on the final MP4 to confirm **0 non-transition flicker frames** before delivery.

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
