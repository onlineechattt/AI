---
name: clay-cartoon-business-reel
description: 'Create 9:16 vertical animated Thai or English business-story and unit-economics explainer Reels (30fps HD) using 100% free local tools: Remotion, pre-rendered Blender 3D backgrounds (optimized JPEG), 2D flat-vector characters, lightweight 2.5D beveled coins, 3D Claymorphism typography (Noto Sans Thai), seamless Whip-Pan transitions, and single-pass natural 1.0x Gemini 2.5 Flash TTS voiceover with zero frame flicker. Use when asked for an engaging cartoon business breakdown, street-food profit story, or modern 2D/2.5D Claymorphism motion-graphic Reel.'
example-prompt: ทำคลิปเล่าเรื่องธุรกิจร้านขายข้าวโพดคลุกเนย ปีเดียวรายได้ 1,152,000 บาท สไตล์การ์ตูน 2D ฉากหลัง Blender 3D ตัวอักษร 3D Claymorphism ทรานซิชัน Whip-Pan พร้อมเสียงพากย์ไทยแบบสนุกๆ และภาพนิ่งไม่กระพริบ
---

# Clay Cartoon Business Reel

Create a polished, flicker-free 9:16 vertical business-story explainer Reel (30fps) that combines illustrated 2D characters, pre-rendered Blender 3D backgrounds, lightweight 2.5D beveled props, 3D Claymorphism pills in **Noto Sans Thai**, seamless overlapping Whip-Pan transitions, and single-pass **Gemini 2.5 Flash TTS** narration.

## Workflow

### 1. Plan the 9-Shot Business Story & Math
Verify all unit-economics math first (price × daily volume × operating days = annual revenue; price − unit cost = unit profit). Structure the story into 7–9 punchy visual beats:
1. **Hero Hook**: Annual revenue counter rolling up over the illuminated night/dawn stall.
2. **Location & Timing**: Wide street shot showing target customers during rush hour.
3. **Craft & Speed Close-up**: Tight action shot of making the product fast.
4. **Transaction Hand-off**: Close-up of cash drop + two-hand cup/item hand-off (`+price` badge).
5. **Night Counting Question**: Moody spotlight shift asking how much real profit remains.
6. **Unit Economics Breakdown**: Bold contrast backdrop with 2.5D beveled coin stacks comparing cost vs. net profit.
7. **Digital / Pre-Order Leverage**: Smartphone chat/order mockup showing batch pre-orders.
8. **Margin Upsell**: Bright daytime shot with a circular magnifying loupe highlighting an add-on upsell.
9. **Closing Hero Formula**: Final revenue formula (`cups × price × days`) and one-line business takeaway.

### 2. Voice-First Narration (Gemini 2.5 Flash TTS)
- Write one natural spoken paragraph per shot. Spell out Thai numbers in words (e.g., `หนึ่งล้านหนึ่งแสนห้าหมื่นสองพันบาท`, `สิบห้าบาท`) for clean pronunciation.
- Lock **one single voice** (e.g., `Puck` for an upbeat male storyteller or `Kore` for a crisp female narrator). **Avoid `ครับ`, `คะ`, `ค่ะ` in the narration script** to reduce TTS pronunciation/tone errors; use natural neutral Thai phrasing unless explicitly requested otherwise.
- Run `scripts/gen_voiceover.py <script.json> <output_dir>` to synthesize the entire narration in **one continuous pass** at default temperature (never set low temperature on `gemini-2.5-flash-preview-tts`, and never speed up audio above `1.0x`).
- The script detects recorded pause boundaries between shots, writes `voiceover.wav` (normalized to `-15 LUFS`) and `voiceover.marks.json`.
- Mix `voiceover.wav` with looped BGM ducked to `volume=0.14` (`-16 dB`) and a gentle outro fade into `public/final_mix.wav`.
- Proof the actual generated `voiceover.wav` before rendering video.

### 3. Prepare Lightweight Visual Assets
- **3D Backgrounds (Blender EEVEE Next)**: Render 1080×1920 background stills once, then convert opaque background PNGs to optimized JPEG (`quality=92`, typically 50–400 KB instead of 2–3 MB). This prevents Chromium tile eviction during rendering.
- **2D Character & Prop Sprites**: Keep transparent foreground characters and hero products as clean PNGs.
- **Typography**: Bundle Google's `Noto Sans Thai` TTF locally and set `font-display: block` so no fallback font ever flashes.

### 4. Build the Flicker-Free Remotion Composition
Read `references/remotion-patterns.md` for reusable components (`ClayPill`, `SmoothWhipScene`, `CoinStack25D`, `SubtitleBar`). Follow these anti-flicker rules strictly:
- **Voice-First Sequences**: Set each `<Sequence from={...} durationInFrames={...}>` directly from `voiceover.marks.json` (30fps) with a **10-frame overlap** between consecutive shots so Whip-Pan slides over the live outgoing frame with zero black gap.
- **No Heavy GPU WebGL or Compositor Triggers**: Use lightweight 2.5D SVG/CSS beveled coins instead of heavy Three.js WebGL canvases; avoid `mixBlendMode: 'screen'` and full-frame `filter: blur(...)` during transitions (use clean cubic-eased `translateX` instead).
- **Watermark & Cleanliness**: Place an optional user-specified watermark (blank by default) subtly in the top-left corner and never display raw video timestamps (`00:00`) on screen.

### 5. Render & Verify Zero Flicker
Render with Chrome ANGLE and single-tab concurrency to prevent Chromium compositor race conditions:
```bash
npx remotion render <CompositionId> out/final.mp4 \
  --scale=0.75 \
  --concurrency=1 \
  --gl=angle \
  --browser-executable="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
```
(Use `--scale=1` for full 1080×1920 when extra render time is acceptable; avoid `--gl=swangle` on macOS Chrome, which can tile viewports.)

Verify the exported MP4 before delivery:
1. Run `python3 scripts/verify_flicker.py out/final.mp4 --cuts <comma-separated-cut-frames>` and confirm **0 non-transition flicker frames**.
2. Probe with `ffprobe` to verify resolution, 30fps, H.264 video, 48kHz stereo AAC audio, and exact duration matching `final_mix.wav`.

## Quality, Voice & Anti-Flicker Standards
- **Voice & Neutral Thai Phrasing:** Synthesize narration in one continuous pass (`gemini-2.5-flash-preview-tts`, default temperature, natural `1.0x` speed — never speed up). Spell out Thai numbers and technical terms in words. **Avoid `ครับ`, `คะ`, `ค่ะ` in narration scripts** to reduce TTS pronunciation/tone errors unless explicitly requested. Proof the actual WAV audio and duck BGM to `-16 dB` (`volume=0.13–0.14`) under `-15 LUFS` speech.
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** (`font-display: block` for HTML/browser renders), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).
- **Zero-Flicker Rendering:** Prefer lightweight JPEG backgrounds (50–400 KB) over multi-MB PNGs, avoid `mixBlendMode: 'screen'` and full-frame `filter: blur(...)`, use `--gl=angle --concurrency=1` for browser renderers, and verify the exported MP4 with `python3 scripts/verify_flicker.py <output.mp4>` (**0 non-transition flicker frames**).

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
