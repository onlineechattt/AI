# Engine Architecture Reference (`ascii-code-art-reel`)

Use this architecture to render `600` frames (`20s × 30 fps`) of `1080×1920` pure-ASCII generative art in ~8–15 seconds on Apple Silicon using pure Python (`numpy`, `PIL`, `scipy`, `ffmpeg`).

## 1. Fast Glyph-Atlas Renderer (NumPy + PIL)

Drawing thousands of characters one-by-one with `ImageDraw.text()` takes minutes. Instead, **pre-rasterize each ASCII glyph once** into a `(CH, CW)` `float32` alpha mask (`0.0..1.0`) using macOS `Menlo.ttc` (or `SFNSMono.ttf`), then stamp colored cells into the `1080×1920×3` NumPy frame buffer:

```python
from PIL import Image, ImageDraw, ImageFont
import numpy as np

FONT_PATH = "/System/Library/Fonts/Menlo.ttc"
CW, CH = 10, 15
COLS, ROWS = 108, 80
GX0, GY0 = 0, 132

def build_glyph_cache(chars, font_size=14):
    font = ImageFont.truetype(FONT_PATH, font_size)
    cache = {}
    for ch in chars:
        im = Image.new("L", (CW, CH), 0)
        d = ImageDraw.Draw(im)
        d.text((1, 0), ch, fill=255, font=font)
        cache[ch] = np.asarray(im, dtype=np.float32) / 255.0
    return cache
```

### Winner-Takes-Cell Compositing
Given arrays of particle coordinates `(px, py)`, luminance `lum`, RGB color `col (N, 3)`, and glyph index `ch_idx (N,)`:
1. Convert `(px, py)` to integer grid cells `c = floor((px - GX0) / CW)`, `r = floor((py - GY0) / CH)`.
2. Filter to valid cells `(0 <= c < COLS) & (0 <= r < ROWS) & (lum > 0.02)`.
3. Sort by `lum` ascending and scatter into `(ROWS, COLS)` buffers (`cell_col`, `cell_ch`, `cell_lum`) so the brightest particle cleanly wins each cell.
4. For all active cells `(r, c)` with `cell_lum > 0`, apply a perceptual gamma-lift (`vis_lum = np.clip(np.power(cell_lum, 0.68) * 1.18, 0.0, 1.0)`) so ASCII glyphs glow vividly against the `#090a10` background, then stamp `glyph_bitmap * (cell_col * vis_lum)` into the RGB frame buffer via vectorized indexing:
   ```python
   # Broadcast into (ROWS, COLS, CH, CW, 3) -> transpose & reshape to (ROWS*CH, COLS*CW, 3)
   masks = GLYPH_BANK[cell_ch]                                      # (ROWS, COLS, CH, CW)
   vis_lum = np.clip(np.power(cell_lum, 0.68) * 1.18, 0.0, 1.0)
   rgb = (cell_col * vis_lum[:, :, None])[:, :, None, None, :]      # (ROWS, COLS, 1, 1, 3)
   grid = BG[None, None, None, None, :] + masks[:, :, :, :, None] * rgb
   grid = np.clip(grid, 0, 255).astype(np.uint8).transpose(0, 2, 1, 3, 4).reshape(ROWS * CH, COLS * CW, 3)
   ```
   This renders the **entire 8,640-cell ASCII viewport in < 2 milliseconds per frame!**

## 2. Water Reflection with Ripples
For every active sky cell above `HORIZON_ROW`:
```python
sky_r, sky_c = np.nonzero(sky_active)
ref_r = HORIZON_ROW + np.round((HORIZON_ROW - sky_r) * 0.54).astype(int)
wob = np.round(2.1 * np.sin(t * 2.2 + ref_r * 1.7) + np.sin(t * 3.1 + sky_c * 0.4)).astype(int)
ref_c = np.clip(sky_c + wob, 0, COLS - 1)
# Keep only cells inside water rows (HORIZON_ROW <= ref_r < CROWD_ROW)
# Use strong reflection gain: 0.78 * exp(-(ref_r - HORIZON_ROW) * 0.018) so ripples read clearly on mobile
# Map glyph to water chars: '.', '-', '=', '~' based on luminance
```

## 3. Authentic Self-Scrolling Syntax-Highlighted Code Pane
- Pre-render the entire source file (`Path(__file__).read_text().splitlines()`) into a single tall RGB image (`code_strip`) once at startup using simple regex tokenizing:
  - Comments (`#.*`) → `#5c6773`
  - Keywords (`def`, `for`, `in`, `if`, `else`, `elif`, `return`, `import`, `from`, `as`, `True`, `False`, `None`, `and`, `or`) → `#c792ea`
  - Function names after `def ` → `#82aaff`
  - Strings (`"..."`, `'...'`) → `#c3e88d`
  - Numbers → `#f78c6c`
  - Default code → `#d6deeb`
  - Line numbers → `#4b5263`
- On each frame `t`, compute `active_line = int((t / DURATION) * (N_LINES - 1))`, snap `top_line` to integer line indices (`scroll_y = top_line * CODE_LH`) so the top and bottom code lines are never half-clipped, draw the translucent active-line highlight band (`rgba(110, 132, 190, 42)`), and composite inside the rounded macOS editor card (`y = 1368..1888`).

## 4. Event-Synced Procedural Stereo Audio (`scipy` + `numpy`)
Build a `48000 Hz` stereo float32 buffer directly from simulation events:
- **Ambient Night Bed:** Gentle stereo pink/brown noise (`-36 dB`) + warm low drone pad (`C2/G2/D3` subtle sine harmonics) so silence never feels dead.
- **Launch Whoosh (at `t_launch`):** Bandpass-filtered noise (`400→1800 Hz` upward sweep, `0.45s`, panned to `x / 1080`).
- **Burst Boom (at `t_burst + 0.11s`):** Exponentially decaying pitch-drop sine (`135 Hz → 38 Hz` over `0.55s`) layered with low-passed noise burst (`< 350 Hz`), stereo-panned to burst `x` coordinate.
- **Crackle / Glitter / Shimmer (during tail):** Sparse micro-impulses (`2–6 kHz` bandpass clicks) scattered across `0.3–1.8s` after burst.
- Soft-clip with `np.tanh(buf * 0.9)`, save 16-bit WAV, and mux with `ffmpeg` using `-af "loudnorm=I=-15:TP=-2:LRA=11"`.

## 5. FFmpeg Pipe Command
```python
cmd = [
    "ffmpeg", "-y",
    "-f", "rawvideo", "-vcodec", "rawvideo",
    "-s", "1080x1920", "-pix_fmt", "rgb24", "-r", "30", "-i", "-",
    "-i", str(audio_wav),
    "-c:v", "libx264", "-preset", "medium", "-crf", "18",
    "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
    "-af", "loudnorm=I=-15:TP=-2:LRA=11",
    "-movflags", "+faststart", "-shortest",
    str(out_mp4),
]
```
