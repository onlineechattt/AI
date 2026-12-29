---
name: ascii-code-art-reel
description: Create 9:16 vertical pure-ASCII generative creative-coding Reels (1080x1920, 30fps, 18-24s).
  Renders deterministic NumPy physics simulations on a crisp monospace character
  grid with environmental storytelling (stars, terrain, rippling water reflections, foreground silhouettes),
  live telemetry HUD, an authentic self-scrolling syntax-highlighted Python code pane, and event-synced
  procedural stereo audio. Use when asked for ASCII art Reels, creative-coding Python generative videos,
  or code-art simulations on any topic.
---

# ASCII Code Art Reel (`ascii-code-art-reel`)

Create ultra-crisp, deterministic **9:16 vertical (`1080×1920`, `30 fps`, `18–24s`)** generative ASCII art Reels powered by **pure Python (`numpy` + `PIL` + `scipy` + `ffmpeg`)**.

Every frame is a genuine monospace character grid—never blurred sprites or fake overlays—paired with the **real Python source code** that generated the animation scrolling live in a macOS editor card at the bottom.

## Visual & Technical Anatomy (Required)

### 1. Canvas & Layout (`1080 × 1920`, `#090a10` background)
- **Top Telemetry HUD (`y = 24..122`):**
  - Monospace font (`22px`, cool muted gray `#9aa3b2` / `#6e7788`).
  - Line 1: `<script_name>.py` (left) · `t XX.XXs` (right, 2 decimal places).
  - Line 2: Two live simulation counters adapted to the topic (e.g., `shells 57 / 88     stars 1,287`, or `lanterns 42 / 90     sparks 1,450`).
  - Line 3: `now      <act_name>` showing the active choreography phase in real time (or `-` between acts).
- **Main Pure-ASCII Viewport (`y = 132..1342`):**
  - Strict character grid: `COLS = 108`, `ROWS = 80`, cell `CW = 10 px`, `CH = 15 px` (adjust cleanly if font metrics differ, keeping crisp integer pixel alignment).
  - **5-Layer Environmental Storytelling (all pure ASCII glyphs):**
    1. **Sky & Atmosphere:** Faint twinkling stars (`.`, `+`, `*`) + dynamic `sky_flash(t)` illumination tinting nearby smoke and silhouettes.
    2. **Horizon / Terrain Silhouette:** Distant mountains (`^`, `/`, `\`), temple/city skyline, or coastline along `HORIZON_Y`, subtly lit by bright events, plus dim distant town/bank lights (`.`, `,`).
    3. **Hero Physics Simulation:** Vectorized NumPy kinematics (air drag `1 - exp(-k*t)`, terminal gravity, 3D-to-2D projection, multi-stage sub-bursts, wind fields, or boids).
       - **Luminance-Ramp Glyphs:** Bright heads (`@`, `*`, `#`, `O`) stepping down through `+`, `:`, `.` with optional stochastic glitter/twinkle.
       - **Velocity-Aligned Directional Trails:** Compute `atan2(vy, vx)` to pick `|`, `/`, `\`, `-` for motion streaks.
       - **Atmospheric Smoke/Mist:** Soft low-luminance ASCII clouds (`.`, `:`, `,`) illuminated by nearby flashes.
    4. **Rippling Water / Ground Reflection (`y > HORIZON_Y`):** Mathematically mirror every bright sky cell vertically across `HORIZON_Y` with sinusoidal horizontal ripple wobble:
       `wob = round(2 * sin(t * 2.2 + row * 1.7) + sin(t * 3.1 + col * 0.4))`
       Attenuate luminance (`~0.35–0.55×`) and map reflected cells to water glyphs (`~`, `=`, `-`, `.`).
    5. **Foreground Silhouette (`bottom 4–5 rows`):** Tiny viewer crowd (`o`, `/`, `\`, `|`, `-`) with a handful of glowing phone screens (`#` in cool cyan-white), or topic-matched foreground framing to create cinematic depth.
  - **Winner-Takes-Cell Compositing:** When multiple particles map to the same `(col, row)`, the highest luminance wins (never muddy alpha-soup), keeping every ASCII character razor-sharp.
- **Bottom Authentic Live Code Card (`y = 1368..1888`):**
  - Rounded dark card (`#11131a`, `1px` border `#272b36`, `x = 30..1050`, radius `16px`).
  - Title bar: macOS traffic lights (`#ff5f56`, `#ffbd2e`, `#27c93f`), `<script_name>.py`, and right-aligned green status dot `● running   30 fps`.
  - **Self-Reading Source Code:** Read the actual running script (`Path(__file__).read_text()`), render ~17–19 visible lines with right-aligned dim line numbers (`#4b5263`), Python syntax highlighting (keywords, defs, strings, numbers, comments), and a subtle translucent highlight bar (`rgba(110, 130, 185, 0.16)`) smoothly scrolling from top to bottom across the video duration.

## Workflow

1. **Design the Topic & Multi-Act Choreography (4–6 Escalating Acts, `18–22s`):**
   - Choose a cohesive color palette (warm golds, corals, cyan, sakura pink, emerald, or neon accents on `#090a10`).
   - Plan 4–6 distinct visual acts that escalate in density and spectacle, culminating in a **Grand Finale** (e.g., *Act 1: Solo Intro → Act 2: Sweeping Fan/Wave → Act 3: Cross-pattern / Sub-bursts → Act 4: Golden Curtain / Cascade → Act 5: Grand Finale Barrage*).
   - Read [engine-architecture.md](references/engine-architecture.md) for the fast vectorized glyph-atlas renderer, syntax highlighter, and procedural audio synthesizer.
2. **Write the Self-Contained Python Script (`<topic>_ascii.py`):**
   - Keep the script clean, readable, and well-commented because its actual lines are featured in the bottom code pane!
   - Pre-rasterize every needed ASCII glyph into a NumPy alpha bitmap cache once at startup (`~50ms`), then composite each `1080×1920` frame using vectorized NumPy slicing and pipe raw `rgb24` frames directly into `ffmpeg` (`libx264`, `yuv420p`, `crf 18`, `30 fps`).
3. **Synthesize Event-Synced Procedural Stereo Audio (`48 kHz`):**
   - Generate a stereo WAV track driven by the exact `EVENTS` / launch / burst timestamps from the simulation:
     - Filtered noise launch whooshes,
     - Deep sub-bass thumps (`45–110 Hz` pitch-drop sine + lowpass noise) offset by realistic speed-of-sound delay (`~0.10–0.14s`),
     - High-frequency sparkle/crackle bursts for glitter/cascades,
     - Subtle warm stereo ambient night bed / soft harmonic swell during the finale.
   - Normalize audio (`loudnorm` to `-15 LUFS`, true peak `-2 dB`) and mux with the rendered video (`aac 192k`, `48 kHz`, `+faststart`).
4. **Mandatory Verification Gate:**
   - Run `ffprobe` to confirm `1080×1920`, `30 fps`, `h264` + `aac`, exact duration.
   - Run `ffmpeg -af volumedetect` to confirm healthy audio levels (not silent, not clipping).
   - Extract an 8-frame `storyboard.jpg` (`4×2` tile) plus 2 full-resolution frames and visually inspect them to verify:
     - Crisp, readable monospace ASCII glyphs (zero clipping or overlapping text),
     - Visible environmental storytelling (mountains/skyline, water reflection ripples, foreground silhouettes),
     - Clean, readable syntax-highlighted code pane with active highlight line and no overflow,
     - Smooth visual escalation across acts into the Grand Finale.

## Example prompt

สร้างคลิป ASCII Code Art หัวข้อ เทศกาลลอยกระทงและโคมลอยริมน้ำเจ้าพระยา 20 วินาที

## Creator Watermark

Use the watermark the user specifies in the request, or their own `VIDEO_HANDLE` setting when available. Apply that value to the watermark layer in the generated composition. Leave the watermark blank if the user supplies no value or requests a video without a watermark. `@yourhandle` is an example placeholder.

## Quality, Typography & Anti-Flicker Standards
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** for any Thai titles or labels (`font-display: block` in HTML/browser renders), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).
- **Zero-Flicker Verification:** Avoid `mixBlendMode: 'screen'` or heavy full-frame blurs that cause compositor flashes, and run `python3 scripts/verify_flicker.py <output.mp4>` on the final MP4 to confirm **0 non-transition flicker frames** before delivery.

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
