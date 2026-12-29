---
name: ink-story-case-reel
description: หมวดเจาะลึกเบื้องหลังแบรนด์ ธุรกิจ การตลาด และประวัติศาสตร์ใกล้ตัว — สร้างคลิปแนวตั้ง 9:16 สไตล์การ์ตูนลายเส้นหมึกบนกระดาษครีมวินเทจ พร้อมตัวละครลายเส้น แผนภูมิวงกลมแว่นขยาย ป้ายราคา จุดหักมุม ซับขอบดำเหลือง และเสียงพากย์ไทย Gemini 2.5 Flash TTS
example-prompt: ทำคลิปเจาะเบื้องหลังธุรกิจ ทำไมป๊อปคอร์นโรงหนังถึงแพงกว่าตั๋วหนัง สไตล์การ์ตูนลายเส้นหมึกบนกระดาษครีม พร้อมกราฟพายชาร์ตแว่นขยายและบทเรียนการตลาด
---

# Ink Story Case Reel (ลายเส้นหมึกเจาะเบื้องหลังธุรกิจและแบรนด์)

Create captivating 9:16 vertical Thai business & marketing case-study Reels (`720×1280` or `1080×1920`, `30fps`) drawn in an unmistakable warm vintage-parchment hand-inked cartoon style with expressive stick-figure characters, magnifying-glass pie charts, visual plot twists, thick-outlined yellow narrative captions, and natural `1.0x` **Gemini 2.5 Flash TTS** narration.

## Broad Category Scope (หัวข้อที่รองรับได้ทั้งหมด)
ใช้เล่าเรื่องแบบ **เจาะเบื้องหลัง / ทำไมถึงเป็นแบบนี้ / ใครชนะจริง** ได้ทุกหมวดธุรกิจและประวัติศาสตร์ใกล้ตัว:
- **โมเดลธุรกิจและจิตวิทยาการตั้งราคา:** ทำไมป๊อปคอร์นโรงหนังแพงกว่าตั๋ว, ทำไม IKEA วางผังเป็นเขาวงกต, ทำไมร้านสะดวกซื้อเปิดติดกัน 2 สาขา
- **สงครามแบรนด์และดีลควบรวม:** ประวัติศาสตร์และกลยุทธ์แบรนด์ดังไทยและโลก (ค่ายมือถือ เครื่องดื่ม กาแฟ รองเท้า สตรีมมิง)
- **เรื่องจริงเศรษฐกิจและเทคโนโลยี:** ทำไมเครื่องปริ้นต์ถูกแต่หมึกแพง, โมเดลสมาชิก Subscription, เศรษฐศาสตร์พฤติกรรมในชีวิตประจำวัน

## Visual & Motion Language
1. **Warm Vintage Parchment Backdrop:** Radial warm cream-to-sepia parchment (`#fbf3df` → `#e0cca3`) that evokes a storyteller's sketchbook.
2. **Hand-Inked Cartoon Characters & Custom Scene Props:** Thick dark-ink strokes (`4px`, `#1e1914`) with warm flat marker fills — expressive round-headed stick-figure characters reacting (`scratch`, `shock`, `point`, `smirk`) alongside **100% custom storyboards per act**:
   - Act 1: Mystery hook prop + giant `?` + confused character
   - Act 2: Behind-the-scenes split/podium/conflict visual
   - Act 3: Giant cartoon **Magnifying Glass over animated Pie Chart** highlighting the decisive percentage
   - Act 4: Pricing psychology / timeline / turning-point board with hand-drawn red highlight circle
   - Act 5: Dramatic plot-twist reveal (e.g., curtains parting, crowned hero prop)
   - Act 6: Split-screen comparison summarizing the real winner / business principle
3. **Iconic Thick-Outlined Yellow Subtitles:** Bold `Noto Sans Thai` yellow text (`#ffe156`) with heavy dark-ink stroke (`10px`) anchored cleanly in the lower third, plus source citation underneath.

## Workflow & Quality Standards
1. **Verify Business Facts & Numbers First:** Confirm all percentages, margins, dates, and case-study mechanics before writing the script. Never invent statistics.
2. **Voice-First Narration (Gemini 2.5 Flash TTS):**
   - Structure as **6 storytelling acts**: Mystery Hook → Hidden Constraint → Decisive Data Reveal → Psychology/Turning Point → Plot Twist → Universal Takeaway.
   - Lock **one engaging storyteller voice** (e.g., `Sulafat` or `Puck`), synthesize in **one continuous pass** at default temperature and natural `1.0x` speed.
   - **Avoid `ครับ`, `คะ`, `ค่ะ`** unless explicitly requested. Spell out numbers and marketing terms in natural Thai phonetics, proof actual WAV audio (`errors: OK`, `pacing: comfortable`), and mix `-15 LUFS` speech over `-20 dB` warm acoustic bed.
3. **Zero-Flicker 30fps Rendering:**
   - Render via `@napi-rs/canvas` (`scripts/render.cjs`) piped directly to FFmpeg with 10-frame cross-dissolves.
   - Keep `WATERMARK` blank by default, never display raw timestamps (`00:00`), and verify **0 non-transition flicker frames** with `verify_flicker.py`.

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
