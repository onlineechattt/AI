---
name: flat25d-drama-series-reel
description: ละครสั้นตัวละคร 2.5D แสงเงาละมุนมีป้ายชื่อติดอก เปลี่ยนฉากหลายสถานที่ ช็อตซูมหลักฐาน และพากย์หลายเสียงแยกตัวละคร (รองรับทั้งภาษาไทย TH และภาษาอังกฤษ EN)
example-prompt: ทำคลิปละครสั้น 2.5D ตอนที่ 1 เรื่องร้านข้าวแกง 40 บาทกับสลิปโอนเงินปริศนาทุกวันที่ 1 พากย์ 3 ตัวละครพร้อมดนตรีเปียโน
---

# 2.5D Flat-Shaded Multi-Voice Drama Series (ละครสั้นแอนิเมชัน 2.5D เล่าเรื่องเป็นตอน)

Create polished 9:16 vertical explainer and storytelling Reels (`720×1280` or `1080×1920`, `30fps`) in the **2.5D Flat-Shaded Multi-Voice Drama Series** format. Built as a reusable, data-driven template supporting both **Thai (`TH`)** and **English (`EN`)** across its full category.

## Broad Category Scope (หัวข้อที่นำไปต่อยอดได้ทั้งหมด)
- **ซีรีส์ละครสั้นหักมุม / อบอุ่นหัวใจ:** เรื่องชีวิตคนทำงาน, ร้านอาหารเล็กๆ, บทเรียนครอบครัว, ซีรีส์จบแบบชวนดูต่อ EP.2
- **เรื่องเล่าธุรกิจและประวัติศาสตร์แบบจำลองเหตุการณ์:** จำลองบทสนทนาจริงพร้อมช็อตซูมเอกสาร/ใบเสร็จ/บัตรพนักงาน
- **นิทานและเรื่องสอนใจร่วมสมัย:** มีตัวละคร 2–4 คนแยกสีเสื้อ ป้ายชื่อ และน้ำเสียงชัดเจน

## Typography, Audio & Sync Craft (มาตรฐานฟอนต์ เสียง และการซิงก์)
- **Tailored Thai Typography (OFL):** Bundled in `assets/` using **Kanit (ซับละครขอบดำคมชัดอ่านไวบนทุกฉากแสง) + Prompt (รายละเอียดบนบัตร/สลิป/ป้ายประกอบฉาก)** rendered via HarfBuzz/Skia so Thai upper vowels and tone marks (`สระบน/ล่าง และวรรณยุกต์`) stay crisp with zero clipping or displacement.
- **Natural Royalty-Free Audio (No Repetitive AI Bleeps):** พากย์หลายตัวละครด้วย Gemini 2.5 Flash TTS ล็อก 1 เสียงต่อ 1 ตัวละคร (เช่น Charon, Sulafat, Orus) คลอเปียโนซีนีมาติก CC-BY (-19 dB). Always source real licensed CC0 / CC-BY BGM and organic Foley SFX (e.g., Openverse, Internet Archive, Wikimedia Commons) and record credits cleanly.
- **Voice-First Timing & Exact Scene/Caption Sync:**
  - Synthesize voiceover exclusively with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`) at default temperature and natural **`1.0x` speed** (never apply `atempo > 1.0`).
  - Lock one voice and style prompt per narrator (or one locked voice per character in multi-speaker episodes).
  - Avoid gendered Thai polite particles (`ครับ`, `คะ`, `ค่ะ`) unless explicitly requested.
  - Proof the actual generated audio (`proof.json` → `errors: "OK"`, `pacing: "comfortable"`), snap scene cuts to real acoustic pauses, and derive per-caption windows directly from active speech energy so narration, graphics, and captions stay tightly synced.

## How to Generate a New Episode (วิธีสร้างตอนใหม่)
1. **Research & Fact-Check First:** Verify every statistic, legal citation, scientific study, unit, and date against primary sources. Curate licensed CC/Public Domain photography when the layout uses real images and log attributions.
2. **Edit `episodes.json`:** Set `"lang": "th"` or `"lang": "en"`, update the topic scenes, spoken narration lines, caption bursts with highlight keywords, and optional photo/BGM keys.
3. **Synthesize Voice & Sync Plan:**
   ```bash
   python3 scripts/speak.py episodes.json ./build
   python3 scripts/audio.py episodes.json ./build '<cuts_json>' <duration>
   ```
4. **Render Deterministic 30fps Video & Verify Zero Flicker:**
   ```bash
   node scripts/render.cjs ./build/plan.json ./final/output.mp4
   python3 scripts/verify_flicker.py ./final/output.mp4 ./build/plan.json
   ```
   Set `WATERMARK=@yourhandle` only when a watermark is requested (left blank by default for clean reusable exports). Never display raw `00:00` timestamps on screen.

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Thai (`TH`):** Spell numbers and foreign terms cleanly in `spoken` for natural Gemini TTS pronunciation; render with the bundled Thai OFL font in `assets/`.
- **English (`EN`):** Set `"lang": "en"`, write concise 4–7 word caption bursts, and synthesize narration with a matching English Gemini 2.5 Flash TTS voice at natural `1.0x` speed.
