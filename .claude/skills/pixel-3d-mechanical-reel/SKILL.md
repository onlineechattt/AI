---
name: pixel-3d-mechanical-reel
description: Create 9:16 vertical retro Pixel-Art 3D Mechanical Cutaway Explainer Reels (1080x1920, 30fps,
  24-32s) showing what everyday tools and machines do and how they work
  inside. Uses low-res cel-shaded Three.js 3D with Bayer dithering and dark ink outlines, X-ray ghost
  casing dissection, speed-ramp slow-motion telemetry HUD (speed sign, analog dial, rolling odometer),
  vintage signboard plaques, 3D-pinned callout leader lines, and RPM-synced procedural mechanical foley
  audio. Use when asked to explain how a tool, gadget, or mechanical device works in retro pixel-3D cutaway
  style.
---

# Pixel-Art 3D Mechanical Cutaway Explainer Reel

Build a **9:16 vertical (`1080×1920`, `30 fps`, `24–32s`)** retro pixel-art 3D mechanical explainer Reel showing **what a tool/device does and how it works inside** — rendered deterministically in HyperFrames (`Three.js` low-res pixel shader + crisp 2D pixel HUD canvas) with **detailed multi-part 3D mechanical assemblies**, **clear Gemini 2.5 Flash TTS voiceover synced per act**, and **RPM-synced procedural mechanical foley audio**.

Read `references/pixel-3d-engine.md` before writing code. It contains the exact low-res `270×480` pixelation shader, Bayer 4×4 dithering + toon cel lighting, Sobel ink outline pass, 3D-to-2D callout projection math, retro telemetry HUD components, and Python RPM-synced mechanical audio synthesis patterns.

## 0. Detail & Clarity Standards (Mandatory)
- **Detailed Multi-Part Mechanics:** Model real internal sub-components (e.g., gear teeth, sun/planet/ring gears, copper windings, N/S magnets, springs, cam slots, bearings, chuck jaws, battery cells, terminals, switches, vents) — never abstract boxes or vague cylinders.
- **Crisp Visual Readability:** Keep `270×480` → `1080×1920` exact 4× integer nearest-neighbor scaling for the 3D layer and crisp high-contrast pixel-snapped vector rendering for all HUD text, plaques, and leader lines so every label is effortless to read on a phone screen.
- **Clear Gemini TTS Voiceover — Natural 1.0x Speed Only (STRICT):** Whenever narration is used (default ON for Thai/English explainers), generate voiceover **EXCLUSIVELY with Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`). **Never** use macOS `say`, Kokoro, or any other TTS engine. Lock **ONE single voice (`Kore` for Thai or `Charon` for English) and ONE identical style/tone prompt across every segment of the entire clip** so tone, pitch, and cadence stay 100% consistent from start to finish. **NEVER speed up voiceover audio (`atempo` is strictly forbidden).** Always use **Voice-First Timing**: generate natural `1.0x` Gemini TTS segments first, measure each segment's actual duration with `ffprobe`, and set each act's `[start, end]` and total `data-duration` to fit the natural spoken audio with comfortable breathing room before ducking mechanical foley (`vo: 1.15`, `foley: 0.22–0.28`) and `-15 LUFS` mastering.

## 1. Autonomous Engineering Breakdown (Before Coding)

Given any short topic (e.g., *สว่านไร้สาย*, *นาฬิกาจักรกล*, *ปัตตาเลี่ยน*, *ปากกาลูกลื่นกด*, *เครื่องชงเอสเปรสโซ*, *แม่กุญแจ*, *ชัตเตอร์กล้อง*, *หัวเทียนเครื่องยนต์*), autonomously design:

1. **Real-World Opening Context:** A brief iconic real-speed action shot (0–3s) showing the tool doing its job (`REAL SPEED`, `HOW DOES A [TOOL] WORK?` / `[เครื่องมือ] ทำงานยังไง?`), then zooming into the working tip (`TOO FAST TO SEE`).
2. **True Mechanical Power Chain (4–5 Stages):** Identify the real physical chain from power source to output action, e.g.:
   - Hair clipper: `BATTERY → MOTOR → OFF-CENTER PIN → YOKE → BLADE`
   - Ballpoint pen: `THUMB → PLUNGER → CAM TEETH → THRUST TUBE → SPRING → TIP`
   - Cordless drill: `BATTERY → BRUSHLESS MOTOR → PLANETARY GEARS → CLUTCH → CHUCK`
   - Pin tumbler lock: `KEY → KEY PINS → DRIVER PINS → SHEAR LINE → PLUG ROTATION`
3. **Speed Ramp Schedule (Slow-Mo → Octave Ramp-Up):**
   - Choose a realistic operating speed metric (`RPM`, `HZ`, `STROKES/S`, `CLICKS/S`) and a clean power-of-two slow-motion ladder (e.g. `REAL SPEED` → `256x SLOWER` → `128x SLOWER` → `64x SLOWER` → `32x SLOWER` → `16x SLOWER` → `8x SLOWER` → `4x SLOWER` → `2x SLOWER` → `REAL SPEED`).
   - Every `x2 FASTER!` transition triggers a brief crimson flash badge, needle jump on the analog gauge, odometer increment, and a **+1 octave pitch rise** in the mechanical audio!
4. **7-Act Visual Storyboard (24–30s Seamless Loop):**
   - **Act 0 (0.0–3.0s) — Real-Speed Hook:** Tool in use at `REAL SPEED`, zoom into working tip (`TOO FAST TO SEE`).
   - **Act 1 (3.0–7.5s) — Core Action in Ultra Slow-Mo (`①`):** Slow down `128x–256x` to isolate the primary physical action (e.g., two blades shearing, cam teeth rotating, pins aligning) with concentric shockwave rings and action stamp (`SNIP!`, `CLICK!`, `LOCK!`).
   - **Act 2 (7.5–11.5s) — X-Ray Cutaway & Drive Mechanism (`②`):** Fade outer casing to a translucent dark-tinted ghost shell with crisp pixel rim highlights; orbit camera to reveal the linkage/gear/cam with 3D-pinned callouts.
   - **Act 3 (11.5–15.5s) — The Clever Geometry (`③`):** Zoom tight on the key mechanical trick (slot/yoke, planetary carrier, shear line, ratchet) with dashed motion axes and dimension arrows (`2 MM`, `4 MM`, angle arc).
   - **Act 4 (15.5–19.5s) — Power Source & Energy Flow (`④`):** Pan down to motor/spring/battery with animated glowing current rings or magnetic field tints (`MAGNETS`, `COPPER COIL`, `BATTERY` / `SPRING`).
   - **Act 5 (19.5–22.5s) — Full Chain & Safety/Design Detail (`⑤`/`⑥`):** Show the full breadcrumb chain (`POWER → DRIVE → LINK → TIP`) or safety tolerance detail.
   - **Act 6 (22.5–28.0s) — Octave Speed Ramp-Up Finale & Loop:** Pull back to full X-Ray cutaway, step speed up (`8x → 4x → 2x → REAL SPEED`) with intensifying concentric wave rings and octave-rising mechanical buzz, restore opaque outer casing, and return cleanly to the opening framing.

## 2. Non-Negotiable Visual & Aesthetic Rules

- **True Pixel-Art 3D Resolution:** Render the Three.js scene to a low-res internal canvas/target of **`270×480`** (exact `1/4` of `1080×1920`) and blit to `1080×1920` with `NearestFilter` / `imageSmoothingEnabled = false`. Never use smooth anti-aliased 3D without pixel quantization.
- **Cel Shading + Bayer Dithering + Dark Ink Outlines:** Every 3D surface must use stepped toon bands (2–3 light levels), subtle 4×4 Bayer dithering across shadow transitions, and crisp 1-pixel dark outlines (`#141829`) on silhouette and crease edges.
- **Consistent Industrial Palette:**
  - Deep navy-slate background (`#1d2238`) with subtle radial vignette and concentric pixel sound/vibration rings.
  - Bold signature casing color (crimson `#d94343`, workshop yellow `#eab308`, cobalt `#2563eb`, or teal `#14b8a6`).
  - Metallic steel (`#94a3b8` / `#e2e8f0`), brass/gold (`#f4c44e`), copper (`#d97c46`), mint power/battery (`#6ee79c`), cream UI plaques (`#faf3de`).
- **Top Retro Telemetry Bar (always inside safe zone `y: 90–160px`):**
  - Left: Hanging speed sign (`REAL SPEED` red, `Nx SLOWER` cobalt blue, `x2 FASTER!` orange-red flash).
  - Center: Semicircular analog dial gauge with tick marks, red zone, and live needle.
  - Right: Gold-tagged digital odometer (`RPM` / `HZ` / `CPS` + 4-digit dark roller readout).
- **Vintage Signboard Plaque (`y: 195–315px`):**
  - Cream double-bordered plaque with themed diagonal side stripes (e.g., barber pole, hazard yellow-black, blueprint blue-white), optional red circular step badge (`1`–`6`), bold headline + crisp colored subtitle.
  - Keep text ultra-concise (3–6 words per line). Support Thai or English cleanly using crisp pixel/bold sans-serif rendering (no broken glyphs).
- **3D-Pinned Callout Leader Lines:**
  - Project actual 3D part world coordinates via `camera` each frame so the 1-pixel white/dark-backed leader line and `□` reticle stay locked onto moving parts.
  - Never crowd more than 3 callouts on screen at once; keep labels away from the top HUD and bottom 260px Reels UI safe zone.
- **Watermark:** Place `@yourhandle` (or requested handle) subtly in crisp pixel-style micro-type on the left mid-lower margin (`x: 28px, y: 1280px`) with dark outline — never display raw timestamps or `00:00` counters.

## 3. Clear Gemini TTS Voiceover + RPM-Synced Mechanical Audio

- **Voiceover Track (`tmp/audio/acts.json` → `vo_synced.wav`) — Voice-First, Zero Speedup:**
  - Write crisp, natural per-act narration lines in `tmp/audio/acts.json`.
  - Synthesize all acts in one continuous pass with `gemini-2.5-flash-preview-tts` at the default temperature, locked to **one single `voiceName` and one identical `stylePrompt` tone for the entire clip**, at 48 kHz stereo and **natural `1.0x` speed (NEVER use `atempo` or speed up speech!)**.
  - Measure the full track with `ffprobe`, mark each act at the actual speech boundaries, and write `[start, end]` to `tmp/audio/acts.json` and `index.html` (`data-duration`).
- **Mechanical Foley Track (`tmp/audio/bgm.wav`, 48 kHz stereo Python NumPy):**
  - Synthesize using the exact same timeline/RPM curve as the visual animation:
  - **Mechanical Impulse Layer:** Crisp metallic clicks/snips/impacts triggered at the exact physical event times (e.g., every blade reversal, ratchet tooth, gear mesh, or cam click).
  - **Motor / Mechanism Hum Layer:** Band-limited sawtooth + resonant bandpass body whose pitch tracks the instantaneous RPM (rising **1 full octave** on every `x2 FASTER!` step!).
  - **UI & Speed-Step Foley:** Subtle tactile relay click on signboard changes and short ascending chime/tick on `x2 FASTER!`.
- **Mastering:** Mix clear voiceover (`volume=1.15`) over ducked mechanical foley (`volume=0.25`) with FFmpeg `loudnorm=I=-15:TP=-1.5:LRA=11` to AAC `48 kHz 192 kbps`.

## 4. Build, Render & Visual QA Workflow

1. Create a HyperFrames project (`index.html` with `data-composition-id`, `data-width="1080"`, `data-height="1920"`, `data-fps="30"`, `data-duration="28"`, and deterministic `window.addEventListener('hf-seek', ...)`).
2. Run `npx hyperframes lint` to verify zero errors.
3. Render silent video via `npx hyperframes render . -o tmp/video_silent.mp4 --quality high`.
4. Generate procedural RPM-synced stereo audio (`tmp/audio/bgm.wav`) via Python, then mux + loudnorm into the final `<topic>_pixel3d.mp4` (`H.264 yuv420p + AAC 48 kHz -15 LUFS +faststart`).
5. Extract an 8-frame or 12-frame `tmp/storyboard.jpg` + 2 high-res key frames and **visually inspect them** before finishing:
   - Verify crisp pixelation (no blurry bilinear smear), readable plaques and Thai/English text, accurate 3D-pinned callouts with no overlap, clear X-ray cutaway interior, and smooth progression across all acts.
6. Verify final MP4 with `ffprobe` and `volumedetect`. Move all intermediates to `tmp/` so the output root contains the clean final `.mp4`.

Use the watermark the user specifies in the request, or their own `VIDEO_HANDLE` setting when available. Apply that value to the watermark layer in the generated composition. Leave the watermark blank if the user supplies no value or requests a video without a watermark. `@yourhandle` is an example placeholder.

## Example prompt

สร้างคลิปอธิบายว่าสว่านไฟฟ้าไร้สายทำงานยังไง สไตล์ Pixel 3D Cutaway

## ภาพถ่ายประกอบและการเล่าเสียง

เปิดด้วยชื่อหัวข้อหรือคำถามที่พูดจริง เลือกภาพถ่ายอย่างน้อยหนึ่งภาพที่ช่วยให้เข้าใจตัววัตถุ ชิ้นส่วน สถานที่ หรือหลักฐานของตอนนั้น วางภาพให้ชัดในคลิปช่วงที่เสียงกำลังพูดถึงสิ่งนั้น ตรวจชื่อ รุ่น สถานที่ หรือยุคให้ตรงกับคำบรรยาย แล้วใส่ชื่อผู้ถ่าย สัญญาอนุญาต และบันทึกลิงก์ต้นทางรวมทั้งการครอป/ย่อในเครดิตข้างคลิป แยกป้ายภาพถ่ายและภาพจำลอง หากไม่มีภาพที่ตรงและใช้ได้ ให้แจ้งข้อจำกัดในรายงานส่งงาน

กำกับเสียงพากย์ให้อยู่ในโทน **ชัด สนุกพอประมาณแบบพาเดินดูห้องช่าง เสียงกลไกอยู่ใต้เสียงพูด** ใช้ Gemini 2.5 Flash TTS แบบเทกเดียว เสียงและคำกำกับเดียวทั้งคลิป ความเร็ว 1× แล้วใช้จุดเริ่มเสียงจริงกำหนดภาพ ตรวจว่าดนตรีกับเอฟเฟกต์ไม่บังคำพากย์

## Quality, Voice & Anti-Flicker Standards
- **Lightweight 3D & Zero-Flicker Rendering:** Pre-render heavy 3D backdrops to optimized JPEG (50–400 KB) instead of live per-frame WebGL where possible. Avoid `mixBlendMode: 'screen'` and full-frame `filter: blur(...)`. When rendering via Chromium/Remotion/HyperFrames, use `--gl=angle --concurrency=1` and run `python3 scripts/verify_flicker.py <output.mp4>` to confirm **0 non-transition flicker frames** before delivery.
- **Voice & Neutral Thai Phrasing:** Synthesize narration in one continuous pass (`gemini-2.5-flash-preview-tts`, default temperature, natural `1.0x` speed — never speed up). Spell out Thai numbers and technical terms in words. **Avoid `ครับ`, `คะ`, `ค่ะ` in narration scripts** to reduce TTS pronunciation/tone errors unless explicitly requested. Proof the actual WAV audio and duck BGM to `-16 dB` (`volume=0.13–0.14`) under `-15 LUFS` speech.
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** (`font-display: block`), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
