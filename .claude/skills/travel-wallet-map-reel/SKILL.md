---
name: travel-wallet-map-reel
description: สร้างคลิปสรุปงบท่องเที่ยวภาษาไทยหรืออังกฤษบนแผนที่ดาวเทียมสามมิติ แสดงยอดคงเหลือ หักเงินตามเสียงพากย์ ติดหมุดภาพสถานที่และปิดท้ายด้วยเงินสำรอง ใช้เมื่อขอเที่ยวประเทศหรือเมืองด้วยงบที่กำหนด พร้อมตัวอย่างสิงคโปร์และบาหลี
example-prompt: ทำคลิปสรุปงบไปเที่ยวสิงคโปร์ 3 วัน 2 คืน งบต่อคน 12,000 บาท หักค่าใช้จ่ายระหว่างเที่ยวและสรุปเงินที่เหลือ
---

# เที่ยวไปหักงบไป

เปิดด้วยจุดเด่นของเมืองและจำนวนเงิน ตั้งคำถามว่าจบทริปจะเหลือเท่าไร บินจากต้นทางไปตามแผนที่สีธง แล้วพากล้องตามเส้นทางสีเขียวมิ้นต์บนภูมิประเทศจริง ให้ยอดคงเหลือมุมบนขวาตอบทุกครั้งที่จ่าย ปิดด้วยยอดรวมสีส้ม เงินเหลือสีเขียว ภาพวงกลม 3 จุด และเงื่อนไขเดียวที่เปลี่ยนเงินสำรอง

## Travel Budget Map (TH / EN)

For a travel budget, start with the cost per traveller and mark estimates clearly. Edit a working copy of the trip JSON and its matching transcript. Translate the country and destination labels, expense names, pin text, photo labels, stress scenario and every subtitle. Keep the flag identifier and cue indices intact. Run `scripts/budget.py` before recording. Update the landmarks, map assets, camera path and sound cues for a new destination. Check every subtraction against the spoken amount.

Use the language requested in chat or AIhubWebUI. The offline demos include Thai audio. For a new English episode, set `CLIP_LANGUAGE=en` for all commands below, write a natural English transcript with `|` between caption phrases, and use English for all custom artwork and captions. The default is `th`. Use a separate working copy and new output paths.

Run `scripts/voice.py` with Gemini 2.5 Flash TTS in a single take at normal speed. Run `scripts/align.py` on the resulting WAV. Listen to the full recording, check names, numbers and phrasing, then adjust visual cues to the measured speech. Review the final mix and caption fit on a phone. Leave `WATERMARK` empty unless requested. Keep the supplied credits with the project.

## เรียกตัวอย่างแบบออฟไลน์

ดู [สมมติฐานและเครดิต](CREDITS.md) ติดตั้งแพ็กเกจตามท้ายเอกสาร เรียกจากรากสกิล มี FLAC และคิวตรวจแล้ว สองคำสั่งสุดท้ายสร้างคลิปเต็ม 1080 × 1920 ที่ 30 เฟรมต่อวินาที พร้อมเสียงสเตอริโอ 48 kHz

```sh
python3 scripts/budget.py examples/sg-trip.json examples/bali-trip.json
python3 scripts/demo.py sg work/previews 1 11 30 47 74
python3 scripts/demo.py sg work/singapore
python3 scripts/demo.py bali work/indonesia
```

## เปลี่ยนงบหรือสร้างเมืองใหม่

1. ระบุจุดออกเดินทาง วันและคืน จำนวนคน สัมภาระ ที่พัก และเงินตั้งต้นต่อคน ตรวจค่าธรรมเนียมในเว็บทางการ เทียบเที่ยวบินและที่พักเมื่อมีวันที่จริง คิดค่าตั๋วไปกลับหนึ่งครั้ง ที่พักตามจำนวนคืน อาหารตามจำนวนวัน ค่ารถร่วมหารเพียงครั้งเดียว ใส่วันตรวจและรายการที่ไม่รวม หลีกเลี่ยงการรับรองราคาเมื่อไม่ระบุวันเดินทาง
2. เลือก [เส้นทางในเมือง](examples/sg-trip.json) หรือ [เส้นทางชายฝั่ง](examples/bali-trip.json) ทำสำเนาในพื้นที่ทำงานเป็น examples/ชื่อใหม่-trip.json และ examples/ชื่อใหม่.txt เริ่มจากงบ สมมติฐานและค่าเดินทาง ออกเที่ยวอย่างน้อยสองจุด ให้มีหนึ่งกิจกรรมฟรีหรือตัวเลือกที่ไม่ซื้อ พูดถึงสิ่งที่ทำให้งบเปลี่ยนก่อนจบ
3. ในไฟล์ทริป budget คือเงินตั้งต้น charges แต่ละแถวเก็บเลขวลีเริ่มที่ศูนย์ ชื่อรายการ และจำนวนบาทที่หักจริง sum คือวลีเริ่มสรุป stress เก็บค่าเพิ่มกรณีทางเลือกที่ไม่ถูกหักซ้ำ subs คือซับตามวลี หนึ่งบรรทัดหรือสองบรรทัดแบ่งด้วย | เขียนจำนวนบนจอเป็นเลขอารบิก ตรวจทุกวลีกับยอดที่ `scripts/budget.py` พิมพ์ออกมา รวมถึงยอดในบทพากย์ เพราะยอดในข้อความต้องแก้ตามบัญชีด้วย
4. ใช้โฟลเดอร์ assets/ชื่อใหม่ สำหรับภาพแผนที่จัตุรัส land.jpg ความสูงหน่วยเมตร height.png แบบ 16 บิต และ road.npy รูป N × 2 มี x ไปตะวันออก z ไปใต้ หน่วยกิโลเมตรจากศูนย์กลาง ดูตัวอย่างใน `scripts/maps.py` สำหรับการแปลง GeoTIFF ต้องเพิ่ม rasterio และ pyshp เฉพาะเมื่อสร้างแผนที่ใหม่ ปรับ tile และระวาง Natural Earth ให้ครอบคลุมประเทศที่เลือก ระวังการเขียนทับตัวอย่าง ใช้ภาพมีสิทธิ์ p0.jpg ถึง p2.jpg และระบุเจ้าของ
5. ปรับ country, label, flag, flight และ span ตามเมือง โดย flag ต้องตรงกับชื่อไฟล์ขอบเขตประเทศ flight เป็นลองจิจูดและละติจูดปลายทาง ตั้ง camera ทีละแถวเป็นเลขวลี จุดทาง มุมรอบ มุมก้ม ระยะกล้อง ความอุ่น และกลางคืน เริ่มแถวแรกที่ศูนย์และจบด้วยจำนวนวลี route เป็นคู่วลีกับจุดทาง pins เป็นวลีเริ่ม วลีจบ จุดทาง ชื่อ คำกำกับ และดัชนีภาพหรือ −1 ปรับเส้นและไอคอนให้เป็นพื้นที่จริง ระบุชัดเมื่อเป็นแนวเส้นทางจำลอง
6. ตอนใหม่ต้องเปลี่ยนจุดสังเกตและช่วงวลีใน `scripts/landmarks.py` ป้ายพิเศษและมุมกล้องเปิดเรื่องใน `scripts/trip.py` และจังหวะเสียงสถานที่ใน `scripts/mix.py` ให้ตรงประเทศ สองตัวอย่างพร้อมใช้ทันที ส่วนเมืองอื่นต้องเตรียมแผนที่และโมเดลก่อน
7. ใช้ขั้นตอนเสียงด้านล่างแล้วทดสอบยอดและฉากในสำเนาโฟลเดอร์ ตัวอย่างคำสั่งสำหรับชื่อ sg เมื่อทำบทใหม่ที่รักษาโครงเดิม

```sh
python3 scripts/budget.py examples/sg-trip.json
WIDTH=540 python3 scripts/trip.py sg work/cues.json work/take.wav work/test 7 20 42 60
python3 scripts/trip.py sg work/cues.json work/take.wav work/picture.mp4
python3 scripts/mix.py sg work/cues.json work/take.wav work/picture.mp4 work/final.mp4
python3 scripts/verify_flicker.py work/final.mp4
```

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
