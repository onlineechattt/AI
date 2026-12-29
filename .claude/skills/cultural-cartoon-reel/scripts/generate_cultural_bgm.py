#!/usr/bin/env python3
"""Generate free, copyright-safe cultural BGM (WAV, 44.1kHz stereo) using Python stdlib only."""

import argparse
import math
import random
import struct
import wave


SCALES = {
    # Semitone offsets from root
    "bollywood": (293.66, [0, 1, 4, 5, 7, 8, 11, 12], 124),   # D Bhairav / Bollywood dance
    "thai":      (261.63, [0, 2, 4, 7, 9, 12, 14], 108),      # C Major pentatonic (Ranat)
    "japanese":  (293.66, [0, 2, 5, 7, 9, 12, 14], 100),      # D Yo pentatonic (Koto)
    "korean":    (261.63, [0, 2, 5, 7, 9, 12, 14], 104),      # C Pyeongjo (Gayageum)
    "latin":     (329.63, [0, 2, 4, 5, 7, 9, 11, 12], 126),   # E Major Mariachi/Salsa
    "arabic":    (293.66, [0, 1, 4, 5, 7, 8, 10, 12], 116),   # D Hijaz (Oud + Darbuka)
    "african":   (261.63, [0, 2, 4, 7, 9, 11, 12], 118),      # C Afrobeat Kalimba
    "european":  (261.63, [0, 2, 4, 5, 7, 9, 11, 12], 112),   # C Folk/Waltz Accordion
}


def midi_freq(root_hz, semi):
    return root_hz * (2.0 ** (semi / 12.0))


def synthesize(output_path: str, duration: float, style: str, seed: int, bpm_override: int = 0):
    sr = 44100
    n_samples = int(duration * sr)
    rng = random.Random(seed)

    root_hz, scale, default_bpm = SCALES.get(style, SCALES["bollywood"])
    bpm = bpm_override if bpm_override > 0 else default_bpm
    beat_s = 60.0 / bpm
    step_s = beat_s / 2.0  # eighth-note grid

    # Build a catchy 16-step repeating melodic motif
    motif = []
    idx = 0
    for step in range(16):
        if step in (0, 4, 8, 12):
            idx = rng.choice([0, 2, 4])
        else:
            idx = max(0, min(len(scale) - 1, idx + rng.choice([-2, -1, 0, 1, 2])))
        play = (step % 2 == 0) or (rng.random() < 0.65)
        motif.append(scale[idx] if play else None)

    buf_l = [0.0] * n_samples
    buf_r = [0.0] * n_samples

    # 1. Warm cultural drone / bass pad
    drone_f1 = root_hz * 0.5
    drone_f2 = midi_freq(root_hz * 0.5, 7)  # fifth
    for i in range(n_samples):
        t = i / sr
        env = min(1.0, t / 0.6) * min(1.0, max(0.0, (duration - t) / 1.0))
        drone = (
            0.14 * math.sin(2 * math.pi * drone_f1 * t)
            + 0.08 * math.sin(2 * math.pi * drone_f2 * t)
            + 0.04 * math.sin(2 * math.pi * drone_f1 * 2.0 * t)
        )
        # Subtle rhythmic pump on beat
        beat_phase = (t % beat_s) / beat_s
        pump = 0.78 + 0.22 * math.sin(beat_phase * math.pi)
        val = drone * pump * env
        buf_l[i] += val
        buf_r[i] += val

    # 2. Plucked / Melodic lead voice per 8th-note step
    total_steps = int(duration / step_s) + 1
    for s_idx in range(total_steps):
        semi = motif[s_idx % len(motif)]
        if semi is None:
            continue
        t0 = s_idx * step_s
        # Add variation every 2nd bar
        octave_shift = 12 if (s_idx % 32 >= 16 and s_idx % 4 == 2) else 0
        freq = midi_freq(root_hz, semi + octave_shift)
        note_dur = step_s * 1.45
        start_i = int(t0 * sr)
        end_i = min(n_samples, int((t0 + note_dur) * sr))
        pan = 0.5 + 0.18 * math.sin(s_idx * 0.9)
        for i in range(start_i, end_i):
            dt = (i - start_i) / sr
            attack = min(1.0, dt / 0.008)
            decay = math.exp(-dt * (6.2 if style in ("bollywood", "thai", "japanese", "arabic") else 4.5))
            # Plucked string / xylophone timbre with subtle pitch bend for bollywood/arabic
            bend = 1.0 + (0.015 * math.exp(-dt * 18.0) if style in ("bollywood", "arabic") else 0.0)
            f = freq * bend
            sig = (
                0.62 * math.sin(2 * math.pi * f * dt)
                + 0.28 * math.sin(2 * math.pi * f * 2.0 * dt) * math.exp(-dt * 5.0)
                + 0.14 * math.sin(2 * math.pi * f * 3.0 * dt) * math.exp(-dt * 9.0)
            )
            sample = sig * attack * decay * 0.30
            buf_l[i] += sample * (1.0 - pan * 0.35)
            buf_r[i] += sample * (0.65 + pan * 0.35)

    # 3. Cultural Percussion (Dhol / Taiko / Darbuka / Ching / Ghungroo shaker)
    total_beats = int(duration / (beat_s / 2.0)) + 1
    for b_idx in range(total_beats):
        t0 = b_idx * (beat_s / 2.0)
        start_i = int(t0 * sr)
        if start_i >= n_samples:
            break
        pos = b_idx % 8
        # Low drum (Dhol/Taiko/Kick) on strong beats
        if pos in (0, 3, 4, 6) if style == "bollywood" else pos in (0, 4):
            dur_d = 0.16
            end_i = min(n_samples, start_i + int(dur_d * sr))
            for i in range(start_i, end_i):
                dt = (i - start_i) / sr
                f_drop = 125.0 * math.exp(-dt * 24.0) + 54.0
                env = math.exp(-dt * 18.0)
                val = math.sin(2 * math.pi * f_drop * dt) * env * 0.36
                buf_l[i] += val
                buf_r[i] += val
        # Crisp rim / tabla / darbuka slap on offbeats
        if pos in (2, 5, 7) if style in ("bollywood", "arabic", "latin") else pos in (2, 6):
            dur_s = 0.09
            end_i = min(n_samples, start_i + int(dur_s * sr))
            for i in range(start_i, end_i):
                dt = (i - start_i) / sr
                env = math.exp(-dt * 36.0)
                tone = math.sin(2 * math.pi * (340.0 if pos == 2 else 460.0) * dt) * 0.55
                noise = (rng.random() * 2.0 - 1.0) * 0.45
                val = (tone + noise) * env * 0.22
                buf_l[i] += val * 0.9
                buf_r[i] += val * 1.1
        # Ghungroo bells / Ching metallic shimmer on every eighth
        if style in ("bollywood", "thai", "latin", "african"):
            dur_h = 0.05
            end_i = min(n_samples, start_i + int(dur_h * sr))
            amp_h = 0.08 if pos % 2 == 0 else 0.05
            for i in range(start_i, end_i):
                dt = (i - start_i) / sr
                env = math.exp(-dt * 55.0)
                bell = (math.sin(2 * math.pi * 3800 * dt) + math.sin(2 * math.pi * 5420 * dt)) * 0.5
                val = bell * env * amp_h
                buf_l[i] += val * 1.08
                buf_r[i] += val * 0.92

    # Soft limiter & fade in/out
    peak = max(1e-6, max(max(abs(x) for x in buf_l), max(abs(x) for x in buf_r)))
    scale_amp = 0.88 / peak

    frames = bytearray()
    for i in range(n_samples):
        t = i / sr
        fade = min(1.0, t / 0.35) * min(1.0, max(0.0, (duration - t) / 0.9))
        l = max(-1.0, min(1.0, math.tanh(buf_l[i] * scale_amp * 1.15) * fade))
        r = max(-1.0, min(1.0, math.tanh(buf_r[i] * scale_amp * 1.15) * fade))
        frames.extend(struct.pack("<hh", int(l * 32767), int(r * 32767)))

    with wave.open(output_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(bytes(frames))

    print(f"Generated {output_path} ({duration:.1f}s, style={style}, bpm={bpm})")


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--output", required=True)
    p.add_argument("--duration", type=float, default=20.0)
    p.add_argument("--style", default="bollywood", choices=list(SCALES.keys()))
    p.add_argument("--bpm", type=int, default=0)
    p.add_argument("--seed", type=int, default=42)
    args = p.parse_args()
    synthesize(args.output, args.duration, args.style, args.seed, args.bpm)


if __name__ == "__main__":
    main()
