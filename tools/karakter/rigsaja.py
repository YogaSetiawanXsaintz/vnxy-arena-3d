"""GLB yang teksturnya sudah bagus (tanpa rig) -> <id>-rigged.glb: hanya memasang 27 tulang mixamorig, tekstur asli tetap.
- J: titik sendi sisi kiri karakter (koordinat model, x positif): bahu, siku, pergelangan, ujung tangan, paha, lutut, mata kaki; leher = y leher.
- zjubah: titik di belakang z ini adalah jubah, tidak ikut kaki.
- geser: x titik tengah badan; tanda: bagian per titik (1 = rambut ikut kepala, 2 = kerah jubah, 3 = senjata: ikut tulang LeftHandTip di titik `pegang`, 4 = jubah: tidak pernah ikut lengan, 5 = seperti 3 untuk tangan kanan); cat + warna: bagian belakang yang masih putih polos diwarnai gradasi dari tengah ke tepi.
- rambut: warna rambut (sRGB) dan toleransi; bagian rambut di bawah leher ditandai (_HAIR) supaya ikut kepala, lihat reweight.mjs `hair`.
Pakai: python3 rigsaja.py <glb tanpa kompresi> <folder keluar> <id>   (butuh numpy, scipy, pillow)"""
import sys, json, struct, io, os, numpy as np
from PIL import Image
from scipy import sparse
def senjata(v):  # trisula Thalassian: batang di sepanjang garis, mata trisula di atas, ujung bawah
    a, b = np.array([.115, -.85, .31]), np.array([.505, .02, .24]); d = seg(v, a, b); x, y, z = v.T
    return ((d < .034) & (z > .2)) | ((d < .055) & (y < -.24) & (z > .19)) | ((y > -.03) & (x > .43) & (z > .19)) | ((y > .1) & (x > .4) & (z > .19)) | ((y < -.7) & (d < .13) & (z > .235))
def tongkat(v):  # tongkat Viridis di tangan kanan: batang, daun-daunnya, dan kepala kristal
    q = np.array([(-.27, -.93, .2), (-.315, -.75, .21), (-.365, -.55, .23), (-.395, -.35, .245), (-.43, -.15, .26), (-.47, 0, .28), (-.535, .15, .31), (-.58, .3, .33), (-.615, .55, .36)]); d = np.min([seg(v, q[i], q[i + 1]) for i in range(len(q) - 1)], 0); x, y, z = v.T
    return (d < .034) | ((d < .06) & ((y < -.26) | (y > -.125))) | ((d < .1) & (y < -.36) & (z > .165)) | ((d < .13) & (y > -.07) & (z > .19) & (x < -.4)) | ((y > .15) & (d < .27) & (((x < -.44) & (z > .08)) | ((x < -.36) & (z > .22))))
def cincin(v):  # cincin api Feniks: bagian terpisah yang melayang di belakang tangan
    from scipy.sparse.csgraph import connected_components as cc; _, l = cc(G, False); return l != np.bincount(l).argmax()
C = dict(elysia=dict(J=[(.17, .02), (.275, -.1), (.38, -.22), (.46, -.31), (.1, -.35), (.12, -.6), (.15, -.85)], leher=.16, zbadan=.1, kaki=.12, rambut=((226, 150, 192), 62)),
 aurora=dict(geser=.03, J=[(.17, .04), (.27, -.12), (.37, -.24), (.47, -.36), (.11, -.38), (.11, -.56), (.14, -.83)], leher=.17, zbadan=.17, kaki=.12, tanda=lambda v: 1. * ((v[:, 2] < .02) & (v[:, 1] > -.24 - .33 * abs(v[:, 0]))),
   cat=lambda p, l: ((p[..., 2] < 0) & (p[..., 1] < -.25 - .33 * abs(p[..., 0]))) * np.clip((l - 185) / 35, 0, 1) * .8, warna=[(236, 244, 255), (150, 208, 250), (70, 140, 240)]),
 viridis=dict(geser=.06, J=[(.14, .13), (.24, -.03), (.375, -.165), (.435, -.28), (.11, -.33), (.135, -.53), (.17, -.85)], leher=.2, zbadan=.12, kaki=.11, pegangKanan=(-.425, -.19, .26),
   tanda=lambda v: np.where(tongkat(v), 5., 1. * (((v[:, 1] > -.2) & (v[:, 2] < -.04)) | ((v[:, 1] <= -.2) & (v[:, 2] < -.19))))),
 stryker=dict(zjubah=-0.1, geser=.02, J=[(.2, .2), (.32, .02), (.43, -.18), (.72, -.57), (.13, -.35), (.17, -.57), (.24, -.83)], leher=.33, zbadan=.04, kaki=.13,  # belati searah lengan bawah: ujung tangan = ujung belati
   tanda=lambda v: 4. * (((v[:, 2] < -.05) & (v[:, 1] < .2) & (abs(v[:, 0]) < .3 + .5 * np.maximum(0, -v[:, 1]))) | ((v[:, 1] < -.2) & ((abs(v[:, 0]) < .39) | ((v[:, 2] < .05) & (abs(v[:, 0]) < .46 + .6 * np.maximum(0, -.25 - v[:, 1])))))) + 1. * ((v[:, 2] < -.12) & (v[:, 1] > .27) & (abs(v[:, 0]) < .25))),
 feniks=dict(zjubah=-0.1, J=[(.2, .2), (.3, .03), (.4, -.11), (.47, -.2), (.13, -.35), (.16, -.57), (.23, -.83)], leher=.32, zbadan=.06, kaki=.13, pegang=(.475, -.21, .03), majukan=.23,
   tanda=lambda v: np.where(cincin(v), np.where(v[:, 0] > 0, 3., 5.), 4. * ((v[:, 2] < -.04) & (v[:, 1] < .2) & (abs(v[:, 0]) < .3 + .45 * np.maximum(0, -v[:, 1]))) + 1. * ((v[:, 2] < -.1) & (v[:, 1] > .23) & (abs(v[:, 0]) < .25)))),
 thalassian=dict(zjubah=-0.105, geser=-.075, J=[(.2, .2), (.31, .05), (.41, -.1), (.48, -.2), (.13, -.35), (.19, -.55), (.2, -.82)], leher=.32, zbadan=.04, kaki=.13, pegang=(.435, -.15, .24),
   tanda=lambda v: np.where(senjata(v), 3., 4. * ((v[:, 2] < -.04) & (v[:, 1] < .2) & (abs(v[:, 0]) < .3 + .45 * np.maximum(0, -v[:, 1]))) + 1. * ((v[:, 2] < -.135) & (v[:, 1] > .24) & (abs(v[:, 0]) < .22)))),
 noctis=dict(zjubah=0.03, geser=.017, J=[(.2, .06), (.31, -.12), (.42, -.22), (.5, -.33), (.1, -.3), (.16, -.6), (.165, -.84)], leher=.19, zbadan=.2, kaki=.13, tanda=lambda v: 2. * ((v[:, 2] < -.05) & (v[:, 1] < .56) & (v[:, 0] ** 2 + (v[:, 1] - .57) ** 2 > .385 ** 2)),
   cat=lambda p, l: ((p[..., 2] < .02) & (p[..., 1] < .57) & (p[..., 0] ** 2 + (p[..., 1] - .57) ** 2 > .37 ** 2)) * np.clip((l - 95) / 45, 0, 1), warna=[(40, 26, 92), (92, 48, 190), (176, 92, 246)]))
def smooth(a, b, x): k = np.clip((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k)
def seg(p, a, b): ab = b - a; t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1); return np.linalg.norm(p - a - t[:, None] * ab, axis=1)
f, od, id = sys.argv[1:4]; c = C[id]; b = open(f, 'rb').read(); n0 = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n0]); B = b[28 + n0:]; p = j['meshes'][0]['primitives'][0]
def acc(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]; t = np.dtype({5126: '<f4', 5125: '<u4', 5123: '<u2'}[a['componentType']]); st = v.get('byteStride', t.itemsize * k)
    return np.lib.stride_tricks.as_strided(np.frombuffer(B, t, offset=v.get('byteOffset', 0) + a.get('byteOffset', 0))[:1], (a['count'], k), (st, t.itemsize)).copy() if st % t.itemsize == 0 else None
P, UV, F = acc(p['attributes']['POSITION']).astype(float), acc(p['attributes']['TEXCOORD_0']).astype('<f4'), acc(p['indices']).reshape(-1, 3).astype(int)
P[:, 0] -= c.get('geser', 0)
m = j['materials'][p['material']]['pbrMetallicRoughness']['baseColorTexture']['index']; T = j['textures'][m]; src = T.get('source', T.get('extensions', {}).get('EXT_texture_webp', {}).get('source')); v = j['bufferViews'][j['images'][src]['bufferView']]
im = Image.open(io.BytesIO(B[v.get('byteOffset', 0):][:v['byteLength']])).convert('RGB'); 
if 'cat' in c:  # peta posisi per texel, lalu warna baru dicampur menurut kecerahan asli
    im = im.resize((2048, 2048), Image.LANCZOS); S = 2048; X = np.full((S, S, 3), 9., np.float32); t_ = UV[F] % 1 * S - .5; q3 = P[F]
    for u, q in zip(t_, q3):
        x0, y0 = np.maximum(0, np.floor(u.min(0) - 1)).astype(int); x1, y1 = np.minimum(S - 1, np.ceil(u.max(0) + 1)).astype(int); d = (u[1, 0] - u[0, 0]) * (u[2, 1] - u[0, 1]) - (u[2, 0] - u[0, 0]) * (u[1, 1] - u[0, 1])
        if abs(d) < 1e-9 or x1 - x0 > 400: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) - u[0, 0], np.arange(y0, y1 + 1) - u[0, 1]); b1 = (gx * (u[2, 1] - u[0, 1]) - gy * (u[2, 0] - u[0, 0])) / d; b2 = (gy * (u[1, 0] - u[0, 0]) - gx * (u[1, 1] - u[0, 1])) / d; e = 1.2 / max(1, abs(d) ** .5); ok = (b1 > -e) & (b2 > -e) & (b1 + b2 < 1 + e)
        X[y0:y1 + 1, x0:x1 + 1][ok] = (q[0] + b1[..., None] * (q[1] - q[0]) + b2[..., None] * (q[2] - q[0]))[ok]
    a0 = np.asarray(im).astype(np.float32); l = a0.mean(2); k = (c['cat'](X, l) * (X[..., 0] < 5))[..., None]; dy = .12 - X[..., 1]; r = np.clip(np.hypot(X[..., 0], dy) / 1.05, 0, 1); lip = np.sin(np.arctan2(X[..., 0], abs(dy) + .15) * 17) * .5 + np.sin(np.arctan2(X[..., 0], abs(dy) + .3) * 41) * .22
    w3 = np.array(c['warna'], np.float32); s_ = r[..., None] * 2; g_ = np.where(s_ < 1, w3[0] + (w3[1] - w3[0]) * s_, w3[1] + (w3[2] - w3[1]) * (s_ - 1)) * (1 + .13 * lip[..., None]); g_ *= np.clip(l / 215, .55, 1.12)[..., None]
    im = Image.fromarray(np.clip(a0 * (1 - k) + g_ * k, 0, 255).astype(np.uint8)); print('texel diwarnai', round(float(k.mean()) * 100, 1), '%')
A = np.asarray(im).astype(float); col = A[np.clip((UV[:, 1] % 1 * im.height).astype(int), 0, im.height - 1), np.clip((UV[:, 0] % 1 * im.width).astype(int), 0, im.width - 1)]
_, i0, own = np.unique(np.round(P, 5), axis=0, return_index=True, return_inverse=True); own = own.reshape(-1); V = P[i0]; n = len(V); FF = own[F]; e = np.r_[FF[:, [0, 1]], FF[:, [1, 2]], FF[:, [2, 0]]]; G = sparse.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr(); G = ((G + G.T) > 0).astype(float).tocsr(); M = sparse.diags(1 / np.maximum(1, G.sum(1).A1 if hasattr(G.sum(1), 'A1') else np.asarray(G.sum(1)).ravel())) @ G
lo, hi, hy, zc = V.min(0), V.max(0), c['leher'], c['zbadan']; J = {}
def zat(x, y, r=.04): q = (abs(V[:, 0] - x) < r) & (abs(V[:, 1] - y) < r) & (V[:, 2] > -.06); return float((V[q, 2].min() + V[q, 2].max()) / 2) if q.sum() > 5 else zc
for S, g in (('Left', 1), ('Right', -1)):
    q = [(g * x, y) for x, y in c['J']]; z = [zat(*a) for a in q]; z[0] = z[1] = (z[2] + zc) / 2
    for k, a, zz in zip(('Arm', 'ForeArm', 'Hand', 'HandTip', 'UpLeg', 'Leg', 'Foot'), q, z): J[S + k] = np.array([*a, zz])
    J[S + 'Shoulder'] = J[S + 'Arm'] * [.45, 1, 1]; t = J[S + 'Foot']; J[S + 'ToeBase'] = np.array([t[0], lo[1] + .05, t[2] + .12]); J[S + 'Toe_End'] = np.array([t[0], lo[1] + .04, t[2] + .2])
if 'pegang' in c: J['LeftHandTip'] = np.array(c['pegang']); J['RightHandTip'] = np.array(c['pegang']) * [-1, 1, 1] if 'majukan' in c else J['RightHandTip']
if 'pegangKanan' in c: J['RightHandTip'] = np.array(c['pegangKanan'])
h0 = c['J'][4][1] + .04; J['Hips'] = np.array([0, h0, zc])
for k, x in (('Spine', .25), ('Spine1', .5), ('Spine2', .72), ('Neck', .93), ('Head', 1.)): J[k] = np.array([0, h0 + (hy - h0) * x, zc])
J['HeadTop_End'] = np.array([0, hi[1], zc])
PAR = dict(Spine='Hips', Spine1='Spine', Spine2='Spine1', Neck='Spine2', Head='Neck', HeadTop_End='Head')
for s in ('Left', 'Right'): PAR.update({s + 'Shoulder': 'Spine2', s + 'Arm': s + 'Shoulder', s + 'ForeArm': s + 'Arm', s + 'Hand': s + 'ForeArm', s + 'HandTip': s + 'Hand', s + 'UpLeg': 'Hips', s + 'Leg': s + 'UpLeg', s + 'Foot': s + 'Leg', s + 'ToeBase': s + 'Foot', s + 'Toe_End': s + 'ToeBase'})
names = ['Hips'] + list(PAR); idx = {k: i for i, k in enumerate(names)}; W = np.zeros((n, 27)); yv = V[:, 1]
ys = [J[k][1] for k in ('Hips', 'Spine', 'Spine1', 'Spine2')]; t1, t2, t3 = (smooth(ys[i], ys[i + 1], yv) for i in range(3)); W[:, 0] = 1 - t1; W[:, idx['Spine']] = t1 * (1 - t2); W[:, idx['Spine1']] = t1 * t2 * (1 - t3); W[:, idx['Spine2']] = t1 * t2 * t3
kaki = []
for s, g in (('Left', 1), ('Right', -1)):  # kaki ditelusuri dari sepatu ke atas; kelopak rok di luar jari-jari tetap ikut pinggul
    U, K, T_ = J[s + 'UpLeg'], J[s + 'Leg'], J[s + 'Foot']; d = np.minimum(seg(V, U, K), seg(V, K, T_)); ok = ((d < c['kaki']) | (yv < T_[1] + .05) | ((yv < K[1]) & (d < .2) & (V[:, 2] > -.03))) & (g * V[:, 0] > -.005) & (yv < U[1] + .03) & ((V[:, 2] > c.get('zjubah', -9)) | (yv < T_[1] + .05))
    sub = np.where(ok)[0]; _, lb = sparse.csgraph.connected_components(G[sub][:, sub], False); good = np.unique(lb[yv[sub] < lo[1] + .05]); q = np.zeros(n, bool); q[sub[np.isin(lb, good)]] = True; kaki.append(int(q.sum()))
    a = smooth(U[1] + .03, U[1] - .07, yv) * q; k = smooth(K[1] + .035, K[1] - .035, yv); t = smooth(T_[1] + .03, T_[1] - .03, yv); W *= (1 - a)[:, None]; W[:, idx[s + 'UpLeg']] += a * (1 - k); W[:, idx[s + 'Leg']] += a * k * (1 - t); W[:, idx[s + 'Foot']] += a * k * t
for _ in range(2): W = .5 * W + .5 * (M @ W)
# rambut: warna mirip rambut, tersambung dari atas leher lewat permukaan
hc = np.zeros((n, 3)); np.add.at(hc, own, col); hc /= np.bincount(own)[:, None]; near = (np.linalg.norm(hc - c.get('rambut', ((0, 0, 0), 0))[0], axis=1) < c.get('rambut', ((0, 0, 0), 0))[1]) & (hc[:, 0] - hc[:, 1] > 28) & (hc[:, 0] > hc[:, 2] - 6); near = (M @ near.astype(float) > .4)
depan = (V[:, 2] > .02) & (abs(V[:, 0]) < .17); sub = np.where((near & ~depan & (yv < hy + .05)) | (yv > hy + .03))[0]; _, lb = sparse.csgraph.connected_components(G[sub][:, sub], False); top = np.unique(lb[yv[sub] > .5]); H = np.zeros(n, bool); H[sub[np.isin(lb, top)]] = True
if 'tanda' in c: H[:] = False
else:
  for _ in range(3): H |= (M @ H.astype(float) > .55) & ~depan
o4 = np.argsort(-W, 1)[:, :4]; w4 = np.take_along_axis(W, o4, 1); w4 /= w4.sum(1)[:, None]
HF = c['tanda'](V) if 'tanda' in c else H.astype(float); H = HF == 1
if 'majukan' in c: P[np.isin(HF[own], (3, 5)), 2] += c['majukan']  # cincin digeser maju sampai tangan berada di tengahnya
if (HF >= 3).any(): print('titik senjata', int(np.isin(HF, (3, 5)).sum()))  # sambungan senjata-tangan dilepas di reweight.mjs (utuh), tidak dibuang
ibm = np.tile(np.eye(4), (27, 1, 1)); [ibm.__setitem__((i, 3, slice(0, 3)), -J[k]) for i, k in enumerate(names)]; bio = io.BytesIO(); im.resize((2048, 2048), Image.LANCZOS).save(bio, 'PNG', compress_level=1)
bufs = [P.astype('<f4'), UV, HF[own].astype('<f4'), o4[own].astype('<u2'), w4[own].astype('<f4'), F.reshape(-1).astype('<u4'), ibm.astype('<f4')]; ty = [('VEC3', 5126), ('VEC2', 5126), ('SCALAR', 5126), ('VEC4', 5123), ('VEC4', 5126), ('SCALAR', 5125), ('MAT4', 5126)]; cn = [len(P)] * 5 + [F.size, 27]
bv, blob = [], b''
for r in [x.tobytes() for x in bufs] + [bio.getvalue()]: bv.append(dict(buffer=0, byteOffset=len(blob), byteLength=len(r))); blob += r + b'\0' * (-len(r) % 4)
ac = [dict(bufferView=i, componentType=t[1], type=t[0], count=cn[i]) for i, t in enumerate(ty)]; ac[0].update(min=P.min(0).tolist(), max=P.max(0).tolist())
nodes = [dict(name='mixamorig' + k, translation=(J[k] - (J[PAR[k]] if k in PAR else 0)).tolist()) for k in names]
for k, q in PAR.items(): nodes[idx[q]].setdefault('children', []).append(idx[k])
nodes += [dict(name=id, mesh=0, skin=0), dict(name='VNXY_AnimRig', children=[0, 27])]
g = dict(asset=dict(version='2.0'), scene=0, scenes=[dict(nodes=[28])], nodes=nodes, skins=[dict(joints=list(range(27)), inverseBindMatrices=6, skeleton=0)], meshes=[dict(primitives=[dict(attributes=dict(POSITION=0, TEXCOORD_0=1, _HAIR=2, JOINTS_0=3, WEIGHTS_0=4), indices=5, material=0)])], accessors=ac, bufferViews=bv, buffers=[dict(byteLength=len(blob))], images=[dict(mimeType='image/png', bufferView=7)], samplers=[dict(magFilter=9729, minFilter=9987)], textures=[dict(source=0, sampler=0)],
    materials=[dict(name='VNXY', pbrMetallicRoughness=dict(metallicFactor=0, roughnessFactor=.9, baseColorTexture=dict(index=0)), emissiveFactor=[1, 1, 1], emissiveTexture=dict(index=0), extensions=dict(KHR_materials_emissive_strength=dict(emissiveStrength=.35)))], extensionsUsed=['KHR_materials_emissive_strength'])
js = json.dumps(g).encode(); js += b' ' * (-len(js) % 4); open(f'{od}/{id}-rigged.glb', 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x4E4942) + blob)
print(id, 'titik', n, 'kaki', kaki, 'rambut di bawah leher', int((H & (yv < hy)).sum()), 'dari', int((yv < hy).sum()), {k: J[k].round(2).tolist() for k in ('LeftArm', 'LeftHand', 'LeftLeg')})
