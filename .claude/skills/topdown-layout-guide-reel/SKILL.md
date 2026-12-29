---
name: topdown-layout-guide-reel
description: แปลนมุมสูงสถาปัตยกรรมที่โต๊ะ เก้าอี้ และตัวละครขยับเปลี่ยนผังลื่นไหลทีละแบบ จบด้วยตารางรวมทุกผังให้กดเซฟ (รองรับทั้งภาษาไทย TH และภาษาอังกฤษ EN)
example-prompt: ทำคลิปจัดผังพื้นที่มุมสูง 5 รูปแบบการจัดโต๊ะร้านกาแฟขนาดเล็กให้เหมาะกับลูกค้าแต่ละกลุ่ม พร้อมหน้าสรุปรวม 5 ผัง
---

# Top-Down Morphing Floor-Plan Guide (คู่มือจัดผังพื้นที่มุมสูง (แอนิเมชันย้ายผัง))

Create polished 9:16 vertical explainer and storytelling Reels (`720×1280` or `1080×1920`, `30fps`) in the **Top-Down Morphing Floor-Plan Guide** format. Built as a reusable, data-driven template supporting both **Thai (`TH`)** and **English (`EN`)** across its full category.

## Broad Category Scope (หัวข้อที่นำไปต่อยอดได้ทั้งหมด)
- **ออกแบบพื้นที่และการจัดวาง:** ผังห้องเรียน 7 แบบ, ผังร้านกาแฟ/ร้านอาหาร, ผังคอนโดและโต๊ะทำงานเออร์โกโนมิกส์
- **การตลาดหน้าร้านและอีเวนต์:** ผังวางสินค้าซูเปอร์มาร์เก็ต, ผังเวทีสัมมนา, ผังคลังสินค้าและเวิร์กช็อป
- **แผนการเล่นและแท็กติกมุมสูง:** แผนการยืนตำแหน่งกีฬา, เส้นทางการจราจรและทางหนีไฟ

## Typography, Audio & Sync Craft (มาตรฐานฟอนต์ เสียง และการซิงก์)
- **Tailored Thai Typography (OFL):** Bundled in `assets/` using **IBM Plex Sans Thai (เรียบหรูสไตล์สถาปัตยกรรมและงานออกแบบ ป้ายชื่อผังและซับแคปชันอ่านสบาย)** rendered via HarfBuzz/Skia so Thai upper vowels and tone marks (`สระบน/ล่าง และวรรณยุกต์`) stay crisp with zero clipping or displacement.
- **Natural Royalty-Free Audio (No Repetitive AI Bleeps):** ดนตรีบอสซ่า/มินิมอลแจ๊ส CC-BY (-20 dB) คู่เสียงคลิกป๊อปนุ่มๆ ตอนเฟอร์นิเจอร์ขยับเปลี่ยนผัง. Always source real licensed CC0 / CC-BY BGM and organic Foley SFX (e.g., Openverse, Internet Archive, Wikimedia Commons) and record credits cleanly.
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
