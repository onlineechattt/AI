---
name: vocal-lipsync-reel
description: Create 9:16 vertical animated Vocal Anatomy Lip-Sync Reels (1080x1920, 30fps, 15-35s) from
  any YouTube song URL. Extracts melody pitch (Hz/notes), chest/head voice register, vocal fold openness,
  air pressure, vowel visemes, and lyric syllables from the YouTube song, renders an anatomical sagittal
  wireframe singing head with themed headwear and live vocal telemetry HUD, and outputs a silent lip-synced
  MP4 ready to pair with official audio on Reels/TikTok.
---

# Vocal Anatomy Lip-Sync Reel (YouTube Song → 9:16 Silent MP4)

Autonomous pipeline that takes a **YouTube song URL** (plus optional start time, duration `15–35s`, and headwear/character theme) and builds a **9:16 (`1080×1920`, `30 fps`) Vocal Anatomy Lip-Sync Reel** featuring:
- A glowing **sagittal anatomical wireframe singing head** (jaw, lips, arched coral-pink tongue, trachea, vocal airflow particles, and song-themed headwear).
- Real-time **mouth-side lyric syllables** (`YO`, `AY`, `OH`, etc.) synced to the song.
- A live **Vocal Telemetry HUD**: `CHEST VOICE` (gold) vs `HEAD VOICE` (cyan) pitch readout (`HZ` + musical note), scrolling `C3–C5` pitch contour graph, animated V-shaped `VOCAL FOLDS` glottis + `% OPEN`, and `AIR PRESSURE (CM H2O)` waveform.
- Optional **harmony/chorus backup wireframe heads** during high-energy chorus peaks.
- **Silent MP4 output by default** (zero audio track so the user can attach the official licensed song on Instagram Reels / TikTok without copyright strikes, while preserving frame-accurate lip-sync). Always report the exact `start–end` timestamp (`MM:SS–MM:SS`) so the user knows where to align the official audio.

## Autonomous 5-Step Workflow

### Step 1: Parse Request & Choose Visual Theme
From the user's YouTube URL and notes:
- **Segment:** Use user's `--start` and `--duration` (`15–35s`, default `25s`). If no start time is given, let the analyzer auto-detect the highest-energy vocal chorus window.
- **Headwear (`HAT_STYLE`):** Pick a fun, respectful headwear style matching the song's genre or artist vibe: `alpine`, `fedora`, `cowboy`, `beanie`, `headphones`, `crown`, or `bandana` (or customize the canvas headwear function).
- **Audio Mode:** **Silent MP4 by default.** Only mux audio if the user explicitly asks for a preview with sound.
- **Handle:** Use the creator handle supplied by the user, if any.

### Step 2: Analyze YouTube Song Melody, Pitch & Lyrics (`vocal_track.json`)
Run `scripts/analyze_youtube_song.py` to download the YouTube audio (and subtitles if available) and extract 30fps vocal telemetry:
```bash
python3 <skill_dir>/scripts/analyze_youtube_song.py \
  --url "<YOUTUBE_URL>" \
  --duration <DURATION> \
  --out-dir reels/<song-slug>-lipsync
```
Add `--start <MM:SS>` if the user specifies a section.
- **Lyrics & Syllable Sync:**
  1. The script automatically checks for YouTube captions/subtitles (`vtt`) and aligns words/syllables to the chosen segment.
  2. If YouTube has no captions for the song, run `npx hyperframes transcribe reels/<song-slug>-lipsync/segment.wav -o reels/<song-slug>-lipsync/transcript.json` (or use user-supplied lyrics) and pass `--lyrics reels/<song-slug>-lipsync/transcript.json` on a fast re-run with `--audio reels/<song-slug>-lipsync/segment.wav --start 0`.
  3. Even without lyrics, vowel visemes (`AA`, `OH`, `EE`, `OO`, `MM`) are driven directly by real vocal-band energy and spectral formants so lip-sync stays tightly locked to the singing voice.

### Step 3: Build the Deterministic HyperFrames Composition
1. Copy `references/template.html` to `reels/<song-slug>-lipsync/index.html`.
2. Embed the generated `vocal_track.json` into `const VOCAL_TRACK = ...` inside `index.html` (inlining keeps rendering 100% deterministic with zero fetch race conditions).
3. Configure `CONFIG` (`songTitle`, `handle`, `hatStyle`, `showChorusHeads`, `syncLabel`, `duration`) and refine any syllable labels if needed.
4. Keep all animation **100% deterministic from `t`** (no `requestAnimationFrame` loops, no per-frame `Math.random()`), use system monospace/sans fonts, and preserve `window.__timelines[compId]` + `hf-seek`.

### Step 4: Lint & Render Silent MP4
1. Lint composition (0 errors required):
   ```bash
   npx hyperframes lint reels/<song-slug>-lipsync
   ```
2. Render silent 9:16 video (`1080×1920`, `30 fps`):
   ```bash
   npx hyperframes render reels/<song-slug>-lipsync \
     -o reels/<song-slug>-lipsync/<song-slug>_lipsync_silent.mp4 --fps 30
   ```
3. Ensure faststart MP4 packaging with no audio stream (unless user asked for audio):
   ```bash
   ffmpeg -y -i reels/<song-slug>-lipsync/<song-slug>_lipsync_silent.mp4 \
     -c:v copy -an -movflags +faststart \
     reels/<song-slug>-lipsync/<song-slug>_lipsync_ready.mp4 && \
   mv reels/<song-slug>-lipsync/<song-slug>_lipsync_ready.mp4 \
      reels/<song-slug>-lipsync/<song-slug>_lipsync_silent.mp4
   ```

### Step 5: Verify Specs, Visual Quality & Sync Cue
- Verify `1080×1920`, `30 fps`, H.264, silent (no audio stream unless requested), and exact duration via `ffprobe`.
- Extract a 4×2 contact sheet (`storyboard.jpg`) with FFmpeg and visually inspect every panel: check wireframe head sharpness, jaw/tongue movement across frames, readable pitch/vocal-folds/air-pressure HUD, and clean syllable placement.
- Report the exact **YouTube Sync Window** (e.g., `0:43 – 1:08`) so the user can align the official audio on Instagram Reels or TikTok effortlessly.

Use the watermark the user specifies in the request, or their own `VIDEO_HANDLE` setting when available. Set `CONFIG.handle` to that value in the copied template. Leave the watermark blank if the user supplies no value or requests a video without a watermark. `@yourhandle` is an example placeholder.

## Example prompt

ใช้สกิล vocal-lipsync-reel สร้างคลิปแนวตั้ง 9:16 ความยาว 25 วินาที (แบบไม่มีเสียง เน้น lip-sync ตรงเพลง) จากลิงก์เพลง YouTube <ลิงก์เพลงที่มีสิทธิ์ใช้> ช่วงท่อนฮุค ชื่อช่อง @yourhandle

## Quality, Typography & Anti-Flicker Standards
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** for any Thai titles or labels (`font-display: block` in HTML/browser renders), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).
- **Zero-Flicker Verification:** Avoid `mixBlendMode: 'screen'` or heavy full-frame blurs that cause compositor flashes, and run `python3 scripts/verify_flicker.py <output.mp4>` on the final MP4 to confirm **0 non-transition flicker frames** before delivery.

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
