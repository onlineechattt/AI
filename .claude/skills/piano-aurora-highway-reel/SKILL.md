---
name: piano-aurora-highway-reel
description: Create 9:16 vertical 60fps 3D Perspective Aurora Piano Highway Reels from a user-provided
  MIDI file. Combines True Tone Yamaha C5 Concert Grand audio (FluidSynth SalamanderGrandPiano-V3) with
  a true 3D projective note highway, sweeping measure bars, automatic real-time chord detection labels
  (Gm, F#7, Bsus4) floating along the left rail, hollow dark-filled neon-outlined capsules (Orange L /
  Violet R), animated Aurora Borealis sky, white-hot keybed plasma flares & radial sparks, a wide 61-key
  keyboard (C2–C7), and seamless single-silhouette cel-shaded pianist hands tuned for fast-BPM tracks.
---

# Piano Aurora 3D Highway Reel (60fps · True Tone Yamaha C5)

Creates 9:16 vertical (`1080×1920`, `60 fps`) 3D perspective piano highway Reels from any MIDI file, inspired by 3D Aurora Piano Highway performances.

Set `SKILL_DIR` to this installed skill folder and install Python `mido`, FluidSynth, FFmpeg and HyperFrames. Set `PIANO_SOUNDFONT` to a local [Salamander .sf2](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html) file. Use a MIDI file you have rights to use. Set `VIDEO_HANDLE` for optional on-screen credit.

## Visual Signature
- **True 3D Pinhole Perspective Highway:** Converging octave rails (`C2–C7`), sweeping horizontal measure bars, and live auto-detected chord labels (`Gm`, `D#`, `F#7`, `Bsus4`) floating along the left diagonal rail in perspective.
- **Hollow Neon Capsules:** Dark translucent interior (`rgba(8,10,18,0.78)`) with glowing neon outline — Warm Orange (Left Hand) and Electric Violet (Right Hand) — plus perspective-scaled note letters.
- **Aurora Borealis Night Sky:** 4 selectable atmospheric themes (`aurora`, `nebula`, `sunset`, `arctic`) with curved undulating aurora curtains and dark bokeh lower reflection zone.
- **Explosive Keybed Energy:** White-hot horizontal plasma flares hugging the keybed contact seam with sharp radial spark streaks shooting upward.
- **Fast-BPM Seamless Pianist Hands:** Single-silhouette cel-shaded hands with zero finger seams, mathematical anti-overlap protection, natural idle drop below the keyboard, and tight anticipatory Gaussian tracking for fast-BPM runs (up to 190+ BPM).

## Workflow
1. Prepare humanized MIDI (`prepared.mid`), `notes_data.js`, and `index.html`:
   ```bash
   python3 "$SKILL_DIR/scripts/piano_prepare.py" \
     --midi "<path/to/song.mid>" \
     --template "$SKILL_DIR/assets/template.html" \
     --outdir "<workdir>/project" \
     --title "<Song Title>" \
     --start 0 --duration 30 \
     --scene-style aurora
   ```
2. Synthesize True Tone Yamaha C5 audio via FluidSynth (`SalamanderGrandPiano-V3.sf2`) and master to `-1.5 dB` ceiling via FFmpeg.
3. Render deterministic 60fps video via `npx hyperframes render <workdir>/project --fps 60` and mux with mastered 48 kHz AAC audio (`-movflags +faststart`).
4. Visually inspect multi-frame previews and verify zero finger seams, clean chord labels, and watermark (`@yourhandle`, no `00:00`).

Read [render commands](references/render-piano.md) for the exact audio, rendering, and mux steps.

Pass the watermark from the user's request as `--handle`. The script uses `VIDEO_HANDLE` if the flag is omitted. If neither is set, leave the watermark blank. Use `--handle ""` to disable it for one render. `@yourhandle` is an example placeholder.

## Quality, Typography & Anti-Flicker Standards
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** for any Thai titles or labels (`font-display: block` in HTML/browser renders), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).
- **Zero-Flicker Verification:** Avoid `mixBlendMode: 'screen'` or heavy full-frame blurs that cause compositor flashes, and run `python3 scripts/verify_flicker.py <output.mp4>` on the final MP4 to confirm **0 non-transition flicker frames** before delivery.

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
