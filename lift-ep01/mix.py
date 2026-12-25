"""ลิฟต์ชั้น 13 · EP.1 mix → out/mix.wav (48 kHz stereo). What the guard room would sound like: the fluorescent
hum and the air conditioner, the DVR's fan, the lift machinery heard through the building (motor, a tick at every
floor), the chime and the doors on 13, the monitor switching cameras, the guard's chair, his two lines
(Gemini TTS, voice/), a low drone that grows from the 13th floor on, and the hit when she is inside.
Timings come from events.json (the page's window.EV). Helpers from the Lemo-Opuscar library (MIT)."""
import sys, os, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from scipy.ndimage import uniform_filter1d
from core.audio.sfx import SR, bp, lp, hp, add, limit, compress
from core.audio import sampler as S

rng = np.random.default_rng(13)
E = json.load(open(os.path.join(HERE, 'events.json'))); DUR = E['dur']; EV = E['ev']; N = int(DUR * SR) + SR
ev = lambda ty: [e for e in EV if e['type'] == ty]
one = lambda ty: ev(ty)[0]
tt = np.arange(N) / SR
def nz(n): return rng.standard_normal(n)
def sec(d): return int(round(d * SR))
def fade(n, fi=.01, fo=.01):
    x = np.ones(n); a, b = min(n, sec(fi)), min(n, sec(fo)); x[:a] = np.linspace(0, 1, a); x[n - b:] *= np.linspace(1, 0, b); return x
def bus(): return np.zeros((N, 2))
def put(b, x, t, g=1., pan=0.):
    if x.ndim == 2:
        i = sec(t); j = min(N, i + len(x))
        if 0 <= i < N and j > i: b[i:j] += x[:j - i] * g
    else: add(b, x.astype(np.float64), t, g, pan)
def norm(x): return x / (np.abs(x).max() + 1e-9)

T_LOST = one('lost')['t']; T_END = one('end')['t']
SW = [e['t'] for e in ev('switch')]
T_FULL, T_QUAD = SW[0], SW[1]
T_HIT = one('hit')['t']
DOORS = ev('doors'); T_OPEN = DOORS[0]['t']

# ———————— Room bed: tube hum (100 Hz + harmonics), the air con's hiss, the DVR fan ————————
hum = sum(np.sin(2 * np.pi * 100 * k * tt + k) / k ** 1.3 for k in range(1, 7))
hum = hum * (1 + .04 * np.sin(2 * np.pi * .3 * tt))
air = lp(hp(nz(N), 120), 1800)
fan = bp(nz(N), 300, 900, 2) * (1 + .1 * np.sin(2 * np.pi * 37 * tt))
bed = norm(hum) * .05 + norm(air) * .06 + norm(fan) * .025
bed_on = np.clip(tt / .4, 0, 1) * (tt < T_LOST + .05)
bedS = np.stack([bed * bed_on, bed * bed_on * .97], 1)

# ———————— Lift machinery, far away through the walls: a low motor while the car runs, a tick each floor ————————
lift = bus()
for m in ev('motor'):
    n = sec(m['d'] + .6); x = np.arange(n) / SR
    f = 46 + 2 * np.sin(2 * np.pi * .2 * x)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) + .4 * np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR)
    rumble = lp(nz(n), 160)
    y = (norm(tone) * .7 + norm(rumble) * .5) * fade(n, .5, .5)
    put(lift, lp(y, 400), m['t'], .22, .1)
for p in ev('pass'):
    n = sec(.18); x = np.arange(n) / SR
    y = (np.sin(2 * np.pi * 820 * x) * .3 + bp(nz(n), 1500, 4000, 2) * .5) * np.exp(-x / .025)
    put(lift, y, p['t'], .05, .1)

# ———————— On 13: the chime, the doors, the far bulb's buzz, the car light dying ————————
fx = bus()
d = one('ding'); n = sec(2.4); x = np.arange(n) / SR
ding = (np.sin(2 * np.pi * 1318 * x) + .5 * np.sin(2 * np.pi * 2637 * x) + .2 * np.sin(2 * np.pi * 3955 * x)) * np.exp(-x / .5)
put(fx, ding * .7, d['t'], .09, .05)
for dr in DOORS:
    n = sec(dr['d'] + .3); x = np.arange(n) / SR
    roll = bp(nz(n), 180, 900, 2) * (1 + .3 * np.sin(2 * np.pi * 7 * x))
    whine = np.sin(2 * np.pi * np.cumsum(220 + 60 * x / dr['d']) / SR) * .25
    y = (norm(roll) + whine) * fade(n, .12, .25)
    end = np.zeros(n); k = sec(dr['d']); L = min(n - k, sec(.15)); end[k:k + L] = bp(nz(L), 120, 700, 2) * np.exp(-np.arange(L) / SR / .03) * 2
    put(fx, y + end, dr['t'], .08, .05)
for b in ev('buzz'):
    n = sec(b['d']); x = np.arange(n) / SR
    chop = (np.sin(2 * np.pi * 14 * x + rng.uniform(0, 6)) > -.2).astype(float)
    y = (np.sin(2 * np.pi * 120 * x) + .5 * np.sign(np.sin(2 * np.pi * 120 * x))) * uniform_filter1d(chop, sec(.01))
    put(fx, lp(y, 2500), b['t'], .025, .2)
for f in ev('flick'):
    n = sec(.35); x = np.arange(n) / SR
    put(fx, bp(nz(n), 2000, 6000, 2) * np.exp(-x / .04), f['t'], .06, 0)               # the tube's pop as it dies
    n2 = sec(.3); x2 = np.arange(n2) / SR
    put(fx, (bp(nz(n2), 2000, 6000, 2) * .6 + np.sin(2 * np.pi * 120 * x2) * .3) * np.exp(-x2 / .1), f['t'] + f['d'], .05, 0)

# ———————— The monitor: a click and a burst of static when it switches cameras; every feed dropping at the end ————————
mon = bus()
for t in SW:
    n = sec(.35); x = np.arange(n) / SR
    y = bp(nz(n), 800, 7000, 2) * np.exp(-x / .09)
    clk = np.zeros(n); L = sec(.012); clk[:L] = hp(nz(L), 2000) * 2
    put(mon, y * .6 + clk, t - .02, .09, 0)
n = sec(.8); x = np.arange(n) / SR
put(mon, bp(nz(n), 400, 8000, 2) * np.exp(-x / .35), T_LOST, .14, 0)
for c in ev('chair'):
    n = sec(.6); x = np.arange(n) / SR
    creak = np.sin(2 * np.pi * np.cumsum(380 + 140 * np.sin(2 * np.pi * 3 * x)) / SR) * bp(nz(n), 300, 1500, 2) * .5
    put(mon, creak * np.sin(np.pi * x / .6) * c.get('v', 1), c['t'], .06, -.3)

# ———————— Low drone from the moment the doors open on 13, and the hit when she is inside ————————
dr_env = np.clip((tt - T_OPEN) / 12, 0, 1) ** 1.4 * (tt < T_LOST)
w = np.cumsum(nz(N)); w = hp(w - uniform_filter1d(w, SR), 18)
drone = norm(lp(w, 70)) * .6 + np.sin(2 * np.pi * 41 * tt) * .5 + np.sin(2 * np.pi * 43.5 * tt) * .4
drone *= dr_env
drn = np.stack([drone, drone], 1)
n = sec(2.5); x = np.arange(n) / SR
hit = (np.sin(2 * np.pi * (55 - 20 * x) * x) * np.exp(-x / .6) + lp(nz(n), 200) * np.exp(-x / .25) * .7)
put(fx, hit, T_HIT, .35, 0)

# ———————— The guard's lines: in his room, near the camera's microphone; a short room tail ————————
vo = bus()
VOICE_GAIN = [.75, .7]
for v in ev('voice'):
    path = os.path.join(HERE, 'voice', v['file'])
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    y = np.frombuffer(raw, np.float32).astype(float)
    y = lp(hp(y, 160), 7000)
    y = norm(compress(norm(y), .3, 3.0)) * fade(len(y), .01, .05)
    dry = np.stack([y * 1.05, y * .95], 1)
    dry = np.pad(dry, ((0, sec(1.0)), (0, 0)))
    wet = S.room(dry.astype(np.float32), size=.25, mix=1.0, damp=.6)
    put(vo, (dry + wet * .25) * VOICE_GAIN[v['i']], v['t'])

# ———————— Assembly ————————
mix = bedS + lift + fx + mon + vo + drn * .1
mix = mix[:int(DUR * SR)]
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
def db(x): return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)
print('mix peak %.3f  rms %.1f dB' % (np.abs(mix).max(), db(mix)))
for name, b_ in [('bed', bedS), ('lift', lift), ('fx', fx), ('monitor', mon), ('voice', vo), ('drone', drn * .1)]:
    print('  %-8s %6.1f dB' % (name, db(b_[:int(DUR * SR)])))
