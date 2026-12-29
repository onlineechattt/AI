---
name: chibi-doodle-comedy-reel
description: Create 9:16 vertical hand-drawn Chibi Doodle Comedy Skit Reels (1080x1920, 30fps, 15-28s)
  in a lively voice-call chibi doodle animatic style. Features crisp white-background
  hand-inked chibi characters with 8fps line-boil wobble, green Discord speaking icons, sudden costume/prop
  reveals, dramatic reaction overlays, Thai/English comic subtitles, procedural comic SFX, and natural
  1.0x Gemini TTS voice acting (one locked voice per character, never sped up). Use when asked for a cute
  funny chibi doodle animation skit or dialogue Reel.
---

# Chibi Doodle Comedy Skit Reel (9:16, Hand-Inked 8fps Line-Boil)

Build a **9:16 vertical (`1080×1920`, `30 fps`, `15–28s`)** hand-drawn Chibi Doodle comedy animatic Reel — clean white canvas, bold warm-black ink outlines (`#1c1917`), cute pastel chibi characters with 8fps hand-drawn "line boil" jitter, green Discord-style speaking indicators, comedic costume/prop snap-ins, and snappy two-character dialogue.

## 1. Visual & Comedy Grammar

- **Clean Paper Canvas:** Crisp pure white (`#ffffff`) or subtle warm paper (`#fffdf9`) backdrop so characters, props, and punchline reactions pop instantly on mobile feeds.
- **Hand-Inked 8fps Line Boil:** Render at `30 fps` output in HyperFrames Canvas2D (`window.addEventListener('hf-seek', ...)`), while stepping deterministic wobble jitter at `Math.floor(t * 8)` (`8 fps` line-boil cadence) for authentic hand-drawn animatic charm.
- **Two Distinct Chibi Characters:**
  - Give each character an unmistakable silhouette (e.g., animal ears, hairpins, glasses, hoodie/tee color) and a Discord-style green voice-speaking icon that lights up with sound arcs whenever that character speaks.
  - **Comedic Beat Transitions:** Start with a casual relatable setup (e.g., slumping at a laptop, eating instant noodles), then snap-cut with a spring-pop animation (`springPop`) into an absurdly serious costume/prop reveal (suit + tie, sparkling glasses, `"Best ที่ปรึกษา"` badge, thick `"ข้ออ้างเดิม"` notebook, dramatic aura lines, or chibi sweat drops).
- **Readable Comic Subtitles & Title Banner:**
  - Bold hand-lettered / rounded Thai-English title banner at top safe zone (`y: 130–230px`).
  - Large high-contrast comic dialogue captions with dark ink outline / speech pill in the lower-mid zone (`y: 1420–1600px`, clear of Reels bottom UI).
- **Watermark:** Subtle `@yourhandle` (or requested handle) in bottom-left/mid-lower margin — never display raw timestamps (`00:00`).

## 2. Voice-First Gemini TTS & Comic SFX (STRICT — Zero Speedup)

1. **Write a Tight 4–6 Beat Comedy Script (`tmp/audio/acts.json`):**
   - Structure: **Beat 1 (Setup / Call)** → **Beat 2 (Relatable Problem)** → **Beat 3 (Dramatic Mode Switch / Prop Reveal)** → **Beat 4 (Sharp Punchline Twist)** → **Beat 5 (Shocked Reaction Tag)**.
   - Tag each line with `speaker` (`"A"` or `"B"`) and `text`.
2. **STRICT Gemini TTS Rule (Natural `1.0x` Speed ONLY):**
   - Synthesize every line **EXCLUSIVELY with Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts` — **never** Kokoro or macOS `say`).
   - Lock **ONE single `voiceName` + ONE consistent character tone per speaker** across the entire skit (e.g., Character A: `Puck`, Character B: `Kore`) so voices never drift.
   - **NEVER speed up voiceover audio (`atempo` is strictly forbidden).** Always keep every spoken line at natural `1.0x` speed!
   - **Voice-First Timing:** Measure each generated line's exact duration with `ffprobe`, add `0.25–0.40s` comedic pause between lines, and write the real `[start, end]` timestamps back into `index.html` (`DUR` and `data-duration`) so every lip/bob animation, speaking icon, prop reveal, and subtitle aligns 100% to the natural speech.
3. **Procedural Comic SFX (`tmp/audio/bgm.wav`, 48 kHz stereo Python NumPy):**
   - Synthesize clean comedic punctuation synced to beat timestamps: Discord join *bloop*, dramatic *whoosh/pop* on costume switch, *sparkle ding* on glasses glint, *record-scratch / vine-boom* on punchline, plus an ultra-light upbeat pizzicato/ukulele bed (`volume=0.14`).
   - Master `vo_synced.wav` (`volume=1.18`) + `bgm.wav` (`volume=0.22`) with `loudnorm=I=-15:TP=-1.5:LRA=11` to AAC `48 kHz 192 kbps`.

## 3. Build, Render & Visual QA

1. Generate Gemini TTS lines first (`1.0x` natural speed) and compute exact beat timestamps.
2. Build deterministic HyperFrames composition (`tmp/project/index.html`, `1080×1920`, `30 fps`, `data-duration` matching total audio + `0.6s` tail).
3. Run `npx hyperframes lint`, render `tmp/video_silent.mp4`, and mux with mastered audio into `<topic>_chibi_doodle.mp4` (`H.264 yuv420p + AAC 48 kHz +faststart`).
4. Extract an 8-frame `tmp/storyboard.jpg` and visually inspect every comedic beat (character clarity, prop reveal, readable Thai/English text, zero overlap), and verify specs with `ffprobe` + `volumedetect`.

Use the watermark the user specifies in the request, or their own `VIDEO_HANDLE` setting when available. Apply that value to the watermark layer in the generated composition. Leave the watermark blank if the user supplies no value or requests a video without a watermark. `@yourhandle` is an example placeholder.

## Example prompt

สร้างคลิปการ์ตูนตลก Chibi Doodle เรื่อง เพื่อนทักมาปรึกษาเรื่องเงินสิ้นเดือน

## Quality, Voice & Anti-Flicker Standards
- **Voice & Neutral Thai Phrasing:** Synthesize narration in one continuous pass (`gemini-2.5-flash-preview-tts`, default temperature, natural `1.0x` speed — never speed up). Spell out Thai numbers and technical terms in words. **Avoid `ครับ`, `คะ`, `ค่ะ` in narration scripts** to reduce TTS pronunciation/tone errors unless explicitly requested. Proof the actual WAV audio and duck BGM to `-16 dB` (`volume=0.13–0.14`) under `-15 LUFS` speech.
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** (`font-display: block` for HTML/browser renders), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).
- **Zero-Flicker Rendering:** Prefer lightweight JPEG backgrounds (50–400 KB) over multi-MB PNGs, avoid `mixBlendMode: 'screen'` and full-frame `filter: blur(...)`, use `--gl=angle --concurrency=1` for browser renderers, and verify the exported MP4 with `python3 scripts/verify_flicker.py <output.mp4>` (**0 non-transition flicker frames**).

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
