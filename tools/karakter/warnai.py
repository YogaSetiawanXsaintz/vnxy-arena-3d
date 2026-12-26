"""Karakter baru tanpa rig (GLB + gambar depan-belakang berdampingan) -> <id>-rigged.glb siap untuk kecilkan.mjs.
- Warna: gambar diproyeksikan hanya ke permukaan yang benar-benar terlihat dari depan/belakang. Samping, dagu, leher, dan bagian tertutup
  mengambil warna terdekat di permukaan yang sama; lekukan (batas rambut-kulit-baju) mahal dilewati supaya warna tidak bocor.
- Rig: 27 tulang mixamorig dari titik sendi di S (piksel gambar depan, sisi kanan gambar = kiri karakter).
Pakai: python3 warnai.py <folder glb> <folder png> <folder keluar> [id ...]   (butuh numpy, scipy, pillow)"""
import numpy as np, json, struct, sys, io, os
from PIL import Image
from scipy import ndimage, sparse
from scipy.sparse.csgraph import dijkstra
K = 1.0594
# sendi: bahu, siku, pergelangan, ujung tangan, pangkal kepala (y), pinggul, lutut, mata kaki; r = jari-jari kaki
S = dict(
 astrion=dict(j=[(600,640),(655,735),(715,800),(745,865),565,(530,870),(560,985),(572,1065)]),
 sylvara=dict(j=[(585,650),(650,735),(700,790),(755,850),575,(530,865),(552,965),(562,1055)]),
 frostbane=dict(j=[(590,640),(660,735),(715,815),(750,905),572,(535,865),(570,950),(590,1050)]),
 aurelion=dict(j=[(600,680),(665,770),(715,825),(755,900),612,(530,895),(560,970),(570,1060)]),
 pyrax=dict(k=K,j=[(815,835),(890,950),(985,1075),(1045,1160),745,(715,1130),(750,1240),(780,1400)]),
 thunderion=dict(k=K,j=[(835,850),(915,960),(965,1080),(960,1210),740,(700,1150),(735,1240),(770,1390)]),
 nyxar=dict(k=K,j=[(830,860),(915,970),(985,1080),(1050,1160),790,(700,1160),(745,1280),(770,1420)]),
 aquaron=dict(telinga=333,yc=.07,j=[(395,425),(450,490),(505,560),(545,600),385,(352,610),(372,680),(380,755)]),
 flareon=dict(telinga=330,j=[(395,420),(445,490),(500,555),(538,598),378,(350,610),(378,690),(385,755)]),
 solvex=dict(telinga=292,it=20,j=[(425,365),(480,440),(520,500),(575,550),330,(385,560),(410,630),(430,710)]),
 zephyra=dict(j=[(405,310),(445,375),(485,440),(548,490),272,(385,500),(400,565),(415,640)]),
 luxion=dict(telinga=262,it=12,j=[(470,350),(515,420),(545,485),(560,550),303,(425,540),(460,610),(475,715)]),
 terravox=dict(telinga=290,it=14,j=[(460,385),(510,460),(555,530),(580,600),335,(400,610),(445,675),(460,745)]),
 cryon=dict(telinga=208,dagu=.075,it=14,j=[(290,265),(325,305),(350,345),(370,370),225,(255,375),(270,415),(277,470)]),
 turnaround_fire=dict(sub=1,telinga=892,it=20,j=[(455,990),(508,1090),(552,1160),(602,1262),932,(378,1245),(412,1335),(425,1432)]),
 pinkara=dict(j=[(322,530),(368,580),(410,625),(455,655),452,(300,700),(315,790),(325,905)]),
)
# warna utama (0-255): rambut & bahan dasar baju. Warna lain (kulit, emas, permata, garis) hanya menyebar dekat ke sumbernya.
MAIN = dict(
 astrion=([(18,26,82),(30,44,110),(40,60,130)], [(22,24,80),(52,34,150),(30,28,100)]),
 sylvara=([(20,110,40),(40,150,40),(15,80,45)], [(20,85,40),(130,175,30),(245,235,205)]),
 frostbane=([(215,225,242),(190,208,235)], [(205,212,232),(20,30,110)]),
 thunderion=([(250,195,30),(225,160,15)], [(24,24,28),(45,45,50)]),
 pyrax=([(215,40,20),(170,25,15)], [(180,30,18),(30,28,30)]),
 nyxar=([(22,20,28),(60,25,160),(45,20,120)], [(20,18,28),(40,36,52)]),
 aurelion=([(238,228,215),(215,200,185)], [(238,228,215),(215,200,185)]),
 aquaron=([(40,70,110),(30,45,85),(60,130,150)], [(50,110,165),(45,165,150),(35,60,100)]),
 flareon=([(195,50,40),(150,30,30)], [(170,40,30),(45,40,40)]),
 solvex=([(250,165,45),(235,140,30)], [(238,230,228),(235,130,20)]),
 zephyra=([(150,215,175),(120,190,150)], [(240,238,235),(125,200,160)]),
 luxion=([(250,200,60),(235,170,40)], [(25,100,200),(35,38,48)]),
 terravox=([(75,58,52),(55,42,38)], [(95,70,58),(75,90,60)]),
 cryon=([(235,242,252),(190,220,245)], [(232,238,248),(212,226,244)]),
 turnaround_fire=([(242,232,230),(236,205,203),(235,160,160)], [(236,233,236),(214,210,214),(226,120,125)]),
 pinkara=([(250,160,205),(245,130,185)], [(245,95,165),(250,235,240)]),
)
def rahang(V, N, C, use, M, ye, hy, hi, tinggi=.045, yc0=None):
    """Rahang & bawah dagu: warna kulit pipi. ye = y ujung bawah telinga. Rambut di belakang telinga dan kerah tidak disentuh."""
    ax = np.abs(V[:, 0]); ys = np.arange(hy - .1, ye + .1, .01); zf = np.array([V[(np.abs(V[:, 1] - y) < .008) & (ax < .04), 2].max(initial=-9) for y in ys]); zm = zf[ys > ye - .03].max(); zn = zf[(ys < ye) & (zf > -8)].min(); yc = ys[(zf > zn + .5 * (zm - zn))].min()
    yc = yc if yc0 is None else yc0
    e = (V[:, 1] > ye) & (V[:, 1] < ye + .08); ze = V[e & (ax > np.quantile(ax[e], .97)), 2].mean(); pipi = (use == 0) & (ax < .14) & (V[:, 1] > yc + .06) & (V[:, 1] < ye + .04) & (N[:, 2] > .6); kulit = np.median(C[pipi], 0)
    ny = N[:, 1].copy(); [ny.__setitem__(slice(None), .5 * ny + .5 * (M @ ny)) for _ in range(4)]; R = np.hypot(V[:, 0], V[:, 2] - ze); r0 = np.quantile(R[e], .9)
    beda = np.linalg.norm(np.sqrt(np.clip(C, 0, 1)) - np.sqrt(kulit), axis=1); wil = (V[:, 1] > yc - .02) & (V[:, 1] < ye + .015) & (V[:, 2] > ze - .015) & ((ny < -.12) | (R > .72 * r0))
    sub = np.where(wil)[0]; _, lb = sparse.csgraph.connected_components(M[sub][:, sub], False); wil[sub[~np.isin(lb, np.unique(lb[V[sub, 1] > ye - .012]))]] = False  # hanya yang menyambung ke pipi, bukan bahu/kerah
    m = wil & ((use < 0) | ((beda > .16) & ((V[:, 1] < yc + tinggi) | ((V[:, 1] < yc + .115) & (ax > .11))))); C[m] = kulit
    b = C.copy(); lunak = wil & (use < 0)
    for _ in range(4): b[lunak] = (.5 * b + .5 * (M @ b))[lunak]
    C[m] = b[m]; return m, (round(yc, 2), round(ze, 2), int(m.sum()))
def cocok(im, sil, it=160):
    """Geser halus gambar supaya siluetnya pas dengan model. Mengembalikan (dy, dx) dalam satuan sel siluet."""
    a = ndimage.gaussian_filter(im.astype(float), 1.5); b = ndimage.gaussian_filter(sil.astype(float), 1.5); yy, xx = np.mgrid[:a.shape[0], :a.shape[1]].astype(float); dy = np.zeros_like(a); dx = np.zeros_like(a)
    for i in range(it):
        w = ndimage.map_coordinates(a, [yy + dy, xx + dx], order=1, mode='nearest'); g0, g1 = np.gradient(w); d = b - w; q = g0 ** 2 + g1 ** 2 + d ** 2 + 1e-4; sg = 14 if i < it * .5 else 7
        dy += 2 * ndimage.gaussian_filter(d * g0 / q, 3); dx += 2 * ndimage.gaussian_filter(d * g1 / q, 3); dy = ndimage.gaussian_filter(dy, sg / 5); dx = ndimage.gaussian_filter(dx, sg / 5)
    return dy, dx, ndimage.map_coordinates(im.astype(float), [yy + dy, xx + dx], order=1) > .5
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def load(f):
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]; p = j['meshes'][0]['primitives'][0]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); c = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]; t = {5126: '<f4', 5125: '<u4', 5123: '<u2'}[a['componentType']]
        return np.frombuffer(B, t, a['count'] * c, o).reshape(-1, c)
    return acc(p['attributes']['POSITION']).astype(float), acc(p['indices']).reshape(-1, 3).astype(int)
def bagi(V, F, k):
    """Model dengan sedikit segitiga dibagi empat (bentuk tetap), supaya batas warna samping halus."""
    for _ in range(k):
        E = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); U, i = np.unique(E, axis=0, return_inverse=True); a, b, c = np.split(i.reshape(-1) + len(V), 3); V = np.r_[V, V[U].mean(1)]
        F = np.r_[np.c_[F[:, 0], a, c], np.c_[a, F[:, 1], b], np.c_[c, b, F[:, 2]], np.c_[a, b, c]]
    return V, F
def smooth(a, b, x): k = np.clip((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k)
def seg(p, a, b): ab = b - a; t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1); return np.linalg.norm(p - a - t[:, None] * ab, axis=1), t
def run(id, gd, pd, od):
    c = S[id]; V, F = load(f'{gd}/{id}.glb'); _, i0, inv = np.unique(np.round(V, 5), axis=0, return_index=True, return_inverse=True); V = V[i0]; F = inv.reshape(-1)[F]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]; V, F = bagi(V, F, c.get('sub', 0)); n = len(V)
    im = Image.open(f'{pd}/{id}.png').convert('RGBA'); w2 = im.width // 2; A = np.asarray(im).astype(float) / 255
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); ar = np.linalg.norm(fn, axis=1) + 1e-12; N = np.zeros((n, 3)); [np.add.at(N, F[:, k], fn) for k in range(3)]; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12; fu = fn / ar[:, None]
    lo, hi = V.min(0), V.max(0); side = []; vis = []; info = []
    H = 700; s = (H - 1) / (hi[1] - lo[1]); bw = np.array([[a, b, 10 - a - b] for a in range(11) for b in range(11 - a)]) / 10
    P = np.einsum('sk,fkd->fsd', bw, V[F]).reshape(-1, 3); W = int((hi[0] - lo[0]) * s) + 2; gx = ((P[:, 0] - lo[0]) * s).astype(int); gy = ((hi[1] - P[:, 1]) * s).astype(int)
    for q, sg in ((0, 1), (1, -1)):
        half = A[:, :w2] if q == 0 else A[:, w2:w2 * 2]; al = half[..., 3] > .5; ys, xs = np.where(al); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        X = lambda v, q=q, x0=x0, x1=x1: x0 + ((v[:, 0] - lo[0]) if q == 0 else (hi[0] - v[:, 0])) / (hi[0] - lo[0]) * (x1 - x0); Y = lambda v, y0=y0, y1=y1: y0 + (hi[1] - v[:, 1]) / (hi[1] - lo[1]) * (y1 - y0)
        z = np.full((H + 1) * W, -9.); np.maximum.at(z, gy * W + gx, sg * P[:, 2]); z = z.reshape(H + 1, W)
        sil = z > -8; q2 = np.asarray(Image.fromarray(al[y0:y1, x0:x1]).resize((W - 1, H))); q2 = q2 if q == 0 else q2[:, ::-1]; ss_ = sil[:H, :W - 1]; q2 = ndimage.binary_fill_holes(q2) if c.get('fill') else q2; dy, dx, q3 = cocok(q2, ss_); iou = lambda a, b: float((a & b).sum() / (a | b).sum()); info.append((round(iou(q2, ss_), 3), round(iou(q3, ss_), 3)))
        def geser(v, X=X, Y=Y, dy=dy, dx=dx, sx=(x1 - x0) / (W - 1), sy=(y1 - y0) / H, m=1 if q == 0 else -1):
            u = [(hi[1] - v[:, 1]) * s, (v[:, 0] - lo[0]) * s]; f = lambda g: ndimage.map_coordinates(g, u, order=1, mode='nearest'); return X(v) + m * f(dx) * sx, Y(v) + f(dy) * sy
        zz = ndimage.maximum_filter(z, 3); vx = np.clip(((V[:, 0] - lo[0]) * s).astype(int), 0, W - 1); vy = np.clip(((hi[1] - V[:, 1]) * s).astype(int), 0, H)
        # dekat tepi siluet & dekat tepi benda di depannya: gambar tidak bisa dipercaya
        near = ndimage.maximum_filter(z, 9)[vy, vx]; seen = (sg * V[:, 2] > zz[vy, vx] - .02); clean = seen & (sg * V[:, 2] > near - .06)
        rgb = half[..., :3].copy(); er = ndimage.binary_erosion(al, iterations=max(2, al.shape[0] // 380)); ix = ndimage.distance_transform_edt(~er, return_distances=False, return_indices=True); rgb = rgb[ix[0], ix[1]]
        side.append((rgb, lambda v, g=geser: g(v)[0], lambda v, g=geser: g(v)[1], er)); vis.append((seen, clean, sg * N[:, 2]))
    # tetangga + biaya: menyeberang lekukan (cekung) mahal
    E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); T = np.tile(np.arange(len(F)), 3); E.sort(axis=1); o = np.lexsort((E[:, 1], E[:, 0])); E, T = E[o], T[o]; same = (E[1:] == E[:-1]).all(1); k = np.where(same)[0]; a, b = T[k], T[k + 1]
    cen = V[F].mean(1); conc = np.maximum(0, ((cen[b] - cen[a]) * fu[a]).sum(1) / (np.linalg.norm(cen[b] - cen[a], axis=1) + 1e-9)); e = E[k]; head = V[:, 1]; hy = hi[1] - (c['j'][4] * c.get('k', 1) - side_y(im, w2)[0]) / (side_y(im, w2)[1]) * (hi[1] - lo[1])
    yw = np.where((V[e[:, 0], 1] + V[e[:, 1], 1]) / 2 > hy, 1.2, c.get('vy', 2.6)); d = V[e[:, 0]] - V[e[:, 1]]; L = np.sqrt(d[:, 0] ** 2 + (yw * d[:, 1]) ** 2 + d[:, 2] ** 2); cost = L * (1 + c.get('kc', 40) * np.clip(conc - .12, 0, 1)) + 1e-6
    G = sparse.csr_matrix((np.r_[cost, cost], (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(n, n)); adj = sparse.csr_matrix((np.ones(2 * len(e)), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), shape=(n, n)); deg = np.maximum(1, np.asarray(adj.sum(1)).ravel()); M = sparse.diags(1 / deg) @ adj
    t = c.get('t', .38); col = np.zeros((n, 3)); src = np.zeros(n, bool); use = np.full(n, -1)
    def samp(q, v):
        rgb, X, Y, er = side[q]; r = rgb; xx, yy = X(v) - .5, Y(v) - .5; return np.stack([ndimage.map_coordinates(r[..., k], [yy, xx], order=1, mode='nearest') for k in range(3)], 1)
    tex = []; cx0 = (lo[0] + hi[0]) / 2
    for q in (0, 1):
        seen, clean, nz = vis[q]; ns = nz.copy();
        for _ in range(3): ns = .5 * ns + .5 * (M @ ns)
        g = seen & (ns > t) & (nz > .15); tex.append(g); use[g] = q; cl = clean & (ns > t + .08); src |= cl; m = np.where(g)[0]; col[m] = lin(samp(q, V[m]))
    # celah sempit di sisi depan/belakang (mis. antara poni dan dahi) tetap memakai gambar, bukan warna rambatan
    fr = np.where(use < 0)[0]; nc, lb = sparse.csgraph.connected_components(adj[fr][:, fr], False); cnt = np.bincount(lb)
    for q in (0, 1):
        nz = vis[q][2]; ns = nz.copy()
        for _ in range(6): ns = .5 * ns + .5 * (M @ ns)
        mz = np.bincount(lb, ns[fr]) / cnt; okc = (cnt < c.get('celah', 260)) & (mz > .2); g = np.zeros(n, bool); g[fr[okc[lb]]] = True
        zf = (V[:, 2] if q == 0 else -V[:, 2]); g |= (use < 0) & (V[:, 1] > hy + .02) & (zf > (hi[2] if q == 0 else -lo[2]) * .52) & (ns > .1) & (np.abs(V[:, 0] - cx0) < .3 * (1 if q == 0 else 0))
        use[g] = q; m = np.where(g)[0]; col[m] = lin(samp(q, V[m])); tex[q] = tex[q] | g
    # sumber yang jauh dari bagian yang diproyeksikan (dihapus dekat tepi) tetap diisi dari dalam
    fixed = use >= 0; S0 = np.where(src & fixed)[0]; free = ~fixed; gm = lambda x: np.sqrt(np.clip(x, 0, 1))
    hd = V[:, 1] > hy; cs = gm(col[S0]) ** (1 / 1.1); jarak = lambda pal: np.min([np.linalg.norm(cs - np.array(p) / 255, axis=1) for p in pal], 0); pen = np.where(hd[S0], np.clip((jarak(MAIN[id][0]) - .16) / .12, 0, 1) * c.get('ph', .09), np.clip((jarak(MAIN[id][1]) - .16) / .12, 0, 1) * c.get('pb', .055))
    G2 = sparse.bmat([[G, None], [None, sparse.csr_matrix((1, 1))]]).tolil(); G2[n, S0] = pen + 1e-6; G2 = G2.tocsr(); dist, pr = dijkstra(G2, indices=n, return_predecessors=True); near = np.arange(n)
    for i in np.argsort(dist[:n]):
        if np.isfinite(dist[i]) and pr[i] != n and pr[i] >= 0: near[i] = near[pr[i]]
    C = col.copy(); C[free] = col[near[free]]
    # haluskan hanya antar warna yang mirip (batas rambut/kulit/baju tetap tegas)
    sig = np.where(hd, c.get('sh', .22), .17)
    r, cc = adj.nonzero()
    for it in range(c.get('it', 60)):
        q = gm(C); ww = np.exp(-((q[r] - q[cc]) ** 2).sum(1) / (2 * sig[r] ** 2)); wm = sparse.csr_matrix((ww, (r, cc)), shape=(n, n)); sw = np.asarray(wm.sum(1)).ravel(); C2 = (C + wm @ C) / (1 + sw)[:, None]; C[free] = C2[free]
    if 'fix' in globals() and id in fix: fix[id](V, N, C, free, hy)
    if 'telinga' in c:
        q0, q1 = side_y(im, w2)[:2]; m, ket = rahang(V, N, C, use, M, hi[1] - (c['telinga'] - q0) / q1 * (hi[1] - lo[1]), hy, hi, c.get('dagu', .045), c.get('yc')); info.append(ket); tex[0] = tex[0] & ~m; tex[1] = tex[1] & ~m
    if id == 'zephyra': m = free & (V[:, 1] > -.06) & (V[:, 1] < .14) & (V[:, 2] > .06) & (np.abs(V[:, 0]) < .17); C[m] = lin(np.array([240, 238, 235]) / 255)
    # segitiga memakai gambar bila ketiga titiknya terlihat dari sisi yang sama
    ft = np.full(len(F), -1); [ft.__setitem__(tex[q][F].all(1), q) for q in (0, 1)]
    h = A.shape[0]; Hh = h + 16; atlas = np.ones((Hh, w2 * 2, 3)); atlas[:h, :w2] = side[0][0]; atlas[:h, w2:] = side[1][0]
    UV = np.zeros((len(F), 3, 2)); UV[:] = (.5, (h + 10) / Hh); CC = C[F].copy()
    for q in (0, 1):
        m = ft == q; v = V[F[m]].reshape(-1, 3); UV[m] = np.stack([(side[q][1](v) + q * w2) / (2 * w2), side[q][2](v) / Hh], 1).reshape(-1, 3, 2); CC[m] = 1
    # ---- rig
    _, _ = 0, 0; y0, yh, xm, xs_ = side_y(im, w2); kk = c.get('k', 1); wx = lambda p: np.array([(p[0] * kk - xm) / xs_ * (hi[0] - lo[0]), hi[1] - (p[1] * kk - y0) / yh * (hi[1] - lo[1])]); cx = (lo[0] + hi[0]) / 2
    def zat(x, y, r=.05): m = (abs(V[:, 0] - x) < r) & (abs(V[:, 1] - y) < r); return float((V[m, 2].min() + V[m, 2].max()) / 2) if m.sum() > 5 else 0.
    j = c['j']; J = {}; hipy = wx(j[5])[1]
    for nm, sg in (('Left', 1), ('Right', -1)):
        pts = [np.array([cx + sg * wx(p)[0], wx(p)[1]]) for p in (j[0], j[1], j[2], j[3], j[5], j[6], j[7])]; zs = [zat(*p) for p in pts]; zs[1] = (zs[0] + zs[1] + zs[2]) / 3
        for k, p, z in zip(('Arm', 'ForeArm', 'Hand', 'HandTip', 'UpLeg', 'Leg', 'Foot'), pts, zs): J[nm + k] = np.array([p[0], p[1], z])
        J[nm + 'Shoulder'] = J[nm + 'Arm'] * [.45, 1, 1]; f = J[nm + 'Foot']; J[nm + 'ToeBase'] = np.array([f[0], lo[1] + .05, f[2] + .12]); J[nm + 'Toe_End'] = np.array([f[0], lo[1] + .04, f[2] + .2])
    zc = zat(cx, hipy + .15, .08); J['Hips'] = np.array([cx, hipy + .04, zc])
    for k, x in (('Spine', .25), ('Spine1', .5), ('Spine2', .72), ('Neck', .93), ('Head', 1.)): J[k] = np.array([cx, J['Hips'][1] + (hy - J['Hips'][1]) * x, zc])
    J['HeadTop_End'] = np.array([cx, hi[1], zc])
    PAR = dict(Spine='Hips', Spine1='Spine', Spine2='Spine1', Neck='Spine2', Head='Neck', HeadTop_End='Head'); 
    for s_ in ('Left', 'Right'): PAR.update({s_ + 'Shoulder': 'Spine2', s_ + 'Arm': s_ + 'Shoulder', s_ + 'ForeArm': s_ + 'Arm', s_ + 'Hand': s_ + 'ForeArm', s_ + 'HandTip': s_ + 'Hand', s_ + 'UpLeg': 'Hips', s_ + 'Leg': s_ + 'UpLeg', s_ + 'Foot': s_ + 'Leg', s_ + 'ToeBase': s_ + 'Foot', s_ + 'Toe_End': s_ + 'ToeBase'})
    names = ['Hips'] + list(PAR); idx = {k: i for i, k in enumerate(names)}; Wt = np.zeros((n, 27))
    ys = [J[k][1] for k in ('Hips', 'Spine', 'Spine1', 'Spine2')]; yv = V[:, 1]; t1, t2, t3 = (smooth(ys[i], ys[i + 1], yv) for i in range(3)); Wt[:, 0] = 1 - t1; Wt[:, idx['Spine']] = t1 * (1 - t2); Wt[:, idx['Spine1']] = t1 * t2 * (1 - t3); Wt[:, idx['Spine2']] = t1 * t2 * t3
    legs = []
    for s_, sg in (('Left', 1), ('Right', -1)):  # kaki: telusuri permukaan dari sepatu ke atas; rok/jubah di luar jari-jari tetap ikut pinggul
        U, Kn, Ft = J[s_ + 'UpLeg'], J[s_ + 'Leg'], J[s_ + 'Foot']; d1 = np.minimum(seg(V, U, Kn)[0], seg(V, Kn, Ft)[0]); ok = ((d1 < c.get('r', .135)) | (yv < Ft[1] + .05) | ((yv < Kn[1] - .04) & (d1 < .2))) & (sg * (V[:, 0] - cx) > -.005) & (yv < U[1] + .03)
        sub = np.where(ok)[0]; nc, lb = sparse.csgraph.connected_components(G[sub][:, sub] * 1.0, False); low = sub[yv[sub] < lo[1] + .05]; good = np.unique(lb[np.isin(sub, low)]); m = np.zeros(n, bool); m[sub[np.isin(lb, good)]] = True; legs.append(int(m.sum()))
        a = smooth(U[1] + .03, U[1] - .07, yv) * m; k = smooth(Kn[1] + .035, Kn[1] - .035, yv); f = smooth(Ft[1] + .03, Ft[1] - .03, yv); Wt *= (1 - a)[:, None]; Wt[:, idx[s_ + 'UpLeg']] += a * (1 - k); Wt[:, idx[s_ + 'Leg']] += a * k * (1 - f); Wt[:, idx[s_ + 'Foot']] += a * k * f
    for _ in range(2): Wt = .5 * Wt + .5 * (M @ Wt)
    o4 = np.argsort(-Wt, 1)[:, :4]; w4 = np.take_along_axis(Wt, o4, 1); w4 /= w4.sum(1)[:, None]
    # ---- tulis GLB
    ff = F.reshape(-1); bufs = [V[ff].astype('<f4'), UV.reshape(-1, 2).astype('<f4'), np.c_[CC.reshape(-1, 3), np.ones(len(ff))].astype('<f4'), o4[ff].astype('<u2'), w4[ff].astype('<f4'), np.arange(len(ff), dtype='<u4')]
    ibm = np.tile(np.eye(4), (27, 1, 1)); [ibm.__setitem__((i, 3, slice(0, 3)), -J[k]) for i, k in enumerate(names)]; bufs.append(ibm.astype('<f4')); bio = io.BytesIO(); Image.fromarray((atlas.clip(0, 1) * 255 + .5).astype(np.uint8)).save(bio, 'PNG', compress_level=1); raw = [b.tobytes() for b in bufs] + [bio.getvalue()]
    bv, blob = [], b''
    for r_ in raw: bv.append(dict(buffer=0, byteOffset=len(blob), byteLength=len(r_))); blob += r_ + b'\0' * (-len(r_) % 4)
    ty = [('VEC3', 5126), ('VEC2', 5126), ('VEC4', 5126), ('VEC4', 5123), ('VEC4', 5126), ('SCALAR', 5125), ('MAT4', 5126)]; ac = [dict(bufferView=i, componentType=t_[1], type=t_[0], count=27 if i == 6 else len(ff)) for i, t_ in enumerate(ty)]; ac[0].update(min=V.min(0).tolist(), max=V.max(0).tolist())
    nodes = [dict(name='mixamorig' + k, translation=(J[k] - (J[PAR[k]] if k in PAR else 0)).tolist()) for k in names]
    for k, p_ in PAR.items(): nodes[idx[p_]].setdefault('children', []).append(idx[k])
    nodes += [dict(name=id, mesh=0, skin=0), dict(name='VNXY_AnimRig', children=[0, 27])]
    g = dict(asset=dict(version='2.0'), scene=0, scenes=[dict(nodes=[28])], nodes=nodes, skins=[dict(joints=list(range(27)), inverseBindMatrices=6, skeleton=0)], meshes=[dict(primitives=[dict(attributes=dict(POSITION=0, TEXCOORD_0=1, COLOR_0=2, JOINTS_0=3, WEIGHTS_0=4), indices=5, material=0)])], accessors=ac, bufferViews=bv, buffers=[dict(byteLength=len(blob))], images=[dict(mimeType='image/png', bufferView=7)], samplers=[dict(magFilter=9729, minFilter=9987, wrapS=33071, wrapT=33071)], textures=[dict(source=0, sampler=0)],
        materials=[dict(name='VNXY_Projected', pbrMetallicRoughness=dict(metallicFactor=0, roughnessFactor=.9, baseColorTexture=dict(index=0)), emissiveFactor=[1, 1, 1], emissiveTexture=dict(index=0), extensions=dict(KHR_materials_emissive_strength=dict(emissiveStrength=.35)))], extensionsUsed=['KHR_materials_emissive_strength'])
    js = json.dumps(g).encode(); js += b' ' * (-len(js) % 4); os.makedirs(od, exist_ok=True); open(f'{od}/{id}-rigged.glb', 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x4E4942) + blob)
    print(id, 'titik', n, 'kecocokan siluet', info, 'dari gambar %.0f%%' % ((ft >= 0).mean() * 100), 'kaki', legs, 'leher y %.2f' % hy, {k: J[k].round(2).tolist() for k in ('LeftArm', 'LeftForeArm', 'LeftHand', 'LeftHandTip', 'LeftUpLeg', 'LeftLeg')}, flush=True)
def side_y(im, w2):
    a = np.asarray(im)[:, :w2, 3] > 127; ys, xs = np.where(a); return ys.min(), ys.max() + 1 - ys.min(), (xs.min() + xs.max() + 1) / 2, xs.max() + 1 - xs.min()
if __name__ == '__main__':
    for i in sys.argv[4:] or S: run(i, *sys.argv[1:4])
