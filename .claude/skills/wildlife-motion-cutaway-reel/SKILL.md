---
name: wildlife-motion-cutaway-reel
description: ผ่ากลไกสัตว์ป่า ใช้เมื่อผู้ใช้ต้องการวิดีโอแนวนี้ในภาษาไทยหรืออังกฤษ ตามนกหัวขวานตั้งแต่เกาะต้นไม้ เจาะเปลือก จนเห็นทางเดินลิ้นที่ช่วยดึงหนอนออกมา | Follow a woodpecker from its first foothold to its last strike and see how its tongue reaches prey. Create a vertical Wildlife in Motion episode in TH or EN.
example-prompt: ทำสารคดีสั้นจำลองนกหัวขวานเจาะไม้และเปิดภาพตัดให้ดูทางเดินลิ้น
---

# ผ่ากลไกสัตว์ป่า / Wildlife in Motion

ตามนกหัวขวานตั้งแต่เกาะต้นไม้ เจาะเปลือก จนเห็นทางเดินลิ้นที่ช่วยดึงหนอนออกมา

Read [the shot notes](references/review.md) for the visual beats and limitations. Read [sources and asset terms](CREDITS.md) before writing or changing the story. Output a playable vertical 1080 × 1920, 30 fps H.264/AAC video plus a short caption in the requested language. The [sample post](examples/caption-th.txt) is separate from the video.

## Build the sequence

- Open with the animal and an inaccessible target in the same frame. Show grip and tail brace before the strike. Match the camera angle when changing from feathers to a simplified section. Show how the tool reaches prey, then return to the wide animal view.
- In bird transform bill and skull with the same root. Keep toes against bark and tail tips at the trunk. Set strikes relative to the reviewed words. Reuse those times for chip ejection and wood transients. Keep the eye, bill base and tunnel aligned during the section change.
- Separate observation from interpretation. A study of three species does not establish immunity to injury. A small brain is one proposed factor. The hyoid path and tip vary across species. Do not present a tongue as a universal shock absorber. Inspect the tongue extension at full reach and withdrawal.

## Run the bundled Thai example offline

Run from the skill folder in an isolated Python environment. Use Python 3.11 or later with FFmpeg and ffprobe on PATH. The 3D pipeline requires a standalone OpenGL 3.3 context. Use a fresh filename for each export. The pilot is a contact sheet, not a motion test.

```sh
python -m pip install -r requirements.txt
python scripts/render.py examples/demo.json out/pilot.jpg --pilot
python scripts/render.py examples/demo.json out/demo.mp4
python scripts/qa.py examples/demo.json out/demo.mp4
```

The portable template leaves the watermark empty. Follow the project setting and pass an approved handle with `--watermark` to the renderer when required. Keep raw timecodes out of frame.

## New episode

Use a copy of examples/demo.json as the Thai story structure or start from examples/en-draft.json for English. Write every line, overlay and label in the target language. The English file contains writing prompts, not a second recording. Keep the scene count when using the included shot list. For a new subject adapt geometry, labels, scene indexes and sound triggers together in scripts/scene.py. Check sources and prepare exactly two spoken beats per scene, each short enough for a phone. Use the bundled Noto Sans Thai for new episodes (font value noto). The display setting reproduces the supplied design.

1. Remove old approval, hash and cue fields from the working draft. Use one voice and style for a single complete Gemini 2.5 Flash TTS take, at default temperature. Keep natural speed. For TH use neutral language and spell out numbers and difficult names. Never substitute a different TTS engine.
2. Only with permission to use the corresponding quota, supply GEMINI_API_KEY through the environment. The voice command sends the draft to Gemini. The optional proof command sends audio and text for review. Neither runs during offline rendering. Protect private inputs. Review the take at normal speed for tones, endings and pauses. Use ffprobe to measure the take and mark actual phrase onsets in a JSON number list, seconds from the beginning. Verify any machine estimates by ear. Never cut speech at these markers.
3. After review, run lock.py to bind the full take and cues. Fit movement to those onsets. Check fast scenes for early cuts, especially any cue with a fixed offset. Reuse the original example bed and effects or supply newly cleared recordings and update the cue positions. The renderer measures the voice, applies constant gain, then soft-limits the mix and retains a short tail. Inspect the encoded audio too.

```sh
python scripts/speech.py voice story.json take.wav
ffprobe -v error -show_entries format=duration -of csv=p=0 take.wav
python scripts/lock.py story.json take.wav onsets.json episode --reviewed
python scripts/render.py episode/episode.json out/new.mp4
python scripts/qa.py episode/episode.json out/new.mp4
```

## Acceptance

Inspect the opening, middle, ending and transitions at phone size. Validate spelling, cue alignment, movement direction and the final answer. Watch the actual file with sound at original speed. QA checks frame and audio duration, 48 kHz AAC, decoded waveform lag, loudness and flicker outside scene transitions. Fix the source and rerender if QA fails. A correlation check cannot judge pronunciation. Never publish automatically.
