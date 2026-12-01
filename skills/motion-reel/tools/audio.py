"""Score + SFX + voiceover mix for the SBC motion reel (34 s, 120 BPM).
Usage: python audio.py <vo_dir> <out.wav> [placements.json]
vo_dir holds trimmed voice lines (48 kHz mono) named like the keys in PLACE.
placements.json (optional) = {"l1": 0.35, ...}: start second of each line; overrides PLACE.
The ARRANGEMENT section below is per-reel: rewrite it to match the new storyboard timings."""
import sys, numpy as np, soundfile as sf
from scipy import signal

SR = 48000; DUR = 34.0; N = int(SR * DUR)
rng = np.random.default_rng(7)
mixL = np.zeros(N); mixR = np.zeros(N)
music = np.zeros((2, N)); sfx = np.zeros((2, N))

def tt(d): return np.arange(int(d * SR)) / SR
def add(buf, x, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR); x = x[: max(0, N - i)]
    if len(x) == 0 or i >= N: return
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    buf[0, i:i + len(x)] += x * gain * l * 1.414; buf[1, i:i + len(x)] += x * gain * r * 1.414
def lp(x, f, o=2): b, a = signal.butter(o, f / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, o=2): b, a = signal.butter(o, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def bp(x, lo, hi, o=2): b, a = signal.butter(o, [lo / (SR / 2), hi / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
def noise(d): return rng.standard_normal(int(d * SR))
def midi(n): return 440 * 2 ** ((n - 69) / 12)

# ---------- instruments ----------
def kick(d=0.5, f0=150, f1=44, k=28, amp=1.0):
    t = tt(d); ph = 2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * k)) / SR
    body = np.sin(ph) * np.exp(-t * 7); click = hp(noise(d), 2000) * np.exp(-t * 400) * .3
    return np.tanh((body + click) * 1.6) * amp
def heart(amp=1.0): return lp(kick(.5, 90, 38, 18), 300) * amp
def clap():
    t = tt(.4); n = bp(noise(.4), 900, 4000)
    env = sum(np.exp(-np.maximum(0, t - o) * 60) * (t >= o) for o in (0, .011, .022)) * .5 + np.exp(-t * 14) * (t >= .03)
    return n * env * .7 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .3
def hat(open_=False):
    d = .25 if open_ else .06; t = tt(d); return hp(noise(d), 7000) * np.exp(-t * (14 if open_ else 70)) * .45
def bass_note(n, d):
    t = tt(d); f = midi(n); x = np.sin(2 * np.pi * f * t) + .3 * np.tanh(3 * np.sin(2 * np.pi * f * t))
    return x * np.minimum(1, t * 200) * np.exp(-t * 2.5) * .55
def pad_chord(notes, d, bright=1800):
    t = tt(d); x = np.zeros_like(t)
    for n in notes:
        for det in (-.12, 0, .12):
            f = midi(n + det); x += signal.sawtooth(2 * np.pi * f * t + rng.random() * 6)
    x = lp(x / (len(notes) * 3), bright, 2)
    env = np.minimum(1, t / .35) * np.minimum(1, (d - t) / .4)
    return x * env * .5
def bell(f, d=1.6, amp=1.0):
    t = tt(d); x = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * k) for m, a, k in ((1, 1, 3), (2.01, .5, 5), (3.02, .25, 8), (4.1, .12, 12)))
    return x * amp * .5
def whoosh(d=.6, lo=300, hi=6000, amp=1.0, rev=False):
    t = tt(d); n = noise(d); out = np.zeros_like(n); seg = 512
    for i in range(0, len(n), seg):
        u = i / len(n); u = 1 - u if rev else u; fc = lo * (hi / lo) ** u
        out[i:i + seg] = bp(n[max(0, i - 2048):i + seg], fc * .7, min(fc * 1.4, SR / 2 - 100))[-len(n[i:i + seg]):]
    env = np.sin(np.pi * t / d) ** 2
    if rev: env = (t / d) ** 2.5
    return out * env * amp
def riser(d, amp=1.0):
    t = tt(d); u = t / d; sw = np.sin(2 * np.pi * np.cumsum(200 + 1800 * u ** 2) / SR) * .25
    return (whoosh(d, 200, 9000, 1, rev=False) * 0 + hp(noise(d), 1500) * u ** 2 * .5 + sw * u) * amp
def impact(amp=1.0, d=2.2):
    t = tt(d); ph = 2 * np.pi * np.cumsum(28 + 70 * np.exp(-t * 6)) / SR
    boom = np.tanh(2 * np.sin(ph)) * np.exp(-t * 2.2); crash = lp(noise(d), 5000) * np.exp(-t * 6) * .3
    return (boom + crash) * amp
def plop(f, amp=1.0):
    t = tt(.25); ph = 2 * np.pi * np.cumsum(f * (1 + 1.2 * np.exp(-t * 40))) / SR
    return np.sin(ph) * np.exp(-t * 18) * amp
def tick(): t = tt(.03); return bp(noise(.03), 2500, 7000) * np.exp(-t * 200) * .6
def reverb(x, secs=1.8, wet=.25):
    ir = rng.standard_normal(int(secs * SR)) * np.exp(-np.arange(int(secs * SR)) / SR * 4.0); ir = lp(ir, 6000); ir /= np.sqrt((ir ** 2).sum())
    y = signal.fftconvolve(x, ir)[: len(x)]; return x + y * wet

# ---------- ARRANGEMENT (per reel: edit times to match the storyboard) ----------
CH = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G
ROOT = [45, 41, 36, 43]
def chord_at(t): return int(t // 2) % 4

# 0-2 PULSE: heartbeat + low drone
for b, a in ((0, 1), (.18, .6), (1, 1), (1.18, .6)): add(music, heart(a), b, .9)
add(music, pad_chord([45, 52], 2.2, 500), 0, .5)
add(sfx, riser(.6, .5), 1.35)
# 2-5 PROBLEM: a hit on every word, hats, drone
for b in (2, 2.25, 2.5, 3, 3.5, 4): add(music, kick(amp=.9), b)
for i in range(24): add(music, hat(), 2 + i * .125, .35 if i % 2 else .2, pan=.3)
add(music, pad_chord([45, 52, 57], 3.2, 700), 2, .6)
add(music, bass_note(33, 3), 2, .6)
add(sfx, riser(.9, .7), 4.1)
# 5-7 TURN
add(sfx, whoosh(.3, 1500, 9000, .8), 4.95)
add(music, impact(.9), 5.6)
for b in (6.0, 6.25): add(music, kick(amp=1.1), b); add(music, clap(), b, .8)
add(music, pad_chord([57, 60, 64], 1.4, 1200), 5.6, .55)
add(sfx, whoosh(.55, 300, 7000, .8, rev=True), 6.5)
# 7-10 IDENT: ring build then the drop at 7.9
add(sfx, riser(.9, .9), 7.0)
add(music, impact(1.0), 7.9)
# 8-22 GROOVE
def groove(t0, t1, lpf=None, energy=1.0):
    seg = np.zeros((2, N)); b = t0
    while b < t1 - 1e-6:
        k = round(b * 2) % 4
        add(seg, kick(amp=.95 * energy), b)
        if k in (1, 3): add(seg, clap(), b, .55 * energy)
        add(seg, hat(), b + .25, .3 * energy, pan=-.25); add(seg, hat(), b + .125, .12 * energy, pan=.25); add(seg, hat(), b + .375, .12 * energy, pan=.25)
        if k == 3: add(seg, hat(True), b + .25, .18 * energy, pan=.2)
        c = chord_at(b)
        for e in (0, .25):
            if b + e < t1: add(seg, bass_note(ROOT[c] - 12 + (12 if (e and k == 2) else 0), .24), b + e, .7 * energy)
        b += .5
    c0 = t0
    while c0 < t1 - 1e-6:
        d = min(2.0 - (c0 % 2), t1 - c0); add(seg, pad_chord(CH[chord_at(c0)], d + .3, 2200 if lpf is None else lpf), c0, .45 * energy); c0 += d
    if lpf: seg[0] = lp(seg[0], lpf); seg[1] = lp(seg[1], lpf)
    music[:] += seg
groove(8.0, 22.0)
# whips + scene SFX
for c, ln in ((10, .45), (14, .4)): add(sfx, whoosh(ln, 400, 8000, .9), c - ln / 2, pan=-.4)
for i in range(9): add(sfx, plop(300 + i * 45, .55), 10.85 + i * .27, pan=(i % 3 - 1) * .4)
add(sfx, bell(1760, .6, .25), 13.2)
for i in range(10): add(sfx, whoosh(.35, 600, 3000, .18), 14.4 + i * .3, pan=-.6 + (i % 4) * .4)
add(sfx, plop(500, .5), 15.4); add(sfx, riser(.55, .8), 17.45); add(music, impact(.6, 1.2), 18.0)
for i in range(10): add(sfx, bell(midi(81 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][i]), .9, .22), 18.65 + i * .27, pan=-.5 + i * .1)
add(sfx, riser(.9, .9), 21.1); add(sfx, whoosh(.45, 300, 9000, 1.0), 21.8)
# 22-25 MONTAGE: eighth-note stutter, rising roll, cut before the hit
for i in range(12):
    b = 22 + i * .25; add(music, kick(amp=.9), b)
    if i % 2: add(music, clap(), b, .5)
roll_t = 22.0
while roll_t < 24.85:
    u = (roll_t - 22) / 2.85; add(music, clap() * 1.0, roll_t, .15 + .35 * u, pan=(rng.random() - .5) * .6); roll_t += .125 if u < .5 else .0625
add(music, pad_chord([57, 60, 64, 69], 2.9, 900), 22, .45)
add(sfx, riser(2.85, .55), 22.0)
for i in range(12): add(sfx, whoosh(.12, 1500, 7000, .25), 22 + i * .25, pan=(-1) ** i * .5)
music[:, int(24.88 * SR):int(25.0 * SR)] *= 0; sfx[:, int(24.88 * SR):int(25.0 * SR)] *= 0
# 25-28.8 40+
add(music, impact(1.25, 3.0), 25.0)
groove(25.0, 28.8, energy=1.05)
add(sfx, whoosh(.5, 400, 7000, .5, rev=True), 28.35)
# 28.8-32.2 CTA: filtered groove, card whoosh, typing, ding
groove(28.8, 32.2, lpf=900, energy=.8)
add(sfx, whoosh(.4, 500, 6000, .8), 28.95)
for i in range(7): add(sfx, tick(), 29.45 + i * .065, .9)
add(sfx, bell(midi(88), 2.2, .9), 30.0); add(sfx, bell(midi(76), 2.2, .5), 30.0)
add(sfx, plop(700, .4), 30.0)
# 32.2-34 END
add(sfx, whoosh(.45, 6000, 400, .6), 32.2)
add(music, pad_chord([45, 52, 57], 1.8, 500), 32.2, .5)
for b, a in ((32.85, 1), (33.03, .6)): add(music, heart(a), b, 1.0)

# ---------- voiceover ----------
vo = np.zeros(N)
PLACE = {'l1': .35, 'l2': 2.6, 'l3': 5.55, 'l4': 10.3, 'l5': 14.3, 'l6': 18.25, 'l7': 25.2, 'l8': 29.76}
vdir = sys.argv[1]
if len(sys.argv) > 3:
    import json; PLACE = json.load(open(sys.argv[3]))
for k, t0 in PLACE.items():
    x, sr = sf.read(f'{vdir}/{k}.wav'); x = x if x.ndim == 1 else x.mean(1)
    assert sr == SR, sr
    x = hp(x, 80); i = int(t0 * SR); vo[i:i + len(x)] += x[: N - i]
vo = vo / (np.abs(vo).max() + 1e-9) * .9
# presence + light compression + a touch of room
vo = vo + .35 * bp(vo, 2500, 6000); vo = np.tanh(vo * 1.6) / np.tanh(1.6); vo = reverb(vo, 1.0, .08)
# duck the bed under the voice
env = np.abs(signal.hilbert(lp(np.abs(vo), 20))) if False else lp(np.abs(vo), 8)
env = np.clip(env / (env.max() + 1e-9) * 6, 0, 1); duck = 1 - .55 * env

bed = np.zeros((2, N))
for c in range(2): bed[c] = reverb(music[c], 1.6, .12) * .75 + reverb(sfx[c], 1.2, .2) * .8
bed *= duck
out = bed + np.stack([vo, vo]) * 1.05
fade = np.ones(N); fade[-int(.25 * SR):] = np.linspace(1, 0, int(.25 * SR)); out *= fade
out = np.tanh(out * 1.1) ; out = out / np.abs(out).max() * .89
sf.write(sys.argv[2], out.T, SR, subtype='PCM_24')
print('wrote', sys.argv[2])
