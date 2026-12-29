#!/usr/bin/env python3
"""
Analyze a YouTube song (or local audio file) into 30fps vocal lip-sync & telemetry data:
- Fundamental pitch (Hz + musical note name)
- Register classification (CHEST VOICE / HEAD VOICE)
- Mouth openness (0..1), vowel viseme (MM, AA, OH, EE, OO)
- Vocal fold openness (%), subglottal air pressure (cm H2O)
- Chorus/harmony intensity
- Timed lyric syllables (from YouTube VTT captions or Whisper/JSON transcript)

Outputs:
  <out-dir>/segment.wav       (16 kHz mono WAV of the selected window)
  <out-dir>/vocal_track.json  (30fps telemetry + metadata for HyperFrames)
"""

import argparse
import json
import math
import os
import re
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, filtfilt, medfilt

NOTE_NAMES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"]


def parse_time(val: str) -> float:
    if val is None:
        return None
    s = str(val).strip()
    if ":" in s:
        parts = [float(p) for p in s.split(":")]
        if len(parts) == 2:
            return parts[0] * 60.0 + parts[1]
        if len(parts) == 3:
            return parts[0] * 3600.0 + parts[1] * 60.0 + parts[2]
    return float(s)


def fmt_mmss(sec: float) -> str:
    sec = max(0, int(round(sec)))
    return f"{sec // 60}:{sec % 60:02d}"


def hz_to_note(hz: float) -> str:
    if hz <= 20:
        return "--"
    midi = int(round(69 + 12 * math.log2(hz / 440.0)))
    name = NOTE_NAMES[midi % 12]
    octave = (midi // 12) - 1
    return f"{name}{octave}"


def run_cmd(cmd, check=True):
    res = subprocess.run(cmd, capture_output=True, text=True)
    if check and res.returncode != 0:
        raise RuntimeError(f"Command failed ({' '.join(cmd)}):\n{res.stderr.strip()}")
    return res


def download_youtube(url: str, out_dir: Path):
    out_dir.mkdir(parents=True, exist_ok=True)
    title_res = run_cmd(["yt-dlp", "--no-playlist", "--print", "%(title)s", url], check=False)
    title = (title_res.stdout.strip().splitlines()[0] if title_res.stdout.strip() else "YouTube Song")

    audio_tpl = str(out_dir / "source.%(ext)s")
    run_cmd([
        "yt-dlp",
        "--no-playlist",
        "-f", "bestaudio/best",
        "-o", audio_tpl,
        url,
    ])
    # Best-effort subtitle fetch (only primary en/th; never fail audio analysis on 429)
    run_cmd([
        "yt-dlp",
        "--no-playlist",
        "--skip-download",
        "--write-subs",
        "--sub-format", "vtt",
        "--sub-langs", "en,th",
        "-o", audio_tpl,
        url,
    ], check=False)

    audio_file = None
    vtt_files = []
    for p in sorted(out_dir.iterdir()):
        if p.name.startswith("source.") and p.suffix.lower() == ".vtt":
            vtt_files.append(p)
        elif p.name.startswith("source.") and p.suffix.lower() not in {".vtt", ".json", ".part"}:
            audio_file = p

    if not audio_file:
        raise RuntimeError("yt-dlp did not produce an audio file.")
    return audio_file, title, (vtt_files[0] if vtt_files else None)


def to_mono_wav(src_audio: Path, dst_wav: Path, sr: int = 16000, start: float = None, duration: float = None):
    cmd = ["ffmpeg", "-y"]
    if start is not None:
        cmd += ["-ss", f"{start:.3f}"]
    cmd += ["-i", str(src_audio)]
    if duration is not None:
        cmd += ["-t", f"{duration:.3f}"]
    cmd += ["-ac", "1", "-ar", str(sr), "-c:a", "pcm_s16le", str(dst_wav)]
    run_cmd(cmd)


def read_wav(wav_path: Path):
    with wave.open(str(wav_path), "rb") as wf:
        sr = wf.getframerate()
        n_frames = wf.getnframes()
        raw = wf.readframes(n_frames)
    samples = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    return samples, sr


def bandpass(x: np.ndarray, sr: int, low: float, high: float, order: int = 3):
    nyq = 0.5 * sr
    b, a = butter(order, [max(low / nyq, 1e-4), min(high / nyq, 0.999)], btype="band")
    return filtfilt(b, a, x)


def detect_best_chorus_start(samples: np.ndarray, sr: int, duration: float) -> float:
    total_dur = len(samples) / sr
    if total_dur <= duration + 2.0:
        return 0.0
    vocal = bandpass(samples, sr, 280.0, 3200.0)
    hop = sr  # 1s resolution
    sec_energy = np.array([
        float(np.sqrt(np.mean(vocal[i:i + hop] ** 2) + 1e-12))
        for i in range(0, len(vocal) - hop, hop)
    ])
    win = max(1, int(round(duration)))
    if len(sec_energy) <= win:
        return 0.0
    kernel = np.ones(win) / win
    scores = np.convolve(sec_energy, kernel, mode="valid")
    # Avoid very first 10% intro when possible
    min_idx = min(int(len(scores) * 0.15), max(0, len(scores) - 1))
    best_idx = min_idx + int(np.argmax(scores[min_idx:]))
    return float(best_idx)


def parse_vtt_words(vtt_path: Path, start_offset: float, duration: float):
    if not vtt_path or not vtt_path.exists():
        return []
    text = vtt_path.read_text(encoding="utf-8", errors="ignore")
    blocks = re.split(r"\r?\n\r?\n", text)
    cues = []
    ts_re = re.compile(r"(\d{1,2}:)?(\d{2}:\d{2}\.\d{3})\s*-->\s*(\d{1,2}:)?(\d{2}:\d{2}\.\d{3})")

    def to_sec(h_opt, ms_str):
        h = int(h_opt[:-1]) if h_opt else 0
        m, s = ms_str.split(":")
        return h * 3600.0 + int(m) * 60.0 + float(s)

    for b in blocks:
        lines = [ln.strip() for ln in b.splitlines() if ln.strip()]
        if not lines:
            continue
        m = None
        body_start = 0
        for idx, ln in enumerate(lines):
            m = ts_re.search(ln)
            if m:
                body_start = idx + 1
                break
        if not m:
            continue
        t0 = to_sec(m.group(1), m.group(2)) - start_offset
        t1 = to_sec(m.group(3), m.group(4)) - start_offset
        if t1 < 0 or t0 > duration:
            continue
        raw_text = " ".join(lines[body_start:])
        clean = re.sub(r"<[^>]+>", "", raw_text)
        clean = re.sub(r"\[[^\]]+\]", "", clean)
        clean = re.sub(r"\s+", " ", clean).strip()
        if not clean:
            continue
        words = [w for w in clean.split(" ") if w]
        if not words:
            continue
        dt = max(0.08, (t1 - t0) / len(words))
        for i, w in enumerate(words):
            wt0 = max(0.0, t0 + i * dt)
            wt1 = min(duration, t0 + (i + 1) * dt)
            if wt1 > wt0:
                cues.append((wt0, wt1, w.upper()[:14]))
    return cues


def parse_json_lyrics(json_path: Path, start_offset: float, duration: float):
    data = json.loads(json_path.read_text(encoding="utf-8"))
    cues = []
    if isinstance(data, dict) and "segments" in data:
        for seg in data["segments"]:
            words = seg.get("words") or []
            if words:
                for w in words:
                    t0 = float(w.get("start", 0)) - start_offset
                    t1 = float(w.get("end", t0 + 0.25)) - start_offset
                    txt = str(w.get("word") or w.get("text") or "").strip().upper()[:14]
                    if txt and t1 > 0 and t0 < duration:
                        cues.append((max(0.0, t0), min(duration, t1), txt))
            else:
                t0 = float(seg.get("start", 0)) - start_offset
                t1 = float(seg.get("end", t0 + 1.0)) - start_offset
                words_txt = str(seg.get("text", "")).strip().split()
                if words_txt and t1 > 0 and t0 < duration:
                    dt = max(0.1, (t1 - t0) / len(words_txt))
                    for i, w in enumerate(words_txt):
                        cues.append((max(0.0, t0 + i * dt), min(duration, t0 + (i + 1) * dt), w.upper()[:14]))
    elif isinstance(data, list):
        for item in data:
            t0 = float(item.get("start", 0)) - start_offset
            t1 = float(item.get("end", t0 + 0.3)) - start_offset
            txt = str(item.get("text") or item.get("word") or "").strip().upper()[:14]
            if txt and t1 > 0 and t0 < duration:
                cues.append((max(0.0, t0), min(duration, t1), txt))
    return cues


def estimate_pitch_hz(frame: np.ndarray, sr: int, fmin: float = 95.0, fmax: float = 880.0) -> float:
    rms = float(np.sqrt(np.mean(frame ** 2) + 1e-12))
    if rms < 0.012:
        return 0.0
    win = frame * np.hanning(len(frame))
    win = win - np.mean(win)
    corr = np.correlate(win, win, mode="full")[len(win) - 1:]
    if corr[0] <= 1e-9:
        return 0.0
    corr = corr / corr[0]
    min_lag = max(1, int(sr / fmax))
    max_lag = min(len(corr) - 2, int(sr / fmin))
    if max_lag <= min_lag:
        return 0.0
    seg = corr[min_lag:max_lag]
    peak_rel = int(np.argmax(seg))
    peak_val = float(seg[peak_rel])
    if peak_val < 0.28:
        return 0.0
    lag = min_lag + peak_rel
    # Parabolic refinement
    if 0 < lag < len(corr) - 1:
        y0, y1, y2 = corr[lag - 1], corr[lag], corr[lag + 1]
        denom = (y0 - 2 * y1 + y2)
        if abs(denom) > 1e-9:
            lag = lag + 0.5 * (y0 - y2) / denom
    return float(sr / max(lag, 1.0))


def classify_viseme(openness: float, centroid_hz: float, syllable: str) -> str:
    if openness < 0.14:
        return "MM"
    if syllable:
        s = syllable.upper()
        if any(ch in s for ch in ("O", "U", "W", "โ", "อ", "ู", "ุ")):
            return "OO" if any(ch in s for ch in ("U", "W", "ู", "ุ")) else "OH"
        if any(ch in s for ch in ("E", "I", "Y", "ี", "ิ", "เ", "แ")):
            return "EE"
        if any(ch in s for ch in ("A", "า", "ั", "ะ")):
            return "AA"
    if centroid_hz > 1750:
        return "EE"
    if centroid_hz > 1150:
        return "AA"
    if centroid_hz > 720:
        return "OH"
    return "OO"


def analyze_segment(wav_path: Path, fps: int, duration: float, cues):
    samples, sr = read_wav(wav_path)
    vocal = bandpass(samples, sr, 240.0, 3400.0)
    full_rms_max = float(np.percentile(np.abs(vocal), 98) + 1e-6)

    n_frames = int(round(duration * fps))
    win_len = int(sr * 0.055)  # 55 ms analysis window
    freqs = np.fft.rfftfreq(win_len, d=1.0 / sr)

    raw_pitch = np.zeros(n_frames, dtype=np.float32)
    raw_open = np.zeros(n_frames, dtype=np.float32)
    raw_cent = np.zeros(n_frames, dtype=np.float32)
    raw_full = np.zeros(n_frames, dtype=np.float32)

    for i in range(n_frames):
        t = i / fps
        center = int(t * sr)
        a = max(0, center - win_len // 2)
        b = a + win_len
        if b > len(vocal):
            b = len(vocal)
            a = max(0, b - win_len)
        seg_v = vocal[a:b]
        seg_f = samples[a:b]
        if len(seg_v) < win_len:
            seg_v = np.pad(seg_v, (0, win_len - len(seg_v)))
            seg_f = np.pad(seg_f, (0, win_len - len(seg_f)))

        rms_v = float(np.sqrt(np.mean(seg_v ** 2) + 1e-12))
        rms_f = float(np.sqrt(np.mean(seg_f ** 2) + 1e-12))
        raw_open[i] = min(1.0, (rms_v / full_rms_max) * 1.45)
        raw_full[i] = rms_f
        raw_pitch[i] = estimate_pitch_hz(seg_v, sr)

        spec = np.abs(np.fft.rfft(seg_v * np.hanning(win_len))) + 1e-9
        raw_cent[i] = float(np.sum(freqs * spec) / np.sum(spec))

    # Smooth pitch & openness to eliminate jitter
    smooth_pitch = medfilt(raw_pitch, kernel_size=5)
    # Fill short pitch dropouts while singing
    last_valid = 261.6
    for i in range(n_frames):
        if smooth_pitch[i] > 60:
            last_valid = float(smooth_pitch[i])
        elif raw_open[i] > 0.22:
            smooth_pitch[i] = last_valid

    # 3-frame moving average for smooth jaw motion
    smooth_open = np.convolve(raw_open, np.array([0.25, 0.5, 0.25]), mode="same")
    chorus_thresh = float(np.percentile(raw_full, 65))

    frames = []
    cue_idx = 0
    for i in range(n_frames):
        t = round(i / fps, 3)
        op = float(np.clip(smooth_open[i], 0.0, 1.0))
        hz = float(smooth_pitch[i]) if op > 0.14 else 0.0
        note = hz_to_note(hz) if hz > 0 else "--"
        # Register: Head voice above ~370 Hz or bright high centroid
        register = "HEAD VOICE" if (hz >= 370.0 or (hz >= 310.0 and raw_cent[i] > 1550)) else "CHEST VOICE"
        air_p = round(4.2 + op * 6.4 + (0.9 if register == "HEAD VOICE" else 0.0), 1)
        vf_open = int(round(np.clip(18 + op * 82, 15, 100)))

        # Active lyric syllable
        syl = ""
        while cue_idx < len(cues) and cues[cue_idx][1] < t:
            cue_idx += 1
        if cue_idx < len(cues) and cues[cue_idx][0] <= t <= cues[cue_idx][1]:
            syl = cues[cue_idx][2]

        viseme = classify_viseme(op, float(raw_cent[i]), syl)
        chorus = 1 if raw_full[i] >= chorus_thresh and op > 0.28 else 0

        frames.append({
            "t": t,
            "hz": int(round(hz)),
            "note": note,
            "reg": "H" if register == "HEAD VOICE" else "C",
            "op": round(op, 3),
            "air": air_p,
            "vf": vf_open,
            "v": viseme,
            "s": syl,
            "ch": chorus,
        })
    return frames


def main():
    ap = argparse.ArgumentParser(description="Extract 30fps vocal lip-sync telemetry from a YouTube song")
    ap.add_argument("--url", help="YouTube song URL")
    ap.add_argument("--audio", help="Local audio file (alternative to --url)")
    ap.add_argument("--title", help="Optional song title override")
    ap.add_argument("--start", help="Start time in seconds or MM:SS (auto-detects chorus if omitted)")
    ap.add_argument("--duration", type=float, default=25.0, help="Clip duration in seconds (10-60, default 25)")
    ap.add_argument("--fps", type=int, default=30, help="Frames per second (default 30)")
    ap.add_argument("--lyrics", help="Optional path to .vtt or Whisper .json lyrics")
    ap.add_argument("--out-dir", required=True, help="Output directory")
    args = ap.parse_args()

    if not args.url and not args.audio:
        ap.error("Provide --url or --audio")

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    duration = max(10.0, min(60.0, float(args.duration)))

    vtt_path = None
    if args.url:
        src_audio, yt_title, vtt_path = download_youtube(args.url, out_dir)
        title = args.title or yt_title
    else:
        src_audio = Path(args.audio)
        title = args.title or src_audio.stem

    full_wav = out_dir / "full_16k.wav"
    to_mono_wav(src_audio, full_wav, sr=16000)
    full_samples, sr = read_wav(full_wav)
    total_dur = len(full_samples) / sr

    if args.start is not None:
        start_sec = max(0.0, min(parse_time(args.start), max(0.0, total_dur - 5.0)))
    else:
        start_sec = detect_best_chorus_start(full_samples, sr, duration)

    actual_dur = min(duration, max(1.0, total_dur - start_sec))
    seg_wav = out_dir / "segment.wav"
    to_mono_wav(full_wav, seg_wav, sr=16000, start=start_sec, duration=actual_dur)

    cues = []
    if args.lyrics:
        lp = Path(args.lyrics)
        if lp.suffix.lower() == ".vtt":
            cues = parse_vtt_words(lp, start_sec, actual_dur)
        elif lp.suffix.lower() == ".json":
            cues = parse_json_lyrics(lp, 0.0, actual_dur)
    elif vtt_path:
        cues = parse_vtt_words(vtt_path, start_sec, actual_dur)

    frames = analyze_segment(seg_wav, args.fps, actual_dur, cues)

    payload = {
        "title": title,
        "url": args.url or "",
        "fps": args.fps,
        "duration": round(actual_dur, 2),
        "startSec": round(start_sec, 2),
        "endSec": round(start_sec + actual_dur, 2),
        "syncLabel": f"{fmt_mmss(start_sec)} - {fmt_mmss(start_sec + actual_dur)}",
        "hasLyrics": bool(cues),
        "frames": frames,
    }
    out_json = out_dir / "vocal_track.json"
    out_json.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")

    # Remove bulky full wav after extracting segment
    try:
        full_wav.unlink()
    except OSError:
        pass

    print(json.dumps({
        "ok": True,
        "title": title,
        "syncLabel": payload["syncLabel"],
        "duration": payload["duration"],
        "frames": len(frames),
        "hasLyrics": payload["hasLyrics"],
        "vocalTrack": str(out_json),
        "segmentWav": str(seg_wav),
    }, ensure_ascii=False))


if __name__ == "__main__":
    main()
