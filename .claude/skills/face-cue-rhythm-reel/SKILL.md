---
name: face-cue-rhythm-reel
description: ทำหน้าตามจังหวะ ใช้เมื่อผู้ใช้ต้องการวิดีโอแนวนี้ในภาษาไทยหรืออังกฤษ ขยิบตา ยกคิ้ว แลบลิ้นตามแมวส้ม เมื่อไอคอนแตะวงให้ทำตาม ถ้ามีหางให้ค้างไว้ | Mirror a kitten through four rounds of winks, raised brows and timed holds. Create a vertical Face Rhythm Challenge episode in TH or EN.
example-prompt: ทำเกมทำหน้าตามแมวส้มสี่ด่าน ให้ขยิบซ้ายขวาสลับกัน มีท่าค้างและเร่งจังหวะรอบสุดท้าย
---

# ทำหน้าตามจังหวะ / Face Rhythm Challenge

ขยิบตา ยกคิ้ว แลบลิ้นตามแมวส้ม เมื่อไอคอนแตะวงให้ทำตาม ถ้ามีหางให้ค้างไว้

Read [the shot notes](references/review.md) for the visual beats and limitations. Read [sources and asset terms](CREDITS.md) before writing or changing the story. Output a playable vertical 1080 × 1920, 30 fps H.264/AAC video plus a short caption in the requested language. The [sample post](examples/caption-th.txt) is separate from the video.

## Build the sequence

- Start on a bold circular backdrop. Put a fixed white ring on the left, incoming cues above the face, a mirror demonstration below it and a short instruction under the chin. Teach a single gesture before combining gestures. Finish with a sideways glance.
- In a copy of the example folder, set ten section starts in seconds, ten titles and ten notes. Use increasing event triples [contact, gesture, duration]. L and R correspond to screen sides, B raises the brows, T sticks out the tongue, X closes both eyes with tongue out. The last two sections are for the reveal. A hold over 0.6 s draws a tail. Never overlap a hold with a new command.
- The included groove uses half-second beats. At 30 fps a beat occupies 15 frames. Cue center x equals 194 plus lead time times speed. Keep centers at least 206 pixels apart. Early speed is 600 pixels per second, rising to 890. For a new beat locate transients again. Test at normal speed by mirroring both sides and three holds. This is a follow-along, with no camera or score tracking.

## Run the bundled Thai example offline

Run from the skill folder in an isolated Python environment. Use Python 3.11 or later with FFmpeg and ffprobe on PATH. Use a fresh filename for each export. The pilot is a contact sheet, not a motion test.

```sh
python -m pip install -r requirements.txt
python scripts/render.py examples/demo.json out/pilot.jpg --pilot
python scripts/render.py examples/demo.json out/demo.mp4
python scripts/qa.py examples/demo.json out/demo.mp4
```

The portable template leaves the watermark empty. Follow the project setting and pass an approved handle with `--watermark` to the renderer when required. Keep raw timecodes out of frame.

## New episode

Use examples/en.json for English or examples/demo.json for Thai. Change the overlay dictionary and event list in a working copy. The face is a layered drawing in scripts/scene.py. Keep the same beat.flac beside the case when editing only gestures. For a different owned track measure its beats, update sections, length, events and audioSHA (SHA-256 of the reviewed file), and replay the full round. Do not add a voiceover to this rhythm-only format.

## Acceptance

Inspect the opening, middle, ending and transitions at phone size. Validate spelling, cue alignment, movement direction and the final answer. Watch the actual file with sound at original speed. QA checks frame and audio duration, 48 kHz AAC, decoded waveform lag, loudness and flicker outside scene transitions. Fix the source and rerender if QA fails. A correlation check cannot judge pronunciation. Never publish automatically.
