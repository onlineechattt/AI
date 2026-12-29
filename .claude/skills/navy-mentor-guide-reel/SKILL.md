---
name: navy-mentor-guide-reel
description: หมวดคู่มือการทำงาน อาชีพเสริม การเงิน และกฎหมายใกล้ตัว — สร้างคลิปแนวตั้ง 9:16 สไตล์โค้ชสติกเกอร์ขอบขาวบนกระดานน้ำเงินกรมท่า พร้อมป้ายเทปกระดาษด้านบน พร็อพสติกเกอร์เอียงเปลี่ยนตามเนื้อหาทุกช่วง ป้ายซับแคปซูล และเสียงพากย์ไทย Gemini 2.5 Flash TTS
example-prompt: ทำคลิปคู่มือรับงานฟรีแลนซ์ครั้งแรก 4 ข้อในสัญญาที่ห้ามมองข้าม สไตล์โค้ชสติกเกอร์บนกระดานน้ำเงิน พร้อมตราชั่ง เอกสาร และเช็กลิสต์ปิดท้าย
---

# Navy Mentor Guide Reel (โค้ชสติกเกอร์กระดานน้ำเงิน)

Create authoritative yet approachable 9:16 vertical Thai practical-guide Reels (`720×1280` or `1080×1920`, `30fps`) featuring a midnight blueprint-navy chalkboard backdrop, torn kraft-tape headers, white-bordered die-cut sticker props tailored to every beat, a charming white-outlined chibi mentor host in the lower-left corner, and natural `1.0x` **Gemini 2.5 Flash TTS** narration.

## Broad Category Scope (หัวข้อที่รองรับได้ทั้งหมด)
ใช้ทำคลิป **Q&A คู่มือปฏิบัติได้จริง** ในหมวดอาชีพ การเงิน ธุรกิจ และกฎหมายใกล้ตัวได้ทุกเรื่อง:
- **ฟรีแลนซ์และอาชีพเสริม:** สัญญาจ้างงาน มัดจำ ลิขสิทธิ์ ค่าคอมมิชชัน นายหน้าอสังหาฯ ขายออนไลน์
- **ภาษีและบัญชีส่วนบุคคล:** ยื่น ภ.ง.ด. 90/91, หัก ณ ที่จ่าย 3%, จด VAT, แยกบัญชีส่วนตัวกับร้าน
- **การเงินและสินเชื่อ:** เตรียมสเตทเมนต์กู้บ้าน จัดพอร์ตเงินเดือนแรก เช็กเงื่อนไขบัตรเครดิต/ประกัน
- **ทักษะการทำงานและธุรกิจ:** เทคนิคต่อรองเงินเดือน เช็กลิสต์ก่อนลาออก ตั้งราคาสินค้าและบริการ

## Visual & Motion Language
1. **Midnight Blueprint Navy Canvas:** Deep navy gradient (`#1e2f44` → `#142030`) with subtle architectural gridlines and gently drifting gold/coral geometric sparkles.
2. **Torn Kraft-Tape Header + Disclaimer Pill:** Warm amber torn-edge tape ribbon (`#d9a44b`) announcing each step, paired with a compact white scope/disclaimer pill underneath (`ข้อมูลทั่วไป ไม่ใช่คำปรึกษากฎหมาย/ภาษีเฉพาะบุคคล`).
3. **Topic-Specific Die-Cut Sticker Props:** Tilted white-bordered cutout cards and custom animated props centered in the main stage — e.g., contract checklist, scope stamp card, live rocking golden balance scale, copyright padlock certificate, `50 ทวิ` tax slip — **every beat MUST draw custom visuals for its exact point**.
4. **White-Outlined Chibi Mentor Host:** Positioned cleanly at bottom-left (`x ≈ 134`), with smooth voice-driven lip-sync, eye blinks, and contextual pose changes (`think`, `eureka` with lightbulb, `present`).
5. **Punchy Sticker Pill Subtitles:** High-contrast white-bordered coral/navy pill badges beside the host (`x: 252..686`) delivering scannable key phrases synced to speech.

## Workflow & Quality Standards
1. **Verify Legal/Financial Accuracy First:** Confirm all percentages, statutory forms, and practical clauses before scripting. Include a clear general-information disclaimer on screen.
2. **Voice-First Narration (Gemini 2.5 Flash TTS):**
   - Structure as **6 acts**: 1 practical hook + 4 clear numbered rules/steps + 1 memorable checklist wrap-up.
   - Lock **one confident mentor voice** (e.g., `Kore` or `Sulafat`), synthesize in **one continuous pass** at default temperature and natural `1.0x` speed.
   - **Avoid `ครับ`, `คะ`, `ค่ะ`** unless explicitly requested. Spell out Thai numerals and abbreviations cleanly, proof actual WAV audio (`errors: OK`, `pacing: comfortable`), and mix `-15 LUFS` speech over `-20 dB` warm ambient piano.
3. **Zero-Flicker 30fps Rendering:**
   - Render deterministically via `@napi-rs/canvas` (`scripts/render.cjs`) piped directly to FFmpeg with 10-frame cross-dissolves.
   - Keep `WATERMARK` blank by default, never show raw timestamps (`00:00`), and confirm **0 non-transition flicker frames** via `verify_flicker.py`.

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
