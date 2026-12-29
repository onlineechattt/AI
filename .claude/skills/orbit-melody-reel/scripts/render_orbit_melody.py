#!/usr/bin/env python3
"""
Orbit Melody Visualizer & Realistic Audio Renderer (9:16, 60fps)
Concentric pitch rings rotating counter-clockwise
with glowing beads triggering realistic FluidSynth Yamaha C5 / Felt Piano audio
at the 12-o'clock playhead line.
"""
import argparse
import json
import math
import os
import struct
import subprocess
import tempfile
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

from thai_text import thai_bitmap

ASSETS_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets")
SF2_PATH = os.environ.get("PIANO_SOUNDFONT", "")
MELODY_LIB_PATH = os.path.join(ASSETS_DIR, "demo-melodies.json")

NOTE_MAP = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5,
            'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}

PALETTES = {
    'rose_gold': [
        (255, 118, 168), # rose pink
        (255, 196, 112), # warm gold
        (194, 132, 255), # soft violet
        (108, 224, 240), # starlight cyan
    ],
    'aurora_cyan': [
        (82, 234, 255),
        (114, 246, 196),
        (158, 148, 255),
        (255, 182, 222),
    ],
    'sunset_amber': [
        (255, 142, 92),
        (255, 212, 112),
        (246, 102, 148),
        (255, 240, 188),
    ],
    'violet_dream': [
        (186, 128, 255),
        (248, 138, 206),
        (124, 196, 255),
        (255, 218, 168),
    ],
}


def note_name_to_midi(name: str) -> int:
    if len(name) >= 3 and name[1] in ('#', 'b'):
        pitch, octv = name[:2], int(name[2:])
    else:
        pitch, octv = name[:1], int(name[1:])
    return (octv + 1) * 12 + NOTE_MAP[pitch]


def load_notes_from_library(melody_id: str):
    with open(MELODY_LIB_PATH, 'r', encoding='utf-8') as f:
        lib = json.load(f)
    entry = next((m for m in lib if m['id'] == melody_id), None)
    if not entry:
        raise RuntimeError(f"Melody id not found: {melody_id}")
    bpm = float(entry.get('bpm', 100))
    sec_per_beat = 60.0 / bpm
    loops = int(entry.get('loops', 2))
    raw_notes = entry['notes']
    max_beat = max(n[1] + n[2] for n in raw_notes)
    loop_beats = math.ceil(max_beat / 4.0) * 4.0

    events = []
    for lp in range(loops):
        for n_name, beat, dur_b, vel in raw_notes:
            midi = note_name_to_midi(n_name)
            t_sec = (lp * loop_beats + float(beat)) * sec_per_beat
            d_sec = max(0.18, float(dur_b) * sec_per_beat)
            events.append({'midi': midi, 't': t_sec, 'dur': d_sec, 'vel': int(vel)})
    total_dur = loops * loop_beats * sec_per_beat + 2.2
    return events, total_dur, entry['title'], bpm


def load_notes_from_midi(midi_path: str, max_dur: float = 28.0, start_sec: float = 0.0):
    import mido
    mid = mido.MidiFile(midi_path)
    active = {}
    events = []
    cur_t = 0.0
    for msg in mid:
        cur_t += msg.time
        if msg.type == 'note_on' and msg.velocity > 0:
            active[(msg.channel, msg.note)] = (cur_t, msg.velocity)
        elif msg.type in ('note_off', 'note_on') and (msg.type == 'note_off' or msg.velocity == 0):
            key = (msg.channel, msg.note)
            if key in active:
                t0, vel = active.pop(key)
                if t0 >= start_sec and t0 < start_sec + max_dur:
                    events.append({
                        'midi': msg.note,
                        't': t0 - start_sec,
                        'dur': max(0.15, min(3.5, cur_t - t0)),
                        'vel': vel
                    })
    events.sort(key=lambda e: e['t'])
    if not events:
        raise RuntimeError("No notes found in MIDI segment")
    t_shift = events[0]['t']
    for e in events:
        e['t'] -= t_shift
    total_dur = min(max_dur, max(e['t'] + e['dur'] for e in events) + 2.0)
    return events, total_dur, os.path.splitext(os.path.basename(midi_path))[0], 110.0


def write_humanized_midi(events, out_mid: str, transpose: int = 0):
    # Minimal Type-0 Standard MIDI writer (no external dependency required)
    ticks_per_beat = 480
    us_per_beat = 500000 # 120 BPM base (1 tick = 1/960 sec)
    sec_to_ticks = ticks_per_beat / 0.5

    raw_ev = []
    # Sustain pedal gentle half-pedaling
    raw_ev.append((0, bytes([0xB0, 64, 96])))
    rng = np.random.default_rng(108)
    for e in events:
        note = int(np.clip(e['midi'] + transpose, 24, 108))
        vel = int(np.clip(e['vel'] + rng.integers(-4, 5), 35, 118))
        t_on = max(0, int(round(e['t'] * sec_to_ticks)))
        t_off = max(t_on + 40, int(round((e['t'] + e['dur'] * 1.12) * sec_to_ticks)))
        raw_ev.append((t_on, bytes([0x90, note, vel])))
        raw_ev.append((t_off, bytes([0x80, note, 0])))

    raw_ev.sort(key=lambda x: x[0])

    def vlq(val):
        out = [val & 0x7F]
        val >>= 7
        while val:
            out.append((val & 0x7F) | 0x80)
            val >>= 7
        return bytes(reversed(out))

    track = bytearray()
    # Set tempo meta event
    track.extend(b'\x00\xFF\x51\x03' + struct.pack('>I', us_per_beat)[1:])
    last_t = 0
    for t_abs, payload in raw_ev:
        dt = max(0, t_abs - last_t)
        last_t = t_abs
        track.extend(vlq(dt))
        track.extend(payload)
    track.extend(b'\x00\xFF\x2F\x00')

    header = b'MThd' + struct.pack('>IHhh', 6, 0, 1, ticks_per_beat)
    trk_hdr = b'MTrk' + struct.pack('>I', len(track))
    with open(out_mid, 'wb') as f:
        f.write(header + trk_hdr + bytes(track))


def synthesize_realistic_audio(events, total_dur: float, instrument: str, out_wav: str):
    if not os.path.isfile(SF2_PATH):
        raise FileNotFoundError("Set PIANO_SOUNDFONT to an existing piano .sf2 file before rendering.")

    with tempfile.TemporaryDirectory() as td:
        mid_path = os.path.join(td, 'melody.mid')
        raw_wav = os.path.join(td, 'raw.wav')
        transpose = 12 if instrument == 'dreamy_celesta' else 0
        write_humanized_midi(events, mid_path, transpose=transpose)

        fs_bin = 'fluidsynth'
        subprocess.run([
            fs_bin, '-ni', '-g', '1.05', '-r', '48000',
            '-o', 'synth.reverb.active=1',
            '-o', 'synth.reverb.room-size=0.72',
            '-o', 'synth.reverb.damp=0.35',
            '-o', 'synth.reverb.level=0.55',
            '-F', raw_wav, SF2_PATH, mid_path
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        # Studio tone-shaping per instrument preset
        if instrument == 'felt_piano':
            af = f"lowpass=f=3600,equalizer=f=240:width_type=o:width=1.5:g=3.2,aecho=0.82:0.78:45|92:0.28|0.18,atrim=0:{total_dur:.3f},afade=t=out:st={max(0, total_dur-1.8):.3f}:d=1.8,loudnorm=I=-15:TP=-1.5:LRA=11"
        elif instrument == 'dreamy_celesta':
            af = f"highpass=f=220,equalizer=f=3200:width_type=o:width=1.8:g=4.0,aecho=0.85:0.84:60|130:0.35|0.24,atrim=0:{total_dur:.3f},afade=t=out:st={max(0, total_dur-2.0):.3f}:d=2.0,loudnorm=I=-15:TP=-1.5:LRA=11"
        elif instrument == 'lofi_rhodes':
            af = f"lowpass=f=2800,equalizer=f=420:width_type=o:width=1.6:g=3.5,chorus=0.6:0.9:45:0.35:0.25:1.6,aecho=0.8:0.75:55:0.25,atrim=0:{total_dur:.3f},afade=t=out:st={max(0, total_dur-1.8):.3f}:d=1.8,loudnorm=I=-15:TP=-1.5:LRA=11"
        else: # concert_grand
            af = f"aecho=0.84:0.80:40|85:0.24|0.15,atrim=0:{total_dur:.3f},afade=t=out:st={max(0, total_dur-1.8):.3f}:d=1.8,loudnorm=I=-15:TP=-1.5:LRA=11"

        subprocess.run([
            'ffmpeg', '-y', '-i', raw_wav, '-af', af, '-ar', '48000', '-ac', '2', out_wav
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def make_static_overlay(width: int, height: int, title: str, handle: str = ''):
    img = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    font_title = font_wm = None
    for fp in [
        '/System/Library/Fonts/Supplemental/Arial Bold.ttf',
        '/System/Library/Fonts/Helvetica.ttc',
        '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    ]:
        if os.path.exists(fp):
            try:
                font_title = ImageFont.truetype(fp, 56)
                font_wm = ImageFont.truetype(fp, 28)
                break
            except Exception:
                pass
    if font_title is None:
        font_title = ImageFont.load_default()
        font_wm = ImageFont.load_default()

    # Centered clean title above the orbital wheel (reference position)
    if title:
        bitmap = thai_bitmap(title, 56, "#f8f0f6", 245, width - 80)
        if bitmap is not None:
            img.alpha_composite(bitmap, ((width - bitmap.width) // 2, 235))
        else:
            bbox = draw.textbbox((0, 0), title, font=font_title)
            title_width = bbox[2] - bbox[0]
            draw.text(((width - title_width) // 2, 235), title, font=font_title, fill=(248, 240, 246, 245))

    if handle:
        bitmap = thai_bitmap(handle, 28, "#e0c6d6", 165, width - 80)
        if bitmap is not None:
            img.alpha_composite(bitmap, ((width - bitmap.width) // 2, 1495))
        else:
            bbox = draw.textbbox((0, 0), handle, font=font_wm)
            handle_width = bbox[2] - bbox[0]
            draw.text(((width - handle_width) // 2, 1495), handle, font=font_wm, fill=(224, 198, 214, 165))

    arr = np.array(img, dtype=np.float32)
    return arr[:, :, :3], arr[:, :, 3:4] / 255.0


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--melody-id', default='demo')
    parser.add_argument('--midi-file', default='')
    parser.add_argument('--output', required=True)
    parser.add_argument('--instrument', choices=['felt_piano', 'concert_grand', 'dreamy_celesta', 'lofi_rhodes'], default='felt_piano')
    parser.add_argument('--palette', choices=list(PALETTES.keys()), default='rose_gold')
    parser.add_argument('--title', default='can you name this melody?')
    parser.add_argument('--fps', type=int, default=60)
    parser.add_argument("--handle", default=os.getenv("VIDEO_HANDLE", ""),
                        help="Creator watermark (default: VIDEO_HANDLE)")
    args = parser.parse_args()

    if args.midi_file:
        events, total_dur, song_name, bpm = load_notes_from_midi(args.midi_file)
    else:
        events, total_dur, song_name, bpm = load_notes_from_library(args.melody_id)

    W, H = 1080, 1920
    CX, CY = W // 2, 920
    R_MIN, R_MAX = 110.0, 445.0

    # Map unique sorted MIDI pitches to concentric rings
    unique_pitches = sorted(set(e['midi'] for e in events))
    n_rings = max(1, len(unique_pitches))
    pitch_to_ring = {p: i for i, p in enumerate(unique_pitches)}
    ring_radii = [R_MIN + (R_MAX - R_MIN) * (i / max(1, n_rings - 1)) for i in range(n_rings)]

    pal = PALETTES[args.palette]
    # Assign harmonious color per pitch class / register
    pitch_colors = [pal[(p % 12) % len(pal)] for p in unique_pitches]

    # Angular speed: one full 360-degree revolution = 12 seconds (gives crisp spiral geometry!)
    rev_period = 12.0
    omega = (2.0 * math.pi) / rev_period

    # Pre-build rich dark plum background with soft bokeh orbs
    bg = np.zeros((H, W, 3), dtype=np.float32)
    yy = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    bg[:, :, 0] = 16.0 + 14.0 * np.sin(yy * math.pi)
    bg[:, :, 1] = 8.0 + 7.0 * np.sin(yy * math.pi)
    bg[:, :, 2] = 14.0 + 12.0 * np.sin(yy * math.pi)

    rng = np.random.default_rng(2026)
    bokeh_layer = np.zeros((H // 4, W // 4, 3), dtype=np.float32)
    for _ in range(16):
        bx = int(rng.integers(20, W // 4 - 20))
        by = int(rng.integers(20, H // 4 - 20))
        br = int(rng.integers(14, 38))
        bc = pal[int(rng.integers(0, len(pal)))]
        cv2.circle(bokeh_layer, (bx, by), br, (bc[0] * 0.14, bc[1] * 0.14, bc[2] * 0.14), -1)
    bokeh_layer = cv2.GaussianBlur(bokeh_layer, (0, 0), sigmaX=14.0)
    bg = np.clip(bg + cv2.resize(bokeh_layer, (W, H), interpolation=cv2.INTER_LINEAR), 0, 255)

    # Static concentric guide rings + vertical playhead axis
    for r in ring_radii:
        cv2.circle(bg, (CX, CY), int(round(r)), (68, 46, 62), 1, cv2.LINE_AA)
    cv2.line(bg, (CX, CY - int(R_MAX) - 55), (CX, CY + int(R_MAX) + 55), (125, 102, 118), 1, cv2.LINE_AA)
    cv2.circle(bg, (CX, CY), 6, (235, 215, 228), -1, cv2.LINE_AA)

    wm_rgb, wm_a = make_static_overlay(W, H, args.title, args.handle)

    with tempfile.TemporaryDirectory() as td:
        audio_wav = os.path.join(td, 'melody_master.wav')
        synthesize_realistic_audio(events, total_dur, args.instrument, audio_wav)

        os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
        ffmpeg_cmd = [
            'ffmpeg', '-y',
            '-f', 'rawvideo', '-vcodec', 'rawvideo',
            '-s', f'{W}x{H}', '-pix_fmt', 'rgb24', '-r', str(args.fps),
            '-i', '-',
            '-i', audio_wav,
            '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
            '-c:a', 'aac', '-b:a', '256k', '-ar', '48000',
            '-shortest', '-movflags', '+faststart',
            args.output
        ]
        proc = subprocess.Popen(ffmpeg_cmd, stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)

        total_frames = int(round(total_dur * args.fps))
        ev_times = np.array([e['t'] for e in events], dtype=np.float32)
        ev_rings = np.array([pitch_to_ring[e['midi']] for e in events], dtype=np.int32)
        ev_radii = np.array([ring_radii[r] for r in ev_rings], dtype=np.float32)
        ev_cols = np.array([pitch_colors[r] for r in ev_rings], dtype=np.float32)

        for f in range(total_frames):
            t = f / args.fps
            frame = bg.copy()
            glow_buf = np.zeros((H, W, 3), dtype=np.float32)

            # Active ring flashes & ripples for recently triggered notes (dt in [0, 0.75s])
            dt_arr = t - ev_times
            triggered = np.where((dt_arr >= 0.0) & (dt_arr < 0.75))[0]
            for idx in triggered:
                dt = float(dt_arr[idx])
                fade = math.exp(-dt * 4.8)
                r_int = int(round(ev_radii[idx]))
                col = tuple(float(c * fade) for c in ev_cols[idx])
                # Illuminated neon pitch ring
                cv2.circle(glow_buf, (CX, CY), r_int, col, 4, cv2.LINE_AA)
                cv2.circle(frame, (CX, CY), r_int, tuple(min(255.0, c * 1.15) for c in col), 2, cv2.LINE_AA)
                # Expanding shockwave ripple at 12-o'clock trigger point
                rip_r = int(10 + dt * 68)
                rip_col = tuple(float(c * fade * 0.95) for c in ev_cols[idx])
                cv2.circle(glow_buf, (CX, CY - r_int), rip_r, rip_col, 3, cv2.LINE_AA)

            # Draw visible orbital beads (within one full revolution window around t)
            # Angle = -pi/2 (12 o'clock) + (note_time - t) * omega (rotates counter-clockwise into 12 o'clock!)
            vis = np.where((ev_times - t >= -rev_period * 0.45) & (ev_times - t <= rev_period * 0.55))[0]
            for idx in vis:
                rel = float(ev_times[idx] - t)
                theta = -math.pi * 0.5 + rel * omega
                r = float(ev_radii[idx])
                bx = int(round(CX + math.cos(theta) * r))
                by = int(round(CY + math.sin(theta) * r))
                # Soft fade at edges of revolution window
                edge_a = 1.0 - max(0.0, (abs(rel) - rev_period * 0.36) / (rev_period * 0.19))
                edge_a = max(0.0, min(1.0, edge_a))
                # Bright pulse right when crossing 12 o'clock
                hit = math.exp(-abs(rel) * 14.0) if rel <= 0.04 else math.exp(-abs(rel) * 26.0)
                base_col = ev_cols[idx]
                rad_dot = int(round(7 + hit * 6))
                c_glow = tuple(float(c * edge_a * (0.85 + hit * 0.6)) for c in base_col)
                c_core = tuple(float(min(255.0, (c * 0.65 + 95.0) * edge_a * (0.9 + hit * 0.4))) for c in base_col)
                cv2.circle(glow_buf, (bx, by), rad_dot + 3, c_glow, -1, cv2.LINE_AA)
                cv2.circle(frame, (bx, by), rad_dot, c_core, -1, cv2.LINE_AA)

            # Fast neon bloom glow
            small = cv2.resize(glow_buf, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
            bloom = cv2.GaussianBlur(small, (0, 0), sigmaX=7.5)
            bloom_up = cv2.resize(bloom, (W, H), interpolation=cv2.INTER_LINEAR)
            frame = np.clip(frame + bloom_up * 1.15, 0, 255)

            # Title and optional creator credit
            frame = frame * (1.0 - wm_a) + wm_rgb * wm_a

            proc.stdin.write(frame.astype(np.uint8).tobytes())

        proc.stdin.close()
        ret = proc.wait()
        if ret != 0:
            raise RuntimeError(f"FFmpeg exited with code {ret}")
    print(f"Rendered Orbit Melody {args.output} ({song_name}, {total_dur:.2f}s @ {args.fps}fps, {args.instrument})")


if __name__ == '__main__':
    main()
