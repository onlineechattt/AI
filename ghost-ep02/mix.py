"""EP.2 mix: only what the camcorder's microphone would have recorded → mix.wav (48 kHz stereo). No score.
Fluorescent hum / tape hiss / knocks from inside 308 / the lens bumping the door / a light switch and somebody moving,
heard through the door / the lever, the latch, a slow hinge creak / the door shutting behind him / sneaker steps, clothing,
breathing / the operator's two whispered lines (Gemini TTS, voice/) / camcorder mechanics.
All timings come from events.json (exported from the page's window.EV), the same source as the picture.
Structure and several recipes (hum, ballast tink, camera clack/motor, breathing) follow the Lemo-Opuscar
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
T_LAMP = one('switch')['t']; T_SHUT = one('shut')['t']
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

# ———————— This episode's door and room sounds ————————
def through_door(x, f=1500): return lp(x, f)
def mixa(*xs):
    n = max(len(x) for x in xs); y = np.zeros(n)
    for x in xs: y[:len(x)] += x
    return y
def metal_click(k=.06, f=2600, dec=.008):
    n = sec(k); t = np.arange(n) / SR
    return bp(nz(n), f * .6, f * 1.8) * np.exp(-t / dec) + np.sin(2 * np.pi * f * 1.3 * t) * np.exp(-t / (dec * 1.5)) * .4
def thud(k=.35, f=90, dec=.06):
    n = sec(k); t = np.arange(n) / SR
    return np.sin(2 * np.pi * f * t) * np.exp(-t / dec) + lp(nz(n), 400) * np.exp(-t / (dec * .4)) * .8
for e in ev('bump'):       # the lens hood touches the door: a soft plastic knock
    put(fx, mixa(thud(.2, 160, .025) * .7, metal_click(.04, 1800, .004) * .3), e['t'], .09)
for e in ev('switch'):     # the desk lamp switched off, behind the door
    put(fx, through_door(mixa(metal_click(.05, 2200, .006), thud(.12, 220, .015) * .5), 1800), e['t'], .16, .15)
for e in ev('pickup'):     # something lifted off the desk, a chair scraping a little, all through the door
    n = sec(1.1); scrape = bp(nz(n), 300, 1400) * env_ar(n, .25, .5) * (.6 + .4 * np.sin(np.linspace(0, 9, n)) ** 2)
    put(fx, through_door(scrape, 1200), e['t'], .05, .15); put(fx, through_door(thud(.25, 130, .03), 900), e['t'] + .55, .08, .15)
for e in ev('handle'):     # the lever pressed down from inside: spring and a dry squeal
    d = e['d']; n = sec(d); tt_ = np.arange(n) / SR
    f = 900 + 500 * tt_ / d; sq = np.sin(2 * np.pi * np.cumsum(f) / SR) * (.5 + .5 * np.sin(2 * np.pi * 23 * tt_)) * env_ar(n, .15, .3)
    spring = bp(nz(n), 3000, 7000) * env_ar(n, .05, .2) * .4
    put(fx, (sq * .25 + spring) * .5, e['t'], .09, .25)
for e in ev('latch'):
    put(fx, mixa(metal_click(.08, 2400, .01), metal_click(.06, 3400, .006) * .6), e['t'], .2, .25)
for e in ev('creak'):      # a slow hinge creak: stick-slip of a dry hinge, pitch wandering, with the leaf's wooden body under it
    d = e['d']; n = sec(d); t_ = np.arange(n) / SR
    f0 = 420 + 160 * np.sin(np.pi * t_ / d) + 60 * uniform_filter1d(nz(n), 2000) * 30
    saw = 2 * ((np.cumsum(f0) / SR) % 1) - 1
    grit = (rng.random(n) < (20 + 40 * np.sin(np.pi * t_ / d)) / SR).astype(float)
    body = bp(saw, 350, 2600, 2) * (.6 + .4 * uniform_filter1d(grit, 400) * 50)
    cr = body * np.sin(np.pi * np.clip(t_ / d, 0, 1)) ** .6
    dry = np.stack([cr * .8, cr * 1.1], 1)
    wet = S.room(np.pad(dry, ((0, sec(2.0)), (0, 0))).astype(np.float32), size=.5, mix=1.0, damp=.5)
    put(fx, np.pad(dry, ((0, sec(2.0)), (0, 0))) + wet * .4, e['t'], .055)
for e in ev('shut'):       # behind him: the door shuts, not slammed, the latch catches
    x = mixa(thud(.5, 85, .08), metal_click(.08, 2400, .01) * .5)
    dry = np.stack([x * .7, x * 1.2], 1)
    wet = S.room(np.pad(dry, ((0, sec(2.2)), (0, 0))).astype(np.float32), size=.6, mix=1.0, damp=.45)
    put(fx, np.pad(dry, ((0, sec(2.2)), (0, 0))) + wet * .5, e['t'], .22)

# ———————— Breathing, close to the mic: rate follows the fear; held during the silence, then one long exhale ————————
br = bus()
def breath(tin, d_in, d_out, g):
    n1, n2 = sec(d_in), sec(d_out)
    a = bp(nz(n1), 900, 2800, 2) * np.sin(np.linspace(0, np.pi, n1)) ** 1.5
    b = bp(nz(n2), 400, 1900, 2) * np.sin(np.linspace(0, np.pi, n2)) ** 2 * .7
    put(br, a, tin, g); put(br, b, tin + d_in + .08, g)
WH = ev('whisper')
t = 1.0
while t < TOFF - .4:
    if t < 7.6: per, g = 2.4, .03
    elif t < 17.0: per, g = 3.0, .018          # holding still at the viewer: shallow, slow
    elif t < 24.0: per, g = 1.5, .04
    else: per, g = 1.7, .036
    if not any(w['t'] - .5 < t < w['t'] + w['d'] for w in WH): breath(t, per * .3, per * .38, g * 1.5)
    t += per * rng.uniform(.92, 1.08)

# ———————— Whispers: the operator's voice (Gemini TTS takes in voice/), heard through the camcorder's own mic ————————
# Each line is decoded at SR, sped up where it would outrun its caption, band-limited like a cheap built-in mic,
# lightly compressed and placed just left of centre, very close and quiet. Missing files fall back to unvoiced syllables.
import subprocess
VOICE = [('line1.mp3', 1.0, 0.0, .52), ('line2.mp3', 1.0, 0.0, .66)]   # file, tempo, start offset (s), gain (≈10 dB over the bed in 300–5k)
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

# ———————— Low drone: rises after the lamp goes out, peaks while he looks up the open corridor, then almost nothing ————————
dr_env = np.clip((tt - T_LAMP) / 14, 0, 1) ** 1.5 * (1 - np.clip((tt - 31.5) / 3, 0, 1) * .8) * (tt < TOFF)
w = np.cumsum(nz(N)); w = hp(w - uniform_filter1d(w, SR), 18)
lw = lp(w, 70)
drone = (lw / (np.abs(lw).max() + 1e-9) * .6 + np.sin(2 * np.pi * 41 * tt) * .5 + np.sin(2 * np.pi * 43.5 * tt) * .4) * dr_env
drn = np.stack([drone, drone], 1)

# ———————— Assembly ————————
mix = hb * .5 + hs + fx + br + vo + knk * 1.0 + drn * .1
a = sec(TOFF + .25); mix[a:] = hs[a:]
mix = mix[:int(DUR * SR)]
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
def db(x): return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)
print('mix peak %.3f  rms %.1f dB' % (np.abs(mix).max(), db(mix)))
for name, b_ in [('hum', hb * .5), ('hiss', hs), ('fx', fx), ('breath', br), ('voice', vo), ('knock', knk), ('drone', drn * .1)]:
    print('  %-7s %6.1f dB' % (name, db(b_[:int(DUR * SR)])))
