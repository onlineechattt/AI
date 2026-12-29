"""Common frame clock, Thai typography and audio mixing for the original reels."""
import math
from functools import lru_cache
from pathlib import Path
import shutil
import subprocess

import numpy as np
from PIL import Image, ImageDraw

from reelkit import FPS, RATE, dot, text, write_wav

W, H = 720, 1280
C = W // 2
TAU = math.tau
ASSETS = Path(__file__).parent.parent / "assets"


def point(x, y, r, a):
    return x + r * math.cos(a), y + r * math.sin(a)


def box(d, xy, fill, outline=None, radius=24, width=2):
    d.rounded_rectangle(xy, radius, fill=fill, outline=outline, width=width)


def heading(im, tag, title, subtitle, ink, accent):
    text(im, tag, C, 106, 25, accent, True, "center", 574)
    text(im, title, C, 151, 56, ink, True, "center", 610)
    text(im, subtitle, C, 238, 31, ink, False, "center", 608)


def footer(im, label, handle, ink, accent, progress):
    d = ImageDraw.Draw(im)
    text(im, label, C, 1002, 34, ink, True, "center", 598)
    box(d, (114, 1080, 606, 1091), accent, radius=5)
    d.rectangle((114 + round(492 * max(0, min(1, progress))), 1080, 606, 1091), fill=im.getpixel((45, 1079)))
    if handle:
        text(im, handle, C, 1130, 25, ink, False, "center", 450)


def add(track, start, samples, gain, pan=0):
    frame = round(start * RATE)
    if frame < 0 or frame >= len(track):
        return
    samples = samples[:len(track)-frame]
    angle = (1 + pan) * math.pi / 4
    track[frame:frame+len(samples)] += gain * samples[:, None] * [math.cos(angle), math.sin(angle)]


@lru_cache(maxsize=8)
def sound(name):
    pcm = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(ASSETS / f"{name}.wav"),
                                   "-f", "f32le", "-ac", "1", "-ar", str(RATE), "-"])
    return np.frombuffer(pcm, dtype="<f4")


def tone(frequency, seconds=.30, decay=7, color=.18):
    t = np.arange(round(seconds * RATE)) / RATE
    envelope = np.minimum(1, t/.012) * np.minimum(1, (seconds-t)/.035) * np.exp(-t*decay)
    return envelope * (np.sin(TAU*frequency*t) + color*np.sin(TAU*2.01*frequency*t))


def mix(duration, events, fill=None):
    track = np.zeros((round(duration * RATE), 2), dtype=np.float32)
    for when, cue, gain, pan in events:
        add(track, when, sound(cue) if isinstance(cue, str) else tone(cue), gain, pan)
    if fill:
        fill(track)
    peak = np.max(np.abs(track))
    if peak > .75:
        track *= .75 / peak
    return track


@lru_cache(maxsize=1)
def cursor():
    with Image.open(ASSETS / "cursor.png") as image:
        return image.convert("RGBA").resize((47,47), Image.Resampling.NEAREST)


def paste_cursor(im, x, y):
    sprite = cursor()
    im.paste(sprite, (int(x),int(y)), sprite)


def encode(output, frame, duration, track, *, comment=""):
    import os
    import tempfile
    if output.suffix.lower() != ".mp4" or output.exists():
        raise ValueError("กรุณาระบุไฟล์ .mp4 ใหม่")
    for binary in ("ffmpeg", "ffprobe", "fc-match", "pango-view"):
        if not shutil.which(binary):
            raise RuntimeError(f"ไม่พบโปรแกรม {binary} ที่ใช้เรนเดอร์")
    output.parent.mkdir(parents=True, exist_ok=True)
    count = math.ceil(duration * FPS)
    with tempfile.TemporaryDirectory(prefix="reel-", dir=output.parent) as tmp:
        wav = Path(tmp) / "audio.wav"
        mp4 = Path(tmp) / "video.mp4"
        write_wav(wav, track)
        args = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                "-s", f"{W}x{H}", "-framerate", str(FPS), "-i", "-", "-i", str(wav),
                "-vf", "scale=1080:1920:out_color_matrix=bt709,format=yuv420p",
                "-threads", "3", "-filter_threads", "1", "-c:v", "libx264", "-preset", "veryfast",
                "-crf", "18", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(mp4)]
        if comment:
            args[-1:-1] = ["-metadata", f"comment={comment}"]
        with subprocess.Popen(args, stdin=subprocess.PIPE) as process:
            try:
                for index in range(count):
                    process.stdin.write(frame(index / FPS).tobytes())
                process.stdin.close()
            except BaseException:
                process.terminate()
                raise
            if process.wait():
                raise RuntimeError("FFmpeg เขียนวิดีโอไม่สำเร็จ")
        os.link(mp4, output)
