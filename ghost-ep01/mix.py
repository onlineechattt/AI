"""Mix: only what the camcorder's microphone would have recorded → mix.wav (48 kHz stereo). No score.
Fluorescent hum (Thai mains: 50 Hz → 100 Hz buzz) / ballasts / tape hiss / knocks through doors (far → near → inside 308) /
sneaker steps on terrazzo / clothing / breathing / barely audible whispers / camcorder mechanics / tracking tear /
2 s of digital silence / every ballast restriking at once.
All timings come from events.json (exported from the page's window.EV), the same source as the picture.
Structure and several recipes (hum, ballast tink, camera clack/motor, breathing, tear) follow the Lemo-Opuscar
Liminal Found Footage demo's mix.py (MIT)."""
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from scipy.ndimage import uniform_filter1d, maximum_filter1d
from core.audio.sfx import SR, bp, lp, hp, add, limit, compress
from core.audio import sampler as S

rng = np.random.default_rng(308)
E = json.load(open(os.path.join(HERE, 'events.json'))); DUR = E['dur']; EV = E['ev']; N = int(DUR * SR) + SR
ev = lambda ty: [e for e in EV if e['type'] == ty]
one = lambda ty: ev(ty)[0]
tt = np.arange(N) / SR
def nz(n): return rng.standard_normal(n)
def sec(d): return int(round(d * SR))
def env_ar(n, a, r):
    x = np.ones(n); na = min(n, sec(a)); x[:na] = np.linspace(0, 1, na)
    nr = min(n, sec(r)); x[n - nr:] *= np.exp(-np.linspace(0, 5, nr)); return x
def fade(n, fi=.01, fo=.01):
    x = np.ones(n); a, b = min(n, sec(fi)), min(n, sec(fo)); x[:a] = np.linspace(0, 1, a); x[n - b:] *= np.linspace(1, 0, b); return x
def bus(): return np.zeros((N, 2))
def put(b, x, t, g=1., pan=0.):
    if x.ndim == 2:
        i = sec(t); j = min(N, i + len(x))
        if 0 <= i < N and j > i: b[i:j] += x[:j - i] * g
    else: add(b, x.astype(np.float64), t, g, pan)

TREC0 = one('recOn')['t'] + .25; TOFF = one('recOff')['t']; TEND = one('end')['t']
TEAR = one('tear'); HUSH = one('hush')
tH0, tH1 = HUSH['t'], HUSH['t'] + HUSH['d']
FL = [e['t'] + .03 for e in ev('flick')]
def glight(t):
    g = np.ones_like(t)
    for f in FL:
        off = (t > f - .03) & (t < f + .1); g[off] = .025
        rec = (t >= f + .1) & (t < f + .25); g[rec] = np.minimum(g[rec], .5 + .5 * np.clip((t[rec] - f - .1) / .15, 0, 1))
    return g
G = glight(tt)
alive = ((tt > TREC0) & (tt < TOFF)).astype(float)

# ———————— Fluorescent hum: 100 Hz + harmonics, a buzzing inductor, a ballast whine ————————
# fewer tubes alive near the camera → the hum thins: after the creeping blackout, and after the tear
lights = np.ones(N)
for e in ev('lightdie'): lights -= .14 * (tt > e['t'])
lights -= .12 * (tt > TEAR['t'] + .3)
wob = 1 + .004 * np.sin(2 * np.pi * .13 * tt) + .002 * np.sin(2 * np.pi * .71 * tt)
ph = 2 * np.pi * 100 * np.cumsum(wob) / SR
hum = sum(a * np.sin(k * ph + k * 1.3) for k, a in [(1, 1.), (2, .55), (3, .42), (4, .22), (5, .16), (7, .06)])
buzz = bp(np.sign(np.sin(ph)) * .3 + nz(N) * .05, 900, 3200, 2) * .5
whine = np.sin(2 * np.pi * 8700 * tt + .3 * np.sin(2 * np.pi * .2 * tt)) * .05
hum_bed = (hum * .1 + buzz * .05 + whine * .22) * G * lights
for k in range(7):      # a failing tube somewhere: "bzzz"
    t0 = rng.uniform(3, 40); d = rng.uniform(.4, 1.1); n = sec(d)
    z = bp(nz(n), 1800, 4200, 2) * (rng.random(n // 480 + 1).repeat(480)[:n] > .5) * env_ar(n, .05, .2)
    hum_bed[sec(t0):sec(t0) + n] += z * .016
hum_bed *= alive
hb = np.stack([hum_bed, np.roll(hum_bed, 37)], 1)

hiss = hp(nz(N), 3500, 2) * .006
hiss = hiss * (alive + .45 * ((tt > TOFF + .25) & (tt < DUR)) * np.clip(1 - (tt - TEND) / 2.6, 0, 1))
hs = np.stack([hiss, np.roll(hiss, 91)], 1)

# ———————— Knocks: a knuckle on a plywood door. Modal body + knuckle click; heard through the door, down a tiled corridor ————————
def knock_raw(v=1.):
    n = sec(.45); t = np.arange(n) / SR
    exc = np.zeros(n); exc[:sec(.003)] = nz(sec(.003)) * np.hanning(sec(.003))
    exc[0] += 3.0
    body = np.zeros(n)
    for f, dec, g in [(118, .085, 1.0), (196, .06, .7), (312, .045, .55), (505, .03, .4), (840, .02, .3), (1480, .012, .2)]:
        f *= rng.uniform(.97, 1.03)
        body += np.sin(2 * np.pi * f * t) * np.exp(-t / dec) * g
    click = hp(nz(n), 1800) * np.exp(-t / .004) * .5
    thud = lp(nz(n), 260) * np.exp(-t / .02) * 1.2
    return (body + click + thud) * v
knk = bus()
for e in ev('knock'):
    d = e['dist']; x = knock_raw(rng.uniform(.9, 1.05) * (1.08 if e['i'] == 2 else 1.))
    if e['inside']: x = lp(x, 2600 if e.get('close') else 1700)          # heard through the door leaf
    x = lp(x, max(900, 6000 / (1 + d * .35)))                             # air + distance
    g = 1 / max(.8, d) ** .55 * (.62 if e.get('close') else 1.) * (1.7 if not e['inside'] else 1.)
    pan = 0. if e['room'] == 0 else (.35 if not e.get('close') else .55) * min(1, 6 / d)
    dry = np.stack([x * (1 - pan) ** .5, x * (1 + pan) ** .5], 1) / 1.2
    wet = S.room(np.pad(dry, ((0, sec(2.2)), (0, 0))).astype(np.float32), size=.55, mix=1.0, damp=.45)
    dmix = np.clip(1.1 - d / 22, .25, 1.)                                 # far knocks are mostly corridor reverb
    y = np.pad(dry, ((0, sec(2.2)), (0, 0))) * dmix + wet * (.35 + .5 * (1 - dmix))
    put(knk, y, e['t'], g * .9)
    if e.get('close'):     # the latch rattles in the frame
        n = sec(.09); r = hp(nz(n), 2500) * (rng.random(n // 300 + 1).repeat(300)[:n] > .6) * np.exp(-np.arange(n) / SR / .03)
        put(knk, r, e['t'] + .004, .05, .5)

# ———————— Foley ————————
fx = bus()
for e in ev('step'):     # canvas sneakers on terrazzo: a soft tap, sometimes a short rubber squeak
    n = sec(.16); t = np.arange(n) / SR; v = e['v'] * rng.uniform(.8, 1.1)
    tap = bp(nz(n), 300, 2200) * np.exp(-t / .018) + np.sin(2 * np.pi * rng.uniform(90, 120) * t) * np.exp(-t / .03) * .5
    put(fx, tap * v, e['t'], .14, rng.uniform(-.1, .1))
    if rng.random() < .35:
        m = sec(.07); tm = np.arange(m) / SR; f0 = rng.uniform(1700, 2600)
        sq = np.sin(2 * np.pi * np.cumsum(f0 + 400 * tm / tm[-1]) / SR) * np.sin(np.pi * tm / tm[-1]) ** 2
        put(fx, sq * v, e['t'] + .03, .018, rng.uniform(-.1, .1))
for e in ev('rustle'):
    d = rng.uniform(.35, .6); n = sec(d)
    x = bp(nz(n), 1500, 6500, 2) * env_ar(n, d * .3, d * .5) * (.5 + .5 * np.abs(uniform_filter1d(nz(n), 300)) * 8)
    put(fx, x * e['v'], e['t'], .07, rng.uniform(-.3, .3))
def clack(n=.08):
    k = sec(n); t = np.arange(k) / SR
    return hp(nz(k), 1500) * np.exp(-t / .006) + np.sin(2 * np.pi * 180 * t) * np.exp(-t / .02) * .8
def motor(d, f0, f1):
    k = sec(d); t = np.arange(k) / SR; f = np.linspace(f0, f1, k); p = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(p) + .4 * np.sin(2 * p) + .2 * np.sin(3 * p)) * env_ar(k, .05, d * .6) * .3 + bp(nz(k), 800, 3000) * .05 * env_ar(k, .05, d * .6)
r0 = one('recOn')['t']; put(fx, clack(), r0, .35); put(fx, motor(.9, 90, 230), r0 + .05, .12)
put(fx, clack(), TOFF, .45); put(fx, motor(.7, 230, 50), TOFF + .03, .14)
for e in ev('zoom'):
    k = sec(e['d']); t = np.arange(k) / SR; p = 2 * np.pi * np.cumsum(1350 + 60 * np.sin(2 * np.pi * 11 * t)) / SR
    x = (np.sin(p) + .15 * np.sign(np.sin(p))) * fade(k, .06, .1) + bp(nz(k), 2000, 5000) * .15 * fade(k, .06, .1)
    put(fx, bp(x, 700, 5000), e['t'], .03)
for e in ev('af'):
    for j in range(rng.integers(3, 6)):
        k = sec(.012); c = hp(nz(k), 3000) * np.exp(-np.arange(k) / SR / .002); put(fx, c, e['t'] + j * rng.uniform(.04, .09), .07)
def tink_zz(gain):
    k = sec(.14); t = np.arange(k) / SR
    tink = (np.sin(2 * np.pi * 3150 * t) + .6 * np.sin(2 * np.pi * 4720 * t)) * np.exp(-t / .03)
    zz = bp(np.sign(np.sin(2 * np.pi * 100 * t)) + nz(k) * .3, 1500, 4000) * np.exp(-t / .045)
    return (tink * .15 + zz * .3) * gain
for f in FL:
    put(fx, tink_zz(1), f - .03, .2); put(fx, tink_zz(1), f + .1, .17)
for e in ev('lightdie'):   # a tube dies: buzz → pop → tink, closer each time
    near = 1 / max(1.5, abs(e['z'] - 0.8)) ** .7
    put(fx, tink_zz(1.0), e['t'], .25 * near, .0)
    k = sec(.05); put(fx, lp(nz(k), 900) * np.exp(-np.arange(k) / SR / .012), e['t'] + .11, .12 * near)

# ———————— Breathing, close to the mic: rate follows the fear; held during the silence, then one long exhale ————————
br = bus()
def breath(tin, d_in, d_out, g):
    n1, n2 = sec(d_in), sec(d_out)
    a = bp(nz(n1), 900, 2800, 2) * np.sin(np.linspace(0, np.pi, n1)) ** 1.5
    b = bp(nz(n2), 400, 1900, 2) * np.sin(np.linspace(0, np.pi, n2)) ** 2 * .7
    put(br, a, tin, g); put(br, b, tin + d_in + .08, g)
WH = ev('whisper')
K2 = [e['t'] for e in ev('knock') if e['room'] == 314][0]
t = 1.4
while t < TOFF - .4:
    if t < K2: per, g = 3.8, .016
    elif t < tH0 - .5: per, g = 1.8, .036
    elif t < tH1 + .25: t = tH1 + .35; breath(t, .16, 1.4, .045); t += 2.0; continue
    else: per, g = 2.0, .032
    if not any(w['t'] - .5 < t < w['t'] + w['d'] for w in WH): breath(t, per * .3, per * .38, g * 1.5)
    t += per * rng.uniform(.92, 1.08)

# ———————— Whispers: the operator's voice (Gemini TTS takes in voice/), heard through the camcorder's own mic ————————
# Each line is decoded at SR, sped up where it would outrun its caption, band-limited like a cheap built-in mic,
# lightly compressed and placed just left of centre, very close and quiet. Missing files fall back to unvoiced syllables.
import subprocess
VOICE = [('line1.mp3', 1.0, 0.0, .40), ('line2.mp3', 1.0, -.05, .20), ('line3.mp3', 1.12, -.2, .36)]   # file, tempo, start offset (s), gain (≈10 dB over the bed in 300–5k)
def load_voice(fn, tempo):
    path = os.path.join(HERE, 'voice', fn)
    if not os.path.exists(path): return None
    af = 'atempo=%.3f' % tempo if tempo != 1.0 else 'anull'
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-af', af, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
vo = bus()
for i, w in enumerate(WH):
    y = load_voice(*VOICE[i][:2]) if i < len(VOICE) else None
    if y is not None:
        y = hp(y, 180); y = lp(y, 6500)
        y = compress(y / (np.abs(y).max() + 1e-9), .25, 3.0)
        y = y / (np.abs(y).max() + 1e-9)
        y *= fade(len(y), .01, .04)
        put(vo, y, w['t'] + VOICE[i][2], VOICE[i][3], -.05)
        continue
    nsyl = max(4, len(w['text'].replace(' ', '')) // 3 - 3); d = w['d']; n = sec(d)
    y = np.zeros(n)
    for k in range(nsyl):
        L = sec(rng.uniform(.09, .17)); s0 = int(k / nsyl * (n - L))
        f1 = rng.uniform(500, 900); f2 = rng.uniform(1200, 2400)
        src = nz(L)
        syl = bp(src, f1 * .8, f1 * 1.25, 2) * .8 + bp(src, f2 * .85, f2 * 1.15, 2) + bp(src, 3500, 7000, 2) * (.6 if rng.random() < .4 else .15)
        y[s0:s0 + L] += syl * np.sin(np.linspace(0, np.pi, L)) ** 1.2
    y = y + lp(y, 300) * .5
    y = compress(y / (np.abs(y).max() + 1e-9), .3, 3.0)
    put(br, y, w['t'], .07, -.05)

# ———————— Low drone: from the third knock up to the silence, then nothing ————————
K3 = [e['t'] for e in ev('knock') if e['room'] == 310][0]
dr_env = np.clip((tt - (K3 - .5)) / (tH0 - K3 + .5), 0, 1) ** 1.5 * (tt < tH0)
dr_env += .25 * np.clip((tt - (TEAR['t'] + .5)) / 4, 0, 1) * (tt < TOFF)          # a faint room-tone pressure after the jump
w = np.cumsum(nz(N)); w = hp(w - uniform_filter1d(w, SR), 18)
lw = lp(w, 70)
drone = (lw / (np.abs(lw).max() + 1e-9) * .6 + np.sin(2 * np.pi * 41 * tt) * .5 + np.sin(2 * np.pi * 43.5 * tt) * .4) * dr_env
drn = np.stack([drone, drone], 1)

# ———————— Assembly ————————
mix = hb * .5 + hs + fx + br + vo + knk * 1.0 + drn * .1
a, b = sec(TEAR['t']), sec(TEAR['t'] + TEAR['d'])
gate = uniform_filter1d(np.repeat((rng.random((b - a) // 960 + 1) > .45).astype(float), 960)[:b - a], 48)
mix[a:b] *= gate[:, None]
burst = bp(nz(b - a), 300, 7000) * .12 * np.sin(np.linspace(0, np.pi, b - a)) ** .5 + bp(nz(b - a), 60, 400) * .08
mix[a:b] += np.stack([burst, np.roll(burst, 13)], 1)
a, b = sec(tH0), sec(tH1); mix[a - sec(.004):a] *= np.linspace(1, 0, sec(.004))[:, None]; mix[a:b] = 0     # digital silence, tails included
k = sec(.5); t = np.arange(k) / SR
thunk = np.sin(2 * np.pi * 48 * t) * np.exp(-t / .12) + lp(nz(k), 500) * np.exp(-t / .05) * .6 + bp(np.sign(np.sin(2 * np.pi * 100 * t)), 1500, 4000) * np.exp(-t / .08) * .15
put(mix, thunk, tH1, .3)
a = sec(TOFF + .25); mix[a:] = hs[a:]
mix = mix[:int(DUR * SR)]
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
def db(x): return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)
print('mix peak %.3f  rms %.1f dB' % (np.abs(mix).max(), db(mix)))
for name, b_ in [('hum', hb * .5), ('hiss', hs), ('fx', fx), ('breath', br), ('voice', vo), ('knock', knk), ('drone', drn * .1)]:
    print('  %-7s %6.1f dB' % (name, db(b_[:int(DUR * SR)])))
