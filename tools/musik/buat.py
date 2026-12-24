"""Membuat musik latar VNXY Arena dari kode (tanpa sampel, bebas hak cipta).
Pakai: python3 tools/musik/buat.py [id ...]  ->  public/music/<id>.ogg  (butuh numpy, scipy, ffmpeg)
Ubah suasana lagu di TRACKS: bpm, nada dasar, akor (derajat tangga nada), alat musik, dan drum."""
import numpy as np, subprocess, sys, os
from scipy.signal import fftconvolve, butter, sosfilt
from functools import lru_cache
SR = 48000; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/music')
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def filt(x, f, kind='low', o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x)
def env(n, a, r, s=1.0, d=0.0):
    t = np.arange(n) / SR; L = n / SR; e = np.minimum(1, t / a)
    if d: e *= s + (1 - s) * np.exp(-t / d)
    return e * np.clip((L - t) / r, 0, 1)
def saw(f, t, k=1.0):
    p = (f * t) % 1; dt = f / SR; y = 2 * p - 1
    a = p < dt; b = p > 1 - dt; q = p[a] / dt; y[a] -= q + q - q * q - 1; q = (p[b] - 1) / dt; y[b] -= q * q + q + q + 1; return y * k
@lru_cache(None)
def note(ins, m, L):
    """Satu nada mono. L = panjang detik nada ditekan."""
    f = hz(m); tail = dict(koto=1.6, harp=1.8, bell=2.4, marimba=.8, pad=1.4, flute=.25, strings=.18, brass=.25, bass=.12, sbass=.1, arp=.25, choir=1.4).get(ins, .3)
    n = int((L + tail) * SR); t = np.arange(n) / SR; r = np.random.default_rng(m * 7 + len(ins))
    if ins in ('koto', 'harp'):  # petikan: harmonik tinggi mati lebih cepat
        y = sum(np.sin(2 * np.pi * f * k * t * (1 + .0002 * k * k)) * np.exp(-t * (1.6 + k * (1.5 if ins == 'harp' else 1.0))) / k ** (1.5 if ins == 'harp' else 1.05) * abs(np.sin(np.pi * k * .19)) for k in range(1, 15) if f * k < 16000)
        if ins == 'koto': y *= 1 + .12 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t * 2)
        return y * np.minimum(1, t / .002) * np.clip((n / SR - t) / .1, 0, 1)
    if ins == 'bell': return (np.sin(2 * np.pi * f * t + 2.2 * np.exp(-t * 4) * np.sin(2 * np.pi * f * 3.5 * t)) * np.exp(-t * 2) + .3 * np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-t * 3.5)) * np.minimum(1, t / .002) * np.clip((n / SR - t) / .2, 0, 1) * .7
    if ins == 'marimba': return (np.sin(2 * np.pi * f * t) * np.exp(-t * 6) + .35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 18) + .1 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 40)) * np.minimum(1, t / .002)
    if ins == 'flute':
        v = 1 + .0045 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - .15) * 4, 0, 1); ph = 2 * np.pi * np.cumsum(f * v) / SR
        y = np.sin(ph) + .28 * np.sin(2 * ph) + .12 * np.sin(3 * ph) + .05 * np.sin(4 * ph); br = filt(r.standard_normal(n), [max(200, f * .9), min(14000, f * 3)], 'band', 1) * .13
        return (y * .75 + br) * env(n, .05, tail)
    if ins in ('pad', 'choir'):
        y = sum(saw(f * d, t + p) for d, p in ((.994, .11), (1.0, .37), (1.006, .73))) / 3
        if ins == 'choir': y = filt(y, [400, 1100], 'band', 1) * 1.6 + filt(y, [2300, 3100], 'band', 1) * .5
        else: y = filt(y, min(5000, 500 + f * 2.2), 'low')
        return y * env(n, .45, tail)
    if ins == 'strings': return filt(sum(saw(f * d, t + p) for d, p in ((.996, .2), (1.004, .6), (1.0, .9))) / 3, min(9000, 1500 + f * 3)) * env(n, .015, tail, .55, .12)
    if ins == 'brass':
        y = sum(saw(f * d, t + p) for d, p in ((.997, .1), (1.003, .5))) / 2; lo = filt(y, 700); hi = filt(y, 3200); b = np.clip(t / .09, 0, 1) * np.exp(-t * .8); return (lo * (1 - b) + hi * b) * env(n, .03, tail)
    if ins == 'bass': return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .12 * np.sin(6 * np.pi * f * t)) * env(n, .008, tail, .6, .25)
    if ins == 'sbass': return np.tanh(filt(saw(f, t) + saw(f * 1.005, t + .3), 650) * 1.4) * env(n, .005, tail, .6, .15)
    if ins == 'arp': return filt(saw(f, t) * .6 + np.sign(np.sin(2 * np.pi * f * t)) * .3, min(9000, f * 5)) * env(n, .004, tail, .25, .09)
    raise KeyError(ins)
@lru_cache(None)
def drum(k):
    r = np.random.default_rng(len(k) * 13); T = lambda s: np.arange(int(s * SR)) / SR
    if k == 'kick': t = T(.35); return np.sin(2 * np.pi * (48 * t + 14 * (1 - np.exp(-t * 32)))) * np.exp(-t * 11)
    if k == 'taiko': t = T(1.0); return np.sin(2 * np.pi * (62 * t + 5 * (1 - np.exp(-t * 18)))) * np.exp(-t * 5) + filt(r.standard_normal(len(t)), 900) * np.exp(-t * 28) * .8
    if k == 'tom': t = T(.5); return np.sin(2 * np.pi * (115 * t + 7 * (1 - np.exp(-t * 20)))) * np.exp(-t * 9) + filt(r.standard_normal(len(t)), 1800) * np.exp(-t * 45) * .4
    if k == 'snare': t = T(.28); return filt(r.standard_normal(len(t)), [900, 7500], 'band') * np.exp(-t * 17) * .9 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 26) * .6
    if k == 'clap': t = T(.3); e = sum((t >= o) * np.exp(-(t - o).clip(0) * 60) for o in (0, .012, .024)) + (t > .03) * np.exp(-t * 16); return filt(r.standard_normal(len(t)), [1000, 5000], 'band') * e * .5
    if k == 'hat': t = T(.07); return filt(r.standard_normal(len(t)), 7500, 'high') * np.exp(-t * 60) * .5
    if k == 'shaker': t = T(.11); return filt(r.standard_normal(len(t)), [4500, 11000], 'band') * np.sin(np.pi * t / .11) ** 2 * .4
    if k == 'wood': t = T(.12); return np.sin(2 * np.pi * 880 * t) * np.exp(-t * 45) * .5
    if k == 'crash': t = T(2.2); return filt(r.standard_normal(len(t)), 4000, 'high') * np.exp(-t * 2.3) * .5
SCALE = dict(major=[0, 2, 4, 5, 7, 9, 11], minor=[0, 2, 3, 5, 7, 8, 10], lydian=[0, 2, 4, 6, 7, 9, 11], mixo=[0, 2, 4, 5, 7, 9, 10], phryg=[0, 1, 4, 5, 7, 8, 10], harm=[0, 2, 3, 5, 7, 8, 11])
# pola drum per 16 langkah: huruf = kuat, titik = kosong, kecil = pelan
TRACKS = dict(
 menu=dict(bpm=96, key=60, scale='major', ch=[0, 4, 5, 3, 0, 4, 3, 4], arp='harp', pat=[0, 2, 4, 7, 4, 2, 4, 2], lead='flute', pad='pad', bass='bass', dr=dict(shaker='x.x.x.x.x.x.x.x.', kick='X.........x.....', wood='....x.......x...'), seed=3, penta=1),
 cyber=dict(bpm=126, key=57, scale='minor', ch=[0, 5, 2, 6, 0, 5, 3, 4], arp='arp', pat=[0, 4, 7, 4, 9, 7, 4, 7], lead='brass', pad='pad', bass='sbass', bp='x.xxx.xxx.xxx.xx', dr=dict(kick='X...X...X...X...', clap='....X.......X...', hat='x.X.x.X.x.X.x.Xx'), seed=11, fast=1),
 sakura=dict(bpm=100, key=62, scale='major', ch=[0, 5, 3, 4, 5, 2, 3, 4], arp='koto', pat=[0, 4, 7, 9, 7, 4, 2, 4], lead='flute', pad='pad', bass='bass', dr=dict(taiko='X.......x..x....', wood='....x.....x.x...', shaker='..x...x...x...x.'), seed=21, penta=1),
 volcano=dict(bpm=132, key=52, scale='phryg', ch=[0, 0, 1, 0, 3, 1, 5, 1], arp='strings', pat=[0, 0, 7, 0, 4, 0, 7, 4], lead='brass', pad='choir', bass='sbass', bp='X..x..x.X..x..x.', dr=dict(taiko='X..X..X.X..X.xx.', tom='......x.....x.xx', snare='....X.......X...', hat='x.x.x.x.x.x.x.x.'), seed=8, fast=1),
 frozen=dict(bpm=104, key=59, scale='minor', ch=[0, 5, 2, 6, 3, 0, 5, 4], arp='bell', pat=[7, 4, 2, 4, 9, 7, 4, 2], lead='choir', pad='pad', bass='bass', dr=dict(kick='X.......x.......', snare='........x.......', shaker='x.x.x.x.x.x.x.x.'), seed=5, penta=1),
 emerald=dict(bpm=112, key=55, scale='mixo', ch=[0, 6, 3, 0, 0, 6, 3, 4], arp='marimba', pat=[0, 4, 7, 4, 9, 7, 4, 2], lead='flute', pad='pad', bass='bass', bp='X.....x.X...x...', dr=dict(tom='X.....x...x.....', shaker='x.xxx.xxx.xxx.xx', wood='....x..x....x...'), seed=17, penta=1),
 thunder=dict(bpm=140, key=50, scale='harm', ch=[0, 5, 3, 4, 0, 5, 6, 4], arp='strings', pat=[0, 2, 4, 7, 4, 2, 4, 2], lead='brass', pad='choir', bass='sbass', bp='X.xXx.xXX.xXx.xx', dr=dict(kick='X.....X.X.....X.', taiko='X.......X.......', snare='....X.......X.xx', hat='x.x.x.x.x.x.x.x.'), seed=29, fast=1),
 astral=dict(bpm=118, key=54, scale='minor', ch=[0, 5, 6, 2, 3, 5, 6, 4], arp='arp', pat=[0, 4, 9, 7, 11, 9, 7, 4], lead='choir', pad='pad', bass='sbass', bp='X...x..xX...x..x', dr=dict(kick='X...X...X...X...', clap='....X.......X...', hat='..x...x...x...x.'), seed=41, bell=1),
)
def build(T):
    rng = np.random.default_rng(T['seed']); s16 = 60 / T['bpm'] / 4; bars = 16; N = int(round(bars * 16 * s16 * SR)); sc = SCALE[T['scale']]
    deg = lambda d, o=0: T['key'] + 12 * (d // 7 + o) + sc[d % 7]
    bus = dict((k, np.zeros((2, N))) for k in ('dry', 'wet'))
    def put(y, step, vol, pan=0.0, wet=.3):  # ekor nada melipat ke awal: putarannya mulus
        i = int(round(step * s16 * SR)) % N; y = y[:N]; e = min(len(y), N - i); L, R = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        for b, g in (('dry', vol * (1 - wet * .5)), ('wet', vol * wet)):
            for c, q in ((0, L), (1, R)): bus[b][c, i:i + e] += y[:e] * g * q; bus[b][c, :len(y) - e] += y[e:] * g * q
    # motif: 2 bar irama tetap, nada kuat = nada akor, sisanya melangkah
    allow = [d for d in range(7) if not T.get('penta') or d not in (3, 6)]
    rh = [[0, 3, 6, 8, 12], [0, 4, 6, 8, 14], [0, 2, 4, 8, 11], [0, 6, 8, 10, 12]] if T.get('fast') else [[0, 6, 8, 12], [0, 4, 8, 14], [0, 3, 6, 8], [0, 8, 12]]
    A = [rh[rng.integers(4)], rh[rng.integers(4)]]; B = [rh[rng.integers(4)], rh[rng.integers(4)]]; steps = rng.integers(-2, 3, (4, 5)); cur = 7
    for bar in range(bars):
        c = T['ch'][bar % 8]; sec = bar // 4; o0 = bar * 16; tri = [c, c + 2, c + 4]
        for j, d in enumerate(tri + [c + 7]): put(note(T['pad'], deg(d if d < 9 else d - 7), 16 * s16), o0, (.13 if T['pad'] == 'pad' else .16), (-.6, .6, -.2, .3)[j], .5)
        bp = T.get('bp', 'X.......x.....x.')
        for i, x in enumerate(bp):
            if x != '.': put(note('sbass' if T['bass'] == 'sbass' else 'bass', deg(c, -2) + (12 if deg(c, -2) < 31 else 0) + (7 if i == 14 and not T.get('fast') else 0), s16 * (1.6 if 'x' in bp[i + 1:i + 2] else 3)), o0 + i, .3 if x == 'X' else .22, 0, .05)
        dens = 1 if T.get('fast') or T['arp'] == 'arp' else 2
        for i in range(0, 16, dens):
            p = T['pat'][(i // dens) % 8]; g = .5 if sec == 0 and i % 4 else 1; oct_ = {'strings': 0, 'arp': 0, 'bell': 1, 'marimba': 1}.get(T['arp'], 0)
            put(note(T['arp'], deg(c + p, oct_), s16 * dens * .9), o0 + i, {'strings': .13, 'arp': .1, 'bell': .15, 'marimba': .28, 'koto': .26, 'harp': .24}[T['arp']] * g * (1.15 if i % 4 == 0 else .85), .45 * np.sin(i * .9 + bar), .35)
        if sec > 0:  # melodi: A A B, bagian awal instrumental
            R = (A if sec != 2 else B)[bar % 2]
            for q, st in enumerate(R):
                if q == 0 or st == 8: cur = min((d + 7 * k for d in tri for k in range(0, 3)), key=lambda d: abs(d - cur) + (0 if 6 <= d <= 13 else 6))
                else:
                    cur += int(steps[(bar % 4), q]); cur = min(14, max(5, cur))
                    while cur % 7 not in allow and cur not in [d + 7 * k for d in tri for k in range(3)]: cur += 1 if rng.random() < .5 else -1
                nx = R[q + 1] if q + 1 < len(R) else 16; lo = {'brass': 0, 'flute': 0, 'choir': 0}[T['lead']] - (1 if T['key'] > 61 else 0) + (1 if T['key'] < 54 and T['lead'] != 'brass' else 0)
                put(note(T['lead'], deg(cur, lo), (nx - st) * s16 * .92), o0 + st, {'flute': .17, 'brass': .17, 'choir': .3}[T['lead']], .08, .45)
                if T.get('bell') and q % 2 == 0: put(note('bell', deg(cur, 1), s16), o0 + st + 3, .07, -.5, .7)
        for k, pt in T['dr'].items():
            if sec == 0 and k in ('snare', 'clap', 'kick', 'tom') and bar < 2: continue
            for i, x in enumerate(pt):
                if x != '.': put(drum(k), o0 + i, {'kick': .5, 'taiko': .42, 'tom': .3, 'snare': .3, 'clap': .32, 'hat': .14, 'shaker': .16, 'wood': .13}[k] * (1 if x == 'X' else .55) * rng.uniform(.9, 1.05), {'hat': .3, 'shaker': -.35, 'wood': .5, 'tom': -.3}.get(k, 0), .12 if k in ('kick', 'hat') else .3)
        if bar % 8 == 7 and ('snare' in T['dr'] or 'clap' in T['dr'] or 'taiko' in T['dr']):
            for i in (10, 12, 13, 14, 15): put(drum('tom'), o0 + i, .2 + .02 * i, (i - 12) * .2, .3)
        if bar % 8 == 0 and T['bpm'] > 110: put(drum('crash'), o0, .14, .2, .4)
    rr = np.random.default_rng(1); m = int(2.2 * SR); tt = np.arange(m) / SR; out = np.zeros((2, N))
    for c in range(2):
        ir = filt(rr.standard_normal(m) * np.exp(-tt * 2.9), 5500); ir[: int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum()); w = fftconvolve(np.concatenate([bus['wet'][c]] * 2), ir)[N:2 * N]; out[c] = bus['dry'][c] + .75 * w
    out = np.stack([(lambda y: filt(y, 45, 'high') - .35 * filt(y, 160) + .7 * filt(y, 1400, 'high', 1))(np.concatenate([x, x]))[N:] for x in out]);  # sedikit lebih terang supaya jelas di speaker HP
    rms = np.sqrt((out ** 2).mean()); out = np.tanh(out / rms * .13 * 1.25) / 1.25; return out
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for k in sys.argv[1:] or TRACKS:
        y = build(TRACKS[k]); p = f'{OUT}/{k}.ogg'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libopus', '-b:a', '72k', p], input=y.T.astype('<f4').tobytes(), check=True)
        print(k, f'{y.shape[1] / SR:.1f}s', f'{os.path.getsize(p) // 1024}KB', 'puncak %.2f rms %.3f' % (abs(y).max(), np.sqrt((y ** 2).mean())), 'sambungan %.4f' % abs(y[:, 0] - y[:, -1]).max(), flush=True)
