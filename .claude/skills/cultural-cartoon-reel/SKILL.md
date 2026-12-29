---
name: cultural-cartoon-reel
description: Create 9:16 vertical animated 2D cultural cartoon Reels (15–30s or full-song length) synced
  to YouTube audio or copyright-safe cultural BGM. Analyzes the track's BPM, genre, mood, and structure
  first to autonomously design the character, ambiance, multi-act story, and choreography, animates 2D
  characters via flood-fill-cut, foot-anchored Sprite Sheets locked to BPM and audio waves, and renders
  to MP4 via HyperFrames.
---

# Cultural Cartoon Character Reel (9:16)

End-to-end autonomous pipeline that turns a music link or a nationality + action prompt (Thai or English, e.g., `ชายอินเดียกำลังเต้นรำเพลงบอลลิวูด`, `สาวญี่ปุ่นชงชาในสวนซากุระ`, `นักรำไทยรำวงวันสงกรานต์`, `หนุ่มเม็กซิกันดีดกีตาร์มารีอาชี`) into a finished **9:16 (`1080×1920`, `30 fps`) MP4 Reel** rendered via HyperFrames.

## Autonomous 5-Step Workflow

### Step 1: Prepare & Analyze the Audio First
Always analyze the actual music before designing the character, scene, story, or dance moves so every visual choice fits the track without waiting for the user to dictate details:
- **YouTube link provided (time range or full song):**
  1. Download and trim the requested audio segment (or full track) with smooth fade-in/out.
  2. Analyze the audio for **BPM**, **genre**, **mood**, and **song structure/sections** (e.g., vocal buildup, chorus drop, climax), plus `30 fps` **15-band FFT spectrum** and **bass/waveform energy** per frame.
  3. Transcribe time-coded lyrics synced to the actual vocal phrasing for on-screen lyric captions.
- **No YouTube link provided:** Synthesize copyright-safe regional BGM offline using `scripts/generate_cultural_bgm.py`, then extract its BPM and `30 fps` FFT/bass energy:
  ```bash
  python3 <skill_dir>/scripts/generate_cultural_bgm.py \
    --output reels/<topic-slug>-cartoon/bgm.wav \
    --duration <DURATION> \
    --style <bollywood|thai|japanese|korean|latin|arabic|african|european> \
    --seed <RANDOM_SEED>
  ```
  *(Optional: if the user asks for narration, use **Gemini TTS `gemini-2.5-flash-preview-tts` ONLY** — never Kokoro or macOS `say` — locked to ONE single voice and ONE tone across the entire clip.)*

### Step 2: Design Character, Ambiance, Multi-Act Story & Choreography
- Derive the character identity, outfit, props, setting/ambiance, lighting, floating motifs, and dance choreography directly from Step 1's audio analysis (BPM, genre, mood, and song sections) so the visuals match the music organically without requiring manual user direction.
- Structure the video into **distinct visual acts** aligned to the song's sections (e.g., warm intimate buildup → neon/energetic chorus drop → celebratory climax) with evolving lighting, stage effects, and dance intensity.
- Randomize visual details (e.g., via a fresh `THEME_SEED`) on every run so consecutive reels never look repetitive, while keeping cultural details authentic and respectful (traditional attire, headwear/hairstyle, signature props, architectural silhouettes, and motifs such as marigold petals, cherry blossoms, lanterns, or bokeh).
- Use a creator handle only if supplied by the user.

### Step 3: Build the 2D Character Animation Assets
- **Primary method — 2D Sprite Sheet (preferred for 2D cartoon music reels):**
  1. Generate a 2D character **Sprite Sheet** on a clean solid-color background (e.g., a `4×4` grid of `16` frames, or `8–12` frames per action). Do not pack 50+ frames into a single sheet, because excessive frame density causes AI generators to distort faces and outfits.
  2. Remove the solid background using **flood-fill transparency** (e.g., Python/OpenCV) rather than global color keying, because flood-fill preserves dark outlines, hair, and interior colors without eating into the character.
  3. Slice the grid into individual frames and apply **Foot-Anchor Alignment** (aligning the horizontal center and bottom edge of the feet identically across every frame), because unaligned frames cause the character to jitter or bounce erratically during playback.
- **Alternative method — Mocap-Driven Smooth 2D Vector (when real human dance mocap is specifically needed):**
  - Extract `30 fps` real human dance data from **CMU Mocap (`.bvh`)** or **MediaPipe Pose** instead of math-rotated SVG limbs or blocky 3D primitives, because procedural math rigs look stiff and unnatural. Apply **Gaussian smoothing** to remove joint jitter and a `1s` crossfade when blending clips.

### Step 4: Build the Deterministic HyperFrames Composition
1. Copy `references/template.html` into `reels/<topic-slug>-cartoon/index.html` and adapt it for the music-driven theme, multi-act progression, and duration.
2. Animate the 2D character deterministically:
   - **Sprite Sheet mode:** Lock frame-switching cadence and subtle body sway/bounce (**BPM-locked choreography**) to the analyzed BPM and real audio bass/waveform energy, paired with a grounded foot shadow, act-driven lighting/stage transitions, and floating particles.
   - **Mocap vector mode (if used):** Render continuous depth-sorted Bézier curves with harmonious outlines (~`2.8px`), two-tone shading, cloth folds, flowing drapery, blinking eyes, and vocal-synced mouth movement.
3. Add clean title text, `@yourhandle` handle, 15-band FFT equalizer bars, and legible vocal-synced lyric/caption pills positioned clear of the character.
   - **Never display raw timestamp ranges (e.g., `00:40–01:11` or `xx.xx-xx.xx`) on the video screen**, because time-slice numbers clutter the frame and break the polished Reel look.
4. Keep all animation **100% deterministic from `t`** (no `Math.random()` per frame, no `requestAnimationFrame` loops), use `system-ui, -apple-system, sans-serif` for lint-safe Thai/English typography, and preserve `window.__timelines[compId]` + `hf-seek`.

### Step 5: Lint, Render & Mix Audio
1. Lint the composition (0 errors required):
   ```bash
   npx hyperframes lint reels/<topic-slug>-cartoon
   ```
2. Render silent video (`1080×1920`, `30 fps`):
   ```bash
   npx hyperframes render reels/<topic-slug>-cartoon \
     -o reels/<topic-slug>-cartoon/video_silent.mp4 --fps 30
   ```
3. Mux and normalize audio to `-15 LUFS` (Reels/TikTok loudness standard):
   ```bash
   ffmpeg -y -i reels/<topic-slug>-cartoon/video_silent.mp4 \
     -i reels/<topic-slug>-cartoon/<audio_file> \
     -filter_complex "[1:a]loudnorm=I=-15:TP=-1.5:LRA=11[aout]" \
     -map 0:v:0 -map "[aout]" -c:v copy -c:a aac -b:a 192k -ar 48000 \
     -shortest -movflags +faststart reels/<topic-slug>-cartoon/<topic-slug>_reel.mp4
   ```

## Result Expectations & Cultural Guidelines
- Celebrate each culture with **authentic, joyful, respectful** visual details (accurate attire, architecture, color palettes, and dance gestures); avoid offensive or mocking caricatures.
- Character, ambiance, multi-act story, and dance energy must clearly reflect the analyzed song's BPM, genre, mood, and structure.
- Every run must look fresh and distinct in outfit, palette, backdrop, particles, and choreography.
- Keep the frame clean: readable title, vocal-synced lyrics/captions, beat-reactive equalizer, and handle, with zero timestamp range overlays.

## Verification
- Confirm `1080×1920`, `30 fps`, H.264 + AAC `48 kHz`, and exact duration via `ffprobe`.
- Extract a 4×2 contact sheet (`storyboard.jpg`) via FFmpeg and visually inspect all 8 frames to verify clean flood-fill sprite cutouts (intact outlines and hair), stable foot-anchor alignment (no vertical jumping), distinct multi-act visual progression, legible lyrics/captions, active particles/equalizer, and zero timestamp range overlays before delivering the final MP4.

Use the watermark the user specifies in the request, or their own `VIDEO_HANDLE` setting when available. Set `CONFIG.handle` to that value in the copied template. Leave the watermark blank if the user supplies no value or requests a video without a watermark. `@yourhandle` is an example placeholder.

## Example prompt

ใช้สกิล cultural-cartoon-reel ทำคลิปแนวตั้ง 9:16 ความยาว 20 วินาที ตัวการ์ตูนชายอินเดียกำลังเต้นรำเพลงบอลลิวูด ชื่อช่อง @yourhandle

## Quality, Voice & Anti-Flicker Standards
- **Voice & Neutral Thai Phrasing:** Synthesize narration in one continuous pass (`gemini-2.5-flash-preview-tts`, default temperature, natural `1.0x` speed — never speed up). Spell out Thai numbers and technical terms in words. **Avoid `ครับ`, `คะ`, `ค่ะ` in narration scripts** to reduce TTS pronunciation/tone errors unless explicitly requested. Proof the actual WAV audio and duck BGM to `-16 dB` (`volume=0.13–0.14`) under `-15 LUFS` speech.
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** (`font-display: block` for HTML/browser renders), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).
- **Zero-Flicker Rendering:** Prefer lightweight JPEG backgrounds (50–400 KB) over multi-MB PNGs, avoid `mixBlendMode: 'screen'` and full-frame `filter: blur(...)`, use `--gl=angle --concurrency=1` for browser renderers, and verify the exported MP4 with `python3 scripts/verify_flicker.py <output.mp4>` (**0 non-transition flicker frames**).

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
