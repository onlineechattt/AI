---
name: piano-neon-ped-reel
description: Create 9:16 vertical 60fps Piano Neon Glow & Ped. Reels from any user-provided MIDI file.
  Combines True Tone Yamaha C5 Concert Grand audio with a pitch-black neon studio, glowing rounded falling
  notes, intense keybed plasma flares and radial spark streaks, close-up labeled keyboard, seamless single-silhouette
  cel-shaded hands that glide and rest naturally below the keys, and a glowing Ped. sustain pedal indicator
  synced to MIDI CC 64.
---

# Piano Neon Glow & Ped. 60fps (`piano-neon-ped-reel`)

Set `SKILL_DIR` to this installed skill folder and install Python `mido`, FluidSynth, FFmpeg and HyperFrames. Set `PIANO_SOUNDFONT` to a local [Salamander .sf2](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html) file. Use a MIDI file you have rights to use. Set `VIDEO_HANDLE` for optional on-screen credit.

## Procedure

1. **Prepare MIDI & Project:**
   ```bash
   python3 "$SKILL_DIR/scripts/piano_prepare.py" \
     --midi "<MIDI_PATH>" \
     --template "$SKILL_DIR/assets/template.html" \
     --outdir "<WORKDIR>/project" \
     --title "<SONG_TITLE>" \
     --start 0 \
     --duration 30 \
     --scene-style rose \
     --note-style rose
   ```

2. **Maintain Seamless Hand Rendering (when editing `$SKILL_DIR/assets/template.html`):**
   - Draw each hand and all five fingers as one continuous closed Single-Silhouette Path (wrist -> thumb base -> U-shaped finger webs -> all five fingertips -> outer palm edge -> wrist) instead of attaching separate finger segments to the palm, so no dark seam lines appear at the finger bases.
   - Apply Neighbor Coupling to adjacent fingers with subtle wrist tilt and automatic left/right hand separation, so fingers curve naturally and never overlap when playing close chords.

3. **Synthesize Audio, Master, Render 60fps & Mux:**
   - Use the bundled [render command reference](references/render-piano.md) to synthesize Yamaha C5 audio, master to `-15 LUFS` (`48 kHz · 256 kbps AAC`), render at `60fps` via HyperFrames, and mux.
   - Always use the Salamander Yamaha C5 SoundFont (`SalamanderGrandPiano-V3+20200602.sf2`, True Tone) rather than raw synth MIDI, so the piano tone matches a concert grand.

## Output Specification

- **Format:** 9:16 (`1080×1920 · 60fps`) vertical neon studio piano Reel.
- **Audio:** True Tone Yamaha C5 Concert Grand synthesized via FluidSynth + `SalamanderGrandPiano-V3+20200602.sf2` with humanized voicing, subtle rubato, automatic sustain pedaling (`CC 64`), and `-15 LUFS` mastering (`48 kHz · 256 kbps AAC`).
- **Studio & Reflections:** Pitch-black neon studio in selectable colorways (`rose`, `cyan`, `gold`, `emerald`, `violet`) with crisp vertical octave hairlines and faint mirrored floor reflections below the keys.
- **Waterfall & Effects:** Luminous rounded capsule falling notes with bold note letters, an intense white-hot plasma flare along the top edge of the keys, and flying radial spark streaks on every strike.
- **Keyboard & Hands:** Close-up keyboard with white keys labeled `C D E F G A B`, paired with large seamless cel-shaded 10-finger hands that fade smoothly into black at the wrists, retract downward to rest when idle, and glide up onto the keys before the next phrase.
- **Sustain Indicator:** Live glowing italic serif `Ped.` glyph below the left keys synced to MIDI `CC 64`.
- **Branding:** Place `@yourhandle` subtly in the bottom-right corner; never show raw `00:00` timestamps.

## Verification

- Inspect rendered frames across active playing, close-chord passages, idle hand states, and sustain pedal presses to confirm seamless single-silhouette hands with no base-of-finger seams, natural finger curvature without left/right overlap, synced `Ped.` glow, and clean `@yourhandle` placement.
- Confirm the final MP4 outputs at `1080×1920`, `60fps`, with synced `-15 LUFS` Yamaha C5 AAC audio.

Pass the watermark from the user's request as `--handle`. The script uses `VIDEO_HANDLE` if the flag is omitted. If neither is set, leave the watermark blank. Use `--handle ""` to disable it for one render. `@yourhandle` is an example placeholder.

## Quality, Typography & Anti-Flicker Standards
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** for any Thai titles or labels (`font-display: block` in HTML/browser renders), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).
- **Zero-Flicker Verification:** Avoid `mixBlendMode: 'screen'` or heavy full-frame blurs that cause compositor flashes, and run `python3 scripts/verify_flicker.py <output.mp4>` on the final MP4 to confirm **0 non-transition flicker frames** before delivery.

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
