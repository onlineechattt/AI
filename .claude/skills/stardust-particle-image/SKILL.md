---
name: stardust-particle-image
description: Turn any uploaded image (portrait, anime, flower, pet, logo, or landscape) into a pure full-bleed
  cosmic Stardust Particle Assembly Animation video (no code pane overlay) in selectable 9:16 (1080x1920)
  or 16:9 (1920x1080) aspect ratio. Extracts crisp Canny edges and tonal stippling into 18,000 glowing
  particles that swirl from deep space and assemble into the image with cosmic bloom, twinkling stars,
  dreamy ambient music, and optional creator credit.
---

# Stardust Particle Image Animation (`stardust-particle-image`)

Transform any user-supplied image into a pure, hypnotic **Stardust Particle Assembly Animation** (no code window overlay) in either **9:16 vertical (`1080×1920`)** or **16:9 horizontal (`1920×1080`)**, with optional creator credit.

## Visual Engine
- **Fast Native Renderer:** [scripts/render_particle_image.py](scripts/render_particle_image.py)
- **No Code Pane:** Full-bleed pitch-black deep space canvas (`#000000`) dedicated 100% to the glowing particle animation.
- **Aspect Ratios:** Selectable `9:16` (`1080×1920`) or `16:9` (`1920×1080`), automatically preserving the input image's original aspect ratio with generous cosmic framing.
- **Color Palettes:**
  - `lavender` (Cosmic Rose/Lavender — signature reference look)
  - `original` (Original RGB colors sampled directly from the uploaded photo)
  - `cyan` (Neon Cyan / Starlight Blue)
  - `gold` (Golden Stardust)
  - `emerald` (Emerald Aurora)
- **Audio:** Built-in dreamy cosmic ambient pad + stardust chimes (`48 kHz stereo AAC`).

## Command Usage
Set `SKILL_DIR` to this installed skill folder. Install OpenCV, NumPy and Pillow in the Python environment and place FFmpeg on PATH.
```bash
python3 "$SKILL_DIR/scripts/render_particle_image.py" \
  --image "/path/to/input.jpg" \
  --output "/path/to/output.mp4" \
  --aspect 9:16 \
  --palette lavender \
  --duration 13 \
  --fps 30
```

Pass the watermark from the user's request as `--handle`. The script uses `VIDEO_HANDLE` if the flag is omitted. If neither is set, leave the watermark blank. Use `--handle ""` to disable it for one render. `@yourhandle` is an example placeholder.

## Example prompt

แนบรูปภาพแล้วเลือกขนาด 9:16 หรือ 16:9 เพื่อสร้างแอนิเมชันอนุภาคดาวประกอบภาพ

## Quality, Typography & Anti-Flicker Standards
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** for any Thai titles or labels (`font-display: block` in HTML/browser renders), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).
- **Zero-Flicker Verification:** Avoid `mixBlendMode: 'screen'` or heavy full-frame blurs that cause compositor flashes, and run `python3 scripts/verify_flicker.py <output.mp4>` on the final MP4 to confirm **0 non-transition flicker frames** before delivery.

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
