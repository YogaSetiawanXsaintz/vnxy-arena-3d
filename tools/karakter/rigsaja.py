"""GLB yang teksturnya sudah bagus (tanpa rig) -> <id>-rigged.glb: hanya memasang 27 tulang mixamorig, tekstur asli tetap.
- J: titik sendi sisi kiri karakter (koordinat model, x positif): bahu, siku, pergelangan, ujung tangan, paha, lutut, mata kaki; leher = y leher.
- rambut: warna rambut (sRGB) dan toleransi; bagian rambut di bawah leher ditandai (_HAIR) supaya ikut kepala, lihat reweight.mjs `hair`.
Pakai: python3 rigsaja.py <glb tanpa kompresi> <folder keluar> <id>   (butuh numpy, scipy, pillow)"""
import sys, json, struct, io, os, numpy as np
from PIL import Image
from scipy import sparse
C = dict(elysia=dict(J=[(.17, .02), (.275, -.1), (.38, -.22), (.46, -.31), (.1, -.35), (.12, -.6), (.15, -.85)], leher=.16, zbadan=.1, kaki=.12, rambut=((226, 150, 192), 62)))
def smooth(a, b, x): k = np.clip((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k)
def seg(p, a, b): ab = b - a; t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1); return np.linalg.norm(p - a - t[:, None] * ab, axis=1)
f, od, id = sys.argv[1:4]; c = C[id]; b = open(f, 'rb').read(); n0 = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n0]); B = b[28 + n0:]; p = j['meshes'][0]['primitives'][0]
def acc(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]; t = np.dtype({5126: '<f4', 5125: '<u4', 5123: '<u2'}[a['componentType']]); st = v.get('byteStride', t.itemsize * k)
    return np.lib.stride_tricks.as_strided(np.frombuffer(B, t, offset=v.get('byteOffset', 0) + a.get('byteOffset', 0))[:1], (a['count'], k), (st, t.itemsize)).copy() if st % t.itemsize == 0 else None
P, UV, F = acc(p['attributes']['POSITION']).astype(float), acc(p['attributes']['TEXCOORD_0']).astype('<f4'), acc(p['indices']).reshape(-1, 3).astype(int)
m = j['materials'][p['material']]['pbrMetallicRoughness']['baseColorTexture']['index']; T = j['textures'][m]; src = T.get('source', T.get('extensions', {}).get('EXT_texture_webp', {}).get('source')); v = j['bufferViews'][j['images'][src]['bufferView']]
im = Image.open(io.BytesIO(B[v.get('byteOffset', 0):][:v['byteLength']])).convert('RGB'); A = np.asarray(im).astype(float); col = A[np.clip((UV[:, 1] % 1 * im.height).astype(int), 0, im.height - 1), np.clip((UV[:, 0] % 1 * im.width).astype(int), 0, im.width - 1)]
_, i0, own = np.unique(np.round(P, 5), axis=0, return_index=True, return_inverse=True); own = own.reshape(-1); V = P[i0]; n = len(V); FF = own[F]; e = np.r_[FF[:, [0, 1]], FF[:, [1, 2]], FF[:, [2, 0]]]; G = sparse.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr(); G = ((G + G.T) > 0).astype(float).tocsr(); M = sparse.diags(1 / np.maximum(1, G.sum(1).A1 if hasattr(G.sum(1), 'A1') else np.asarray(G.sum(1)).ravel())) @ G
lo, hi, hy, zc = V.min(0), V.max(0), c['leher'], c['zbadan']; J = {}
def zat(x, y, r=.04): q = (abs(V[:, 0] - x) < r) & (abs(V[:, 1] - y) < r) & (V[:, 2] > -.06); return float((V[q, 2].min() + V[q, 2].max()) / 2) if q.sum() > 5 else zc
for S, g in (('Left', 1), ('Right', -1)):
    q = [(g * x, y) for x, y in c['J']]; z = [zat(*a) for a in q]; z[0] = z[1] = (z[2] + zc) / 2
    for k, a, zz in zip(('Arm', 'ForeArm', 'Hand', 'HandTip', 'UpLeg', 'Leg', 'Foot'), q, z): J[S + k] = np.array([*a, zz])
    J[S + 'Shoulder'] = J[S + 'Arm'] * [.45, 1, 1]; t = J[S + 'Foot']; J[S + 'ToeBase'] = np.array([t[0], lo[1] + .05, t[2] + .12]); J[S + 'Toe_End'] = np.array([t[0], lo[1] + .04, t[2] + .2])
h0 = c['J'][4][1] + .04; J['Hips'] = np.array([0, h0, zc])
for k, x in (('Spine', .25), ('Spine1', .5), ('Spine2', .72), ('Neck', .93), ('Head', 1.)): J[k] = np.array([0, h0 + (hy - h0) * x, zc])
J['HeadTop_End'] = np.array([0, hi[1], zc])
PAR = dict(Spine='Hips', Spine1='Spine', Spine2='Spine1', Neck='Spine2', Head='Neck', HeadTop_End='Head')
for s in ('Left', 'Right'): PAR.update({s + 'Shoulder': 'Spine2', s + 'Arm': s + 'Shoulder', s + 'ForeArm': s + 'Arm', s + 'Hand': s + 'ForeArm', s + 'HandTip': s + 'Hand', s + 'UpLeg': 'Hips', s + 'Leg': s + 'UpLeg', s + 'Foot': s + 'Leg', s + 'ToeBase': s + 'Foot', s + 'Toe_End': s + 'ToeBase'})
names = ['Hips'] + list(PAR); idx = {k: i for i, k in enumerate(names)}; W = np.zeros((n, 27)); yv = V[:, 1]
ys = [J[k][1] for k in ('Hips', 'Spine', 'Spine1', 'Spine2')]; t1, t2, t3 = (smooth(ys[i], ys[i + 1], yv) for i in range(3)); W[:, 0] = 1 - t1; W[:, idx['Spine']] = t1 * (1 - t2); W[:, idx['Spine1']] = t1 * t2 * (1 - t3); W[:, idx['Spine2']] = t1 * t2 * t3
kaki = []
for s, g in (('Left', 1), ('Right', -1)):  # kaki ditelusuri dari sepatu ke atas; kelopak rok di luar jari-jari tetap ikut pinggul
    U, K, T_ = J[s + 'UpLeg'], J[s + 'Leg'], J[s + 'Foot']; d = np.minimum(seg(V, U, K), seg(V, K, T_)); ok = ((d < c['kaki']) | (yv < T_[1] + .05) | ((yv < K[1]) & (d < .2) & (V[:, 2] > -.03))) & (g * V[:, 0] > -.005) & (yv < U[1] + .03)
    sub = np.where(ok)[0]; _, lb = sparse.csgraph.connected_components(G[sub][:, sub], False); good = np.unique(lb[yv[sub] < lo[1] + .05]); q = np.zeros(n, bool); q[sub[np.isin(lb, good)]] = True; kaki.append(int(q.sum()))
    a = smooth(U[1] + .03, U[1] - .07, yv) * q; k = smooth(K[1] + .035, K[1] - .035, yv); t = smooth(T_[1] + .03, T_[1] - .03, yv); W *= (1 - a)[:, None]; W[:, idx[s + 'UpLeg']] += a * (1 - k); W[:, idx[s + 'Leg']] += a * k * (1 - t); W[:, idx[s + 'Foot']] += a * k * t
for _ in range(2): W = .5 * W + .5 * (M @ W)
# rambut: warna mirip rambut, tersambung dari atas leher lewat permukaan
hc = np.zeros((n, 3)); np.add.at(hc, own, col); hc /= np.bincount(own)[:, None]; near = (np.linalg.norm(hc - c['rambut'][0], axis=1) < c['rambut'][1]) & (hc[:, 0] - hc[:, 1] > 28) & (hc[:, 0] > hc[:, 2] - 6); near = (M @ near.astype(float) > .4)
depan = (V[:, 2] > .02) & (abs(V[:, 0]) < .17); sub = np.where((near & ~depan & (yv < hy + .05)) | (yv > hy + .03))[0]; _, lb = sparse.csgraph.connected_components(G[sub][:, sub], False); top = np.unique(lb[yv[sub] > .5]); H = np.zeros(n, bool); H[sub[np.isin(lb, top)]] = True
for _ in range(3): H |= (M @ H.astype(float) > .55) & ~depan
o4 = np.argsort(-W, 1)[:, :4]; w4 = np.take_along_axis(W, o4, 1); w4 /= w4.sum(1)[:, None]
ibm = np.tile(np.eye(4), (27, 1, 1)); [ibm.__setitem__((i, 3, slice(0, 3)), -J[k]) for i, k in enumerate(names)]; bio = io.BytesIO(); im.resize((2048, 2048), Image.LANCZOS).save(bio, 'PNG', compress_level=1)
bufs = [P.astype('<f4'), UV, H[own].astype('<f4'), o4[own].astype('<u2'), w4[own].astype('<f4'), F.reshape(-1).astype('<u4'), ibm.astype('<f4')]; ty = [('VEC3', 5126), ('VEC2', 5126), ('SCALAR', 5126), ('VEC4', 5123), ('VEC4', 5126), ('SCALAR', 5125), ('MAT4', 5126)]; cn = [len(P)] * 5 + [F.size, 27]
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
