---
name: duo-vocab-myth-reel
description: หมวดภาษาถิ่น คำศัพท์ วัฒนธรรม และการคลายความเข้าใจผิด — สร้างคลิปแนวตั้ง 9:16 สไตล์คู่หูตัวละครจิบิ 2 ตัวบนพื้นกระดาษลายจุดพาสเทล ไล่เฉลยทีละข้อ (1/5 ถึง 5/5) พร้อมบอลลูนคำพูด ความเข้าใจผิดชวนขำ ป้ายเฉลยสีเขียว และเสียงพากย์ไทย Gemini 2.5 Flash TTS
example-prompt: ทำคลิป 5 คำเหนือ ที่คนกรุงแปลผิดเกือบทุกคำ ด้วยตัวละครคู่หู 2 ตัว มีบอลลูนความเข้าใจผิดก่อนเฉลยความหมายจริงทีละคำ พร้อมเสียงพากย์ไทยสนุก ๆ
---

# Duo Vocab & Myth-Buster Reel (คู่หูทายคำและคลายความเข้าใจผิด)

Create lively, shareable 9:16 vertical Thai list-style explainer Reels (`720×1280` or `1080×1920`, `30fps`) starring two cute chibi mascots on a warm pastel polka-dot stage with a taupe floor, rapid-fire misunderstanding-to-reveal beats, custom props per item, and natural `1.0x` **Gemini 2.5 Flash TTS** narration.

## Broad Category Scope (หัวข้อที่รองรับได้ทั้งหมด)
ใช้เล่าเรื่องแบบ **N ข้อที่คนมักเข้าใจผิด / แปลผิด / เทียบกันแล้วอึ้ง** ได้ทุกหมวด:
- **ภาษาถิ่นไทย:** คำใต้ คำเหนือ คำอีสาน คำเมือง ที่คนต่างภาคแปลผิด
- **คำศัพท์ต่างประเทศ (False Friends):** คำอังกฤษ ญี่ปุ่น จีน เกาหลี ที่คนไทยมักใช้ผิดความหมาย
- **วัฒนธรรมและมารยาทต่างแดน:** 5 สิ่งที่ทำในไทยปกติแต่เมืองนอกตกใจ
- **คำศัพท์ใกล้ตัวที่สับสนบ่อย:** คำศัพท์การเงิน ภาษี ไอที กฎหมาย หรืออาหารที่คนมักเข้าใจสลับกัน

## Visual & Motion Language
1. **Pastel Polka-Dot Stage + Sketchy Floor:** Warm cream canvas (`#fdf8ef`) with gently drifting pastel polka dots, separated from a warm sand-taupe floor (`#ddd3c0`) by a sketchy dark-ink ground line (`#2b241f`).
2. **Header Progression:** Top-left counter pill (`• คำที่ 1 / 5`) + bold white rounded word signboard card (`3.8px` ink outline) + animated mint-green reveal pill (`✓ แปลว่า ...`) popping in right on the spoken punchline.
3. **Expressive Chibi Duo + Custom Props:** Two distinct chibi mascots flanking the stage (e.g., local speaker on left + curious listener on right), synced lip-motion from speech envelope, blinking eyes, speech bubble for the real phrase, thought bubble for the funny misunderstanding, and a **unique custom vector prop per item** (e.g., Khao Soi bowl, Northern house, glasses, conference table — never reuse one generic prop).
4. **Clean Floor Captions:** Crisp single-line bold Thai narration directly on the taupe floor (`Noto Sans Thai`), highlighting punchline reveals in warm burnt orange (`#c84b2c`).

## Workflow & Quality Standards
1. **Verify Every Word/Fact First:** Double-check authentic meanings, regional usage, and cultural accuracy before writing the script.
2. **Voice-First Narration (Gemini 2.5 Flash TTS):**
   - Structure as **6 acts**: 1 punchy hook + 5 escalating reveals (save the funniest/most surprising item for #5!).
   - Lock **one lively voice** (e.g., `Puck`), synthesize in **one single continuous pass** at default temperature and natural `1.0x` speed (never speed up).
   - **Avoid `ครับ`, `คะ`, `ค่ะ`** unless explicitly requested. Spell out Thai numbers and phonetic cues cleanly, then **proof the actual generated WAV** before rendering (`errors: OK`, `pacing: comfortable`).
   - Mix speech normalized to `-15 LUFS` with gentle warm background music at `-20 dB`.
3. **Zero-Flicker 30fps Rendering:**
   - Use deterministic `@napi-rs/canvas` (`scripts/render.cjs`) piping raw RGBA directly to FFmpeg (`libx264`, `yuv420p`, `30fps`) with smooth 10-frame cross-dissolves between acts.
   - Keep `WATERMARK` blank by default (set via `WATERMARK` env var only when requested) and never display raw timestamps (`00:00`).
   - Verify with `verify_flicker.py` (**0 non-transition flicker frames**).

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
