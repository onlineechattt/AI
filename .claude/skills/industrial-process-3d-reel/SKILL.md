---
name: industrial-process-3d-reel
description: สร้างสารคดีแนวตั้งเกี่ยวกับกระบวนการผลิตและวัสดุด้วยแบบจำลองสามมิติ แสงเฉียง ภาพตัดหรือมาโคร และเสียงพากย์ไทย ใช้เมื่อเรื่องเดินจากวัตถุดิบ ผ่านเครื่องหรือสถานี จนเห็นเหตุผลที่ผลิตภัณฑ์ทำงานได้
---

# สารคดีกระบวนการผลิต 3D

1. ระบุคำถามจากของที่คนดูคุ้น แล้ววางลำดับของจริงย้อนถึงวัตถุดิบ จากนั้นเดินหน้าไปถึงการใช้งาน ปิดด้วยคำตอบว่าขั้นตอนหรือรูปทรงส่งผลอะไร
2. ตรวจแหล่งข้อมูลของผู้ผลิต คู่มือ หรือสมาคมอุตสาหกรรมให้ครบจุดเปลี่ยนวัสดุ อุณหภูมิ หน้าที่เครื่อง และทางเดินพลังงาน ใช้ตัวเลขเมื่อยืนยันเงื่อนไขได้
3. สร้างชิ้นงานใหม่แยกชั้นเป็นวัตถุดิบ เครื่องมือ ชิ้นกึ่งสำเร็จ ชิ้นสำเร็จ และภาพการใช้งาน ใช้วัสดุและแสงสะท้อนให้สอดคล้องกัน วางช็อตกว้างสลับภาพมาโคร เติมสีเฉพาะข้อมูล เช่น ทางลมหรือความร้อน ระบุภาพจำลองบนฉากที่เกินสเกล
4. ทำโมชันตามการกระทำ เช่น แกนดันเคลื่อนก่อนโปรไฟล์ยืด ออกจากแม่พิมพ์ก่อนตัด และลมไปตามแนวครีบ ทำช็อตตัดเชิงข้อมูลให้เห็นว่าทำไมแต่ละขั้นต่อกัน
5. พากย์ Gemini 2.5 Flash TTS หนึ่งเทก หนึ่งเสียงและสไตล์ตามบท ความเร็วธรรมชาติ วัดช่วงจากเสียงจริง ตรวจตัวเลขและคำลงท้าย เสริมเสียงเครื่องกับบรรยากาศเบากว่าเสียงพูด ใส่ลายน้ำเมื่อผู้ใช้กำหนด และงดตัวเลขเวลาแบบดิบ
6. ตรวจต้นฉบับและไฟล์ออกจริงตามแปดด้านใน [เกณฑ์เทียบ](references/review.md) ถ้าคะแนนต่ำกว่าเป้าที่ผู้ใช้กำหนด ให้ปรับจุดหักที่แก้ได้และให้คะแนนจากไฟล์ใหม่

อ่าน [ตัวอย่างฮีตซิงก์](references/example.md) สำหรับบทอ้างอิง จุดเฉลย และคำสั่งเรนเดอร์ แยกสีของชิ้นงานออกจากสีที่ใช้แทนอุณหภูมิ

## Quality, Voice & Anti-Flicker Standards
- **Lightweight 3D & Zero-Flicker Rendering:** Pre-render heavy 3D backdrops to optimized JPEG (50–400 KB) instead of live per-frame WebGL where possible. Avoid `mixBlendMode: 'screen'` and full-frame `filter: blur(...)`. When rendering via Chromium/Remotion/HyperFrames, use `--gl=angle --concurrency=1` and run `python3 scripts/verify_flicker.py <output.mp4>` to confirm **0 non-transition flicker frames** before delivery.
- **Voice & Neutral Thai Phrasing:** Synthesize narration in one continuous pass (`gemini-2.5-flash-preview-tts`, default temperature, natural `1.0x` speed — never speed up). Spell out Thai numbers and technical terms in words. **Avoid `ครับ`, `คะ`, `ค่ะ` in narration scripts** to reduce TTS pronunciation/tone errors unless explicitly requested. Proof the actual WAV audio and duck BGM to `-16 dB` (`volume=0.13–0.14`) under `-15 LUFS` speech.
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** (`font-display: block`), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
