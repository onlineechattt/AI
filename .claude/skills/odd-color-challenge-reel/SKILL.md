---
name: odd-color-challenge-reel
description: Make vertical odd-one-out color puzzle videos with exactly 20 randomized levels. Each level has one different-colored dot, a shrinking countdown bar, and an answer reveal. Increase the grid from 4×4 to 9×9 and reduce the measured CIEDE2000 color difference as the video progresses. Use for spot-the-color, color perception, or visual challenge Reels.
---

# Odd Color Challenge Reel

Run [the renderer](scripts/render.py) from the installed skill folder. Install FFmpeg with `libx264`, Python 3.10+, Pillow 10.1+, NumPy, and scikit-image. Install Fontconfig, Pango (`pango-view`), and Noto Sans Thai or Thonburi. Set `REEL_THAI_FONT` to a font family when needed. The renderer uses Thai text and produces an original 1080×1920 MP4 at 30 fps with procedural cues and no voiceover.

```bash
python3 -m pip install "pillow>=10.1" numpy scikit-image
python3 scripts/render.py --output challenge.mp4
```

- Omit `--seed` for a fresh set of colors and answer positions. Supply the reported seed to reproduce the same boards.
- Every video has 20 levels. Each grants 2 seconds to spot the odd dot, then shows an outlined answer for 0.5 seconds. The progress bar has no numeric timestamps. Each palette changes one HSL component and reports the resulting ΔE after rounding the RGB values.
- Use `--manifest challenge.json` to record all board sizes, RGB colors, answer cells and timing for verification. Keep the manifest out of viewer-facing posts unless the user wants an answer key.
- Use `--mute` if the user wants silent output. Use an original layout and original audio.
- Before delivery, verify 20 levels, 1080×1920 at 30 fps, and inspect the first, middle and last board in both phases. Treat ΔE as a difference between encoded design colors before video compression, and avoid presenting the challenge as a clinical vision test.

## Creator Watermark

Pass the watermark from the user's request as `--handle`. The script uses `VIDEO_HANDLE` if the flag is omitted. If neither is set, leave the watermark blank. Use `--handle ""` to disable it for one render. `@yourhandle` is an example placeholder.

## Quality, Typography & Anti-Flicker Standards
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** for any Thai titles or labels (`font-display: block` in HTML/browser renders), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).
- **Zero-Flicker Verification:** Avoid `mixBlendMode: 'screen'` or heavy full-frame blurs that cause compositor flashes, and run `python3 scripts/verify_flicker.py <output.mp4>` on the final MP4 to confirm **0 non-transition flicker frames** before delivery.

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
