#!/usr/bin/env python3
"""
Stardust Particle Image Animation Renderer (9:16 & 16:9)
Turns any user-supplied image into a cosmic glowing stardust particle assembly video.
No code overlay — pure full-bleed particle animation with optional creator credit.
"""
import argparse
import math
import os
import struct
import subprocess
import tempfile
import wave
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

from thai_text import thai_bitmap

PALETTES = {
    'lavender': np.array([
        [246, 232, 250],
        [226, 190, 235],
        [198, 152, 222],
        [162, 118, 198],
        [255, 245, 255],
    ], dtype=np.float32),
    'cyan': np.array([
        [232, 250, 255],
        [145, 228, 255],
        [72, 196, 248],
        [56, 146, 232],
        [255, 255, 255],
    ], dtype=np.float32),
    'gold': np.array([
        [255, 248, 224],
        [252, 220, 138],
        [238, 182, 74],
        [208, 138, 44],
        [255, 252, 240],
    ], dtype=np.float32),
    'emerald': np.array([
        [232, 255, 246],
        [136, 242, 204],
        [62, 212, 168],
        [40, 166, 136],
        [255, 255, 255],
    ], dtype=np.float32),
}


def generate_cosmic_ambient_audio(duration: float, out_wav: str):
    sr = 48000
    n = int(duration * sr)
    t = np.arange(n, dtype=np.float32) / sr

    # Dreamy cosmic pad (Dmaj9 -> Bm7 -> Gmaj7 -> A6)
    chords = [
        [146.83, 220.00, 277.18, 329.63, 440.00],
        [123.47, 185.00, 220.00, 293.66, 369.99],
        [98.00,  146.83, 185.00, 246.94, 329.63],
        [110.00, 164.81, 220.00, 277.18, 369.99],
    ]
    left = np.zeros(n, dtype=np.float32)
    right = np.zeros(n, dtype=np.float32)

    seg = duration / len(chords)
    for idx, freqs in enumerate(chords):
        i0 = int(idx * seg * sr)
        i1 = min(n, int((idx + 1.15) * seg * sr))
        dt = np.arange(i1 - i0, dtype=np.float32) / sr
        env = np.minimum(1.0, dt / 0.85) * np.exp(-dt * 0.35)
        pad_l = np.zeros_like(dt)
        pad_r = np.zeros_like(dt)
        for k, f in enumerate(freqs):
            detune = 1.0 + (k - 2) * 0.0018
            pad_l += np.sin(2 * np.pi * f * dt) * 0.045
            pad_r += np.sin(2 * np.pi * f * detune * dt + 0.4) * 0.045
        left[i0:i1] += pad_l * env
        right[i0:i1] += pad_r * env

    # Delicate stardust chimes
    chime_notes = [587.33, 659.25, 739.99, 880.00, 1108.73, 1174.66, 880.00, 739.99]
    rng = np.random.default_rng(42)
    for k in range(int(duration * 1.4)):
        ts = k * 0.72 + 0.15
        if ts >= duration - 0.5:
            break
        f = chime_notes[k % len(chime_notes)]
        i0 = int(ts * sr)
        i1 = min(n, int((ts + 1.8) * sr))
        dt = np.arange(i1 - i0, dtype=np.float32) / sr
        env = np.minimum(1.0, dt / 0.015) * np.exp(-dt * 2.8)
        tone = (np.sin(2 * np.pi * f * dt) + 0.25 * np.sin(4 * np.pi * f * dt)) * 0.038 * env
        pan = float(rng.uniform(0.3, 0.7))
        left[i0:i1] += tone * (1.0 - pan) * 2.0
        right[i0:i1] += tone * pan * 2.0

    # Fade in & out
    fade_in = min(int(0.8 * sr), n)
    fade_out = min(int(1.6 * sr), n)
    left[:fade_in] *= np.linspace(0, 1, fade_in, dtype=np.float32)
    right[:fade_in] *= np.linspace(0, 1, fade_in, dtype=np.float32)
    left[-fade_out:] *= np.linspace(1, 0, fade_out, dtype=np.float32)
    right[-fade_out:] *= np.linspace(1, 0, fade_out, dtype=np.float32)

    stereo = np.stack([left, right], axis=1)
    peak = float(np.max(np.abs(stereo))) or 1.0
    stereo = np.clip(stereo / peak * 0.55, -1.0, 1.0)
    pcm = (stereo * 32767.0).astype(np.int16).tobytes()
    with wave.open(out_wav, 'wb') as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm)


def extract_particles(img_path: str, width: int, height: int, max_particles: int, palette_name: str):
    img_bgr = cv2.imread(img_path, cv2.IMREAD_COLOR)
    if img_bgr is None:
        raise RuntimeError(f"Cannot read image: {img_path}")
    img_rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)
    ih, iw = img_rgb.shape[:2]

    # Fit image nicely inside safe center box (keeping aspect ratio)
    margin_x = int(width * 0.08)
    margin_y = int(height * 0.11)
    box_w = width - 2 * margin_x
    box_h = height - 2 * margin_y
    scale = min(box_w / iw, box_h / ih)
    nw = max(64, int(iw * scale))
    nh = max(64, int(ih * scale))
    resized = cv2.resize(img_rgb, (nw, nh), interpolation=cv2.INTER_AREA)

    gray = cv2.cvtColor(resized, cv2.COLOR_RGB2GRAY)
    blur = cv2.GaussianBlur(gray, (3, 3), 0)

    # Adaptive Canny thresholds based on median luminance
    med = float(np.median(blur))
    low_t = int(max(18, 0.52 * med))
    high_t = int(min(220, max(low_t + 35, 1.28 * med)))
    edges_strong = cv2.Canny(blur, low_t, high_t)
    edges_fine = cv2.Canny(blur, max(12, low_t // 2), max(40, high_t // 2))

    # Build weighted probability map: strong edges + fine detail + soft luminance stippling
    sobelx = cv2.Sobel(blur, cv2.CV_32F, 1, 0, ksize=3)
    sobely = cv2.Sobel(blur, cv2.CV_32F, 0, 1, ksize=3)
    grad = np.hypot(sobelx, sobely)
    grad = grad / (np.max(grad) + 1e-6)

    # If image has light background (e.g. sketch/portrait on white), invert luminance weight
    border_mean = float(np.mean(np.concatenate([gray[0, :], gray[-1, :], gray[:, 0], gray[:, -1]])))
    if border_mean > 185:
        tone = 1.0 - (gray.astype(np.float32) / 255.0)
    else:
        tone = gray.astype(np.float32) / 255.0

    ys_e, xs_e = np.where(edges_strong > 0)
    ys_f, xs_f = np.where((edges_fine > 0) & (edges_strong == 0))

    rng = np.random.default_rng(2026)

    # Combine 55% strong edges, 25% fine edges, 20% tone-weighted stippling for rich portrait depth
    n_strong = min(len(xs_e), int(max_particles * 0.56))
    n_fine = min(len(xs_f), int(max_particles * 0.24))
    n_stipple = max(1200, max_particles - n_strong - n_fine)

    pts_x, pts_y, pts_kind = [], [], []
    if n_strong > 0:
        idx = rng.choice(len(xs_e), size=n_strong, replace=False)
        pts_x.append(xs_e[idx])
        pts_y.append(ys_e[idx])
        pts_kind.append(np.full(n_strong, 2, dtype=np.int8))
    if n_fine > 0:
        idx = rng.choice(len(xs_f), size=n_fine, replace=False)
        pts_x.append(xs_f[idx])
        pts_y.append(ys_f[idx])
        pts_kind.append(np.full(n_fine, 1, dtype=np.int8))

    # Tone + gradient stippling
    stip_w = np.clip((tone ** 1.35) * 0.65 + (grad ** 0.85) * 0.85, 0.0, None)
    stip_w[stip_w < 0.14] = 0.0
    total_w = float(np.sum(stip_w))
    if total_w > 0:
        flat_p = (stip_w / total_w).ravel()
        chosen = rng.choice(flat_p.size, size=min(n_stipple, int(np.count_nonzero(flat_p))), replace=False, p=flat_p)
        sy, sx = np.unravel_index(chosen, (nh, nw))
        pts_x.append(sx)
        pts_y.append(sy)
        pts_kind.append(np.zeros(len(sx), dtype=np.int8))

    px = np.concatenate(pts_x).astype(np.float32)
    py = np.concatenate(pts_y).astype(np.float32)
    pkind = np.concatenate(pts_kind)

    # Assign colors
    if palette_name == 'original':
        cols = resized[py.astype(np.int32), px.astype(np.int32)].astype(np.float32)
        # Boost slightly so dark pixels remain luminous against pitch-black space
        cols = np.clip(cols * 1.18 + 26.0, 0, 255)
    else:
        pal = PALETTES.get(palette_name, PALETTES['lavender'])
        cidx = rng.integers(0, len(pal), size=len(px))
        cols = pal[cidx].copy()
        # Brighter core on strong edges
        cols[pkind == 2] = np.clip(cols[pkind == 2] * 1.08 + 14.0, 0, 255)

    # Center coordinates on target canvas
    ox = (width - nw) * 0.5
    oy = (height - nh) * 0.5
    tx = px + ox
    ty = py + oy
    return tx, ty, cols, pkind


def render_watermark_overlay(width: int, height: int, handle: str = ''):
    img = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    font = None
    for fp in [
        '/System/Library/Fonts/Supplemental/Arial Bold.ttf',
        '/System/Library/Fonts/Helvetica.ttc',
        '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    ]:
        if os.path.exists(fp):
            try:
                font = ImageFont.truetype(fp, 28 if height >= 1200 else 24)
                break
            except Exception:
                pass
    if font is None:
        font = ImageFont.load_default()
    if handle:
        bitmap = thai_bitmap(handle, 28 if height >= 1200 else 24, "#ebe0f5", 145, width - 84)
        if bitmap is not None:
            img.alpha_composite(bitmap, (width - bitmap.width - 42, height - bitmap.height - 38))
        else:
            bbox = draw.textbbox((0, 0), handle, font=font)
            text_width = bbox[2] - bbox[0]
            text_height = bbox[3] - bbox[1]
            draw.text((width - text_width - 42, height - text_height - 38), handle,
                      font=font, fill=(235, 224, 245, 145))

    arr = np.array(img, dtype=np.float32)
    return arr[:, :, :3], arr[:, :, 3:4] / 255.0


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--image', required=True, help='Path to input image')
    parser.add_argument('--output', required=True, help='Path to output MP4')
    parser.add_argument('--aspect', choices=['9:16', '16:9'], default='9:16')
    parser.add_argument('--palette', choices=['lavender', 'original', 'cyan', 'gold', 'emerald'], default='lavender')
    parser.add_argument('--duration', type=float, default=13.0)
    parser.add_argument('--fps', type=int, default=30)
    parser.add_argument('--particles', type=int, default=18000)
    parser.add_argument("--handle", default=os.getenv("VIDEO_HANDLE", ""),
                        help="Creator watermark (default: VIDEO_HANDLE)")
    args = parser.parse_args()

    width, height = (1080, 1920) if args.aspect == '9:16' else (1920, 1080)
    total_frames = int(round(args.duration * args.fps))

    tx, ty, cols, pkind = extract_particles(args.image, width, height, args.particles, args.palette)
    n_pts = len(tx)
    rng = np.random.default_rng(777)

    # Initial scattered cosmic dust positions across whole screen
    sx = rng.uniform(0, width, size=n_pts).astype(np.float32)
    sy = rng.uniform(0, height, size=n_pts).astype(np.float32)

    # Swirl offset for organic galactic flow
    cx, cy = width * 0.5, height * 0.5
    ang = rng.uniform(0, 2 * np.pi, size=n_pts).astype(np.float32)
    swirl_rad = rng.uniform(40, 260, size=n_pts).astype(np.float32)

    # Per-particle staggered arrival timing (edges arrive slightly earlier, center-out organic wave)
    dist_norm = np.hypot(tx - cx, ty - cy) / (math.hypot(width, height) * 0.5)
    t_start = 0.65 + dist_norm * 1.4 + rng.uniform(0.0, 2.2, size=n_pts).astype(np.float32)
    t_dur = rng.uniform(3.4, 5.4, size=n_pts).astype(np.float32)

    # Micro shimmer phase
    phase = rng.uniform(0, 2 * np.pi, size=n_pts).astype(np.float32)
    freq = rng.uniform(2.5, 6.5, size=n_pts).astype(np.float32)

    # Background ambient stars (always drifting gently in deep space)
    n_bg = 1500
    bg_x = rng.uniform(0, width, size=n_bg).astype(np.float32)
    bg_y = rng.uniform(0, height, size=n_bg).astype(np.float32)
    bg_vx = rng.uniform(-6.0, 6.0, size=n_bg).astype(np.float32)
    bg_vy = rng.uniform(-5.0, 5.0, size=n_bg).astype(np.float32)
    bg_phase = rng.uniform(0, 2 * np.pi, size=n_bg).astype(np.float32)
    bg_pal = PALETTES.get(args.palette, PALETTES['lavender']) if args.palette != 'original' else PALETTES['lavender']
    bg_cols = bg_pal[rng.integers(0, len(bg_pal), size=n_bg)].astype(np.float32) * 0.72

    wm_rgb, wm_a = render_watermark_overlay(width, height, args.handle)

    with tempfile.TemporaryDirectory() as td:
        audio_wav = os.path.join(td, 'cosmic_bgm.wav')
        generate_cosmic_ambient_audio(args.duration, audio_wav)

        os.makedirs(os.path.dirname(os.path.abspath(args.output)), exist_ok=True)
        ffmpeg_cmd = [
            'ffmpeg', '-y',
            '-f', 'rawvideo', '-vcodec', 'rawvideo',
            '-s', f'{width}x{height}', '-pix_fmt', 'rgb24', '-r', str(args.fps),
            '-i', '-',
            '-i', audio_wav,
            '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
            '-c:a', 'aac', '-b:a', '256k', '-ar', '48000',
            '-shortest', '-movflags', '+faststart',
            args.output
        ]
        proc = subprocess.Popen(ffmpeg_cmd, stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)

        for f in range(total_frames):
            t = f / args.fps
            # Smooth cubic-in-out progress per particle
            u = np.clip((t - t_start) / t_dur, 0.0, 1.0)
            ease = np.where(u < 0.5, 4.0 * u * u * u, 1.0 - np.power(-2.0 * u + 2.0, 3.0) * 0.5)

            # Galactic swirl arc peaks mid-flight then settles to 0
            arc = np.sin(u * np.pi)
            sw_x = np.cos(ang + t * 0.55) * swirl_rad * arc * 0.55
            sw_y = np.sin(ang + t * 0.55) * swirl_rad * arc * 0.55

            # Gentle drift before arrival + subtle alive micro-breathing after arrival
            drift_x = np.cos(phase + t * 0.7) * (1.0 - ease) * 26.0
            drift_y = np.sin(phase + t * 0.6) * (1.0 - ease) * 26.0
            alive_x = np.cos(phase + t * 1.8) * ease * 0.8
            alive_y = np.sin(phase + t * 1.6) * ease * 0.8

            x = sx + (tx - sx) * ease + sw_x + drift_x + alive_x
            y = sy + (ty - sy) * ease + sw_y + drift_y + alive_y

            # Twinkle brightness
            tw = 0.62 + 0.38 * np.sin(phase + t * freq)
            # Ramp brightness slightly as particles assemble
            bright = (0.55 + 0.45 * ease) * tw

            # Render onto pitch-black canvas
            frame = np.zeros((height, width, 3), dtype=np.float32)

            # 1. Background drifting stars
            bx = ((bg_x + bg_vx * t) % width).astype(np.int32)
            by = ((bg_y + bg_vy * t) % height).astype(np.int32)
            btw = (0.35 + 0.65 * (0.5 + 0.5 * np.sin(bg_phase + t * 2.4)))[:, None]
            frame[by, bx] = np.maximum(frame[by, bx], bg_cols * btw)

            # 2. Main image particles (bright glowing 3x3 cross stardust dots)
            ix = np.round(x).astype(np.int32)
            iy = np.round(y).astype(np.int32)
            valid = (ix >= 2) & (ix < width - 3) & (iy >= 2) & (iy < height - 3)
            ixv = ix[valid]
            iyv = iy[valid]
            cv_col = np.clip(cols[valid] * bright[valid, None] * 1.25, 0, 255)

            # Core bright pixel + 4-way soft halo cross for crisp luminous stardust
            frame[iyv, ixv] = np.maximum(frame[iyv, ixv], cv_col)
            soft = cv_col * 0.72
            frame[iyv, ixv + 1] = np.maximum(frame[iyv, ixv + 1], soft)
            frame[iyv, ixv - 1] = np.maximum(frame[iyv, ixv - 1], soft)
            frame[iyv + 1, ixv] = np.maximum(frame[iyv + 1, ixv], soft)
            frame[iyv - 1, ixv] = np.maximum(frame[iyv - 1, ixv], soft)

            # 3. Cosmic bloom glow (downsampled Gaussian blur)
            small = cv2.resize(frame, (width // 4, height // 4), interpolation=cv2.INTER_AREA)
            glow = cv2.GaussianBlur(small, (0, 0), sigmaX=5.0)
            glow_up = cv2.resize(glow, (width, height), interpolation=cv2.INTER_LINEAR)
            frame = np.clip(frame + glow_up * 1.15, 0, 255)

            # 4. Optional creator credit
            frame = frame * (1.0 - wm_a) + wm_rgb * wm_a

            proc.stdin.write(frame.astype(np.uint8).tobytes())

        proc.stdin.close()
        ret = proc.wait()
        if ret != 0:
            raise RuntimeError(f"FFmpeg exited with code {ret}")
    print(f"Rendered {args.output} ({width}x{height} @ {args.fps}fps, {args.duration}s, {n_pts} particles)")


if __name__ == '__main__':
    main()
