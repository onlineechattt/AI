"""Render one verified episode without a network connection."""

import os, subprocess, sys, time, hashlib, argparse, math, bisect, json
from pathlib import Path
from PIL import Image
import numpy as np, cv2
from scipy.io.wavfile import write
from common import stamp, captions, configure
import scene

cv2.setNumThreads(1)
SR = 48000


def run(args):
    return subprocess.check_output(args)


def seconds(f):
    return float(
        run(
            [
                "ffprobe",
                "-v",
                "error",
                "-of",
                "csv=p=0",
                "-show_entries",
                "format=duration",
                str(f),
            ]
        )
    )


def pcm(f):
    return np.frombuffer(
        run(
            [
                "ffmpeg",
                "-v",
                "error",
                "-i",
                str(f),
                "-ar",
                "48000",
                "-ac",
                "1",
                "-f",
                "f32le",
                "-",
            ]
        ),
        dtype="<f4",
    )


def meter(f):
    r = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-i",
            str(f),
            "-af",
            "loudnorm=print_format=json",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    return json.loads(r.stderr[r.stderr.rfind("{") : r.stderr.rfind("}") + 1])


def timeline(f):
    d = json.loads(f.read_text(encoding="utf-8"))
    configure(d)
    n = d["id"]
    sound = f.with_name("beat.flac" if n == 1 else "voice.flac")
    if hashlib.sha256(sound.read_bytes()).hexdigest() != d["audioSHA"]:
        raise ValueError("Lock the reviewed source and update its cue sheet")
    dur = seconds(sound)
    if n == 1:
        d["cuts"] = d["sections"]
        dur = d["length"]
        assert dur <= seconds(sound)
    else:
        assert (
            d["approved"]
            and len(d["cue"]) == 2 * len(d["scenes"])
            and all(len(r) == 2 for r in d["scenes"])
        )
        assert all(a < b for a, b in zip(d["cue"], d["cue"][1:])) and d["cue"][-1] < dur
        d["cuts"] = [0] + [x - 0.065 for x in d["cue"][2::2]]
        dur += 0.84
    d["frames"] = math.ceil(30 * dur)
    d["duration"] = d["frames"] / 30
    return d, sound


def soundmix(d, sound, out):
    n = round(SR * d["duration"])
    a = pcm(sound)
    x = np.zeros(n, "f")
    x[: min(len(a), n)] = a[:n] * 10 ** (
        ((-13.7 if d["id"] == 1 else -15.3) - float(meter(sound)["input_i"])) / 20
    )
    x[-4800:] *= np.linspace(1, 0, 4800)
    if d["id"] != 1:
        bed = sound.with_name("bed.flac")
        b = pcm(bed)
        b = np.resize(b, n) * 10 ** ((-32 - float(meter(bed)["input_i"])) / 20)
        b[:12000] *= np.linspace(0, 1, 12000)
        b[-40000:] *= np.linspace(1, 0, 40000)
        x += b
        fx = pcm(sound.with_name("foley.flac"))
        for t, name, vol in scene.cues(d):
            beg, end = {
                "latch": (0.12, 1.1),
                "tap": (3.9, 4.13),
                "click": (7.49, 8.5),
                "wood": (10.33, 10.66),
                "flurry": (11.89, 12.91),
            }[name]
            y = fx[round(beg * SR) : round(end * SR)].copy()
            y[:400] *= np.linspace(0, 1, 400)
            y[-800:] *= np.linspace(1, 0, 800)
            i = max(0, round(SR * (t - 0.05)))
            i = min(i, n)
            x[i : i + len(y)] += y[: n - i] * (vol / max(0.001, np.max(abs(y))))
    lim = 0.41 if d["id"] in (1, 3, 5, 6) else 0.54
    head = 0.135 if d["id"] in (1, 3, 5, 6) else 0.26
    u = np.maximum(0, abs(x) - lim)
    x = np.sign(x) * (np.minimum(abs(x), lim) + head * np.tanh(u / head))
    write(out, SR, (x * 32767).astype("int16"))


def frame(d, t, wm):
    j = max(0, bisect.bisect_right(d["cuts"], t) - 1)
    a = d["cuts"][j]
    b = (d["cuts"] + [d["duration"]])[j + 1]
    im = scene.draw(d, j, (t - a) / (b - a), t, t - a)
    if im.size != (1080, 1920):
        im = im.resize((1080, 1920), Image.Resampling.BILINEAR)
    if d["id"] != 1:
        h = int(t >= d["cue"][j * 2 + 1] - 0.05)
        captions(im, d, j, h, max(0, t - d["cue"][j * 2 + h] + 0.05))
    return stamp(im, wm)


def pilot(d, wm, out):
    nt = len(d["cuts"])
    s = Image.new("RGB", (1080, 320 * math.ceil(nt / 6)))
    for j, (a, b) in enumerate(zip(d["cuts"], d["cuts"][1:] + [d["duration"]])):
        im = frame(d, a + (b - a) * 0.72, wm)
        s.paste(im.resize((180, 320), 1), (j % 6 * 180, j // 6 * 320))
    s.save(out, quality=94)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("case", type=Path)
    p.add_argument("output", type=Path)
    p.add_argument("--pilot", action="store_true")
    p.add_argument("--watermark", default="")
    p.add_argument("--cover", type=float)
    args = p.parse_args()
    out = args.output
    out.parent.mkdir(parents=True, exist_ok=True)
    d, src = timeline(args.case)
    if args.pilot:
        return pilot(d, args.watermark, out)
    if args.cover is not None:
        return (
            frame(d, args.cover, args.watermark)
            .resize((360, 640), 1)
            .save(out, quality=94)
        )
    if out.exists():
        raise FileExistsError(out)
    audio = out.with_suffix(".mix.wav")
    soundmix(d, src, audio)
    p = subprocess.Popen(
        [
            "ffmpeg",
            "-n",
            "-loglevel",
            "error",
            "-f",
            "rawvideo",
            "-s",
            "1080x1920",
            "-r",
            "30",
            "-pix_fmt",
            "rgb24",
            "-i",
            "-",
            "-i",
            str(audio),
            "-c:v",
            "libx264",
            "-threads",
            "4",
            "-pix_fmt",
            "yuv420p",
            "-crf",
            "18",
            "-preset",
            "veryfast",
            "-c:a",
            "aac",
            "-b:a",
            "176k",
            "-movflags",
            "+faststart",
            str(out),
        ],
        stdin=subprocess.PIPE,
    )
    now = time.time()
    try:
        for k in range(d["frames"]):
            im = frame(d, k / 30, args.watermark)
            p.stdin.write(im.tobytes())
            if k % 400 == 0:
                print(k, d["frames"], round(time.time() - now, 1), flush=True)
    finally:
        p.stdin.close()
        p.wait()
    if p.returncode:
        raise RuntimeError("Encoder failed")
    print(out, d["frames"], round(time.time() - now, 1))


if __name__ == "__main__":
    main()
