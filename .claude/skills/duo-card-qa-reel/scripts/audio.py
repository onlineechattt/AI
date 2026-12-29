#!/usr/bin/env python3
"""Real Royalty-Free CC0/CC-BY BGM + Organic Foley SFX Audio Mixer & Sync Plan Builder.

Replaces repetitive synthetic AI bleeps with real human-recorded CC0/CC-BY BGM tracks
and real organic Foley SFX, cleanly ducked under -15 LUFS Gemini TTS speech, plus:
- Exact per-scene & per-caption synced timestamp planning (plan.json)
- FluidSynth Salamander Grand + multi-part vocal harmony track for wireframe-chorus-reel
- Real 16-bit multi-channel chiptune track for pixel-timelapse-science-reel (if MP3 absent)
"""
import json
import math
import os
import pathlib
import subprocess
import sys
import wave
import numpy as np

FPS = 30
SR = 24000
ROOT_BATCH = pathlib.Path(__file__).resolve().parent.parent


def read_wav_mono(path: pathlib.Path, sr: int = SR) -> np.ndarray:
    tmp = path.with_suffix(".tmp24.wav")
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(path), "-ac", "1", "-ar", str(sr), str(tmp)],
        check=True,
    )
    with wave.open(str(tmp), "rb") as w:
        raw = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    tmp.unlink(missing_ok=True)
    return raw


def write_wav_mono(path: pathlib.Path, samples: np.ndarray, sr: int = SR):
    arr = np.clip(samples, -0.96, 0.96)
    with wave.open(str(path), "wb") as w:
        w.setparams((1, 2, sr, 0, "NONE", ""))
        w.writeframes((arr * 32767.0).astype("<i2").tobytes())


def extract_smooth_envelope(samples: np.ndarray, dur: float) -> list[float]:
    total_frames = math.ceil(dur * FPS)
    spf = max(1, int(SR / FPS))
    vals = np.zeros(total_frames, dtype=np.float32)
    for k in range(total_frames):
        seg = samples[k * spf : (k + 1) * spf]
        rms = float(np.sqrt(np.mean(seg * seg))) if len(seg) else 0.0
        vals[k] = min(1.0, max(0.0, (rms - 0.010) / 0.105))
    kernel = np.array([0.1, 0.2, 0.4, 0.2, 0.1], dtype=np.float32)
    smooth = np.convolve(vals, kernel, mode="same")
    return [round(float(x), 3) for x in smooth]


def build_caption_timings(scenes: list[dict], cuts: list[float], voice_samples: np.ndarray | None) -> list[list[dict]]:
    """Compute exact per-caption start/end windows aligned to speech activity inside each scene."""
    all_caps = []
    for i, sc in enumerate(scenes):
        t0, t1 = cuts[i], cuts[i + 1]
        caps = sc.get("captions") or []
        if not caps:
            all_caps.append([])
            continue
        # Detect active speech window inside [t0, t1] so captions never linger over trailing silence
        s0, s1 = t0, t1
        if voice_samples is not None and len(voice_samples) > 0:
            a = max(0, int(t0 * SR))
            b = min(len(voice_samples), int(t1 * SR))
            seg = voice_samples[a:b]
            active = np.where(np.abs(seg) > 0.015)[0]
            if len(active) > int(SR * 0.25):
                s0 = t0 + max(0.0, active[0] / SR - 0.04)
                s1 = min(t1, t0 + active[-1] / SR + 0.12)
        span = max(0.3, s1 - s0)
        weights = [max(4, len(c.get("text", "") if isinstance(c, dict) else str(c))) for c in caps]
        tot_w = sum(weights)
        cur = s0
        items = []
        for idx, c in enumerate(caps):
            w = weights[idx]
            dur_c = span * (w / tot_w)
            txt = c["text"] if isinstance(c, dict) else str(c)
            hl = c.get("highlight", "") if isinstance(c, dict) else ""
            items.append({
                "text": txt,
                "highlight": hl,
                "start": round(cur, 3),
                "end": round(cur + dur_c, 3),
            })
            cur += dur_c
        all_caps.append(items)
    return all_caps


def make_harmony_chorus_track(dur: float, out_wav: pathlib.Path, chords: list[dict]):
    """Original lush Yamaha C5 Salamander Grand Piano (FluidSynth) + airy vocal-pad harmony for wireframe-chorus-reel."""
    n_tot = int(math.ceil(dur * SR))
    out = np.zeros(n_tot, dtype=np.float64)

    # Render genuine Yamaha C5 Concert Grand Piano chords via FluidSynth if soundfont is present!
    sf2_candidates = list(pathlib.Path.cwd().glob("assets/soundfonts/**/*.sf2")) + list(
        ROOT_BATCH.parent.parent.glob("assets/soundfonts/**/*.sf2")
    )
    if sf2_candidates:
        try:
            # Write minimal Standard MIDI File (Type 0, 480 TPQ, 120 BPM => 960 ticks/sec)
            tpq = 480
            ticks_per_sec = 960.0
            events = []
            for ch in chords:
                t0 = int(round(float(ch["start"]) * ticks_per_sec))
                t1 = int(round((float(ch["end"]) - 0.08) * ticks_per_sec))
                # Gentle strummed arpeggio + warm sustained chord
                for idx_n, m in enumerate(ch["midi"]):
                    on_t = t0 + idx_n * 36
                    events.append((on_t, bytes([0x90, m, 88 if idx_n > 0 else 96])))
                    events.append((t1, bytes([0x80, m, 0])))
                # Rhythmic mid-bar pulse chord
                mid_t = int(round((float(ch["start"]) + 2.0) * ticks_per_sec))
                if mid_t < t1 - 200:
                    for idx_n, m in enumerate(ch["midi"][1:]):
                        events.append((mid_t + idx_n * 24, bytes([0x90, m, 70])))
                        events.append((t1, bytes([0x80, m, 0])))
            events.sort(key=lambda e: e[0])

            def varlen(v):
                out_b = [v & 0x7F]
                v >>= 7
                while v:
                    out_b.append((v & 0x7F) | 0x80)
                    v >>= 7
                return bytes(reversed(out_b))

            trk = bytearray()
            # Tempo 120 BPM = 500000 us/quarter
            trk += b"\x00\xFF\x51\x03\x07\xA1\x20"
            last_t = 0
            for tick, data in events:
                dt = max(0, tick - last_t)
                trk += varlen(dt) + data
                last_t = tick
            trk += b"\x00\xFF\x2F\x00"
            hdr = b"MThd\x00\x00\x00\x06\x00\x00\x00\x01" + tpq.to_bytes(2, "big")
            smf = hdr + b"MTrk" + len(trk).to_bytes(4, "big") + bytes(trk)
            mid_p = out_wav.with_suffix(".mid")
            fs_wav = out_wav.with_suffix(".fs.wav")
            mid_p.write_bytes(smf)
            subprocess.run(
                ["fluidsynth", "-ni", "-g", "0.9", "-r", str(SR), "-F", str(fs_wav), str(sf2_candidates[0]), str(mid_p)],
                check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            )
            piano = read_wav_mono(fs_wav, SR).astype(np.float64)
            mid_p.unlink(missing_ok=True)
            fs_wav.unlink(missing_ok=True)
            m_len = min(n_tot, len(piano))
            out[:m_len] += piano[:m_len] * 0.92
        except Exception as e:
            print("FluidSynth fallback:", e, flush=True)

    # Layer airy smooth lush shimmer-choir overtones + soft warm kick/snap groove
    def soft_shimmer_pad(t0: float, length: float, midi_note: int, amp: float):
        k = int(t0 * SR)
        n = min(int(length * SR), n_tot - k)
        if k < 0 or n <= 0:
            return
        f0 = 440.0 * (2.0 ** ((midi_note - 69) / 12.0))
        x = np.arange(n, dtype=np.float64) / SR
        sig = (
            0.70 * np.sin(2.0 * math.pi * f0 * x)
            + 0.22 * np.sin(2.0 * math.pi * (f0 * 2.002) * x)
            + 0.08 * np.sin(2.0 * math.pi * (f0 * 2.998) * x)
        )
        env = (1.0 - np.exp(-x / 0.18)) * np.clip((length - x) / 0.22, 0.0, 1.0)
        out[k : k + n] += amp * env * sig

    def soft_kick(t0: float, amp: float = 0.16):
        k = int(t0 * SR)
        n = min(int(0.16 * SR), n_tot - k)
        if k < 0 or n <= 0:
            return
        x = np.arange(n, dtype=np.float64) / SR
        f = 118.0 * np.exp(-28.0 * x) + 46.0
        ph = 2.0 * math.pi * np.cumsum(f) / SR
        out[k : k + n] += amp * np.exp(-18.0 * x) * np.sin(ph)

    for ch in chords:
        t0, t1 = float(ch["start"]), float(ch["end"])
        length = max(0.3, t1 - t0)
        for mn in ch["midi"]:
            soft_shimmer_pad(t0, length, mn, 0.042)
        b = t0
        while b < t1 - 0.15:
            soft_kick(b, 0.15)
            b += 1.0

    raw_out = out_wav.with_suffix(".raw_h.wav")
    out = out / (np.max(np.abs(out)) + 1e-6) * 0.85
    write_wav_mono(raw_out, out.astype(np.float32))
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw_out), "-af", "loudnorm=I=-14.5:TP=-1.0:LRA=9", "-ar", "44100", "-ac", "2", str(out_wav)],
        check=True,
    )
    raw_out.unlink(missing_ok=True)


def make_retro_16bit_bgm(dur: float, cuts: list[float], out_wav: pathlib.Path):
    """Authentic 16-bit SNES/GBA multi-channel pulse+triangle+arpeggio+drum science soundtrack + retro SFX."""
    n_tot = int(math.ceil(dur * SR))
    out = np.zeros(n_tot, dtype=np.float64)
    rng = np.random.default_rng(1600)

    def sq_note(t0: float, length: float, midi: int, amp: float, duty: float = 0.25):
        k = int(t0 * SR)
        n = min(int(length * SR), n_tot - k)
        if k < 0 or n <= 0:
            return
        f = 440.0 * (2.0 ** ((midi - 69) / 12.0))
        x = np.arange(n, dtype=np.float64) / SR
        ph = (f * x) % 1.0
        w = np.where(ph < duty, 1.0, -1.0)
        env = np.minimum(1.0, x / 0.008) * np.exp(-3.2 * x / max(0.12, length))
        out[k : k + n] += amp * env * w

    def tri_bass(t0: float, length: float, midi: int, amp: float):
        k = int(t0 * SR)
        n = min(int(length * SR), n_tot - k)
        if k < 0 or n <= 0:
            return
        f = 440.0 * (2.0 ** ((midi - 69) / 12.0))
        x = np.arange(n, dtype=np.float64) / SR
        ph = (f * x) % 1.0
        w = 4.0 * np.abs(ph - 0.5) - 1.0
        env = np.minimum(1.0, x / 0.006) * np.minimum(1.0, (length - x) / 0.02)
        out[k : k + n] += amp * env * w

    def chip_hat(t0: float, amp: float = 0.055):
        k = int(t0 * SR)
        n = min(int(0.045 * SR), n_tot - k)
        if k < 0 or n <= 0:
            return
        x = np.arange(n, dtype=np.float64) / SR
        nz = np.sign(rng.standard_normal(n))
        out[k : k + n] += amp * np.exp(-55.0 * x) * nz

    def chip_blip(t0: float, f1: float = 420.0, f2: float = 980.0, amp: float = 0.14):
        k = int(t0 * SR)
        n = min(int(0.14 * SR), n_tot - k)
        if k < 0 or n <= 0:
            return
        x = np.arange(n, dtype=np.float64) / SR
        f = f1 + (f2 - f1) * (x / 0.14)
        ph = (np.cumsum(f) / SR) % 1.0
        out[k : k + n] += amp * np.exp(-12.0 * x) * np.where(ph < 0.5, 1.0, -1.0)

    # 132 BPM upbeat retro-science progression (C - G - Am - F - Dm - G - Em - Am)
    step = 60.0 / 132.0 / 2.0  # 8th note
    chords = [
        (48, [60, 64, 67, 72]),
        (43, [59, 62, 67, 71]),
        (45, [60, 64, 69, 72]),
        (41, [60, 65, 69, 72]),
        (50, [62, 65, 69, 74]),
        (43, [59, 62, 67, 71]),
        (40, [59, 64, 67, 71]),
        (45, [60, 64, 69, 76]),
    ]
    mel = [72, 76, 79, 76, 74, 71, 67, 71, 72, 76, 81, 79, 77, 76, 74, 72]
    idx = 0
    t = 0.0
    while t < dur - 0.15:
        bar = (idx // 8) % len(chords)
        beat = idx % 8
        bass_m, arp = chords[bar]
        if beat % 2 == 0:
            tri_bass(t, step * 1.85, bass_m + (12 if beat == 6 else 0), 0.15)
        sq_note(t, step * 0.85, arp[beat % len(arp)], 0.062, duty=0.25)
        if beat % 2 == 0:
            sq_note(t, step * 1.4, mel[(bar * 2 + beat // 2) % len(mel)], 0.075, duty=0.5)
        if beat % 2 == 1:
            chip_hat(t, 0.048)
        t += step
        idx += 1

    for i, ct in enumerate(cuts[1:-1], start=1):
        chip_blip(max(0.0, ct - 0.02), 380 + i * 65, 880 + i * 95, 0.14)

    out = out / (np.max(np.abs(out)) + 1e-6) * 0.65
    write_wav_mono(out_wav, out.astype(np.float32))


def mix_audio(ep_dir: pathlib.Path, ep: dict, cuts: list[float], dur: float) -> pathlib.Path:
    """Build final mixed WAV (Speech -15 LUFS + Real CC BGM ducked + Real Organic Foley SFX)."""
    n_tot = int(math.ceil(dur * SR))
    mode = ep.get("voiceMode", "single")
    out_mix = ep_dir / "mix.wav"

    # Special standalone music/SFX modes
    if ep.get("specialAudio") == "harmony_chorus":
        make_harmony_chorus_track(dur, out_mix, ep["chords"])
        return out_mix

    if ep.get("specialAudio") == "pixel_chiptune" and mode == "none":
        bgm_file = ROOT_BATCH / "bgm" / "chiptune_16bit.mp3"
        if bgm_file.exists() and bgm_file.stat().st_size > 20000:
            bgm = read_wav_mono(bgm_file)
            if len(bgm) < n_tot:
                bgm = np.tile(bgm, int(math.ceil(n_tot / len(bgm))))
            bgm = bgm[:n_tot].astype(np.float64) * 0.45
            write_wav_mono(out_mix, bgm.astype(np.float32))
        else:
            make_retro_16bit_bgm(dur, cuts, out_mix)
        return out_mix

    # Load voice track
    voice_wav = ep_dir / "voice.wav"
    voice = read_wav_mono(voice_wav)
    if len(voice) < n_tot:
        voice = np.pad(voice, (0, n_tot - len(voice)))
    else:
        voice = voice[:n_tot]

    # Normalize speech to solid reference RMS (~0.18) before mixing
    v_rms = float(np.sqrt(np.mean(voice[np.abs(voice) > 0.015] ** 2))) if np.any(np.abs(voice) > 0.015) else 0.15
    voice_norm = voice * (0.175 / max(0.02, v_rms))

    # Load real human-recorded CC0/CC-BY BGM track!
    bgm_key = ep.get("bgm", "warm_acoustic")
    bgm_path = ROOT_BATCH / "bgm" / f"{bgm_key}.mp3"
    bgm = np.zeros(n_tot, dtype=np.float64)
    if bgm_path.exists() and bgm_path.stat().st_size > 20000:
        raw_bgm = read_wav_mono(bgm_path).astype(np.float64)
        # Skip silent lead-in of studio tracks cleanly (skip first 1.5s if quiet)
        bgm_offset = int(SR * float(ep.get("bgmOffset", 2.0)))
        if len(raw_bgm) > bgm_offset + SR * 10:
            raw_bgm = raw_bgm[bgm_offset:]
        if len(raw_bgm) < n_tot:
            raw_bgm = np.tile(raw_bgm, int(math.ceil(n_tot / len(raw_bgm))))
        raw_bgm = raw_bgm[:n_tot]
        b_rms = float(np.sqrt(np.mean(raw_bgm ** 2))) + 1e-6
        bgm_db = float(ep.get("bgmDuckDb", -19.5))
        target_b_rms = 0.175 * (10.0 ** (bgm_db / 20.0))
        bgm = raw_bgm * (target_b_rms / b_rms)

        # Optional delayed music entry (e.g. audio-illusion-lab-reel keeps complete silence during blind listen!)
        bgm_enter_scene = int(ep.get("bgmEnterScene", 0))
        if bgm_enter_scene > 0 and bgm_enter_scene < len(cuts):
            enter_k = int(cuts[bgm_enter_scene] * SR)
            bgm[:enter_k] = 0.0
            fade_k = min(n_tot - enter_k, int(SR * 1.4))
            if fade_k > 0:
                bgm[enter_k : enter_k + fade_k] *= np.linspace(0.0, 1.0, fade_k)

        # Gentle fade-in / fade-out
        fi = min(n_tot, int(SR * 0.4))
        fo = min(n_tot, int(SR * 1.2))
        if bgm_enter_scene == 0:
            bgm[:fi] *= np.linspace(0.0, 1.0, fi)
        bgm[-fo:] *= np.linspace(1.0, 0.0, fo)

    # Layer real organic CC0 Foley SFX right at scene transitions / reveals!
    sfx_bus = np.zeros(n_tot, dtype=np.float64)
    sfx_cache = {}

    def get_sfx(name: str) -> np.ndarray | None:
        if name not in sfx_cache:
            p = ROOT_BATCH / "sfx" / f"{name}.wav"
            if p.exists():
                arr = read_wav_mono(p).astype(np.float64)
                arr = arr / (np.max(np.abs(arr)) + 1e-6)
                sfx_cache[name] = arr
            else:
                sfx_cache[name] = None
        return sfx_cache[name]

    default_sfx = ep.get("transitionSfx", "whoosh")
    for i in range(1, len(cuts) - 1):
        sc = ep["scenes"][i]
        sname = sc.get("sfx", default_sfx)
        if not sname or sname == "none":
            continue
        arr = get_sfx(sname)
        if arr is None:
            continue
        amp = float(sc.get("sfxAmp", 0.14 if sname == "whoosh" else 0.16))
        t_hit = max(0.0, cuts[i] - 0.04)
        k = int(t_hit * SR)
        n = min(len(arr), n_tot - k)
        if n > 0:
            sfx_bus[k : k + n] += arr[:n] * amp

    # Add optional punchline SFX (e.g. ding on last reveal)
    if ep.get("punchlineSfx"):
        arr = get_sfx(ep["punchlineSfx"])
        if arr is not None and len(cuts) >= 2:
            t_hit = max(0.0, cuts[-2] + 0.15)
            k = int(t_hit * SR)
            n = min(len(arr), n_tot - k)
            if n > 0:
                sfx_bus[k : k + n] += arr[:n] * 0.18

    mix = voice_norm.astype(np.float64) + bgm + sfx_bus
    # Soft limiter for warm loudness
    mix = np.tanh(mix * 1.05) / 1.05
    raw_mix = ep_dir / "mix_raw.wav"
    write_wav_mono(raw_mix, mix.astype(np.float32))
    # Final broadcast loudness normalization (-14.5 LUFS, TP -1.0 dBTP) via ffmpeg loudnorm
    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error", "-i", str(raw_mix),
            "-af", "loudnorm=I=-14.5:TP=-1.0:LRA=9",
            "-ar", "44100", "-ac", "2", str(out_mix),
        ],
        check=True,
    )
    raw_mix.unlink(missing_ok=True)
    return out_mix


def build_plan(ep_json: pathlib.Path, ep_dir: pathlib.Path, cuts: list[float], dur: float) -> pathlib.Path:
    ep = json.loads(ep_json.read_text(encoding="utf-8"))
    mix_path = mix_audio(ep_dir, ep, cuts, dur)
    voice_wav = ep_dir / "voice.wav"
    if voice_wav.exists():
        v_samples = read_wav_mono(voice_wav)
    else:
        v_samples = read_wav_mono(mix_path)
    env = extract_smooth_envelope(v_samples, dur)
    cap_timings = build_caption_timings(ep["scenes"], cuts, v_samples if voice_wav.exists() else None)
    plan = {
        **ep,
        "duration": round(dur, 3),
        "fps": FPS,
        "cuts": cuts,
        "env": env,
        "captionTimings": cap_timings,
        "mixPath": str(mix_path.resolve()),
    }
    plan_path = ep_dir / "plan.json"
    plan_path.write_text(json.dumps(plan, ensure_ascii=False), encoding="utf-8")
    print(f"PLAN OK {ep['id']}: dur={dur:.2f}s cuts={[round(c, 2) for c in cuts[:-1]]}", flush=True)
    return plan_path


if __name__ == "__main__":
    ep_json = pathlib.Path(sys.argv[1])
    ep_dir = pathlib.Path(sys.argv[2])
    cuts = json.loads(sys.argv[3])
    dur = float(sys.argv[4])
    build_plan(ep_json, ep_dir, cuts, dur)
