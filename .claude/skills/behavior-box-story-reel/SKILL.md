---
name: behavior-box-story-reel
description: กล่องทดลองพฤติกรรม ใช้เมื่อผู้ใช้ต้องการวิดีโอแนวนี้ในภาษาไทยหรืออังกฤษ เปรียบเทียบนกพิราบจำลองสองตัวที่ได้อาหารเท่ากันคนละกติกา แล้วโยงกลับมาที่การเช็กแชต | Compare two simulated reward schedules with identical totals, then consider why we check a chat again. Create a vertical Behavior Box episode in TH or EN.
example-prompt: ทำเรื่องนกพิราบจำลองสองตัวกับการให้รางวัล แล้วหักกลับมาที่นิสัยเปิดดูแชต
---

# กล่องทดลองพฤติกรรม / Behavior Box

เปรียบเทียบนกพิราบจำลองสองตัวที่ได้อาหารเท่ากันคนละกติกา แล้วโยงกลับมาที่การเช็กแชต

Read [the shot notes](references/review.md) for the visual beats and limitations. Read [sources and asset terms](CREDITS.md) before writing or changing the story. Output a playable vertical 1080 × 1920, 30 fps H.264/AAC video plus a short caption in the requested language. The [sample post](examples/caption-th.txt) is separate from the video.

## Build the sequence

- Introduce a tempting button. Show each bird in its own chamber before comparing the two together. Keep fixed on the left, variable on the right. Label the entire experiment as a simulation. Finish with a fictional private chat and explicitly limit the analogy.
- Use schedule as a list of reward indices, not waiting times. The sample uses [3, 6, 9, 12] against [1, 6, 8, 12]. Both yield four pellets in twelve pecks. The second set has gaps of 1, 5, 2 and 4. Derive each counter, lamp, food drop and sound from events and state. Keep the last reward visible before the next cut.
- When food stops, mark the outlets closed and count fresh attempts separately. Subsequent attempt counts are illustrative. Never claim a measured sample, clinical diagnosis or universal stopping time. Checking a chat does not cause a reply. Use the final return to the key to pose a question, not to imply that the two mechanisms are identical.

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
