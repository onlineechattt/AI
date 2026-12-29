---
name: audio-illusion-lab-reel
description: มินิมอลโทนครีม-เขียวหม่น สร้างไฟล์เสียงลวงหูด้วย DSP จริง (Noise-Vocoded Speech) ซิงก์คลื่นเสียงสด เฉลย แล้วเปิดไฟล์เดิมซ้ำ (รองรับทั้งภาษาไทย TH และภาษาอังกฤษ EN)
example-prompt: ทำคลิปห้องทดลองลวงหู ฟังออกไหม ด้วยประโยค กาแฟร้อนตอนเช้าหอมมาก ผ่านเสียงกรอง 4 แบนด์จริงแล้วอธิบายงานวิจัย Davis 2005
---

# Interactive Psychoacoustic & Audio-Illusion Lab (ห้องทดลองลวงหูและจิตวิทยาการรับรู้)

Create polished 9:16 vertical explainer and storytelling Reels (`720×1280` or `1080×1920`, `30fps`) in the **Interactive Psychoacoustic & Audio-Illusion Lab** format. Built as a reusable, data-driven template supporting both **Thai (`TH`)** and **English (`EN`)** across its full category.

## Broad Category Scope (หัวข้อที่นำไปต่อยอดได้ทั้งหมด)
- **ปรากฏการณ์ลวงหู (Auditory Illusions):** Noise-Vocoded Speech (Pop-Out Effect), Phonemic Restoration, Rhythm Tapper Illusion
- **จิตวิทยาการสื่อสารและการรับรู้:** Curse of Knowledge (ทำไมบรีฟที่เราว่าชัดแต่ทีมฟังไม่ออก), Top-Down Processing
- **การทดลองแบบลงมือฟังจริงในคลิป:** สคริปต์สร้างไฟล์เสียง DSP จากประโยคใหม่ที่กำหนดเองได้ทั้งภาษาไทยและอังกฤษ

## Typography, Audio & Sync Craft (มาตรฐานฟอนต์ เสียง และการซิงก์)
- **Tailored Thai Typography (OFL):** Bundled in `assets/` using **IBM Plex Sans Thai (เรียบนิ่งสไตล์งานวิจัยจิตวิทยาสวิส ระยะห่างโปร่งตาโฟกัสที่คลื่นเสียง)** rendered via HarfBuzz/Skia so Thai upper vowels and tone marks (`สระบน/ล่าง และวรรณยุกต์`) stay crisp with zero clipping or displacement.
- **Natural Royalty-Free Audio (No Repetitive AI Bleeps):** ช่วงทดลองฟังเงียบสนิทเพื่อไม่รบกวนการรับรู้เสียง DSP จริง แล้วค่อยเฟดดนตรีเครื่องสาย CC-BY นุ่มๆ เข้าเฉพาะช่วงอธิบายงานวิจัย. Always source real licensed CC0 / CC-BY BGM and organic Foley SFX (e.g., Openverse, Internet Archive, Wikimedia Commons) and record credits cleanly.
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
