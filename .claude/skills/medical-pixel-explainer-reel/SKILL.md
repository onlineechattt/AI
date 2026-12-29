---
name: medical-pixel-explainer-reel
description: สร้างคลิปการแพทย์และชีววิทยาเพื่อการศึกษาแบบพิกเซลแนวตั้ง ภาพตัดขวาง ป้ายชี้กายวิภาค ไทม์ไลน์ตามเสียงพากย์ไทย Gemini และเสียงประกอบพอดีกับเรื่อง มีฉากแผลไหม้จากความเย็นต้นฉบับเป็นตัวอย่าง
example-prompt: ทำคลิปพิกเซลอธิบายว่าความเย็นจัดทำให้ผิวบาดเจ็บอย่างไร
---

# คลิปพิกเซลการแพทย์

1. กำหนดคำถามเดียวสำหรับผู้ชมทั่วไป เช่น ทำไมความเย็นจัดจึงทำให้ผิวเกิดตุ่มพอง ตรวจแต่ละกลไกกับแหล่งแพทย์หรือหน่วยงานสาธารณสุข ระบุอวัยวะ สเกล และลำดับเหตุการณ์ก่อนวาด
2. ทำตารางบทพากย์กับภาพ กำหนดหัวข้อเปิด แล้วเลือก 3–6 ฉาก แต่ละฉากมีการเปลี่ยนแปลงที่เห็นได้และป้ายสั้นชี้ตำแหน่งจริงในภาพจำลอง ออกแบบทรง สี ท่าทาง และเสียงประกอบขึ้นใหม่ เลือกภาพถ่ายหรือภาพกล้องจุลทรรศน์ที่ตรงเนื้อหาและได้รับอนุญาตเมื่อช่วยอธิบาย ระบุชื่อผู้ถ่าย แหล่ง สัญญาอนุญาต และการดัดแปลงบนภาพหรือเครดิตข้างคลิป
3. สร้างภาพฉากที่ความละเอียดต่ำ แล้วขยายเป็นจำนวนเต็มแบบ nearest-neighbor เก็บข้อความไทยบนชั้นภาพที่ละเอียดกว่าและใช้ตัวจัดวางสระกับวรรณยุกต์ ยึดปลายเส้นชี้กับจุดในภาพตลอดการเคลื่อนไหว ใช้ป้ายภาพจำลองเมื่อมีการขยายขนาดหรือย่อเวลา ใส่ลายน้ำตามที่ขอ และงดเวลารูปแบบนาฬิกาบนภาพ
4. สร้างเสียงพากย์เทกเดียวด้วย Gemini 2.5 Flash TTS รุ่น `gemini-2.5-flash-preview-tts` ใช้เสียงเดียว คำกำกับเดียว และอุณหภูมิเริ่มต้น พากย์ไทยให้เป็นธรรมชาติ เปิดด้วยหัวข้อ รักษาความเร็ว 1× ฟังเทกเต็มหรือถอดเสียงตรวจว่าทุกย่อหน้าอยู่ครบ ใช้จุดเริ่มย่อหน้าจากเสียงจริงกำหนดฉาก วางเสียงบรรยากาศให้เบากว่าเสียงพากย์
5. ตรวจเฟรมกลางและรอยต่อของทุกฉากบนหน้าจอขนาดมือถือ ตรวจตัวสะกดและปลายเส้นชี้ เทียบบทกับเสียงหลังรวมไฟล์ และตรวจ H.264/AAC, 1080×1920, 30 fps, ระยะเวลา และการถอดรหัสทั้งคลิปด้วย FFmpeg หากมีตัวอย่างอ้างอิง ให้เทียบความละเอียดภาพ ความชัดของกลไก จังหวะกล้อง และเสียงเฉพาะส่วนที่เปิดดูได้ บอกจุดที่ยังตามหลัง

## เรนเดอร์ตัวอย่างแผลไหม้จากความเย็น

ใช้ Python 3.10 ขึ้นไป พร้อม Pillow 10.1 ขึ้นไป, FFmpeg/ffprobe, Pango CLI (`pango-view`), ฟอนต์ Thai เช่น Thonburi หรือ Noto Sans Thai และ `GEMINI_API_KEY` ที่ตั้งในสภาพแวดล้อมโดยผู้เรียก

```sh
python3 scripts/narrate.py scripts/lines.json output/ice.wav
python3 scripts/render_ice.py output/ice.wav output/ice.mp4 --font "Noto Sans Thai"
```

เปิดตรวจเสียงก่อนคำสั่งเรนเดอร์ แก้จุดเริ่มฉากใน `output/ice.marks.json` เมื่อจุดพักที่จับได้ไม่ตรงกับบท หากขาดข้อความให้สร้างเทกใหม่ทั้งบท ตัวเรนเดอร์ในชุดนี้มีภาพของเรื่องแผลไหม้จากความเย็น สำหรับหัวข้อใหม่ใช้เวิร์กโฟลว์ด้านบนและวาดกายวิภาคตามโจทย์

- [Dry ice burn, Cleveland Clinic](https://health.clevelandclinic.org/dry-ice-burn)
- [Frostbite, Cleveland Clinic](https://my.clevelandclinic.org/health/diseases/15439-frostbite)

## Quality, Voice & Anti-Flicker Standards
- **Lightweight 3D & Zero-Flicker Rendering:** Pre-render heavy 3D backdrops to optimized JPEG (50–400 KB) instead of live per-frame WebGL where possible. Avoid `mixBlendMode: 'screen'` and full-frame `filter: blur(...)`. When rendering via Chromium/Remotion/HyperFrames, use `--gl=angle --concurrency=1` and run `python3 scripts/verify_flicker.py <output.mp4>` to confirm **0 non-transition flicker frames** before delivery.
- **Voice & Neutral Thai Phrasing:** Synthesize narration in one continuous pass (`gemini-2.5-flash-preview-tts`, default temperature, natural `1.0x` speed — never speed up). Spell out Thai numbers and technical terms in words. **Avoid `ครับ`, `คะ`, `ค่ะ` in narration scripts** to reduce TTS pronunciation/tone errors unless explicitly requested. Proof the actual WAV audio and duck BGM to `-16 dB` (`volume=0.13–0.14`) under `-15 LUFS` speech.
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** (`font-display: block`), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
