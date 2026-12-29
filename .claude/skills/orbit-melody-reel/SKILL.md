---
name: orbit-melody-reel
description: Create 9:16 vertical 60fps Radial Orbital Melody Visualizer Reels ("can you name this melody?")
  with realistic FluidSynth Yamaha C5 / Warm Felt Piano / Dreamy Celesta / Lo-Fi Rhodes audio. Includes
  an original demo melody and supports user-supplied MIDI.
---

# Orbit Melody Visualizer Reel (`orbit-melody-reel`)

Turn any bundled demo melody or any MIDI file into a mesmerizing **9:16 vertical 60fps Radial Orbital Melody Reel (`1080×1920`, `@yourhandle`)** with studio-grade realistic audio.

## Built-In Note Library & Realistic Audio Engine
- **Original demo melody:** [assets/demo-melodies.json](assets/demo-melodies.json)
- **Fast 60fps Renderer + Realistic Audio:** [scripts/render_orbit_melody.py](scripts/render_orbit_melody.py)
  - Uses **FluidSynth + SalamanderGrandPiano-V3 (Yamaha C5 Concert Grand)** with humanized velocity, half-pedaling sustain, and 4 studio mastering presets:
    - `felt_piano` — Warm Felt Piano (intimate, soft, lush stereo reverb)
    - `concert_grand` — True Tone Yamaha C5 Concert Grand
    - `dreamy_celesta` — Shimmering Music Box / Celesta
    - `lofi_rhodes` — Vintage Warm Lo-Fi Keys
  - **Visuals:** Concentric pitch rings on deep plum-black space with soft bokeh, glowing colored note beads orbiting counter-clockwise into the 12-o'clock trigger line, neon ring flash + shockwave ripples on every hit, customizable title (`can you name this melody?`), and subtle `@yourhandle` watermark.

## Command Usage

Set `SKILL_DIR` to this installed skill folder and `PIANO_SOUNDFONT` to a local [Salamander .sf2](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html) file. For your own music, use `--midi-file /path/to/song.mid`. Set `--handle` only if on-screen credit is requested. Set `ORBIT_PYTHON` to the absolute path of a Python interpreter with OpenCV, NumPy, and Pillow installed. Use that same interpreter when running from a service, whose PATH may differ from the terminal. For a MIDI file, also verify that the interpreter can import `mido`. Confirm that the configured Salamander Grand Piano SoundFont exists and that FFmpeg and FluidSynth are available before rendering.

```bash
"$ORBIT_PYTHON" -c 'import cv2, numpy, PIL' &&
"$ORBIT_PYTHON" "$SKILL_DIR/scripts/render_orbit_melody.py" \
  --melody-id demo \
  --instrument felt_piano \
  --palette rose_gold \
  --title "can you name this melody?" \
  --fps 60 \
  --output /path/to/output.mp4
```

Pass the watermark from the user's request as `--handle`. The script uses `VIDEO_HANDLE` if the flag is omitted. If neither is set, leave the watermark blank. Use `--handle ""` to disable it for one render. `@yourhandle` is an example placeholder.

## Example prompt

สร้างคลิป Orbit Melody จากเมโลดี้ตัวอย่าง Dawn Orbit เสียง Warm Felt Piano 60fps

## Quality, Typography & Anti-Flicker Standards
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** for any Thai titles or labels (`font-display: block` in HTML/browser renders), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).
- **Zero-Flicker Verification:** Avoid `mixBlendMode: 'screen'` or heavy full-frame blurs that cause compositor flashes, and run `python3 scripts/verify_flicker.py <output.mp4>` on the final MP4 to confirm **0 non-transition flicker frames** before delivery.

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
