---
name: workshop-assembly-reel
description: แกะชิ้นส่วนในโรงรถ ใช้เมื่อผู้ใช้ต้องการวิดีโอแนวนี้ในภาษาไทยหรืออังกฤษ แกะดิสก์เบรกทีละชิ้น หมุนดูด้านข้างว่าลูกสูบเดียวพาผ้าเบรกมาหนีบจานทั้งสองด้านได้อย่างไร | Take a disc brake apart and watch one piston move two pads in a side section. Create a vertical Workshop Assembly episode in TH or EN.
example-prompt: ทำคลิปแยกชิ้นส่วนดิสก์เบรก ให้เห็นว่าลูกสูบเดียวหนีบจานสองข้างได้อย่างไร
---

# แกะชิ้นส่วนในโรงรถ / Workshop Assembly

แกะดิสก์เบรกทีละชิ้น หมุนดูด้านข้างว่าลูกสูบเดียวพาผ้าเบรกมาหนีบจานทั้งสองด้านได้อย่างไร

Read [the shot notes](references/review.md) for the visual beats and limitations. Read [sources and asset terms](CREDITS.md) before writing or changing the story. Output a playable vertical 1080 × 1920, 30 fps H.264/AAC video plus a short caption in the requested language. The [sample post](examples/caption-th.txt) is separate from the video.

## Build the sequence

- Start with the surprising mismatch between one actuator and two moving faces. Assemble an exploded view in the workshop. Build the turning disc and hub as a group, two friction faces separately, then a bracket, guides, cylinder and piston.
- In part use the axle as local Z. Preserve the fixed disc plane, slide the caliper opposite the piston, place the pads against both faces and show a release. Fly around the assembly before looking along the disc edge. Remove the nearer guide in the section view so it cannot mask the piston.
- Keep arrows consistent with projected travel, label magnified gaps and use color as a heat cue only. The stages are slowed for explanation. Check the housing clearance and rotation before rendering. This is an explanation of a floating caliper, not a repair procedure or a model of every brake.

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
