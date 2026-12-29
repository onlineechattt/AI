# Free Sprite, Character & Cultural Audio Sources

Use the best pipeline for the requested visual style. All methods below work cleanly inside HyperFrames `1080×1920` (9:16) compositions without paid stock subscriptions.

## Pipeline 1 (Default — Recommended): Codex / AI Procedural Rigged SVG Character

Instead of hunting for mismatched third-party sprites, have the AI (Codex / Claude / Gemini) author a **layered, articulated 2D vector SVG puppet** directly inside `index.html`:

- **Why it beats static sprites for 15–30s Reels:**
  - 100% free, instant, offline, zero copyright risk.
  - Razor-sharp vector lines at `1080×1920` (never blurry when zoomed or rotated).
  - Full 30fps skeletal animation: head bob, blinking, smiling, shoulder bounce, articulated upper/lower arms & hands (e.g., Bollywood mudras, Thai ram wong hand arcs, Japanese tea ceremony), hip sway, stepping legs, and flowing scarves/ribbons.
  - Easy to customize skin tone, hairstyle/turban/headpiece, traditional clothing patterns (Kurta, Sari, Chut Thai, Kimono, Hanbok, Poncho, Dashiki), props, and architectural backdrop for **any nationality**.

## Pipeline 2: AI-Generated Illustrated Sprite Sheet / Cutout + Free Local Background Removal

When the user asks for a painterly, chibi, or storybook illustrated look:

1. Generate a clean character sprite or 4-pose sprite sheet on a solid neutral background using `generate_image` (or Gemini Imagen / ChatGPT image).
2. Strip the background for free locally with HyperFrames' built-in u2net tool:
   ```bash
   npx hyperframes remove-background character_raw.png -o character_cutout.png
   ```
3. Animate the transparent cutout or sprite sheet frames deterministically inside HyperFrames (`transform: translate/rotate/scale` or CSS `background-position` frame stepping synced to `t`).

## Pipeline 3: Free CC0 / Open-License 2D Sprite & Vector Libraries

If the user explicitly wants pixel-art or game-style pre-made sprites:

| Source | License | Best For |
| --- | --- | --- |
| **Universal LPC Spritesheet Generator** (`liberatedpixelcup.github.io/Universal-LPC-Spritesheet-Character-Generator`) | CC-BY-SA / GPL (credit required) | Customizable 2D top-down pixel characters with diverse skin tones, outfits, turbans, robes, hats, and walk/dance animations |
| **Kenney.nl** (`kenney.nl/assets`) | CC0 (Public Domain) | Clean flat cartoon characters, props, UI badges, festive particles |
| **OpenGameArt.org** (`opengameart.org`) | CC0 / CC-BY (filter by CC0) | Pixel & 2D character sprite sheets, dance cycles, backgrounds |
| **Open Peeps / Humaaans / unDraw** | CC0 / Free commercial | Modular flat editorial vector people & props |
| **OpenMoji** (`openmoji.org`) | CC-BY-SA 4.0 | Cultural icons, flags, food, instruments, festive badges |

## Free Cultural Audio & Music

1. **Built-in Offline Synthesizer (Zero Copyright Strikes):**
   Run `scripts/generate_cultural_bgm.py` with `--style` (`bollywood`, `thai`, `japanese`, `korean`, `latin`, `arabic`, `african`, `european`) to synthesize an original melody + percussion loop tuned to the culture's musical scale.
2. **Optional Free CC0 Audio Libraries:**
   - **Pixabay Music** (`pixabay.com/music`) — royalty-free cultural tracks (check license for YouTube/IG).
   - **Freesound.org** (filter strictly by `CC0`) — ambient crowd cheers, hand claps, tabla/taiko hits, street ambiance.
