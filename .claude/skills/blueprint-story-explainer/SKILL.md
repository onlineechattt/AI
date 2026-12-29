---
name: blueprint-story-explainer
description: Create 3-5 minute 16:9 horizontal Blueprint Technical Storytelling Explainer videos (1920x1080,
  30fps) explaining how everyday invisible systems work behind the scenes
  (e.g., PromptPay QR, GPS, 5G, Credit Cards, Air Traffic Control, Traffic Lights). Features architectural
  blueprint navy grid backdrops, crisp white & amber/orange line-art diagrams, animated data packets and
  network flows, clean Thai/English kinetic keywords, and calm single-voice Gemini TTS narration locked
  to one voice and tone across the entire 3-5 minute episode. Use when asked for a 3-5 minute storytelling
  explainer video in blueprint vector style.
---

# Blueprint Technical Storytelling Explainer (3–5 Min, 16:9)

Build a **3–5 minute (`180–300s`) 16:9 horizontal (`1920×1080`, `30 fps`)** technical storytelling explainer — turning invisible everyday systems (PromptPay QR, GPS satellites, credit card authorization, Wi-Fi packets, elevator algorithms, baggage handling) into an engrossing, crystal-clear visual story.

## 1. Visual Language (Architectural Blueprint Style)

- **Canvas & Backdrop:** Deep architectural blueprint navy (`#0d3163` gradient to `#082147`), fine drafting grid (`64px` major lines at `rgba(147,197,253,0.14)`, `16px` minor ticks), crisp double-line outer drafting frame (`48px` margin).
- **Line-Art Vector Palette:**
  - Primary strokes: crisp blueprint white (`#f1f5f9`, `2.5–3.5px` stroke, clean rounded caps).
  - Highlight / active flow / alerts: warm blueprint amber-orange (`#f59e0b` / `#fb923c`, e.g., `ติ๊ง!`, active money/data packets, locks, security checks).
  - Translucent blueprint fills (`rgba(147,197,253,0.09)` and `rgba(245,158,11,0.14)`) for schematic depth without clutter.
- **Iconic Storytelling Motifs:**
  - Minimal geometric everyday scenes (street vendor cart + QR stand, person holding phone, stopwatch, bank vault).
  - Structural breakdowns (`[ใคร] [ประเทศ] [สกุลเงิน] [ยอด] [ตรวจ]` packet boxes, checksums `K7Q9 ≠ K7Q4`, network hub-and-spoke `ชุมทางกลาง` with flowing orange packets).
  - Clean kinetic headline keywords (`2–4` words max, crisp sans-serif with subtle wipe/type-in reveal) — **never wall-of-text paragraphs on screen**.
- **Watermark:** Subtle `@yourhandle` in blueprint drafting corner (`bottom-right`, `rgba(241,245,249,0.35)`). No raw timestamps.

## 2. Audio-First Long-Form Pipeline (3–5 Minutes, Zero Sync Drift)

For 3–5 minute videos, **always generate narration first** so every visual chapter's duration matches the exact spoken audio length:

1. **Write an 8–12 Chapter Storytelling Script (`script.json`):**
   - Structure:
     - **Ch 1 (Hook, ~20s):** Relatable everyday 2-second moment (*"แค่สแกนปุ๊บ ติ๊ง! เงินเข้าแล้ว..."*) posing the core mystery.
     - **Ch 2–3 (Surface Layer, ~45s):** Decode what's actually hidden in plain sight (data format, fields, checksums).
     - **Ch 4–7 (Deep Journey, ~90–120s):** Step-by-step behind-the-scenes journey through each system node, hub, security lock, and edge case (*"แล้วถ้าเน็ตหลุดกลางคันล่ะ?"*).
     - **Ch 8–10 (Resolution & Takeaway, ~35–45s):** Bring it back to the everyday scene with newfound awe.
   - Total target: **~550–850 Thai words** (~3.0–4.5 minutes spoken at calm, engaging storytelling pace).
2. **STRICT Gemini TTS Narration (Single Locked Voice & Tone):**
   - Synthesize the full narration in one continuous pass with `gemini-2.5-flash-preview-tts` at the default temperature.
   - Lock **ONE single `voiceName`** (e.g., `Kore` or `Charon` for Thai calm documentary storyteller) and **ONE identical `stylePrompt`** across all chapters so the narrator's voice, warmth, and cadence never change across the entire 3–5 minute video.
   - **NEVER speed up voiceover audio (`atempo` is strictly forbidden).** Always keep speech at natural `1.0x` speed, measure the duration of `tmp/audio/vo_full.wav` with `ffprobe`, align each chapter to the actual speech, and save the `[start, end]` times to `tmp/chapter_timings.json`.
3. **Subtle Documentary BGM + Tactile SFX (`tmp/audio/bgm.wav`):**
   - Synthesize a warm, non-intrusive ambient pulse / marimba-pad documentary bed + crisp subtle UI pings (`ติ๊ง!`, packet whoosh, lock click) aligned to chapter transitions.
   - Mix `vo_full.wav` (`volume=1.18`) + ducked `bgm.wav` (`volume=0.16`) and normalize to `-15 LUFS` (`loudnorm=I=-15:TP=-1.5:LRA=11`).
4. **Fast Chapter-Based 16:9 Rendering (`1920×1080`, `30 fps`):**
   - Render each chapter independently (either via Python Pillow/Cairo/NumPy piping raw frames directly to FFmpeg, or modular HyperFrames chapter compositions) driven by `tmp/chapter_timings.json`, then concatenate losslessly (`ffmpeg -f concat`) and mux with the mastered audio track (`H.264 yuv420p + AAC 48 kHz 192 kbps +faststart`).

## 3. Verification Checklist
- Confirm `1920×1080`, `30 fps`, duration within `180–300s` (or requested length), H.264 + AAC `48 kHz`, and clean loudness (`-15 LUFS`) via `ffprobe` + `volumedetect`.
- Verify every chapter uses the exact same locked Gemini TTS voice/tone with zero overlap or cut-off sentences.
- Extract a 12-frame `tmp/storyboard.jpg` across the full episode and visually inspect that blueprint grids, white/amber line art, and Thai labels are crisp and uncluttered.

Use the watermark the user specifies in the request, or their own `VIDEO_HANDLE` setting when available. Apply that value to the watermark layer in the generated composition. Leave the watermark blank if the user supplies no value or requests a video without a watermark. `@yourhandle` is an example placeholder.

## Example prompt

สร้างคลิปเรื่องเล่า 4 นาที อธิบายว่าเบื้องหลังการสแกน QR จ่ายเงินพร้อมเพย์เกิดอะไรขึ้นบ้าง สไตล์ Blueprint

## ภาพถ่ายประกอบและการเล่าเสียง

เปิดด้วยชื่อหัวข้อหรือคำถามที่พูดจริง เลือกภาพถ่ายอย่างน้อยหนึ่งภาพที่ช่วยให้เข้าใจตัววัตถุ ชิ้นส่วน สถานที่ หรือหลักฐานของตอนนั้น วางภาพให้ชัดในคลิปช่วงที่เสียงกำลังพูดถึงสิ่งนั้น ตรวจชื่อ รุ่น สถานที่ หรือยุคให้ตรงกับคำบรรยาย แล้วใส่ชื่อผู้ถ่าย สัญญาอนุญาต และบันทึกลิงก์ต้นทางรวมทั้งการครอป/ย่อในเครดิตข้างคลิป แยกป้ายภาพถ่ายและภาพจำลอง หากไม่มีภาพที่ตรงและใช้ได้ ให้แจ้งข้อจำกัดในรายงานส่งงาน

กำกับเสียงพากย์ให้อยู่ในโทน **สงบ ใจเย็น และพาคนดูคิดตามทีละขั้นตามเส้นพิมพ์เขียว** ใช้ Gemini 2.5 Flash TTS แบบเทกเดียว เสียงและคำกำกับเดียวทั้งคลิป ความเร็ว 1× แล้วใช้จุดเริ่มเสียงจริงกำหนดภาพ ตรวจว่าดนตรีกับเอฟเฟกต์ไม่บังคำพากย์

## Quality, Voice & Anti-Flicker Standards
- **Voice & Neutral Thai Phrasing:** Synthesize narration in one continuous pass (`gemini-2.5-flash-preview-tts`, default temperature, natural `1.0x` speed — never speed up). Spell out Thai numbers and technical terms in words. **Avoid `ครับ`, `คะ`, `ค่ะ` in narration scripts** to reduce TTS pronunciation/tone errors unless explicitly requested. Proof the actual WAV audio and duck BGM to `-16 dB` (`volume=0.13–0.14`) under `-15 LUFS` speech.
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** (`font-display: block` for HTML/browser renders), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).
- **Zero-Flicker Rendering:** Prefer lightweight JPEG backgrounds (50–400 KB) over multi-MB PNGs, avoid `mixBlendMode: 'screen'` and full-frame `filter: blur(...)`, use `--gl=angle --concurrency=1` for browser renderers, and verify the exported MP4 with `python3 scripts/verify_flicker.py <output.mp4>` (**0 non-transition flicker frames**).

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
