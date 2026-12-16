---
name: clawd-animation
description: Make a short hand-painted 2D character animation (p5.js + p5.brush, watercolour and boiling linework) rendered to MP4, using the starter kit in tools/claude-animation-base. Use when the user asks for a painted/hand-drawn character animation or a Clawd video.
---

# Hand-painted character animation

The kit lives in `tools/claude-animation-base/` (from JohnHeibel/ClaudeAnimationBase, MIT).

1. Read `tools/claude-animation-base/ANIMATION_GUIDE.md` in full before writing any scene. It holds the rules, workflow and API.
2. Storyboard first and show it to the user before coding.
3. Write the scene in `tools/claude-animation-base/src/scenes/` and set length/tempo in `src/config.js`.
4. Setup and render (needs Node.js, Chrome/Chromium, ffmpeg):
   - `cd tools/claude-animation-base && npm install`
   - Contact sheet to check work: `node render.mjs --sheet=0,1,2,3,4,5 --out=out/sheet.jpg`
   - Video: `node render.mjs --clip --out=out/video.mp4`
   - In a cloud container with no GPU add `--soft-gl`, and point to Playwright's Chromium with `--chrome=/opt/pw-browsers/chromium` (or `CHROME_PATH`) if it is not found. Watercolour fills are slow without a GPU (seconds per frame): offer the user a faster flat-fill look.
5. Clawd is the Claude Code mascot (Anthropic). Do not use it in LilBulle commercial content; design a new character for that.
6. The guide's default is "no text" in the video. If the user needs Thai captions, check that Thai glyphs render (the guide loads a Google Font) before the full render.
