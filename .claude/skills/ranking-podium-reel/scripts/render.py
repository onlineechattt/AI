"""Render a data-driven flyby of comparison podiums and a final recap."""
import argparse
import bisect
import functools
import json
import math
import os
from pathlib import Path
import random
import shutil
import subprocess
import tempfile
import wave

import numpy as np
from PIL import Image, ImageColor, ImageDraw

W, H, FPS = 1080, 1920, 30
RATE = 48000
INK = "#0c2130"
WHITE = "#f3f9ff"
MUTED = "#a7c0d4"
MINT = "#8ff2df"
INTRO, RECAP = 2.05, 4.1
SPOKEN_INTRO_LEAD = .18


def clamp(value):
    return min(1, max(0, value))


def smooth(value):
    x = clamp(value)
    return x * x * (3 - 2 * x)


def blend(a, b, share):
    a, b = ImageColor.getrgb(a) if isinstance(a, str) else a, ImageColor.getrgb(b) if isinstance(b, str) else b
    return tuple(round(x + (y - x) * share) for x, y in zip(a, b))


@functools.lru_cache(maxsize=300)
def text_image(value, size, color, bold):
    family = os.environ.get("RANKING_FONT", "Bai Jamjuree")
    with tempfile.TemporaryDirectory(prefix="podium-type-") as folder:
        path = Path(folder) / "type.png"
        subprocess.run(["pango-view", "--no-display", "--pixels", "--margin=8",
                        "--background=transparent", "--foreground", color,
                        "--font", f"{family} {'Bold' if bold else 'Medium'} {size}",
                        "--text", str(value), "--output", str(path)],
                       check=True, stdout=subprocess.DEVNULL)
        with Image.open(path) as image:
            image = image.convert("RGBA")
            return image.crop(image.getbbox())


def text(canvas, xy, value, size, color=WHITE, align="left", max_width=0, bold=True, scale=1):
    if not value:
        return
    if isinstance(color, tuple):
        color = "#%02x%02x%02x" % color
    sprite = text_image(value, size, color, bold)
    ratio = scale
    if max_width:
        ratio = min(ratio, max_width / sprite.width)
    if abs(ratio - 1) > .013:
        sprite = sprite.resize((max(1, round(sprite.width * ratio)), max(1, round(sprite.height * ratio))),
                               Image.Resampling.BICUBIC)
    x, y = xy
    if align == "center":
        x -= sprite.width / 2
    elif align == "right":
        x -= sprite.width
    canvas.paste(sprite, (round(x), round(y)), sprite)


def asset(folder, item, key):
    if not item.get(key):
        return None
    path = (folder / item[key]).resolve()
    if not path.is_relative_to(folder):
        raise ValueError(f"{key} must point inside the dataset folder")
    with Image.open(path) as image:
        image = image.convert("RGBA")
        image.thumbnail((420, 420), Image.Resampling.LANCZOS)
        return image.copy()


def place(canvas, sprite, x, y, width, height):
    factor = min(width / sprite.width, height / sprite.height)
    resized = sprite.resize((max(1, round(sprite.width * factor)), max(1, round(sprite.height * factor))),
                            Image.Resampling.LANCZOS)
    canvas.paste(resized, (round(x - resized.width / 2), round(y - resized.height / 2)), resized)


def backdrop(consumer=False):
    y, x = np.ogrid[:H, :W]
    ramp = np.clip(y / 1110, 0, 1)
    glow = np.exp(-((x - 640) / 710) ** 2 - ((y - 850) / 430) ** 2)
    halo = np.exp(-((x - 510) / 450) ** 2 - ((y - 530) / 320) ** 2)
    top, horizon, floor = np.array([10, 23, 43]), np.array([39, 105, 126]), np.array([10, 34, 51])
    if consumer:
        top, horizon, floor = np.array([12, 13, 35]), np.array([44, 57, 101]), np.array([15, 18, 42])
    sky = top + (horizon - top) * ramp[:, :, None]
    sky = sky + glow[:, :, None] * [14, 27, 24] + halo[:, :, None] * [0, 14, 22]
    ground = np.clip((y - 1090) / 440, 0, 1)
    sky = sky * (1 - ground[:, :, None]) + floor * ground[:, :, None]
    return Image.fromarray(np.clip(sky, 0, 255).astype(np.uint8))


BACKGROUNDS = {"default": backdrop(), "consumer": backdrop(consumer=True)}
randomizer = random.Random(184)
SKYLINE = [(i * 52, randomizer.randrange(24, 71), randomizer.randrange(22, 126))
           for i in range(-10, 49)]


def stage(camera, clock, theme):
    image = BACKGROUNDS[theme].copy()
    draw = ImageDraw.Draw(image)
    parallax = (camera * 48) % 520
    for x, width, height in SKYLINE:
        draw.rectangle((x - parallax, 1100 - height, x + width - parallax, 1110), fill="#285467")
        if width > 46:
            draw.line((x - parallax + 7, 1100 - height + 12, x - parallax + width - 7,
                       1100 - height + 12), fill="#447687", width=2)
    if theme == "consumer":
        accents = ("#6c7abb", "#9577aa", "#756ca0")
        for idx, color in enumerate(accents):
            y = 1032 + idx * 21
            shift = (camera * 71 + clock * 32 + idx * 117) % (W + 240)
            draw.line((W-shift-220, y, W-shift, y), fill=color, width=2)
    draw.line((0, 1108, W, 1108), fill="#75afb5", width=2)
    for index in range(-10, 12):
        far_x = 540 + (index - (camera % 1)) * 27
        near_x = 540 + (index - (camera % 1)) * 336
        draw.line((far_x, 1110, near_x, 1780), fill="#316174", width=2)
    for index in range(1, 13):
        y = 1110 + int((index / 12) ** 2.35 * 650)
        draw.line((0, y, W, y), fill="#255061", width=2)
    for idx in range(8):
        x = (idx * 157 - 90 * clock - camera * 92) % (W + 120) - 60
        draw.line((x, 1580, x + 54, 1580), fill="#5ba8ab", width=4)
    return image


def value_label(value, divisor):
    scaled = value / divisor
    if scaled and abs(scaled) < .01:
        return f"{scaled:,.4g}"
    return f"{scaled:,.2f}".rstrip("0").rstrip(".")


def podium(canvas, row, idx, camera, clock, height, count, data):
    distance = idx - camera
    if abs(distance) > 1.6:
        return
    scale = 1 / (1 + abs(distance) * .15)
    x = 540 + distance * 578
    floor = 1532 - abs(distance) * 62
    top = floor - height * scale
    left, right = x - 222 * scale, x + 222 * scale
    dx, dy = 67 * scale, -34 * scale
    main = row["color"]
    d = ImageDraw.Draw(canvas)
    d.polygon([(left - 28, floor + 13), (right + 36, floor + 13),
               (right + 137, floor - 37), (left + 109, floor - 37)], fill="#0c2836")
    d.polygon([(right, top), (right+dx, top+dy), (right+dx, floor+dy), (right, floor)],
              fill=blend(main, "#061822", .72))
    d.polygon([(left, top), (left+dx, top+dy), (right+dx, top+dy), (right, top)],
              fill=blend(main, WHITE, .26))
    if data["theme"] == "consumer":
        for band in range(20):
            y = top + (floor-top)*band/20
            bottom = top + (floor-top)*(band+1)/20
            d.rectangle((left, y, right, bottom), fill=blend(main, "#111425", .70+.20*band/19))
        d.rectangle((left+2*scale, top+12*scale, left+5*scale, floor),
                    fill=blend(main, "#121529", .38))
        d.line((left+24*scale, floor-64*scale, right-24*scale, floor-64*scale),
               fill=blend(main, "#121529", .59), width=2)
    else:
        d.rectangle((left, top, right, floor), fill=blend(main, "#193042", .80))
    d.rectangle((left, top, right, top+12*scale), fill=main)
    d.line((right, top, right, floor), fill=blend(main, "#132a35", .34), width=max(1, round(3*scale)))
    for i in range(3):
        yy = floor - (35 + 12*i) * scale
        d.line((left+17*scale, yy, left+66*scale, yy), fill=blend(main, "#153040", .45), width=2)
    center = x + 9*scale
    ranked = data["mode"] == "ranking"
    label = f"อันดับ {row['_rank']}" if ranked else f"{idx+1:02d} / {count:02d}"
    text(canvas, (left + 24*scale, top + 45*scale), label, 28, MINT, scale=scale)
    text(canvas, (center, top + 93*scale), row["name"], 55, align="center", max_width=395*scale, scale=scale)
    if ranked:
        text(canvas, (center, top + 163*scale), value_label(row["value"], data["divisor"]),
             92, main, "center", 387*scale, scale=scale)
        text(canvas, (center, top + 261*scale), data["unit"],
             37, main, "center", 387*scale, scale=scale)
    else:
        text(canvas, (center, top + 170*scale), row.get("subject", ""), 62, main, "center", 385*scale, scale=scale)
    country = row.get("country", "")
    if country:
        if row["_flag"] is not None:
            flag_x, flag_y = x + 225*scale, top - 51*scale
            d.line((flag_x - 40*scale, flag_y - 23*scale, flag_x - 40*scale, top + 6*scale),
                   fill="#c0d8de", width=3)
            place(canvas, row["_flag"], flag_x + 5*scale, flag_y, 77*scale, 51*scale)
        text(canvas, (center, top + (318 if ranked else 273)*scale), country, 34, WHITE, "center", 390*scale, scale=scale)
    detail = row.get("detail", "")
    text(canvas, (center, top + (364 if ranked else 326)*scale), detail, 29, MUTED, "center", 390*scale, scale=scale)
    lift = math.sin(clock * 2 + idx) * 5 * scale
    cy = top - 123*scale + lift
    r = 86*scale
    d.ellipse((x-r-8*scale, cy-r-8*scale, x+r+8*scale, cy+r+8*scale),
              outline=blend(main, "#233b53", .32), width=3)
    d.ellipse((x-r, cy-r, x+r, cy+r), fill="#eef6fa", outline=main, width=4)
    if row["_image"] is not None:
        place(canvas, row["_image"], x, cy, 120*scale, 120*scale)
    else:
        text(canvas, (x, cy-16*scale), row.get("ticker") or row["name"], 38, INK,
             "center", 130*scale, scale=scale)


def draw_footer(canvas, data, watermark):
    d = ImageDraw.Draw(canvas)
    d.rectangle((0, 1680, W, H), fill="#0a192a")
    d.line((78, 1682, 1002, 1682), fill="#2a4b60", width=2)
    meta = f"{data['source_label']}  /  {data['as_of']}"
    text(canvas, (82, 1720), meta, 30, MUTED, max_width=900)
    if data["mode"] == "ranking":
        scale_note = "ความสูงใช้สเกลลอการิทึม" if data["scale"] == "log" else "ความสูงใช้สเกลเชิงเส้น"
        text(canvas, (82, 1767), scale_note, 28, MUTED, bold=False)
    text(canvas, (82, 1815), data.get("scope", ""), 28, MUTED, max_width=620, bold=False)
    text(canvas, (998, 1815), watermark, 30, WHITE, align="right", max_width=300)


def top_labels(canvas, data, active, count):
    d = ImageDraw.Draw(canvas)
    d.line((82, 119, 123, 119), fill=MINT, width=5)
    text(canvas, (141, 99), data.get("eyebrow", "เปรียบเทียบข้อมูล"), 32, MINT, max_width=740)
    text(canvas, (80, 158), data["title"], 86, max_width=920)
    descriptor = "  ·  ".join(filter(None, [data.get("metric"), data.get("unit")]))
    text(canvas, (83, 276), descriptor or data.get("scope", ""), 34, MUTED, max_width=914, bold=False)
    each = (916 - (count - 1) * 10) / count
    for i in range(count):
        x = 83 + i * (each + 10)
        d.rounded_rectangle((x, 335, x+each, 342), radius=3, fill=MINT if i <= active else "#314f61")


def intro_slate(canvas, data, countdown, spoken=False):
    plate = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(plate)
    d.rounded_rectangle((91, 720, 989, 975), radius=38, fill=(10, 25, 42, 244),
                        outline=(111, 218, 207, 255), width=3)
    layer = Image.alpha_composite(canvas.convert("RGBA"), plate).convert("RGB")
    if spoken:
        text(layer, (540, 760), data["title"], 66, WHITE, "center", 826)
        text(layer, (540, 861), data.get("scope", ""), 34, MINT, "center", 810)
    else:
        text(layer, (540, 778), data.get("scope", "เปรียบเทียบทีละรายการ"), 48, WHITE, "center", 826)
        text(layer, (540, 861), countdown, 31, MINT, "center", 810)
    return layer


def recap(canvas, data, rows, clock, page, pages):
    d = ImageDraw.Draw(canvas)
    d.rectangle((62, 416, 1018, 1590), fill="#102638")
    d.rounded_rectangle((62, 416, 1018, 1590), 33, outline="#31576c", width=3)
    text(canvas, (105, 460), "สรุปอันดับ" if data["mode"] == "ranking" else "สรุปรายการ", 47, MINT)
    if pages > 1:
        text(canvas, (964, 474), f"หน้า {page+1}/{pages}", 28, MUTED, "right")
    room = 950
    step = min(141, room // len(rows))
    for index, row in enumerate(rows):
        if clock < index * .13:
            break
        y = 543 + index * step
        text(canvas, (108, y + 12), f"{row.get('_rank', page*10+index+1):02d}", 34, row["color"])
        if row["_image"] is not None:
            d.ellipse((176, y+2, 176+min(68, step-14), y+2+min(68, step-14)), fill="#eef6fa")
            size = min(68, step-14)
            place(canvas, row["_image"], 176+size/2, y+2+size/2, size*.73, size*.73)
        text(canvas, (275, y+8), row["name"], 43, max_width=392)
        if data["mode"] == "ranking":
            compact = step < 105
            text(canvas, (964, y+(5 if compact else 9)), value_label(row["value"], data["divisor"]),
                 38 if compact else 48, row["color"], align="right", max_width=250)
            text(canvas, (964, y+(42 if compact else 60)), data["unit"], 22 if compact else 28,
                 row["color"], align="right", max_width=250)
        else:
            text(canvas, (964, y+13), row.get("subject",""), 35, row["color"], align="right", max_width=250)
        if step >= 110:
            text(canvas, (276, y+61), row.get("country",""), 27, MUTED, max_width=385)
        d.line((106, y+step-12, 965, y+step-12), fill="#29485a", width=2)


def soundtrack(path, seconds, accents):
    frames = round(seconds * RATE)
    stereo = np.zeros((frames, 2), dtype=np.float32)

    def tone(start, duration, hz, volume, pan, decay, harmonic=0):
        offset = round(start * RATE)
        count = min(frames - offset, round(duration * RATE))
        if count <= 0:
            return
        t = np.arange(count) / RATE
        signal = (np.sin(2*np.pi*hz*t) + harmonic*np.sin(4*np.pi*hz*t))
        signal *= volume * np.minimum(t * 30, 1) * np.exp(-t * decay) * np.minimum((duration-t)*6, 1)
        stereo[offset:offset+count, 0] += signal * (1 - pan)
        stereo[offset:offset+count, 1] += signal * pan

    chords = [(130.81, 155.56, 196, 261.63), (103.83, 130.81, 155.56, 207.65),
              (116.54, 146.83, 174.61, 233.08), (98, 130.81, 146.83, 196)]
    for beat in range(math.ceil(seconds / .42)):
        start = beat * .42
        chord = chords[(beat // 8) % len(chords)]
        if beat % 4 == 0:
            tone(start, .34, chord[0] / 2, .25, .5, 4)
        tone(start + .12, .53, chord[[1, 2, 3, 2][beat % 4]]*2, .11, .22+.53*(beat%2), 8, .24)
        if beat % 8 == 0:
            for note, hz in enumerate(chord):
                tone(start+note*.035, 3.25, hz, .075, .26+note*.15, .65, .21)
    for accent in accents:
        tone(accent, .76, 660, .13, .28, 5, .17)
        tone(accent+.075, .74, 990, .095, .73, 6)
    fade = min(frames, RATE)
    stereo[-fade:] *= np.linspace(1, 0, fade)[:, None]
    pcm = (np.clip(stereo, -.99, .99) * 32767).astype("<i2")
    with wave.open(str(path), "wb") as out:
        out.setparams((2, 2, RATE, 0, "NONE", "not compressed"))
        out.writeframes(pcm.tobytes())


def load_dataset(path):
    data = json.loads(path.read_text())
    if data["mode"] not in ("ranking", "sequence") or not 2 <= len(data["items"]) <= 20:
        raise ValueError("Provide 2–20 items in ranking or sequence mode")
    data.setdefault("theme", "default")
    if data["theme"] not in BACKGROUNDS:
        raise ValueError("Unknown visual theme")
    data.setdefault("divisor", 1)
    data.setdefault("scale", "linear")
    if data["divisor"] <= 0 or data["scale"] not in ("log", "linear"):
        raise ValueError("Invalid value scale")
    for row in data["items"]:
        if not isinstance(row["name"], str) or not row["name"].strip():
            raise ValueError("Each item needs a name")
        if data["mode"] == "ranking" and (not math.isfinite(row["value"]) or row["value"] < 0):
            raise ValueError("Ranking values must be finite and nonnegative")
        row["color"] = ImageColor.getrgb(row.get("color", "#8ff2df"))
        row["_image"] = asset(path.parent.resolve(), row, "image")
        row["_flag"] = asset(path.parent.resolve(), row, "flag")
    if data["mode"] == "ranking":
        unit = data.get("unit")
        if not isinstance(unit, str) or not unit.strip():
            raise ValueError("Ranking datasets require a display unit, such as ล้านบาท or ประตู")
        data["unit"] = unit.strip()
        data["items"].sort(key=lambda row: -row["value"])
        ranks = {}
        for index, row in enumerate(data["items"], 1):
            row["_rank"] = ranks.setdefault(row["value"], index)
    return data


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("dataset", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--watermark", default="")
    parser.add_argument("--hold", type=float, default=3.25)
    parser.add_argument("--voice", type=Path)
    parser.add_argument("--marks", type=Path, help="JSON start times for the intro and each card, or cards only for older takes")
    parser.add_argument("--still-at", type=float)
    parser.add_argument("--silent", action="store_true")
    args = parser.parse_args()
    if not 2.5 <= args.hold <= 20 or bool(args.voice) != bool(args.marks):
        parser.error("Use a 2.5–20 second hold and supply --voice and --marks together")
    if args.silent and args.voice:
        parser.error("--silent and --voice are mutually exclusive")
    data = load_dataset(args.dataset)
    summary = data["items"]
    rows = summary[::-1] if data["mode"] == "ranking" else summary
    n = len(rows)
    spoken_intro = False
    if args.voice:
        measured = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                            "-of", "csv=p=0", str(args.voice)], text=True)
        voice_length = float(measured)
        marks = json.loads(args.marks.read_text())
        if (len(marks) not in (n, n + 1) or marks[0] != 0 or
                any(not math.isfinite(x) for x in marks+[voice_length]) or
                any(b-a < 1.5 for a, b in zip(marks, marks[1:]+[voice_length]))):
            raise ValueError("Provide speech starts for the title and each card, or for each card only")
        spoken_intro = len(marks) == n + 1
        voice_lead = SPOKEN_INTRO_LEAD if spoken_intro else INTRO
        card_marks = marks[1:] if spoken_intro else marks
        starts = [voice_lead + mark for mark in card_marks]
        end = voice_lead + voice_length + .32
    else:
        starts = [INTRO + i * args.hold for i in range(n)]
        end = starts[-1] + args.hold
    recap_pages = math.ceil(n / 10)
    frames = math.ceil((end + RECAP * recap_pages) * FPS)
    duration = frames / FPS
    raw = [row.get("value", 0) for row in rows]
    # Keep a minimum text-bearing tower. Use a separate band to encode the compared values.
    scaled = [math.log1p(v/data["divisor"]) if data["scale"] == "log" else v for v in raw]
    max_v = max(scaled) or 1
    heights = [470 + 442*v/max_v for v in scaled]

    def frame(t):
        active = bisect.bisect_right(starts, t) - 1
        camera = -.30 + .30 * smooth(t/INTRO) if active < 0 else float(active)
        if active > 0 and t - starts[active] < .32:
            camera -= 1 - smooth((t - starts[active] + .36)/.68)
        elif 0 <= active < n - 1:
            lead = starts[active+1] - t
            if lead < .36:
                camera += smooth((.36-lead)/.68)
        canvas = stage(camera, t, data["theme"])
        for i in sorted(range(n), key=lambda index: -abs(index-camera)):
            podium(canvas, rows[i], i, camera, t, heights[i], n, data)
        if spoken_intro and t < starts[0]:
            canvas = intro_slate(canvas, data, "", spoken=True)
        else:
            top_labels(canvas, data, n if t >= end else active, n)
            if t < INTRO - .22:
                hint = "เรียงจากน้อยไปมาก" if data["mode"] == "ranking" else "ไล่ดูทีละรายการ"
                canvas = intro_slate(canvas, data, hint)
        if t >= end:
            page = min(recap_pages-1, int((t-end)/RECAP))
            recap(canvas, data, summary[page*10:(page+1)*10], t-end-page*RECAP, page, recap_pages)
        draw_footer(canvas, data, args.watermark)
        return canvas

    args.output.parent.mkdir(parents=True, exist_ok=True)
    if args.still_at is not None:
        frame(max(0, min(duration-1/FPS, args.still_at))).save(args.output)
        return
    if not shutil.which("ffmpeg"):
        parser.error("ffmpeg is required")
    with tempfile.TemporaryDirectory(prefix="podium-video-", dir=args.output.parent) as folder_name:
        folder = Path(folder_name)
        temp_output = folder / "render.mp4"
        command = ["ffmpeg", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                   "-framerate", str(FPS), "-i", "-"]
        if not args.silent:
            music = folder / "music.wav"
            soundtrack(music, duration, starts + [end])
            command += ["-i", str(music)]
            if args.voice:
                delay = round(voice_lead*1000)
                command += ["-i", str(args.voice), "-filter_complex",
                            f"[1:a]volume=0.34[m];[2:a]adelay={delay}:all=1,volume=1.15[v];"
                            "[m][v]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]",
                            "-map", "0:v", "-map", "[a]"]
            command += ["-c:a", "aac", "-b:a", "192k"]
        command += ["-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p",
                    "-movflags", "+faststart", str(temp_output)]
        with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
            try:
                for index in range(frames):
                    encoder.stdin.write(frame(index / FPS).tobytes())
            finally:
                encoder.stdin.close()
            if encoder.wait():
                raise RuntimeError("FFmpeg failed")
        temp_output.replace(args.output)
    print(f"{args.output.name} — {duration:.2f}s · {W}×{H} · {FPS} fps")


if __name__ == "__main__":
    main()
