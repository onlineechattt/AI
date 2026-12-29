"""Shape Thai captions with Pango before compositing them with Pillow."""
import os
from pathlib import Path
import subprocess
import tempfile

from PIL import Image


def thai_bitmap(text, size, color, opacity, max_width):
    if not any("\u0e00" <= char <= "\u0e7f" for char in text):
        return None
    requested = os.getenv("REEL_THAI_FONT", "Noto Sans Thai,Thonburi:lang=th")
    match = subprocess.check_output(
        ["fc-match", "-f", "%{family}\n%{lang}", requested], text=True
    ).splitlines()
    if len(match) < 2 or "th" not in match[1].split("|"):
        raise RuntimeError("กรุณาติดตั้งฟอนต์ Noto Sans Thai หรือ Thonburi")
    family = match[0].split(",")[0]
    with tempfile.TemporaryDirectory(prefix="thai-overlay-") as directory:
        path = Path(directory) / "caption.png"
        subprocess.run([
            "pango-view", "--no-display", "--pixels", "--margin=2",
            f"--font={family} {size}", f"--foreground={color}", "--background=transparent",
            f"--text={text}", f"--output={path}",
        ], check=True, capture_output=True)
        with Image.open(path) as rendered:
            bitmap = rendered.convert("RGBA")
    if bitmap.width > max_width:
        bitmap = bitmap.resize((max_width, max(1, round(bitmap.height * max_width / bitmap.width))),
                               Image.Resampling.LANCZOS)
    bitmap.putalpha(bitmap.getchannel("A").point(lambda value: round(value * opacity / 255)))
    return bitmap
