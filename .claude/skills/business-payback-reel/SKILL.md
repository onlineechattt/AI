---
name: business-payback-reel
description: Create researched Thai videos about small-business cash flows and payback with unit economics, editable scenario calculations, real photography, and photoreal illustrative footage.
---

# Business Payback Reel

1. Open with a decision and an investment figure. Confirm location, equipment count, operating days and scope. Verify dated supplier prices, local rules and official definitions. Label assumptions and missing quotes explicitly. Keep an audit trail in a sources file.
2. Separate startup spending, working capital, sales price, delivered purchase cost, variable charges and fixed cash expenses. Include owner compensation or state its treatment. Show low/base/high cases plus one margin or rental stress case. Show cash per period and no payback when cash is nonpositive. Explain tax, financing and equipment replacement treatment. For irregular cash flows, accumulate the flows instead of dividing by a steady monthly figure.
3. Show a unit on every number. Use credited, licensed real photos where available. Mark photoreal inserts as illustrations. A generated image cannot establish actual site conditions or product compliance.
4. Read Thai figures with their units using a single Gemini 2.5 Flash TTS voice at natural speed. Time scene transitions to verified pauses. Render vertical video, add the watermark, and inspect image, audio, figures and credit.
5. Deliver the video with sources, assumptions and editable case inputs.

The example folder includes the coin-fuel case, transcript, six illustrated panels and licensed original photo. Run scripts/model.py with example/case.json for exact figures. Use scripts/narrate.py with the transcript and a destination WAV. Run scripts/render.py with case JSON, atlas image, real photo, narrated WAV, then destination MP4. Its scene labels and layout are written for the fuel example and should be adapted for other industries. Use Python with Pillow and NumPy, pango-view, FFmpeg and ffprobe. Set GEMINI_API_KEY in the environment for synthesis.

## Quality, Voice & Anti-Flicker Standards
- **Voice & Neutral Thai Phrasing:** Synthesize narration in one continuous pass (`gemini-2.5-flash-preview-tts`, default temperature, natural `1.0x` speed — never speed up). Spell out Thai numbers and technical terms in words. **Avoid `ครับ`, `คะ`, `ค่ะ` in narration scripts** to reduce TTS pronunciation/tone errors unless explicitly requested. Proof the actual WAV audio and duck BGM to `-16 dB` (`volume=0.13–0.14`) under `-15 LUFS` speech.
- **Typography & Optional Watermark:** Use crisp **Noto Sans Thai** (`font-display: block` for HTML/browser renders), apply an optional watermark only when requested by the user (blank by default), and never display raw video timestamps (`00:00`).
- **Zero-Flicker Rendering:** Prefer lightweight JPEG backgrounds (50–400 KB) over multi-MB PNGs, avoid `mixBlendMode: 'screen'` and full-frame `filter: blur(...)`, use `--gl=angle --concurrency=1` for browser renderers, and verify the exported MP4 with `python3 scripts/verify_flicker.py <output.mp4>` (**0 non-transition flicker frames**).

## Bilingual Support (รองรับ 2 ภาษา: ไทย TH / อังกฤษ EN)
- **Choose Output Language (`TH` or `EN`):** Users may request videos in **Thai (`TH`)** or **English (`EN`)**. Follow the requested language for all on-screen headlines, labels, captions, and voiceover scripts.
- **Voiceover & Typography:** Synthesize narration in the chosen language in one continuous pass with **Gemini 2.5 Flash TTS** (`gemini-2.5-flash-preview-tts`, natural `1.0x` speed, default temperature). For Thai (`TH`), render text with **Noto Sans Thai** and avoid gendered endings (`ครับ`, `คะ`, `ค่ะ`) unless requested; for English (`EN`), use crisp geometric sans-serif typography and concise 3–6 word caption bursts.
