"""Package a fresh, reviewed take without trimming, time stretching or automatic approval."""

from pathlib import Path
import argparse, hashlib, json, shutil, subprocess

p = argparse.ArgumentParser()
p.add_argument("story", type=Path)
p.add_argument("take", type=Path)
p.add_argument("onsets", type=Path)
p.add_argument("directory", type=Path)
p.add_argument("--reviewed", action="store_true", required=True)
a = p.parse_args()
d = json.loads(a.story.read_text(encoding="utf-8"))
c = json.loads(a.onsets.read_text(encoding="utf-8"))
length = float(
    subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-of",
            "csv=p=0",
            "-show_entries",
            "format=duration",
            str(a.take),
        ]
    )
)
if (
    len(c) != 2 * len(d["scenes"])
    or len(d["labels"]) != len(d["scenes"])
    or any(len(r) != 2 for r in d["scenes"])
    or not 0 <= c[0] < c[-1] < length
    or any(v <= u for u, v in zip(c, c[1:]))
):
    p.error("Supply a pair of actual rising onsets per scene, in seconds.")
a.directory.mkdir(parents=True)
out = a.directory / "voice.flac"
subprocess.run(
    ["ffmpeg", "-n", "-v", "error", "-i", str(a.take), "-sample_fmt", "s16", str(out)],
    check=True,
)
for f in ("foley.flac", "bed.flac"):
    shutil.copyfile(
        Path(__file__).resolve().parents[1] / "examples" / f, a.directory / f
    )
d.update(cue=c, approved=True, audioSHA=hashlib.sha256(out.read_bytes()).hexdigest())
(a.directory / "episode.json").write_text(
    json.dumps(d, ensure_ascii=False, indent=2), encoding="utf-8"
)
