"""Score + sfx for the What-If Flat demo. Usage: python mix.py <LIB> <events.json> <out.wav>"""
import sys, json, numpy as np, soundfile as sf
sys.path.insert(0, sys.argv[1] + '/core/audio')
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, brown, click, whoosh, pop, thump, heartbeat, add, limit

ev = json.load(open(sys.argv[2], encoding='utf-8'))
DUR = ev['dur']; N = int(DUR * SR)
mus = np.zeros((N, 2)); fx = np.zeros((N, 2))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
BEAT = .6  # 100 bpm

def saw_pad(freqs, d, att=.6, cut=900):
    tt = t_(d); x = np.zeros_like(tt)
    for f in freqs:
        for det in (-.004, .004):
            for k in range(1, 7): x += np.sin(2 * np.pi * f * (1 + det) * k * tt) / k
    x = lp(x, cut); e = np.minimum(1, tt / att) * np.minimum(1, (d - tt) / .4)
    return norm(x) * e

# chords per bar (2.4 s): Am, F, Dm, E  (midi)
CH = [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]]
ROOT = [33, 29, 26, 28]
for b in range(7):
    t0 = b * 2.4
    if t0 >= 16.15: break
    d = min(2.5, 16.15 - t0)
    add(mus, saw_pad([hz(m) for m in CH[b % 4]], d, att=.3), t0, .16)
# sub pulse on eighths
t = 0.0
while t < 16.15:
    i = int(t // 2.4) % 4; d = .28; tt = t_(d)
    x = np.tanh(2.2 * np.sin(2 * np.pi * hz(ROOT[i] + 12) * tt)) * env_exp(d, .12)
    g = .2 if t < 4 else .32
    add(mus, x, t, g * (1.25 if int(round(t / .3)) % 2 == 0 else .8))
    t += .3
# hats on 16ths (S2–S4), kicks on beats in the chase
t = 4.0
while t < 16.15:
    h = hp(noise(.05), 7000) * env_exp(.05, .012); add(mus, h, t, .08 if int(round(t / .15)) % 2 else .14, pan=.3); t += .15
t = 8.2
while t < 12.2:
    add(mus, thump(1, 60), t, .5); t += BEAT
# S5: soft Am(add9) after the silence
add(mus, saw_pad([hz(57), hz(64), hz(71), hz(72)], DUR - 16.6, att=1.2, cut=700), 16.6, .2)

def growl(d=.9):
    tt = t_(d); x = bp(lp(brown(d), 600), 70, 500) * (1 + .6 * np.sin(2 * np.pi * 17 * tt))
    return norm(x) * np.sin(np.pi * tt / d) ** 1.5
def riser(d):
    tt = t_(d); f = 200 + 1600 * (tt / d) ** 2
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * .4 + bp(noise(d), 1500, 6000) * .6
    return norm(x) * (tt / d) ** 2
def wind(d):
    tt = t_(d); return norm(lp(brown(d), 450)) * (.6 + .4 * np.sin(2 * np.pi * .3 * tt)) * np.minimum(1, tt / .8)

for e in ev['ev']:
    k, at = e['type'], e['t']
    if k == 'pop': add(fx, pop(), at, .35)
    elif k == 'thump': add(fx, thump(1, 85), at, .7); add(fx, pop(), at, .2)
    elif k == 'tick': add(fx, click(1.3), at, .4, pan=.2)
    elif k == 'whoosh': add(fx, whoosh(.4), at - .2, .45)
    elif k == 'growl': add(fx, growl(), at, .55, pan=.4)
    elif k == 'heart': add(fx, heartbeat(), at, .45)
    elif k == 'stinger':
        g = e.get('v', 1.0); add(fx, thump(1, 45), at, .9 * g); add(fx, lp(noise(.6), 900) * env_exp(.6, .12), at, .5 * g); add(fx, whoosh(.25), at - .12, .3 * g)
    elif k == 'riser': add(fx, riser(e.get('d', .7)), at, .35)
    elif k == 'wind': add(fx, wind(DUR - at), at, .18)

mix = mus + fx
s0, s1 = int(16.15 * SR), int(16.6 * SR)
mix[s0:s1] = 0  # the one real silence before the takeaway
mix[s0 - 480:s0] *= np.linspace(1, 0, 480)[:, None]
fo = int(.5 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
mix = np.stack([limit(mix[:, 0], .5), limit(mix[:, 1], .5)], 1)
sf.write(sys.argv[3], mix.astype(np.float32), SR)
print('wrote', sys.argv[3], round(DUR, 2), 's')
