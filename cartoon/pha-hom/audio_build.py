"""ฝากไว้ในผ้าห่ม — soundtrack 172 s: Thai Edge-TTS voice lines + synthesized music bed, ambience and SFX.
Run: SSL_CERT_FILE=/root/.ccr/ca-bundle.crt python3 audio_build.py   (uses $HTTPS_PROXY for TTS)
Outputs in audio/: lines/*.wav, stem_voice.wav, stem_music.wav, stem_sfx.wav, mix_raw.wav
"""
import asyncio, os, subprocess, wave, pathlib
import numpy as np
from scipy.signal import lfilter, fftconvolve
import edge_tts

SR = 48000
DUR = 172
here = pathlib.Path(__file__).parent
out = here / "audio"; (out / "lines").mkdir(parents=True, exist_ok=True)
tmp = out / "tmp"; tmp.mkdir(exist_ok=True)
PROXY = os.environ.get("HTTPS_PROXY")

# voices: (edge voice, rate, pitch, local pitch factor, local tempo)
# Premwadee only answers with default prosody here, and Achara does not answer at all, so the
# female voices are shaped locally with ffmpeg (grandma: lower + slower; mom: slightly slower).
V = {
    "narr": ("th-TH-NiwatNeural", "-12%", "-6Hz", 1.0, 1.0),
    "nont": ("th-TH-NiwatNeural", "-6%", "+0Hz", 1.0, 1.0),
    "nont_soft": ("th-TH-NiwatNeural", "-16%", "-2Hz", 1.0, 1.0),
    "yai": ("th-TH-PremwadeeNeural", "+0%", "+0Hz", 0.88, 0.86),
    "mom": ("th-TH-PremwadeeNeural", "+0%", "+0Hz", 1.03, 0.94),
}
# (scene, slot start, slot end, speaker, text)
LINES = [
    (1, 0.8, 4.9, "narr", "บางครั้ง... คนที่จากไป ก็ยังมีเรื่องที่ยังฝากไว้"),
    (2, 5.8, 9.8, "nont", "สวัสดีครับ ผมมารับงานซ่อมประตูครับ"),
    (3, 11.2, 15.8, "nont_soft", "ยายครับ... มีอะไรให้ผมช่วยไหมครับ"),
    (4, 16.8, 22.8, "yai", "ยายอยากให้หลานสบายตัว และให้แม่เขารู้ว่า อะไรช่วยเขาได้บ้าง"),
    (5, 24.5, 29.8, "nont", "ขอผมช่วยจัดของให้น้องหน่อยนะครับ"),
    (6, 31.0, 37.6, "yai", "ตอนอาบน้ำ ยายชอบให้หลานสบายๆ ไม่ร้องไห้"),
    (7, 39.2, 45.5, "mom", "แม่เคยทำแบบนี้ให้หนูเหมือนกันนะ"),
    (9, 55.0, 61.6, "yai", "ยายรู้ว่าเขาโตมาดี ขอให้ทุกคนรู้ตรงกันนะ"),  # original wording made Premwadee fail every time
    (10, 63.0, 69.6, "nont", "ยายอยากให้ผมบอกเขาว่า ใครช่วยดูแลน้องได้บ้าง ใช่ไหมครับ"),
    (11, 72.0, 79.0, "nont", "ลองให้ทุกคนมาช่วยกันตามตารางนี้ดูไหมครับ"),
    (12, 81.5, 87.6, "mom", "ขอบคุณนะคะ... ฉันเองก็ไม่รู้จะเริ่มยังไง"),
    (14, 97.5, 103.5, "yai", "อบอุ่นดีนะ... ยายเห็นแล้วสบายใจ"),
    (16, 113.5, 119.6, "mom", "เวลาออกไปข้างนอก แม่ก็ดูแลเรื่องนี้ไว้ด้วยนะ"),
    (18, 130.0, 135.6, "yai", "ยายไปสบายใจแล้วนะ... ขอบใจนะหลานชาย"),
    (19, 137.5, 143.6, "nont_soft", "ไปดีนะครับยาย... เดินทางปลอดภัยนะครับ"),
    (21, 156.5, 163.0, "mom", "วันนี้รู้สึกอบอุ่นเป็นพิเศษเลยนะ"),
]
SCENES = [(1,0,5),(2,5,10),(3,10,16),(4,16,23),(5,23,30),(6,30,38),(7,38,46),(8,46,54),(9,54,62),(10,62,70),(11,70,80),
          (12,80,88),(13,88,96),(14,96,104),(15,104,112),(16,112,120),(17,120,128),(18,128,136),(19,136,144),(20,144,154),(21,154,164),(22,164,172)]

def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()

def write(path, x, ch=1):
    x = np.clip(x, -1, 1)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(ch); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())

def trim(x, thr=0.008):
    idx = np.where(np.abs(x) > thr)[0]
    return x[max(0, idx[0] - 480):idx[-1] + 2400] if len(idx) else x

async def tts():
    for i, (sc, a, b, who, text) in enumerate(LINES):
        p = tmp / f"l{i:02d}.mp3"
        if p.exists() and p.stat().st_size > 1000: continue
        v, r, pi, _, _ = V[who]
        await asyncio.sleep(2)
        for attempt in range(7):
            try:
                await edge_tts.Communicate(text, v, rate=r, pitch=pi, proxy=PROXY).save(str(p)); break
            except Exception as e:
                print("retry", i, e.__class__.__name__); await asyncio.sleep(6 + 6 * attempt)

def stretch(x, tempo):
    src = tmp / "s.wav"; dst = tmp / "d.wav"; write(src, x)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-af", f"atempo={tempo:.4f}", str(dst)], check=True)
    return load(dst)

rng = np.random.default_rng(11)
def reverb_ir(sec, decay, bright=0.5):
    n = int(sec * SR); tt = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-tt * decay)
    ir = lfilter([bright], [1, -(1 - bright)], ir)
    ir[0] = 1.0
    return ir / np.abs(ir).sum() * 6

asyncio.run(tts())
N = SR * DUR
t = np.arange(N) / SR
vo = np.zeros(N, np.float32)
spans = []
ghost_ir = reverb_ir(1.6, 3.0, 0.35)
room_ir = reverb_ir(0.4, 14, 0.5)
for i, (sc, a, b, who, text) in enumerate(LINES):
    x = trim(load(tmp / f"l{i:02d}.mp3"))
    pf, tp = V[who][3], V[who][4]
    if pf != 1.0 or tp != 1.0:
        src = tmp / "s.wav"; dst = tmp / "d.wav"; write(src, x)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-af",
                        f"asetrate={int(SR*pf)},aresample={SR},atempo={tp/pf:.4f}", str(dst)], check=True)
        x = load(dst)
    slot = b - a
    if len(x) / SR > slot:
        x = stretch(x, min(len(x) / SR / slot, 1.25))
    x = x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * 0.11          # level-match lines
    if who == "yai":                                         # soft, airy ghost voice
        wet = fftconvolve(x, ghost_ir)[:len(x) + SR]
        dry = np.concatenate([x, np.zeros(SR)])
        x = 0.82 * dry + 0.30 * wet
    else:
        x = np.concatenate([x, np.zeros(SR // 4)])
        x = x + 0.12 * fftconvolve(x, room_ir)[:len(x)]
    s = int(a * SR); x = x[:N - s]
    vo[s:s + len(x)] += x
    spans.append((a, a + len(x) / SR))
    write(out / "lines" / f"{i+1:02d}_sc{sc:02d}_{who}.wav", x)
    print(f"line {i+1:02d} sc{sc:02d} {who:9s} {a:6.1f}-{a+len(x)/SR:6.1f}s  slot ends {b}")

# ---------------- music: original soft score (pad + plucked melody), chord per 3.43 s (4 beats @ 70 bpm) ----------------
def midi(n): return 440 * 2 ** ((n - 69) / 12)
CH = {"C": [48, 52, 55, 60, 64], "F": [41, 48, 53, 57, 60], "G": [43, 50, 55, 59, 62], "Am": [45, 52, 57, 60, 64],
      "Em": [40, 47, 52, 55, 59], "Dm": [38, 50, 53, 57, 62]}
SECTIONS = [  # (start, end, progression, pluck density, brightness)
    (0, 46, ["F", "C", "Am", "G"], 0.35, 0.6),
    (46, 104, ["C", "G", "Am", "F"], 0.55, 0.8),
    (104, 128, ["C", "F", "C", "G"], 0.7, 1.0),
    (128, 154, ["Am", "F", "C", "G", "Am", "Em", "F", "G"], 0.45, 0.7),
    (154, 172, ["F", "C", "Dm", "G", "C"], 0.35, 0.65),
]
BEAT = 60 / 70; BAR = 4 * BEAT
music = np.zeros(N, np.float32)
def add(sig, at):
    s = int(at * SR); e = min(N, s + len(sig))
    if e > s: music[s:e] += sig[:e - s]
def pad(notes, dur, amp):
    n = int(dur * SR); tt = np.arange(n) / SR
    env = np.minimum(1, tt / 1.2) * np.minimum(1, (dur - tt) / 1.4).clip(0)
    sig = sum(np.sin(2 * np.pi * midi(m) * tt + 0.3 * np.sin(2 * np.pi * 0.2 * tt)) + 0.35 * np.sin(2 * np.pi * midi(m) * 2.003 * tt)
              for m in notes)
    return amp * env * sig / len(notes)
def pluck(m, amp, dec=2.6):
    n = int(2.5 * SR); tt = np.arange(n) / SR
    f = midi(m)
    sig = (np.sin(2 * np.pi * f * tt) + 0.45 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt * 3)
           + 0.18 * np.sin(2 * np.pi * 3 * f * tt) * np.exp(-tt * 6))
    return amp * sig * np.exp(-tt * dec) * np.minimum(1, tt / 0.004)
mrng = np.random.default_rng(3)
for (a, b, prog, dens, br) in SECTIONS:
    k = 0; at = a
    while at < b - 0.2:
        ch = CH[prog[k % len(prog)]]; dur = min(BAR, b - at)
        add(pad(ch[:3], dur + 1.2, 0.05 * br), at)
        add(0.6 * pad([ch[0] - 12], dur + 1.2, 0.05), at)
        for beat in range(4):
            if mrng.random() < dens or beat == 0:
                m = ch[mrng.integers(2, 5)] + 12
                add(pluck(m, 0.045 * (0.8 + 0.4 * br)), at + beat * BEAT + mrng.normal(0, 0.012))
        k += 1; at += BAR
# final tonic chord ring-out
add(pad(CH["C"][:3], 6, 0.05), 166.5); add(pluck(72, 0.05, 1.2), 166.5); add(pluck(76, 0.04, 1.2), 167.3); add(pluck(79, 0.04, 1.0), 168.1)
music = music + 0.35 * fftconvolve(music, reverb_ir(2.2, 2.4, 0.3))[:N]
fade = np.clip((DUR - t) / 4.0, 0, 1) * np.clip(t / 2.0, 0, 1)
music *= fade
# duck music under dialogue
duck = np.ones(N, np.float32)
for (a, e) in spans:
    duck[int(max(0, a - 0.25) * SR):int(min(DUR, e + 0.3) * SR)] = 0.45
duck = lfilter([0.0004], [1, -0.9996], duck) / 1.0
music *= duck

# ---------------- ambience + SFX ----------------
sfx = np.zeros(N, np.float32)
noise = rng.standard_normal(N).astype(np.float32)
def env(a, b, f=0.8):
    return (np.clip((t - a) / f, 0, 1) * np.clip((b - t) / f, 0, 1)).astype(np.float32)
room = lfilter([0.01], [1, -0.99], noise) * 3
crick = np.zeros(N, np.float32)          # evening crickets: chirp trains around 4.2-4.8 kHz
for c in range(5):
    f0 = 4200 + 150 * c; rate = 2.2 + 0.4 * c; ph = rng.random()
    gate = (np.sin(2 * np.pi * rate * t + ph * 6) > 0.55).astype(np.float32)
    gate *= (np.sin(2 * np.pi * 38 * t) > 0).astype(np.float32)
    crick += gate * np.sin(2 * np.pi * f0 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.05 * t + c))
crick = lfilter([0.3], [1, -0.7], crick)
birds = np.zeros(N, np.float32)
for at in np.arange(104.5, 128, 1.7) + rng.random(len(np.arange(104.5, 128, 1.7))) * 0.8:
    n = int(0.18 * SR); tt = np.arange(n) / SR; f0 = 2600 + rng.random() * 1400
    sig = np.sin(2 * np.pi * (f0 * tt + 2500 * np.sin(2 * np.pi * 9 * tt) / (2 * np.pi * 9))) * np.sin(np.pi * tt / tt[-1]) ** 2
    s = int(at * SR); birds[s:s + n] += sig[:max(0, N - s)]
wind = lfilter([0.02], [1, -0.98], noise) * 4 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.08 * t))
indoor = [(5, 54), (70, 104), (154, 172)]
for a, b in indoor: sfx += 0.05 * room * env(a, b)
for a, b in [(0, 5.5), (53.5, 70.5), (127.5, 154)]: sfx += 0.018 * crick * env(a, b, 1.0) + 0.04 * wind * env(a, b, 1.0)
sfx += (0.05 * birds + 0.05 * wind) * env(103.5, 128.5, 1.0)
def hit(at, sig, amp=1.0):
    s = int(at * SR); e = min(N, s + len(sig)); sfx[s:e] += amp * sig[:e - s]
def knock(f=170, dec=28):
    n = int(0.25 * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt) * np.exp(-tt * dec) + 0.3 * rng.standard_normal(n) * np.exp(-tt * 90))
for k in range(5): hit(5.2 + k * 0.55, knock(150 + 10 * (k % 2)), 0.12)          # footsteps on wooden floor (sc2)
for k in range(5): hit(128.4 + k * 0.6, knock(150 + 10 * (k % 2)), 0.1)        # footsteps (sc18)
for k in range(4): hit(164.8 + k * 0.7, knock(140, 34), 0.05)                    # quiet exit (sc22)
def chime(at, notes=(84, 88, 91, 96), amp=0.05, gap=0.12):
    for j, m in enumerate(notes):
        n = int(2.5 * SR); tt = np.arange(n) / SR
        hit(at + j * gap, np.sin(2 * np.pi * midi(m) * tt) * np.exp(-tt * 2.2), amp)
chime(10.6)                                   # ghost revealed (sc3)
chime(46.5, (79, 83, 86, 91), 0.04)            # Yai glows (sc8)
chime(97.0, (79, 84, 88), 0.035)               # warm glow (sc14)
for k in range(14): chime(144.5 + k * 0.62, (84 + (k * 5) % 12 + 7,), 0.03)  # dissolving into light (sc20)
for k in range(22):                           # bubble pops (sc7 memory)
    at = 38.4 + rng.random() * 7.2; n = int(0.05 * SR); tt = np.arange(n) / SR; f0 = 900 + rng.random() * 900
    hit(at, np.sin(2 * np.pi * (f0 * tt + 9000 * tt ** 2)) * np.exp(-tt * 70), 0.06)
for k in range(3):                            # paper slide + set down (sc11)
    hit(73.0 + k * 0.08, lfilter([0.2], [1, -0.8], rng.standard_normal(int(0.2 * SR))) * np.hanning(int(0.2 * SR)), 0.25)
for at in (88.6, 90.1, 92.4, 94.0):           # dish clinks at dinner (sc13)
    n = int(0.6 * SR); tt = np.arange(n) / SR
    hit(at, (np.sin(2 * np.pi * 2350 * tt) + 0.6 * np.sin(2 * np.pi * 3710 * tt)) * np.exp(-tt * 9), 0.025)
for k in range(3): hit(114.0 + k * 0.35, lfilter([0.5], [1, -0.4], rng.standard_normal(int(0.12 * SR))) * np.hanning(int(0.12 * SR)), 0.05)  # spray (sc16)
sfx = sfx + 0.15 * fftconvolve(sfx, room_ir)[:N]
sfx *= np.clip(t / 1.5, 0, 1) * np.clip((DUR - t) / 3.0, 0, 1)

write(out / "stem_voice.wav", vo)
write(out / "stem_music.wav", music)
write(out / "stem_sfx.wav", sfx)
mix = vo + music + sfx
mix *= 0.9 / np.abs(mix).max()
write(out / "mix_raw.wav", mix)
print("done", round(np.sqrt(np.mean(vo ** 2)), 4), round(np.sqrt(np.mean(music ** 2)), 4), round(np.sqrt(np.mean(sfx ** 2)), 4))
