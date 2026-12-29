import sys, subprocess, math, json, numpy as np, cv2
from pathlib import Path
from render import timeline, meter, pcm, SR
from scipy.signal import correlate


def check(case, f):
    d, a = timeline(case)
    probe = json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_streams", "-of", "json", str(f)]
        )
    )
    sv, sa = probe["streams"][:2]
    assert (
        sv["width"],
        sv["height"],
        sv["avg_frame_rate"],
        sa["sample_rate"],
        sa["codec_name"],
    ) == (1080, 1920, "30/1", "48000", "aac")
    assert (
        abs(float(sa["duration"]) - float(sv["duration"])) < 0.046
        and int(sv["nb_frames"]) == d["frames"]
    )
    stats = meter(f)
    orig = pcm(a)
    track = pcm(f)
    onset = []
    for b in d["cue"] if d["id"] != 1 else [row[0] for row in d["events"]]:
        x1 = round(b * SR)
        x2 = round((b + 1.12) * SR)
        x = orig[x1:x2]
        lead = min(x1, 1920)
        y = track[x1 - lead : x2 + 1920]
        corr = correlate(y, x, mode="valid", method="fft")
        offset = int(np.argmax(corr))
        norm = float(
            corr[offset]
            / (np.linalg.norm(x) * np.linalg.norm(y[offset : offset + len(x)]) + 1e-10)
        )
        onset.append((round(b, 3), round((offset - lead) / 48, 3), round(norm, 4)))
    peak = float(stats["input_tp"])
    lufs = float(stats["input_i"])
    cuts = [math.ceil(30 * t) for t in d["cuts"][1:]]
    result = subprocess.run(
        [
            sys.executable,
            str(Path(__file__).with_name("verify_flicker.py")),
            str(f),
            "--cuts",
            ",".join(map(str, cuts)),
        ],
        capture_output=True,
        text=True,
    )
    out = dict(
        frames=d["frames"],
        duration=round(d["duration"], 3),
        peak=peak,
        lufs=lufs,
        delay=max(abs(i[1]) for i in onset),
        minMatch=min(i[-1] for i in onset),
        cuts=cuts,
        flicker=result.stdout + result.stderr,
        rows=onset,
    )
    print(f, {k: v for k, v in out.items() if k not in ("cuts", "rows")}, flush=True)
    f.with_suffix(".check.json").write_text(
        json.dumps(out, ensure_ascii=False, indent=2)
    )
    assert (
        not result.returncode
        and out["minMatch"] > 0.68
        and out["delay"] <= 15
        and peak <= -0.7
        and -17.5 < lufs < -13
    )


if __name__ == "__main__":
    check(Path(sys.argv[1]), Path(sys.argv[2]))
