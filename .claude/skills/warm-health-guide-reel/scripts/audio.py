import json
import math
import pathlib
import subprocess
import sys
import wave
import numpy as np

FPS = 30
SR = 24000


def get_duration(wav_path: pathlib.Path) -> float:
    return float(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(wav_path)]
        )
    )


def get_cuts(d: pathlib.Path, dur: float, acts: list[str]) -> list[float]:
    proof_path = d / "proof.json"
    if proof_path.exists():
        proof = json.loads(proof_path.read_text(encoding="utf-8"))
        starts = proof.get("starts")
        if isinstance(starts, list) and len(starts) == 6:
            ts = [float(x) for x in starts]
            ts[0] = 0.0
            if all(ts[k] < ts[k + 1] - 1.5 for k in range(5)) and ts[-1] < dur - 2.0:
                return ts + [round(dur, 3)]
    lens = [len(a) for a in acts]
    tot = sum(lens)
    acc = 0
    ts = [0.0]
    for L in lens[:-1]:
        acc += L
        ts.append(round(dur * acc / tot, 2))
    return ts + [round(dur, 3)]


def extract_smooth_envelope(wav_path: pathlib.Path, dur: float) -> list[float]:
    with wave.open(str(wav_path), "rb") as w:
        sr = w.getframerate()
        nch = w.getnchannels()
        raw = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32)
        if nch > 1:
            raw = raw.reshape(-1, nch).mean(axis=1)
    raw /= 32768.0
    total_frames = math.ceil(dur * FPS)
    spf = max(1, int(sr / FPS))
    vals = np.zeros(total_frames, dtype=np.float32)
    for k in range(total_frames):
        seg = raw[k * spf : (k + 1) * spf]
        rms = float(np.sqrt(np.mean(seg * seg))) if len(seg) else 0.0
        vals[k] = min(1.0, max(0.0, (rms - 0.012) / 0.105))
    # 5-frame Gaussian-like smoothing for buttery mouth & glow motion
    kernel = np.array([0.1, 0.2, 0.4, 0.2, 0.1], dtype=np.float32)
    smooth = np.convolve(vals, kernel, mode="same")
    return [round(float(x), 3) for x in smooth]


def make_warm_ambient_bgm(ep_id: int, dur: float, out_wav: pathlib.Path) -> None:
    """Ultra-gentle warm felt-piano & soft pad bed with ZERO jarring SFX."""
    n_tot = int(math.ceil(dur * SR)) + SR // 4
    v = np.zeros(n_tot, dtype=np.float64)

    # Warm major7 / add9 chord progressions (gentle acoustic/lofi wellness feel)
    chords_sets = [
        [(261.63, 329.63, 392.00, 493.88), (220.00, 261.63, 329.63, 392.00), (174.61, 220.00, 261.63, 329.63), (196.00, 246.94, 293.66, 392.00)],
        [(293.66, 369.99, 440.00, 554.37), (246.94, 293.66, 369.99, 440.00), (196.00, 246.94, 293.66, 369.99), (220.00, 277.18, 329.63, 440.00)],
        [(233.08, 293.66, 349.23, 440.00), (196.00, 233.08, 293.66, 349.23), (155.56, 196.00, 233.08, 293.66), (174.61, 220.00, 261.63, 349.23)],
        [(261.63, 329.63, 392.00, 440.00), (174.61, 220.00, 261.63, 329.63), (220.00, 261.63, 329.63, 392.00), (196.00, 246.94, 293.66, 349.23)],
        [(246.94, 311.13, 369.99, 466.16), (207.65, 246.94, 311.13, 369.99), (164.81, 207.65, 246.94, 311.13), (185.00, 233.08, 277.18, 369.99)],
    ]
    prog = chords_sets[(ep_id - 1) % len(chords_sets)]

    def warm_note(t: float, freq: float, length: float, amp: float):
        k = int(t * SR)
        n = int(length * SR)
        if k >= len(v) or n <= 0:
            return
        n = min(n, len(v) - k)
        x = np.arange(n, dtype=np.float64) / SR
        att = 1.0 - np.exp(-x / 0.08)
        dec = np.exp(-2.8 * x / max(0.3, length))
        # Mellow felt-piano harmonic profile (mostly fundamental + gentle 2nd harmonic)
        sig = np.sin(2.0 * math.pi * freq * x) + 0.10 * np.sin(4.0 * math.pi * freq * x)
        v[k : k + n] += amp * att * dec * sig

    def soft_pad(t: float, freqs: tuple, length: float, amp: float):
        k = int(t * SR)
        n = int(length * SR)
        if k >= len(v) or n <= 0:
            return
        n = min(n, len(v) - k)
        x = np.arange(n, dtype=np.float64) / SR
        env = np.sin(math.pi * x / max(0.2, length)) ** 1.4
        s = np.zeros(n, dtype=np.float64)
        for f in freqs:
            s += np.sin(2.0 * math.pi * f * x)
        v[k : k + n] += amp * env * (s / len(freqs))

    bar = 3.2
    idx = 0
    t = 0.0
    while t < dur - 0.4:
        ch = prog[idx % 4]
        soft_pad(t, ch, min(bar + 0.8, dur - t), 0.065)
        # Gentle unhurried felt-piano arpeggio (no sharp attacks, no SFX)
        warm_note(t + 0.05, ch[0] * 0.5, 2.6, 0.048)
        warm_note(t + 0.80, ch[1], 1.8, 0.030)
        warm_note(t + 1.60, ch[2], 1.8, 0.028)
        warm_note(t + 2.40, ch[3], 1.6, 0.024)
        t += bar
        idx += 1

    # Soft fade in (0.5s) and fade out (1.0s)
    fi = min(len(v), int(0.5 * SR))
    fo = min(len(v), int(1.0 * SR))
    v[:fi] *= np.linspace(0.0, 1.0, fi)
    v[-fo:] *= np.linspace(1.0, 0.0, fo)
    v = np.clip(v, -0.9, 0.9)
    with wave.open(str(out_wav), "wb") as w:
        w.setparams((1, 2, SR, 0, "NONE", ""))
        w.writeframes((v * 32767.0).astype("<i2").tobytes())


def main(ep_id: int) -> None:
    eps = {e["id"]: e for e in json.loads(pathlib.Path("episodes.json").read_text(encoding="utf-8"))}
    ep = eps[ep_id]
    d = pathlib.Path(f"{ep_id:02d}")
    voice = d / "voice.wav"
    dur = get_duration(voice)
    cuts = get_cuts(d, dur, ep["acts"])
    env = extract_smooth_envelope(voice, dur)
    make_warm_ambient_bgm(ep_id, dur, d / "bg.wav")

    plan = {
        **ep,
        "duration": round(dur, 3),
        "fps": FPS,
        "cuts": cuts,
        "env": env,
    }
    (d / "plan.json").write_text(json.dumps(plan, ensure_ascii=False), encoding="utf-8")
    print(f"PLAN {ep_id:02d} ({ep['slug']}) dur={dur:.2f}s cuts={[round(x,1) for x in cuts[:-1]]}", flush=True)


if __name__ == "__main__":
    targets = [int(x) for x in sys.argv[1:]] if len(sys.argv) > 1 else list(range(1, 21))
    for idx in targets:
        main(idx)
