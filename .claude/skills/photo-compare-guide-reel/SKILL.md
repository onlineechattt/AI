---
name: photo-compare-guide-reel
description: Real-photo side-by-side comparison explainer Reels (TH / EN, 9:16 vertical, 30fps). Compare 3–5 confusing everyday pairs using crisp licensed real photographs on warm textured paper, animated yellow highlighter spotlight shifting between left/right photos, karaoke-style keyword highlight captions, a 3-pose illustrated narrator mascot pointing left/right/thinking, and natural 1.0x Gemini 2.5 Flash TTS narration in Thai or English.
example-prompt: ทำคลิปเปรียบเทียบด้วยภาพจริง 4 คู่เมนูกาแฟและชาที่คนสั่งสลับบ่อย (อเมริกาโน่ vs เอสเปรสโซ่, ลาเต้ vs คาปูชิโน่, มัทฉะ vs ชาเขียวใบ, มอคค่า vs แมคคิอาโต้) หรือ Create an English real-photo comparison Reel explaining 4 lookalike animal pairs (Crocodile vs Alligator, Tortoise vs Sea Turtle, Cheetah vs Leopard, Sea Lion vs Seal).
---

# Photo Compare Guide Reel (เทียบภาพจริง แยกของคล้าย • TH / EN)

Create crisp, shareable **9:16 vertical real-photo comparison explainer Reels** (`720×1280` or `1080×1920`, `30fps`) in **Thai (`TH`) or English (`EN`)** that place **two real, licensed photographs side-by-side** on a warm editorial paper stage, shift a luminous yellow highlighter spotlight between Left and Right as each item is explained, highlight key phrases with a yellow marker swipe, and feature a 3-pose hand-illustrated narrator mascot pointing directly at the active photo.

## Broad Category Scope (หัวข้อที่รองรับได้ทุกหมวด)
Use this skill for ANY **"A vs B"** or **"4 Confusing Pairs"** comparison topic in Thai or English:
- **Food & Drinks (อาหารและเครื่องดื่ม):** Americano vs Espresso, Latte vs Cappuccino, Matcha vs Green Tea, Jasmine vs Sticky Rice, Soy Sauce vs Fish Sauce.
- **Nature & Wildlife (ธรรมชาติและสัตว์โลก):** Crocodile vs Alligator, Tortoise vs Sea Turtle, Cheetah vs Leopard, Sea Lion vs Seal, Bee vs Wasp.
- **City, Transit & Travel (การเดินทางและเมือง):** BTS vs MRT, Expressway vs Motorway, Domestic vs International terminals, Visa vs Passport.
- **Health & Everyday Tech (สุขภาพและอุปกรณ์ใกล้ตัว):** Paracetamol vs Ibuprofen, Surgical Mask vs N95, Common Cold vs Flu, SSD vs HDD, USB-C vs Thunderbolt.
- **Civics, Finance & Services (หน่วยงาน การเงิน และกฎหมายใกล้ตัว):** Metropolitan vs Provincial stations, Credit vs Debit card, Class 1 vs Class 2+ insurance.

## Language Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Thai (`TH`):** Use crisp `Noto Sans Thai` (bundled in `assets/noto-thai.ttf`), natural neutral Thai phrasing (**avoid `ครับ`, `คะ`, `ค่ะ`** unless requested), spell out numbers cleanly, and synthesize voiceover with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, e.g., `Puck` or `Sulafat`) at natural `1.0x` speed.
- **English (`EN`):** Write punchy, conversational English narration and short 3–6 word highlighted captions (`hl`), synthesize in one continuous pass with **Gemini 2.5 Flash TTS** (e.g., `Puck`, `Kore`, or `Charon`) at natural `1.0x` speed, and match every label and recap item in English.

## Visual & Motion Language
1. **Warm Editorial Cream Paper Backdrop:** Subtle radial warm-parchment gradient (`#f2ede1` → `#dfd6c3`) with pre-rendered deterministic paper grain (0 flicker).
2. **Side-by-Side Real Photographs (`312×312` each at `720×1280`):**
   - Always source **real, verifiable, open-license photographs** (e.g., Wikimedia Commons Public Domain / CC0 / CC BY / CC BY-SA, or user-provided photos) and record photographer, license, and source URL in a credits file.
   - Crop cleanly (`cover`) inside thin dark hairline frames (`#2b2621`) with a bold title above and compact quick-tag pill below each photo.
   - **Active Spotlight Shift:** When explaining the Left photo, scale it up slightly (`1.028×`), illuminate its border in warm highlighter yellow (`#f3cc2f`), draw a yellow marker swipe behind its title, and subtly dim the inactive photo. Shift smoothly to the Right photo when explaining the counterpart.
3. **Mid-Screen Yellow-Highlighted Captions:** Bold dark text (`#1c1916`) right between the photos and the narrator with an animated warm yellow highlighter swipe (`#fae054`) behind the key phrase (`hl`).
4. **3-Pose Hand-Illustrated Mascot (`assets/point_left.png`, `think.png`, `point_right.png`):** Anchored cleanly at bottom-center with smooth crossfade between poses (`point_left` → `think` → `point_right`), subtle breathing motion, and speech-envelope vitality.
5. **Visual Cheat-Sheet Recap (Final Act):** Compact 4-row summary card pairing each real-photo mini-thumbnail with the one-line memory trick plus a subtle source/photo credit footer.

## Workflow & Quality Gate
1. **Research & Source Real Photos First:** Verify every comparison fact and collect crisp real photographs (check license & visual clarity on a contact sheet before rendering).
2. **Voice-First Narration (`scripts/speak.py` + `scripts/audio.py`):**
   - Structure as **5 acts** (4 comparison pairs + 1 quick recap) in `episodes.json`.
   - Synthesize narration in **one single continuous pass** with `gemini-2.5-flash-preview-tts` at default temperature and natural `1.0x` speed (never speed up).
   - Proof the actual generated WAV (`errors: OK`, `pacing: comfortable`) to extract real act timestamps (`cuts`), then mix `-15 LUFS` speech with a gentle warm acoustic bed (`volume=0.13`, `normalize=0`, `alimiter`).
3. **Deterministic Zero-Flicker Rendering (`scripts/render.cjs` + `scripts/build.py`):**
   - Pipe raw RGBA frames from `@napi-rs/canvas` directly to FFmpeg (`libx264`, `yuv420p`, `30fps`, 10-frame smooth cross-dissolves).
   - Keep `WATERMARK` blank by default (`WATERMARK=""`; apply only when requested) and never show raw `00:00` timestamps.
   - Run `python3 scripts/verify_flicker.py <output.mp4>` and confirm **0 non-transition flicker pairs** before delivery.
