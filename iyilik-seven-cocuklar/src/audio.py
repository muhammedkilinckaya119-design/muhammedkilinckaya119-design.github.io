"""Bölüm sesi: ortam sesleri, efektler ve hafif fon müziği.
Kullanım: python3 audio.py timeline.json cikti_klasoru
Üç dosya üretir: efektler.wav, muzik.wav ve ikisinin karışımı karisim.wav.
Müzik ayrı tutulur; müziksiz sürüm istenirse sadece efektler.wav kullanılır.
"""
import json, sys, os
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100
rng = np.random.default_rng(7)
tl = json.load(open(sys.argv[1]))
OUT = sys.argv[2]
N = int((tl['total'] + 0.5) * SR)
fx = np.zeros((N, 2)); mus = np.zeros((N, 2))


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype='band', fs=SR, output='sos'), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, btype='low', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, btype='high', fs=SR, output='sos'), x)


def add(buf, sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i + len(sig) <= 0:
        return
    if sig.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        sig = np.stack([sig * l * 1.414, sig * r * 1.414], 1)
    j = min(N, i + len(sig))
    buf[i:j] += sig[:j - i] * gain


def fade_env(n, fi, fo):
    e = np.ones(n)
    a, b = int(fi * SR), int(fo * SR)
    if a: e[:a] = np.linspace(0, 1, a)
    if b: e[-b:] = np.minimum(e[-b:], np.linspace(1, 0, b))
    return e


# ---------------- ortam sesleri ----------------
def rain(dur, muffled=False):
    n = int(dur * SR)
    w = rng.standard_normal((n, 2))
    body = np.stack([bp(w[:, c], 300, 5000) for c in range(2)], 1) * 0.6
    body += np.stack([lp(w[:, c], 250) for c in range(2)], 1) * 1.5
    # damlalar
    for _ in range(int(dur * 14)):
        t = rng.random() * dur; k = int(t * SR); L = 600
        d = hp(rng.standard_normal(L), 2500) * np.exp(-np.arange(L) / 90)
        ch = rng.integers(2)
        if k + L < n: body[k:k + L, ch] += d * (0.4 + rng.random() * 0.6)
    if muffled:
        body = np.stack([lp(body[:, c], 900) for c in range(2)], 1) * 1.6
    return body


def birds(dur, density=0.7):
    n = int(dur * SR); out = np.zeros((n, 2))
    wind = np.stack([lp(rng.standard_normal(n), 400) for _ in range(2)], 1) * 0.25
    out += wind
    t = 0.3
    while t < dur - 1:
        f0 = 2500 + rng.random() * 2500; notes = rng.integers(2, 6); pan = rng.random() * 1.6 - 0.8
        for k in range(notes):
            L = int((0.06 + rng.random() * 0.08) * SR); tt = np.arange(L) / SR
            f = f0 * (1 + 0.25 * np.sin(np.pi * tt / tt[-1])) * (1 + 0.03 * np.sin(2 * np.pi * 40 * tt))
            s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / tt[-1]) ** 2
            add_local = int((t + k * 0.11) * SR)
            if add_local + L < n:
                out[add_local:add_local + L, 0] += s * 0.35 * (1 - pan) / 2
                out[add_local:add_local + L, 1] += s * 0.35 * (1 + pan) / 2
        t += (0.8 + rng.random() * 2.2) / density
    return out


def crickets(dur):
    n = int(dur * SR); out = np.zeros((n, 2)); t = 0.2
    while t < dur - 1:
        f = 4300 + rng.random() * 600; pan = rng.random() * 1.6 - 0.8
        for k in range(3):
            L = int(0.035 * SR); tt = np.arange(L) / SR
            s = np.sin(2 * np.pi * f * tt) * np.sin(np.pi * tt / tt[-1])
            i = int((t + k * 0.05) * SR)
            if i + L < n: out[i:i + L, 0] += s * 0.12 * (1 - pan); out[i:i + L, 1] += s * 0.12 * (1 + pan)
        t += 0.45 + rng.random() * 0.5
    return out


AMB = {
    'rainOut': lambda d: rain(d) * 0.09,
    'rainIn': lambda d: rain(d, True) * 0.05,
    'rainSoft': lambda d: rain(d, True) * 0.028,
    'birds': lambda d: birds(d, 0.8) * 0.12,
    'birdsSoft': lambda d: birds(d, 0.35) * 0.07,
    'nightIn': lambda d: crickets(d) * 0.35,
    'none': None,
}


# ---------------- efektler ----------------
def thunder():
    L = int(4.5 * SR); t = np.arange(L) / SR
    n = rng.standard_normal(L)
    rumble = lp(n, 120, 4) * np.exp(-t / 1.6) * (1 - np.exp(-t / 0.08)) * 6
    crack = hp(n, 800) * np.exp(-t / 0.15) * 0.5
    return rumble + crack


def tick():
    L = int(0.03 * SR); t = np.arange(L) / SR
    return hp(rng.standard_normal(L), 1500) * np.exp(-t / 0.004) * 0.6 + np.sin(2 * np.pi * 2200 * t) * np.exp(-t / 0.006) * 0.4


def knock():
    L = int(0.25 * SR); t = np.arange(L) / SR
    return (np.sin(2 * np.pi * 110 * t) * 0.8 + lp(rng.standard_normal(L), 900) * 0.6) * np.exp(-t / 0.035)


def heartbeat():
    L = int(0.5 * SR); t = np.arange(L) / SR
    b = lambda d: np.sin(2 * np.pi * 52 * (t - d)) * np.exp(-np.maximum(t - d, 0) / 0.06) * (t >= d)
    return b(0) + 0.7 * b(0.22)


def baby_cry():
    out = []
    for k, (d, f0) in enumerate([(0.9, 430), (1.1, 470), (0.8, 450)]):
        L = int(d * SR); t = np.arange(L) / SR
        contour = f0 * (1 + 0.18 * np.sin(np.pi * t / d)) * (1 + 0.025 * np.sin(2 * np.pi * 6.5 * t))
        ph = 2 * np.pi * np.cumsum(contour) / SR
        saw = sum(np.sin(h * ph) / h for h in range(1, 14))
        voice = bp(saw, 800, 1300, 2) * 1.4 + bp(saw, 2300, 3200, 2) * 0.8 + bp(saw, 350, 600, 2) * 0.5
        env = np.minimum(1, t / 0.06) * np.minimum(1, (d - t) / 0.18) ** 1.5
        out.append(voice * env)
        out.append(np.zeros(int(0.28 * SR)))
    return np.concatenate(out) * 0.5


def boom():
    L = int(3.5 * SR); t = np.arange(L) / SR
    f = 70 * np.exp(-t / 0.8) + 30
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 1.0)
    return s * 1.2 + lp(rng.standard_normal(L), 200) * np.exp(-t / 0.5) * 1.5


# ---------------- müzik ----------------
NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'Gb': 6, 'G#': 8, 'D#': 3, 'A#': 10, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}


def hz(name):
    p, o = name[:-1], int(name[-1])
    return 440 * 2 ** ((NOTE[p] + 12 * (o + 1) - 69) / 12)


MOODS = {
    #           akorlar (her biri nota listesi)                                     akor süresi, parlaklık, çan melodisi
    'night': ([['A2', 'E3', 'A3', 'C4'], ['F2', 'C3', 'A3', 'C4'], ['C3', 'G3', 'C4', 'E4'], ['G2', 'D3', 'G3', 'B3']], 6.0, 700, 0.25),
    'night2': ([['A2', 'E3', 'A3', 'C4'], ['F2', 'C3', 'F3', 'A3'], ['C3', 'G3', 'C4', 'E4'], ['E2', 'B2', 'E3', 'G#3'.replace('G#', 'Ab')]], 6.0, 800, 0.3),
    'hope': ([['F2', 'C3', 'F3', 'A3'], ['G2', 'D3', 'G3', 'B3'], ['A2', 'E3', 'A3', 'C4'], ['C3', 'G3', 'C4', 'E4']], 4.0, 1200, 0.4),
    'warm': ([['C3', 'G3', 'C4', 'E4'], ['G2', 'D3', 'G3', 'B3'], ['A2', 'E3', 'A3', 'C4'], ['F2', 'C3', 'F3', 'A3']], 5.0, 1400, 0.5),
    'morning': ([['G2', 'D3', 'G3', 'B3'], ['D3', 'A3', 'D4', 'F#4'.replace('F#4', 'Gb4') if False else 'D4'], ['E3', 'B3', 'E4', 'G4'], ['C3', 'G3', 'C4', 'E4']], 4.0, 1800, 0.6),
    'holy': ([['D3', 'A3', 'D4', 'F#4'], ['B2', 'F#3', 'B3', 'D4'], ['G2', 'D3', 'B3', 'D4'], ['A2', 'E3', 'A3', 'C#4']], 7.0, 1600, 0.0),
    'prophecy': ([['D2', 'A2', 'D3', 'F3'], ['D2', 'A2', 'Bb2', 'F3'], ['D2', 'A2', 'C3', 'F3'], ['D2', 'Ab2', 'D3', 'F3']], 6.0, 500, 0.0),
    'mystery': ([['E2', 'B2', 'E3', 'G3'], ['C3', 'G3', 'C4', 'E4'], ['A2', 'E3', 'A3', 'C4'], ['B2', 'F#3', 'B3', 'D#4']], 5.0, 900, 0.3),
    'end': ([['C3', 'G3', 'C4', 'E4'], ['G2', 'D3', 'G3', 'B3'], ['A2', 'E3', 'A3', 'C4'], ['F2', 'C3', 'F3', 'A3']], 3.0, 1500, 0.6),
}
for k in ('holy', 'mystery'):  # diyez yazımı
    MOODS[k] = ([[x.replace('F#', 'Gb').replace('C#', 'Db').replace('D#', 'Eb') for x in ch] for ch in MOODS[k][0]],) + MOODS[k][1:]


def pad(freqs, dur, bright):
    L = int(dur * SR); t = np.arange(L) / SR
    out = np.zeros((L, 2))
    for i, f in enumerate(freqs):
        for c, det in enumerate((0.997, 1.003)):
            ph = 2 * np.pi * f * det * t + i
            s = sum(np.sin(h * ph) * (1 / h) * np.exp(-h * f / bright) for h in range(1, 7))
            out[:, c] += s * (1 + 0.15 * np.sin(2 * np.pi * (0.2 + 0.05 * i) * t))
    env = np.minimum(1, t / 1.6) * np.minimum(1, (dur - t) / 1.6)
    return out * env[:, None] / len(freqs)


def bell(f, dur=2.5):
    L = int(dur * SR); t = np.arange(L) / SR
    s = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.3) + 0.15 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t / 0.15))
    return s * np.exp(-t / 0.9) * np.minimum(1, t / 0.005)


def music(mood, dur):
    chords, cd, bright, bells = MOODS[mood]
    L = int(dur * SR); out = np.zeros((L + int(3 * SR), 2)); t = 0.0; k = 0
    while t < dur:
        ch = [hz(x) for x in chords[k % len(chords)]]
        seg = pad(ch, cd + 1.6, bright)
        i = int(t * SR); out[i:i + len(seg)] += seg[:len(out) - i]
        if mood == 'prophecy':  # derin uğultu
            dr = pad([hz('D1')], cd + 1.6, 300) * 1.5; out[i:i + len(dr)] += dr[:len(out) - i]
        if bells > 0:
            for j in range(4):
                if rng.random() < bells:
                    f = ch[1 + rng.integers(3)] * 2
                    b = bell(f); bi = i + int((j * cd / 4 + 0.2) * SR)
                    if bi + len(b) < len(out):
                        pan = rng.random() * 1.2 - 0.6
                        out[bi:bi + len(b), 0] += b * 0.18 * (1 - pan); out[bi:bi + len(b), 1] += b * 0.18 * (1 + pan)
        t += cd; k += 1
    return out[:L]


# ---------------- yerleşim ----------------
shots = tl['shots']
# ortam
for i, s in enumerate(shots):
    f = AMB.get(s['amb'])
    if not f: continue
    prev_same = i > 0 and shots[i - 1]['amb'] == s['amb']
    seg = f(s['dur'] + 0.8)
    seg *= fade_env(len(seg), 0 if prev_same else 0.8, 0.8)[:, None]
    add(fx, seg, s['start'])

# efektler
for s in shots:
    for name, at in s['cues']:
        t0 = s['start'] + at
        if name == 'thunder': add(fx, thunder(), t0, 0.35)
        if name == 'cry': add(fx, baby_cry(), t0, 0.5, 0.25)
        if name == 'door':
            add(fx, knock(), t0, 0.5, 0.6); add(fx, knock(), t0 + 0.28, 0.45, 0.6); add(fx, knock(), t0 + 0.56, 0.5, 0.6)
        if name == 'clock':
            k = 0.0
            while k < s['dur'] - 0.3:
                add(fx, tick(), t0 + k, 0.12, -0.3); k += 1.0
        if name == 'heart':
            k = 1.0
            hit_t = next((l['start'] for l in s['lines'] if l['hit']), s['start'] + s['dur']) - s['start']
            while k < hit_t + 2.0:
                add(fx, heartbeat(), t0 + k, 0.10 + 0.25 * k / hit_t, 0); k += 1.05 - 0.25 * min(1, k / hit_t)
    for l in s['lines']:
        if l['hit']: add(fx, boom(), l['end'] - 1.2, 0.45)

# müzik (aynı ruh hâlindeki ardışık sahneler tek parça)
groups = []
for s in shots:
    if groups and groups[-1]['music'] == s['music']:
        groups[-1]['end'] = s['start'] + s['dur']; groups[-1]['stop'] = s['musicStopAtEnd']
        groups[-1]['hit'] = groups[-1]['hit'] or next((l['end'] for l in s['lines'] if l['hit']), None)
    else:
        groups.append({'music': s['music'], 'start': s['start'], 'end': s['start'] + s['dur'], 'stop': s['musicStopAtEnd'],
                       'hit': next((l['end'] for l in s['lines'] if l['hit']), None)})
for g in groups:
    dur = g['end'] - g['start'] + 1.2
    seg = music(g['music'], dur)
    if g['music'] == 'prophecy': seg *= 0.4
    if g['hit']:  # kehanet cümlesinde müzik birden kesilir
        cut = int((g['hit'] - 1.3 - g['start']) * SR); seg[cut:] *= np.exp(-np.arange(len(seg) - cut) / (0.08 * SR))[:, None]
    seg *= fade_env(len(seg), 1.2, 1.4 if g['music'] != 'end' else 3.0)[:, None]
    add(mus, seg, g['start'])
# ezan yeri: müziği kıs
for s in shots:
    for l in s['lines']:
        if l['ezan']:
            a, b = int(l['start'] * SR), int(l['end'] * SR)
            ramp = np.ones(b - a) * 0.25; r = int(0.8 * SR); ramp[:r] = np.linspace(1, 0.25, r); ramp[-r:] = np.linspace(0.25, 1, r)
            mus[a:b] *= ramp[:, None]


def norm(x, peak):
    m = np.abs(x).max()
    return x / m * peak if m > 0 else x


mus = norm(mus, 0.30)
fx = norm(fx, 0.85)
mix = fx + mus
mix = norm(mix, 0.89)
os.makedirs(OUT, exist_ok=True)
for name, x in (('efektler', fx), ('muzik', mus), ('karisim', mix)):
    wavfile.write(os.path.join(OUT, name + '.wav'), SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))
print('ses tamam', round(N / SR, 1), 'sn')
