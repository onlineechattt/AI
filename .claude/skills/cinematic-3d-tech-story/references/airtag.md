# ตัวอย่าง AirTag

ตัวอย่างมีห้าฉาก ได้แก่ เปิดชื่อเรื่องด้วยพร็อพกุญแจ ภาพแยกชิ้นกับภาพถ่าย การส่งต่อข้อมูล พิกัดล่าสุดบนแผนที่จำลอง และการค้นหาทิศทางเมื่ออยู่ใกล้ แมปในฉากเป็นกราฟิกอธิบายขั้นตอน

ต้องมี Python 3 พร้อม NumPy, FFmpeg, Node.js และ Chrome ที่ใช้ WebGL ได้ ส่วนการพากย์ต้องตั้ง `GEMINI_API_KEY` ในสภาพแวดล้อมของงาน

จากโฟลเดอร์สกิล ใช้คำสั่งด้านล่าง เพื่อตัดฉากตามเสียงที่วัดจริงและรวมเพลงต้นฉบับที่สคริปต์สร้างขึ้น

```sh
python3 scripts/narrate.py examples/airtag/voice-lines.json voice.wav
python3 scripts/prepare.py examples/airtag voice.wav voice.marks.json
npx hyperframes@0.9.106 render examples/airtag -o picture.mp4 --fps 30 --quality standard
python3 scripts/mix.py picture.mp4 voice.wav voice.marks.json airtag-story.mp4
```

ใช้ `--watermark` กับ `prepare.py` เมื่อต้องการใส่ลายน้ำ ค่าเริ่มต้นเป็นค่าว่าง เปิดตรวจเฟรมด้วย `npx hyperframes@0.9.106 snapshot examples/airtag --at 2,11,24,34,47` โดยเปลี่ยนเวลาให้สัมพันธ์กับเสียงที่สร้างจริง เปลี่ยนเนื้อหา ป้าย และเวลาแสดงรูปใน `scene.mjs` ส่วนเรขาคณิตและวัสดุอยู่ใน `models.mjs` โมเดล GLB อยู่ในโฟลเดอร์ `models` ของสกิล สามารถสร้างใหม่ด้วย `npm ci` แล้วรัน `node export-models.mjs` ในโฟลเดอร์ตัวอย่าง

## ที่มาและเครดิต

- การส่ง Bluetooth และเครือข่าย Find My อ้างอิง [Apple AirTag](https://www.apple.com/airtag/) และ [Apple Platform Security](https://help.apple.com/pdf/security/en_US/apple-platform-security-guide.pdf#page=192)
- เงื่อนไขการค้นหาทิศและระยะใกล้อ้างอิง [Apple Support](https://support.apple.com/en-us/109021)
- รูปถ่าย AirTag รุ่นแรก [Inside of Airtag - 1](https://commons.wikimedia.org/wiki/File:Inside_of_Airtag_-_1.jpg) และ [Button cells and Airtag](https://commons.wikimedia.org/wiki/File:Button_cells_and_Airtag.jpg) โดย KKPCW (Kyu3), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) รูปถูกย่อขนาดและครอปในการจัดเฟรม เครดิตนี้และสัญญาอนุญาตเดิมใช้กับภาพถ่าย
- Three.js 0.181.2 และ Noto Sans Thai มีไฟล์สัญญาอนุญาตกำกับใน assets. GSAP 3.14.2 ใช้ [GSAP Standard License](https://gsap.com/standard-license/)
