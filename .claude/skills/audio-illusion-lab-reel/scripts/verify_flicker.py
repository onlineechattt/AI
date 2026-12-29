#!/usr/bin/env python3
"""Zero-Flicker Frame-Diff Verifier for rendered 30fps Reels."""
import json
import pathlib
import subprocess
import sys
import numpy as np


def verify_mp4(mp4: pathlib.Path, cuts: list[float] | None = None, width: int = 180, height: int = 320, fps: int = 30):
    raw = subprocess.check_output(
        [
            "ffmpeg", "-loglevel", "error", "-i", str(mp4),
            "-vf", f"scale={width}:{height}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-",
        ]
    )
    frame_bytes = width * height * 3
    n_frames = len(raw) // frame_bytes
    arr = np.frombuffer(raw[: n_frames * frame_bytes], dtype=np.uint8).reshape(n_frames, height, width, 3).astype(np.float32)
    diffs = np.mean(np.abs(np.diff(arr, axis=0)), axis=(1, 2, 3))

    # Ignore +/- 0.55s windows around intentional scene transitions
    trans_frames = set()
    if cuts:
        for ct in cuts[1:-1]:
            cf = int(round(ct * fps))
            for k in range(max(0, cf - 18), min(len(diffs), cf + 18)):
                trans_frames.add(k)

    # Spike = sudden jump > 16 mean pixel delta outside transitions
    spikes = [int(i) for i, d in enumerate(diffs) if d > 16.0 and i not in trans_frames]
    # Flicker pair = rapid back-and-forth jump (A -> B -> A) within 2 frames
    flicker_pairs = []
    for i in range(1, len(diffs) - 1):
        if i in trans_frames:
            continue
        if diffs[i] > 11.0 and diffs[i - 1] > 11.0:
            back_diff = float(np.mean(np.abs(arr[i + 1] - arr[i - 1])))
            if back_diff < diffs[i] * 0.45:
                flicker_pairs.append(int(i))

    res = {
        "mp4": str(mp4.name),
        "frames": int(n_frames),
        "mean_diff": round(float(np.mean(diffs)), 3),
        "max_non_trans_diff": round(float(max([d for i, d in enumerate(diffs) if i not in trans_frames] or [0.0])), 3),
        "non_transition_spikes": len(spikes),
        "flicker_pairs": len(flicker_pairs),
        "pass": len(flicker_pairs) == 0 and len(spikes) == 0,
    }
    print(json.dumps(res, ensure_ascii=False))
    return res


if __name__ == "__main__":
    mp4 = pathlib.Path(sys.argv[1])
    cuts = None
    if len(sys.argv) > 2 and pathlib.Path(sys.argv[2]).exists():
        plan = json.loads(pathlib.Path(sys.argv[2]).read_text(encoding="utf-8"))
        cuts = plan.get("cuts")
    r = verify_mp4(mp4, cuts)
    sys.exit(0 if r["pass"] else 1)
