---
name: ranking-podium-reel
description: สร้างวิดีโอแนวตั้งภาษาไทยแบบกล้องไล่ผ่านแท่นสามมิติจากหัวข้อสั้น ๆ ค้นและตรวจข้อมูลอันดับบริษัท มูลค่าตลาด โลโก้ ประเทศ สถิติกีฬา หรือรายการบุคคล พร้อมดนตรีต้นฉบับและเสียงพากย์ไทย Gemini ตามต้องการ
---

# วิดีโอเปรียบเทียบผ่านแท่น 3 มิติ

รับหัวข้อสั้นอย่าง “มูลค่าค่ายรถไฟฟ้า” แล้วทำตั้งแต่ค้นข้อมูลจนได้ MP4. ใช้โหมด `ranking` เมื่อมีตัวเลขวัดด้วยเกณฑ์เดียวกัน หรือ `sequence` สำหรับรายชื่อ เช่น ผู้ก่อตั้งค่ายเกม เรียงด้วยเกณฑ์ที่ระบุ โดยใช้แท่นสูงเท่ากันและไม่เรียกว่าอันดับ

## ทำจากหัวข้อเดียว

1. เลือกขอบเขตที่อธิบายในบรรทัดเดียว เช่น บริษัทจดทะเบียน Top 10 หรือ Top 20 ตามจำนวนข้อมูลที่ยืนยันได้ ใช้มูลค่าหลักทรัพย์ตามราคาตลาดในสกุลเดียวกัน เลือกตัวชี้วัดตามหัวข้อและเขียนลงในคลิป หากใช้ข้อมูลคนละรอบเวลา หรือเป็นมูลค่าประเมินของบริษัทเอกชน ให้ทำแยกชุดและระบุวันที่ชัดเจน ตรวจสถิติที่เปลี่ยนได้จากหน้าต้นทางในรอบงาน
2. ค้นตัวเลขจากตลาดหลักทรัพย์ ผู้รวบรวมข้อมูลที่อ้างอิงได้ หรือสมาคมเจ้าของสถิติ และยืนยันว่าเป็นบริษัทหรือบุคคลที่ถูกต้อง ตรวจประเทศและข้อเท็จจริงเสริมจากบริษัท/องค์กรต้นทาง ระบุให้ชัดว่าธงหมายถึงประเทศที่ตั้งสำนักงานใหญ่ ประเทศตามผู้จัดทำข้อมูล หรือสัญชาติ ตัวเลขเปรียบเทียบต้องเป็นหน่วยและนิยามเดียวกัน มีลิงก์กำกับรายรายการ ใส่หน่วยกำกับตัวเลขทุกแท่นและทุกรายการหน้าสรุป เช่น ล้านบาท พันล้านดอลลาร์สหรัฐ คัน หรือประตู ตรวจให้หน่วยตรงกับตัวหารในชุดข้อมูล
3. หาโลโก้จากเว็บไซต์บริษัท ชุดสื่อ หรือแหล่งที่ระบุที่มาได้ สำหรับบุคคลใช้ภาพสิทธิ์ที่ตรงกับการเผยแพร่ ดาวน์โหลดเป็น PNG/JPG เก็บใต้โฟลเดอร์งานพร้อมเครดิต ใช้ตัวย่อบริษัทแทนเมื่อหาไฟล์ที่ใช้ได้ ห้ามใส่ภาพจากคลิปอ้างอิงหรือใช้เพลงจากคลิปนั้น
4. สร้าง `data.json` ตาม [รูปแบบข้อมูล](references/dataset.md) ตั้งชื่อและป้ายกำกับภาษาไทย ชื่อแบรนด์และรุ่นใช้ชื่อจริงตามต้นทาง เลือกโทนฉากและสีแท่นให้เข้ากับหัวข้อ ใช้สีเดียวกันสำหรับประเภทธุรกิจเดียวกันเมื่อต้องการให้คนดูแยกประเภทได้ง่าย เมื่อเป็นตัวอย่าง EV ใช้คำสั่งดึงข้อมูลด้านล่างได้เลย สำหรับหัวข้ออื่นค้นและจัดชุดข้อมูลผ่านความสามารถค้นเว็บของเอเจนต์ก่อนเรียกตัวเรนเดอร์
5. ดนตรีประกอบรายจังหวะสร้างในเครื่องอัตโนมัติ ถ้าต้องการพากย์ ให้เปิดด้วยการพูดชื่อหัวข้อในย่อหน้าแรก แล้วเกริ่นเกณฑ์หรือขอบเขตสั้น ๆ จากนั้นเขียนหนึ่งย่อหน้าต่อแท่น เรียงจากแท่นแรกในวิดีโอจนถึงแท่นสุดท้าย ในโหมดอันดับคือจากค่าน้อยไปมาก สร้างเสียงพากย์ไทยด้วย Gemini 2.5 Flash TTS ครั้งเดียวรวดทั้งคลิป ใช้เสียงเดียวและจังหวะ 1× ให้การ์ดชื่อเรื่องอยู่จนย่อหน้าเปิดจบ และตรวจจังหวะเปลี่ยนแท่นเทียบกับต้นประโยคจริง หากระบบจับช่วงหยุดคลาดให้แก้ไฟล์ marks ตามเสียงที่ได้ยินแล้วตรวจซ้ำ
6. ดูเฟรมต้น กลาง และท้ายจากไฟล์จริง โดยเฉพาะการตัดคำไทย โลโก้ ธง ตัวเลข และลำดับ ตรวจสตรีมเสียงและภาพด้วย `ffprobe` และส่ง MP4 พร้อมแหล่งข้อมูล ให้ผู้ใช้ตั้ง `--watermark` เองตามงานและคำสั่งของพื้นที่ทำงาน

## เรียกตัวเรนเดอร์

ต้องมี Python 3.10+ พร้อม `pillow`, `numpy`, `beautifulsoup4` (ดึงข้อมูล EV), `ffmpeg`, `ffprobe`, `pango-view` และฟอนต์ Bai Jamjuree หรือตั้ง `RANKING_FONT` เป็นชื่อฟอนต์ไทยที่ติดตั้ง เช่น Noto Sans Thai. ใช้ environment ของงานเพื่อติดตั้งแพ็กเกจ Python.

```sh
python3 scripts/fetch_ev.py ./job
python3 scripts/render.py ./job/data.json ./job/clip.mp4
```

ตัวดึง EV เทียบหกบริษัทชุดตัวอย่างเดิมด้วยข้อมูลล่าสุดที่แหล่งนั้นแสดงในเวลาที่ดึง ใช้ `--tickers` เมื่อตรวจขอบเขตและรายชื่อใหม่แล้ว ระบุว่าเป็นชุดที่คัดมาใช้เมื่อไม่ได้ตรวจครอบคลุมตลาดทั้งหมด

ถ้าต้องการเสียงพากย์ ตั้ง `GEMINI_API_KEY` ผ่านระบบเก็บคีย์ของสภาพแวดล้อม ใส่ย่อหน้าที่อ่านออกเสียงเป็นไฟล์ JSON array.

```sh
python3 scripts/narrate.py ./job/paragraphs.json ./job/voice.wav
python3 scripts/render.py ./job/data.json ./job/clip.mp4 \
  --voice ./job/voice.wav --marks ./job/voice.marks.json
```

## Quality, Voice & Anti-Flicker Standards
- **Verified Math & Data First:** Compute and verify every number, unit, and ranking in a script before drafting the narration. Spell out all Thai numbers and units in full words in the voiceover script.
- **Voice & Neutral Thai Phrasing:** Synthesize narration in one continuous pass (`gemini-2.5-flash-preview-tts`, default temperature, natural `1.0x` speed — never speed up). **Avoid `ครับ`, `คะ`, `ค่ะ` in narration scripts** to reduce TTS pronunciation/tone errors unless explicitly requested. Proof the actual WAV audio and duck BGM to `-16 dB` (`volume=0.13–0.14`) under `-15 LUFS` speech.
- **Typography, Optional Watermark & Zero Flicker:** Use crisp **Noto Sans Thai** (`font-display: block`), apply an optional watermark only when requested (blank by default), never display raw timestamps (`00:00`), and verify the exported MP4 with `python3 scripts/verify_flicker.py <output.mp4>` (**0 non-transition flicker frames**).

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
