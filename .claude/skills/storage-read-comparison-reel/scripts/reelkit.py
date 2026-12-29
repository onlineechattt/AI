"""Thai typography, frame encoding, and audio cues shared by the reel templates."""
from functools import lru_cache
import math
import os
from pathlib import Path
import subprocess
import tempfile
import wave

import numpy as np
from PIL import Image, ImageDraw

W, H, FPS, RATE = 1080, 1920, 30, 48000


@lru_cache(maxsize=1)
def thai_family():
    requested = os.getenv("REEL_THAI_FONT", "Noto Sans Thai,Thonburi:lang=th")
    result = subprocess.check_output(
        ["fc-match", "-f", "%{family}\n%{lang}", requested], text=True
    ).splitlines()
    if len(result) < 2 or "th" not in result[1].split("|"):
        raise RuntimeError("ติดตั้ง Noto Sans Thai หรือ Sarabun แล้วตั้ง REEL_THAI_FONT ให้ชี้ชื่อฟอนต์")
    return result[0].split(",")[0]


@lru_cache(maxsize=256)
def label(content, size, color, bold):
    family = thai_family()
    with tempfile.TemporaryDirectory(prefix="thai-text-") as directory:
        path = Path(directory) / "text.png"
        subprocess.run(["pango-view", "--no-display", "--pixels", "--margin=4",
                        f"--font={family} {'Bold' if bold else 'Regular'} {size}",
                        f"--foreground={color}", "--background=transparent", f"--text={content}",
                        f"--output={path}"], check=True, capture_output=True)
        with Image.open(path) as image:
            return image.convert("RGBA")


def text(image, content, x, y, size, color, bold=False, align="left", limit=890):
    bitmap = label(content, size, color, bold)
    while bitmap.width > limit and size > 20:
        size -= 3
        bitmap = label(content, size, color, bold)
    left = x - (bitmap.width // 2 if align == "center" else bitmap.width if align == "right" else 0)
    image.paste(bitmap, (int(left), int(y)), bitmap)


def dot(draw, x, y, radius, fill, outline=None, width=1):
    draw.ellipse((x-radius, y-radius, x+radius, y+radius), fill=fill, outline=outline, width=width)


def format_cli(description, seed=False, narration=False):
    import argparse
    parser = argparse.ArgumentParser(description=description)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--handle", default=os.getenv("VIDEO_HANDLE", ""),
                        help="Creator watermark (default: VIDEO_HANDLE)")
    if seed:
        parser.add_argument("--seed", type=int)
    if narration:
        parser.add_argument("--silent", action="store_true", help="Render captions and diagrams without narration")
        parser.add_argument("--voice-cache", type=Path, help="Folder with Gemini-generated voice.wav and timing.json")
    return parser


def layout(bg, panel, ink, accent, tag, title, sub, handle):
    image = Image.new("RGB", (W, H), bg)
    d = ImageDraw.Draw(image)
    # Thin rules give the frame a clear reading order and keep type outside the artwork.
    d.rectangle((64, 145, 72, 272), fill=accent)
    text(image, tag, 93, 145, 30, accent, True)
    text(image, title, 86, 209, 79, ink, True, limit=920)
    text(image, sub, 91, 327, 38, ink, limit=880)
    d.rounded_rectangle((66, 430, 1014, 1468), radius=40, fill=panel)
    d.line((84, 1681, 996, 1681), fill=accent, width=2)
    if handle:
        text(image, handle, 540, 1711, 31, ink, align="center")
    return image


def media_duration(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "csv=p=0", str(path)], text=True).strip())


def encode(path, frame, duration, audio=None, *, comment=""):
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.suffix.lower() != ".mp4" or path.exists():
        raise ValueError("Choose a new .mp4 output path")
    count = math.ceil(duration * FPS - 1e-6)
    with tempfile.TemporaryDirectory(prefix="thai-reel-", dir=path.parent) as directory:
        output = Path(directory) / "video.mp4"
        args = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
                "-s", f"{W}x{H}", "-r", str(FPS), "-i", "pipe:0"]
        if audio is not None:
            args += ["-i", str(audio), "-af", f"apad=whole_dur={count / FPS}", "-c:a", "aac", "-b:a", "192k"]
        args += ["-vf", "scale=out_color_matrix=bt709,format=yuv420p", "-c:v", "libx264",
                 "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                 "-preset", "veryfast", "-crf", "17", "-movflags", "+faststart", str(output)]
        if comment:
            args[-1:-1] = ["-metadata", f"comment={comment}"]
        with subprocess.Popen(args, stdin=subprocess.PIPE) as process:
            try:
                for i in range(count):
                    process.stdin.write(frame(i/FPS).tobytes())
                process.stdin.close()
            except BaseException:
                process.terminate()
                raise
            if process.wait():
                raise RuntimeError("FFmpeg failed to write the MP4")
        os.link(output, path)


def write_wav(path, data):
    channels = data.shape[1] if data.ndim == 2 else 1
    with wave.open(str(path), "wb") as wav:
        wav.setparams((channels, 2, RATE, 0, "NONE", "not compressed"))
        wav.writeframes((np.clip(data, -.98, .98) * 32767).astype("<i2").tobytes())


def cue_track(path, duration, events):
    samples = np.zeros(round(duration*RATE))
    for time, pitch, gain in events:
        start = round(time*RATE)
        t = np.arange(min(round(.18*RATE), len(samples)-start))/RATE
        if len(t):
            note = gain * np.sin(2*np.pi*pitch*t) * np.minimum(1, t/.006) * np.exp(-t*23)
            samples[start:start+len(t)] += note
    write_wav(path, samples)
