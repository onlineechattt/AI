"""Render a 20-level odd-color puzzle as a vertical MP4."""
import argparse
import colorsys
from dataclasses import asdict, dataclass
import json
import math
import os
from pathlib import Path
import random
import secrets
import shutil
import subprocess
import tempfile
import wave

import numpy as np
from PIL import Image, ImageDraw
from skimage.color import deltaE_ciede2000, rgb2lab

from reelkit import text

W, H, FPS, LEVELS = 1080, 1920, 30, 20
PLAY, REVEAL, END = 60, 15, 45
BG, INK, MUTED, LIME = "#171427", "#fcf5e9", "#aaa1c2", "#e1ff91"
PANEL, FIELD, LINE = "#231e36", "#100e1c", "#39324e"


@dataclass(frozen=True)
class Board:
    size: int
    answer: int
    base: tuple[int, int, int]
    odd: tuple[int, int, int]
    axis: str
    delta: float


def rgb(hls):
    return tuple(round(channel * 255) for channel in colorsys.hls_to_rgb(*hls))


def make_boards(seed):
    rng = random.Random(seed)
    hues = [(index + rng.random()) / LEVELS for index in range(LEVELS)]
    rng.shuffle(hues)
    axes = ("HUE", "LIGHTNESS", "SATURATION")
    ranges = ((-.25, .25), (.20, .80), (.03, .99))
    boards = []
    for index, hue in enumerate(hues):
        target = 18 * (1.9 / 18) ** (index / (LEVELS - 1))
        axis = (index + seed) % len(axes)
        for attempt in range(24):
            active_axis = (axis + attempt // 8) % len(axes)
            base_hls = (hue, rng.uniform(.43, .58), rng.uniform(.48, .74))
            base = rgb(base_hls)
            candidates = []
            for coordinate in np.linspace(*ranges[active_axis], 700):
                hls = list(base_hls)
                hls[active_axis] = (hue + coordinate) % 1 if active_axis == 0 else coordinate
                candidates.append(rgb(hls))
            labs = rgb2lab(np.asarray([base, *candidates], dtype=float) / 255)
            distances = deltaE_ciede2000(labs[:1], labs[1:])
            best = int(np.argmin(abs(distances - target)))
            if abs(distances[best] - target) <= .10:
                break
        else:
            raise RuntimeError(f"Unable to select a palette for level {index + 1}")
        size = 4 + 5 * index // (LEVELS - 1)
        boards.append(Board(size, rng.randrange(size**2), base, candidates[best],
                            axes[active_axis], float(distances[best])))
    return boards


def stage(image, draw, handle):
    draw.rounded_rectangle((70, 142, 1010, 1712), radius=48, outline=LINE, width=2)
    text(image, "เกมท้าสายตา", 116, 188, 38, LIME, True)
    draw.line((116, 251, 964, 251), fill=LINE, width=2)
    if handle:
        text(image, handle, 540, 1700, 33, MUTED, align="center")


def level_frame(board, index, handle):
    image = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(image)
    stage(image, draw, handle)
    text(image, "หาจุด", 111, 267, 99, INK, True, limit=610)
    text(image, "สีต่าง", 111, 359, 99, INK, True, limit=610)
    draw.rounded_rectangle((737, 291, 960, 475), radius=30, fill=PANEL)
    text(image, "เลเวล", 848, 317, 35, MUTED, True, "center")
    text(image, f"{index + 1:02} / 20", 848, 367, 40, INK, True, "center")
    text(image, f"ตาราง {board.size} × {board.size}", 116, 524, 35, MUTED, True)
    text(image, f"ΔE {board.delta:.1f}", 960, 524, 35, MUTED, True, "right")
    draw.rounded_rectangle((107, 597, 973, 1463), radius=44, fill=FIELD, outline=LINE, width=2)

    step = 768 / board.size
    radius = step * .34
    answer_center = None
    for cell in range(board.size**2):
        row, column = divmod(cell, board.size)
        x, y = 156 + (column + .5) * step, 646 + (row + .5) * step
        color = board.base
        if cell == board.answer:
            color = board.odd
            answer_center = (x, y, radius)
        draw.ellipse((x - radius, y - radius, x + radius, y + radius), fill=color)
    for tick in range(LEVELS):
        x = 116 + 43 * tick
        color = LIME if tick == index else "#817395" if tick < index else LINE
        draw.rounded_rectangle((x, 1632, x + 27, 1642), radius=5, fill=color)
    return image, answer_center


def countdown_frame(base, remaining):
    image = base.copy()
    draw = ImageDraw.Draw(image)
    text(image, "จุดไหนมีสีต่างจากเพื่อน?", 116, 1488, 42, INK, True)
    draw.rounded_rectangle((116, 1566, 964, 1584), radius=9, fill=LINE)
    draw.rounded_rectangle((116, 1566, 116 + max(1, round(848 * remaining)), 1584),
                           radius=9, fill=LIME)
    return image


def answer_frame(base, center):
    image = base.copy()
    draw = ImageDraw.Draw(image)
    x, y, radius = center
    r = radius * 1.18
    draw.ellipse((x-r, y-r, x+r, y+r), outline=INK, width=5)
    text(image, "เฉลยอยู่ในวงสีขาว", 116, 1488, 42, LIME, True)
    draw.rounded_rectangle((116, 1566, 964, 1584), radius=9, fill=LINE)
    return image


def outro(handle):
    image = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(image)
    stage(image, draw, handle)
    text(image, "เล่นครบแล้ว", 540, 493, 51, LIME, True, "center")
    text(image, "20 / 20", 540, 687, 124, INK, True, "center")
    draw.line((235, 932, 845, 932), fill=LINE, width=2)
    text(image, "หาจุดสีต่างเจอกี่เลเวล?", 540, 1000, 48, INK, False, "center")
    return image


def make_audio(path):
    rate = 48000
    frames = LEVELS * (PLAY + REVEAL) + END
    samples = np.zeros(frames * rate // FPS)
    for level in range(LEVELS):
        start = level * (PLAY + REVEAL)
        for frame, hz, volume in ((start, 440, .09), (start + PLAY, 740, .15), (start + PLAY + 3, 990, .10)):
            t = np.arange(rate // 8) / rate
            envelope = np.minimum(t / .008, 1) * (1 - t / .125) ** 2
            offset = frame * rate // FPS
            samples[offset:offset + t.size] += volume * envelope * np.sin(2 * math.pi * hz * t)
    with wave.open(str(path), "wb") as wav:
        wav.setparams((1, 2, rate, 0, "NONE", "not compressed"))
        wav.writeframes((samples * 32767).astype("<i2").tobytes())


def encode(target, boards, handle, mute):
    with tempfile.TemporaryDirectory(prefix="odd-color-") as temp:
        audio = Path(temp) / "cues.wav"
        cmd = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
               "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-"]
        if not mute:
            make_audio(audio)
            cmd += ["-i", str(audio), "-c:a", "aac", "-b:a", "128k"]
        cmd += ["-vf", "scale=out_color_matrix=bt709,format=yuv420p",
                "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "15",
                "-movflags", "+faststart", str(target)]
        with subprocess.Popen(cmd, stdin=subprocess.PIPE) as ffmpeg:
            for index, board in enumerate(boards):
                base, center = level_frame(board, index, handle)
                for frame in range(PLAY):
                    ffmpeg.stdin.write(countdown_frame(base, 1 - frame / PLAY).tobytes())
                reveal = answer_frame(base, center).tobytes()
                for _ in range(REVEAL):
                    ffmpeg.stdin.write(reveal)
            end = outro(handle).tobytes()
            for _ in range(END):
                ffmpeg.stdin.write(end)
            ffmpeg.stdin.close()
            if ffmpeg.wait():
                raise RuntimeError("FFmpeg failed to encode the challenge")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--seed", type=int)
    parser.add_argument("--handle", default=os.getenv("VIDEO_HANDLE", ""),
                        help="Creator watermark (default: VIDEO_HANDLE)")
    parser.add_argument("--manifest", type=Path, help="Optional JSON answer key")
    parser.add_argument("--mute", action="store_true")
    args = parser.parse_args()
    paths = [args.output] if args.manifest is None else [args.output, args.manifest]
    if len({p.resolve() for p in paths}) != len(paths) or any(p.exists() or p.is_symlink() for p in paths):
        parser.error("Use separate, unused paths for the video and answer key.")
    if args.output.suffix.lower() != ".mp4" or not shutil.which("ffmpeg"):
        parser.error("An .mp4 output path and FFmpeg are required.")
    seed = args.seed if args.seed is not None else secrets.randbits(64)
    boards = make_boards(seed)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=args.output.parent) as directory:
        staging = Path(directory) / "challenge.mp4"
        encode(staging, boards, args.handle, args.mute)
        os.link(staging, args.output)
    if args.manifest is not None:
        args.manifest.parent.mkdir(parents=True, exist_ok=True)
        entries = [{"level": i + 1, "start": i * (PLAY + REVEAL) / FPS,
                    "reveal": (i * (PLAY + REVEAL) + PLAY) / FPS, **asdict(board)}
                   for i, board in enumerate(boards)]
        with args.manifest.open("x") as manifest:
            json.dump({"seed": seed, "levels": entries}, manifest, indent=2)
    print(f"Rendered {LEVELS} levels at {FPS} fps · seed {seed} · {args.output}")


if __name__ == "__main__":
    main()
