---
name: terrain-folk-story-reel
description: ทำคลิปสารคดีท้องถิ่นแนวตั้งภาษาไทยหรืออังกฤษ เริ่มด้วยปริศนาของในท้องถิ่น บินตามถนนบนภูมิประเทศจริง แล้วยกหมู่บ้าน สัตว์และเครื่องมือสามมิติขึ้นมาเล่าเรื่อง แยกเรื่องเล่าจากหลักฐานและกลับมาที่ของชิ้นแรก
example-prompt: ทำคลิปว่าบ่อเกลือกลางหุบเขาน่านเค็มได้อย่างไร มีทางขึ้นเขา ตำนานนายพราน และภาพตัดชั้นหิน
---

# สารคดีท้องถิ่นบนแผนที่สามมิติ

ใช้กับปริศนาที่เชื่อมภูมิประเทศ วิถีชีวิต และขั้นตอนทำของจริง ผลลัพธ์แนวตั้ง 1080 × 1920 ที่ 30 เฟรมต่อวินาที เสียงสเตอริโอ 48 kHz

## Local Stories on 3D Terrain (TH / EN)

For a local documentary, trace the journey from a familiar object back to its landscape and the people who make it. Distinguish folklore from documented facts. The Nan example links narration cues to the camera, village, geological cutaway and salt pans. For a new topic, replace the route, models and labels, then update the cue indices in `scripts/episode.py` and `scripts/mix.py`. Check the scale and sources of maps and diagrams.

Use the language requested in chat or AIhubWebUI. The offline demos include Thai audio. For a new English episode, set `CLIP_LANGUAGE=en` for all commands below, write a natural English transcript with `|` between caption phrases, and use English for all custom artwork and captions. The default is `th`. Use a separate working copy and new output paths.

Run `scripts/voice.py` with Gemini 2.5 Flash TTS in a single take at normal speed. Run `scripts/align.py` on the resulting WAV. Listen to the full recording, check names, numbers and phrasing, then adjust visual cues to the measured speech. Review the final mix and caption fit on a phone. Leave `WATERMARK` empty unless requested. Keep the supplied credits with the project.

## ลองตัวอย่างบ่อเกลือ

อ่าน [แหล่งข้อมูลและเครดิต](CREDITS.md) ใช้คำสั่งจากรากสกิลหลังติดตั้งแพ็กเกจตามท้ายเอกสาร คำสั่งแรกสร้างภาพนำร่อง คำสั่งสองสร้างวิดีโอเต็มแบบออฟไลน์จากเสียงเทกที่ตรวจแล้ว ใช้โฟลเดอร์ผลลัพธ์ใหม่

```sh
python3 scripts/demo.py nan work/preview 2 12 25 38 52 79 94 109
python3 scripts/demo.py nan work/render
```

## สร้างตอนอื่น

1. เลือกของหนึ่งอย่างที่คนเห็นแล้วตั้งคำถามได้ เช่น เกลือบนเขา หาแหล่งยืนยันชื่อหมู่บ้าน ถนน สถานที่ เครื่องมือ และหน่วยผลผลิต ระบุตำนานด้วยถ้อยคำชัดเจน แยกภาพจำลองออกจากหลักฐาน ตรวจสิทธิ์ภาพและเก็บเครดิตท้ายงาน
2. ทำสำเนา [บทตัวอย่าง](examples/nan.txt) ปรับเป็นคำถาม ตามทางเข้าหมู่บ้าน พบคนหรือสัตว์ เปิดภาพตัด อธิบายกระบวนการและผลลัพธ์ ปิดด้วยของชิ้นเดิม สร้างเสียงตามขั้นตอนด้านล่าง
3. สร้างพื้นที่ใหม่ด้วย `python3 scripts/prepare.py work/tiles assets 101.04 19.17` โดยเปลี่ยนลองจิจูดและละติจูดศูนย์กลาง ใส่ไฟล์ RGB GeoTIFF ชื่อสองอักษร เช่น PB.tif และ DEM หน่วยเมตรชื่อลักษณะ 101_19.tif พร้อม route.json ประกอบด้วย routes[0].geometry.coordinates แบบ GeoJSON พิกัด WGS84 ใช้ rasterio เพิ่มเมื่อเปลี่ยนพื้นที่ สคริปต์นี้เขียนทับไฟล์แผนที่ในสำเนางาน
4. ใน `scripts/episode.py` เปลี่ยนลำดับคิว actual ซึ่งนับจากศูนย์ให้ตรงจังหวะฐาน base และคีย์กล้อง keys ระยะเป็นกิโลเมตร พื้นที่กว้าง 58 กม. จุดศูนย์อยู่ที่ x=0 และ z=0 ทิศใต้คือ z บวก รักษาทิศการเดินทาง ลดความเร็วใกล้ชื่อจุดสำคัญ วางชื่อสถานที่หนาสีขาวเอียงตามพื้นและทางสีทองค่อย ๆ ปรากฏ
5. เปลี่ยนโมเดลใน `scripts/objects.py` และท่าทางใน draw ตามวัตถุจริง ให้เห็นการกระทำครบก่อนเปลี่ยนฉาก ขยับข้อต่อเป็นจังหวะ ใช้เวลาและแสงเล่าเรื่อง ตัวอย่างเคลื่อนจากกวางสู่บ่อน้ำ ผ่านชั้นหิน เตาต้มและไอน้ำ แล้วกลับสู่ฝาชี ปรับดัชนีเสียงใน `scripts/mix.py` ให้ตรงคำสำคัญ เมื่อเปลี่ยนบริบทให้เปลี่ยนเครดิตท้ายภาพและตรวจโครงเรื่องด้วย

```sh
WIDTH=540 python3 scripts/episode.py work/cues.json work/take.wav work/still 1 12 45 76
python3 scripts/episode.py work/cues.json work/take.wav work/picture.mp4
python3 scripts/mix.py nan work/cues.json work/take.wav work/picture.mp4 work/final.mp4
python3 scripts/verify_flicker.py work/final.mp4
```

ถ้ามีรอยตัดจริงให้ระบุเฟรมที่ตัดด้วย `--cuts` หลังดูภาพ เช่น เฟรม 120 ของตัวอย่างที่ตัดจากฝาชีเข้าสู่เส้นทางเท่านั้น ห้ามยกเว้นการบินเร็วหรืออาการสะดุด

## วิธีทำเสียงและตรวจงาน

- ใช้ Python พร้อม FFmpeg, ffprobe, FreeType และ OpenGL 3.3 ที่เปิดบริบทแยกได้ ทดสอบบน macOS แล้ว ติดตั้งแพ็กเกจในสภาพแวดล้อมแยกด้วย `python3 -m pip install -r requirements.txt` ใช้สำเนาโฟลเดอร์งานเมื่อต้องปรับสคริปต์หรือไฟล์ตัวอย่าง
- เขียนบทไทยธรรมชาติ แบ่งวลีสำหรับซับด้วย `|` หรือขึ้นบรรทัดใหม่ สะกดตัวเลขเป็นคำอ่าน หลีกเลี่ยงคำลงท้ายระบุเพศ ให้ประโยคต่อเนื่อง หนึ่งเทกใช้เสียง Puck และคำกำกับชุดเดียวแบบตัวอย่าง ทั้งบทส่งครั้งเดียวด้วย Gemini 2.5 Flash TTS อุณหภูมิเริ่มต้น ไม่มีการยืดหรือเร่งเสียง
- เมื่อทำตอนใหม่ ใช้คีย์ Gemini ที่จัดเก็บปลอดภัยผ่านตัวแปร GEMINI_API_KEY ห้ามพิมพ์ค่าหรือเก็บลงไฟล์สกิล คำสั่งต่อไปนี้ส่งบทและเสียงไปยัง Gemini เท่านั้น โปรดเปลี่ยนชื่อผลลัพธ์ทุกเทก

```sh
python3 scripts/voice.py work/story.txt work/take.wav Puck
python3 scripts/align.py work/story.txt work/take.wav work/cues.json
```

- รอบแรกวัดเวลาจริงด้วย ffprobe รอบสองให้โมเดลฟังและประมาณคิวซับ เก็บความเห็นในไฟล์ลงท้าย `.proof.json` ฟัง WAV ทั้งเทกที่ความเร็วปกติก่อนเรนเดอร์ ตรวจวรรณยุกต์ คำท้าย ชื่อเฉพาะและจำนวนเงินหรือหน่วยทุกจุด แม้ระบบระบุ OK ถ้าเพี้ยนให้แก้บทและสร้างเทกใหม่ทั้งบท หากตัวเลขเวลาเลื่อน ให้เลื่อนเฉพาะจุดเริ่มวลีใน JSON ที่ได้ฟังยืนยันแล้ว ห้ามหั่น WAV หรือยกเวลาของตัวอย่างไปใช้กับเสียงใหม่
- สร้างภาพนำร่องจากคิวที่ตรวจแล้วก่อนเรนเดอร์เต็ม ตรวจมือถือทั้งการอ่านและทิศกล้อง มิกซ์ด้วยอัตราขยายคงที่ เสียงพูดเป้าหมาย −15 LUFS เพลงเบากว่าประมาณ 16 เดซิเบล สคริปต์ตรวจยอดเสียงหลังเข้ารหัส AAC และลดเฉพาะช่วงสั้นที่เสี่ยงล้น เปิดฟัง MP4 ซ้ำที่ช่วงเปิด กลาง จบ และทุกรอยต่อ ตรวจตัวเลขกับซับและเสียง ไม่มีเวลาแบบนาฬิกาบนจอ เว้นลายน้ำไว้โดยค่าเริ่มต้น ตั้งค่า `WATERMARK` ตามที่ผู้ใช้ระบุเท่านั้น
- ตรวจภาพด้วย `scripts/verify_flicker.py` ให้เหลือศูนย์ทั้งสองรายการ ตรวจครบแปดด้านตาม [เกณฑ์](review.md) บันทึกช่วงเวลา หลักฐาน และข้อจำกัดก่อนใช้ `python3 scripts/score.py work/review.json` เป้าหมาย 90 ขึ้นไปเป็นคะแนนประเมินงาน ไม่ใช่เปอร์เซ็นต์ภาพซ้ำ ถ้าไม่ผ่านให้แก้และตรวจไฟล์ใหม่
- ส่งวิดีโอที่ตรวจแล้ว แคปชันสั้น ๆ ตามภาษาที่ผู้ใช้เลือก และแหล่งข้อมูล ไม่ใส่ชื่อไฟล์หรือแฮชแท็กชื่อแพลตฟอร์มในแคปชัน ไม่เผยแพร่โดยไม่มีคำขอ
