---
name: piano-sheet-virtuoso-reel
description: Create 9:16 vertical 60fps Piano Virtuoso & Live Sheet Music Reels from a user-provided MIDI
  file. Synthesizes True Tone Yamaha C5 Concert Grand audio via FluidSynth (SalamanderGrandPiano-V3),
  animates ultra-smooth 10-finger cel-shaded pianist hands on a perspective 3D keyboard with glowing falling
  notes and atmospheric scenic backdrops, and renders live scrolling Grand-Staff sheet music synced to
  the MIDI.
---

# Piano Virtuoso & Live Sheet 60fps (`piano-sheet-virtuoso-reel`)

Set `SKILL_DIR` to this installed skill folder and install Python `mido`, FluidSynth, FFmpeg and HyperFrames. Set `PIANO_SOUNDFONT` to a local [Salamander .sf2](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html) file. Use a MIDI file you have rights to use. Set `VIDEO_HANDLE` for optional on-screen credit.

## Overview
Turns any MIDI piano file into a 9:16 (`1080×1920 · 60fps`) vertical concert piano Reel featuring:
1. **True Tone Yamaha C5 Concert Grand Audio:** Synthesized via FluidSynth + `SalamanderGrandPiano-V3+20200602.sf2` with humanized voicing, subtle rubato, automatic bass-change sustain pedaling (`CC 64`), concert-hall reverb, and `-15 LUFS` mastering (`48 kHz · 256 kbps AAC`).
2. **Atmospheric Scenic Backdrop:** Selectable painterly scenes (`forest`, `starlight`, `sakura`, `rain`, `concert`) with drifting ambient motes.
3. **Glowing Waterfall + Rising Wisps:** Crisp glowing note bars with inner rim borders and note labels (`amber_blue`, `rose_cyan`, `emerald_gold`, `violet_gold`) plus soft rising wisps on key strike.
4. **Perspective 3D Keyboard + Ultra-Smooth Cel-Shaded Articulated Hands:** 10 articulated fingers with fingernails, knuckle creases, cast shadows, Gaussian anticipatory wrist motion, and strict non-crossing finger ordering.
5. **Live Scrolling Grand-Staff Sheet Music:** Real-time Treble (`𝄞`) and Bass (`𝄢`) staves with bar lines, whole/half/quarter/eighth notes, ledger lines, accidentals, dynamic markings (`p/mp/mf/f`), and a glowing vertical playhead line.

## Production Pipeline
1. **Prepare MIDI & Project:**
   ```bash
   python3 "$SKILL_DIR/scripts/piano_prepare.py" \
     --midi "<MIDI_PATH>" \
     --template "$SKILL_DIR/assets/template.html" \
     --outdir "<WORKDIR>/project" \
     --title "<SONG_TITLE>" \
     --start 0 \
     --duration 30 \
     --scene-style forest \
     --note-style amber_blue
   ```
2. **Synthesize Yamaha C5 Concert Grand Audio:**
   ```bash
   fluidsynth -ni -g 0.85 -R 1 -C 0 \
     -o synth.polyphony=256 -o synth.reverb.room-size=0.72 \
     -o synth.reverb.damp=0.42 -o synth.reverb.width=0.88 -o synth.reverb.level=0.40 \
     -F "<WORKDIR>/raw.wav" -r 48000 \
     "$PIANO_SOUNDFONT" \
     "<WORKDIR>/project/prepared.mid"
   ```
3. **Master Audio (`-15 LUFS`, 48 kHz):**
   ```bash
   ffmpeg -y -i "<WORKDIR>/raw.wav" \
     -af "highpass=f=28,equalizer=f=180:t=q:w=1.1:g=1.4,equalizer=f=4200:t=q:w=1.3:g=0.9,loudnorm=I=-15:TP=-1.5:LRA=11" \
     -ar 48000 -ac 2 -c:a pcm_s16le "<WORKDIR>/master.wav"
   ```
4. **Render 60fps Video via HyperFrames & Mux:**
   ```bash
   npx --yes hyperframes render "<WORKDIR>/project" -o "<WORKDIR>/silent.mp4" --fps 60 --quality high
   ffmpeg -y -i "<WORKDIR>/silent.mp4" -i "<WORKDIR>/master.wav" \
     -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -ar 48000 \
     -shortest -movflags +faststart "<WORKDIR>/final_60fps.mp4"
   ```

## Rules
- Watermark `@yourhandle` subtly in the bottom-right corner; never show raw `00:00` timestamps.
- Always use the Salamander Yamaha C5 SoundFont (`True Tone`), never raw synth MIDI.

Pass the watermark from the user's request as `--handle`. The script uses `VIDEO_HANDLE` if the flag is omitted. If neither is set, leave the watermark blank. Use `--handle ""` to disable it for one render. `@yourhandle` is an example placeholder.

## Quality, Typography & Anti-Flicker Standards
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** for any Thai titles or labels (`font-display: block` in HTML/browser renders), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).
- **Zero-Flicker Verification:** Avoid `mixBlendMode: 'screen'` or heavy full-frame blurs that cause compositor flashes, and run `python3 scripts/verify_flicker.py <output.mp4>` on the final MP4 to confirm **0 non-transition flicker frames** before delivery.

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
