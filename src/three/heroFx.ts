import * as THREE from 'three';
import type { PetId, SkillKey } from '../data';
import { sfx } from '../sound';
import type { Fx } from './fx';

/** a/d = posisi kaki penyerang/lawan, h = tinggi karakter, src/mid = tengah badan masing-masing, at(detik, fungsi). */
export interface Cast { fx: Fx; a: THREE.Vector3; d: THREE.Vector3; h: number; src: THREE.Vector3; mid: THREE.Vector3; dir: THREE.Vector3; impact: number; at: (s: number, f: () => void) => void; color: string; glow: string; /** tarik lawan ke pusaran selama sekian detik (hanya tampilan) */ pull: (s: number) => void }
export type Kit = Record<SkillKey, (c: Cast) => void>;
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const around = (p: THREE.Vector3, i: number, n: number, r: number) => p.clone().add(V(Math.cos((i / n) * 6.283) * r, 0, Math.sin((i / n) * 6.283) * r));
export const strike = (fx: Fx, p: THREE.Vector3, h: number, n = 3, w = 0.016) => { const top = p.clone().add(V((Math.random() - 0.5) * h, h * 2.3, 0)); fx.bolts(top, p, '#fff6b0', n, h * w, 0.45); fx.bolts(top, p, '#5cc8ff', 1, h * w * 1.6, 0.35); fx.glow(p.clone().setY(h * 0.15), '#fff3a0', h * 1.1, 0.3); fx.ring(p, '#ffe14d', h * 0.6, 0.4); };

const zappy: Kit = {
  s1: ({ fx, a, d, h, mid, at, impact, color, glow }) => {
    sfx.laser(); for (let i = 0; i < 5; i++) at(0.12 + i * 0.07, () => { const p = a.clone().lerp(d, 0.15 + i * 0.15).setY(h * (0.35 + 0.2 * (i % 2))); fx.puff(p, i % 2 ? '#5cc8ff' : color, 8, { speed: h * 0.4, size: h * 0.13, life: 0.35 }); });
    at(impact, () => { sfx.thunder(); fx.glow(mid, glow, h * 1.4); fx.bolts(mid.clone().add(V(-h * 0.4, h * 0.3, 0)), mid.clone().add(V(h * 0.4, -h * 0.3, 0)), glow, 3, h * 0.012, 0.4); fx.puff(mid, color, 36, { speed: h * 1.9, size: h * 0.16, life: 0.5 }); });
  },
  s2: ({ fx, a, d, h, mid, at, impact, color, glow }) => {
    sfx.cast(); fx.ring(a, color, h * 0.8, 0.7); at(0.3, () => fx.bolts(a.clone().setY(h * 0.95), a.clone().setY(h * 1.7), glow, 3, h * 0.01, 0.45));
    at(impact, () => { sfx.thunder(); fx.shake = 0.12; strike(fx, d, h, 5, 0.02); fx.glow(mid, '#ffffff', h * 2.2, 0.3); fx.ring(d, glow, h * 1.4); fx.puff(mid, color, 60, { speed: h * 1.8, size: h * 0.16, life: 0.7 }); });
    at(impact + 0.16, () => strike(fx, around(d, 1, 3, h * 0.4), h)); at(impact + 0.28, () => strike(fx, around(d, 2, 3, h * 0.4), h));
  },
  s3: ({ fx, a, h, src, at, color, glow }) => { sfx.guard(); fx.ring(a, glow, h * 0.9); for (let i = 0; i < 6; i++) at(0.15 + i * 0.05, () => fx.bolts(around(a, i, 6, h * 0.5), around(a, i + 1, 6, h * 0.5).setY(h * 0.9), i % 2 ? '#5cc8ff' : glow, 1, h * 0.009, 0.5)); fx.puff(src, color, 26, { speed: h * 0.8, size: h * 0.13, life: 0.7 }); },
  ulti: ({ fx, a, d, h, src, mid, at, impact, color, glow }) => {
    sfx.charge(); fx.ring(a, color, h, 0.9); fx.gather(src.clone().setY(h * 0.9), color, h * 0.8, 1.4);
    for (let i = 0; i < 6; i++) at(0.45 + i * 0.17, () => { fx.bolts(around(a, i, 6, h * 0.55), src, i % 2 ? '#5cc8ff' : glow, 1, h * 0.01, 0.3); if (i > 1) { sfx.thunder(); strike(fx, around(d, i * 2, 7, h * 0.75), h, 2, 0.011); } });
    at(impact, () => { sfx.boom(); sfx.thunder(); fx.shake = 0.2; for (let i = 0; i < 3; i++) strike(fx, i ? around(d, i, 2, h * 0.3) : d, h, 5, 0.026); fx.glow(mid, '#ffffff', h * 3.4, 0.35); fx.glow(mid, color, h * 4, 0.7); fx.ring(d, glow, h * 2, 0.9); fx.ring(d, '#5cc8ff', h * 1.4, 0.9, 0.12); fx.puff(mid, color, 130, { speed: h * 2.6, size: h * 0.2, life: 1 }); });
    for (let i = 0; i < 3; i++) at(impact + 0.18 + i * 0.13, () => strike(fx, around(d, i, 3, h * 0.6), h, 3));
  },
};

export const lava = (fx: Fx, p: THREE.Vector3, h: number, r: number, delay = 0) => { fx.pillar(p, '#ff4a10', h, r, 0.85, delay); fx.pillar(p, '#ffb040', h * 0.7, r * 0.6, 0.8, delay); };
const rocks = (fx: Fx, p: THREE.Vector3, h: number, n: number) => fx.puff(p.clone().setY(h * 0.1), '#ff7a28', n, { speed: h * 0.9, up: h * 2.3, size: h * 0.2, life: 1, grav: h * 3.2, spread: h * 0.4 });
const magma: Kit = {
  s1: ({ fx, d, h, mid, at, impact, color, glow }) => { sfx.cast(); at(impact, () => { sfx.boom(); fx.shake = 0.1; fx.glow(mid, glow, h * 1.5); lava(fx, d, h * 0.8, h * 0.28); fx.ring(d, color, h); rocks(fx, d, h, 40); }); },
  s2: ({ fx, a, d, h, mid, at, impact, color, glow }) => {
    sfx.cast(); at(impact - 0.12, () => { sfx.boom(); fx.shake = 0.14; fx.ring(a, glow, h * 0.9, 0.5); for (let i = 1; i <= 6; i++) lava(fx, a.clone().lerp(d, i / 7).add(V(0, 0, (i % 2 ? 1 : -1) * h * 0.08)), h * (0.35 + i * 0.05), h * 0.13, i * 0.02); });
    at(impact + 0.02, () => { fx.glow(mid, color, h * 2); fx.ring(d, color, h * 1.4); lava(fx, d, h * 1.4, h * 0.3); for (let i = 0; i < 5; i++) lava(fx, around(d, i, 5, h * 0.45), h * 0.8, h * 0.11, i * 0.04); rocks(fx, d, h, 90); });
  },
  s3: ({ fx, a, h, src, at, color }) => { sfx.guard(); at(0.15, () => { fx.ring(a, color, h * 0.9); for (let i = 0; i < 9; i++) fx.crystals(around(a, i, 9, h * 0.46), i % 3 ? '#6b3524' : '#ff6a26', h * 0.6, 1, 0, 1.1); fx.puff(src, '#ff8a3a', 30, { speed: h * 0.6, up: h * 0.7, size: h * 0.16, life: 0.9 }); }); },
  ulti: ({ fx, a, d, h, src, mid, at, impact, color, glow }) => {
    sfx.charge(); fx.ring(a, color, h, 0.9); fx.ring(a, glow, h * 1.2, 0.9, 0.5); fx.gather(src, color, h * 0.7, 1.3); at(0.7, () => { sfx.boom(); fx.shake = 0.08; for (let i = 0; i < 6; i++) lava(fx, around(a, i, 6, h * 0.6), h * 0.7, h * 0.1, i * 0.03); });
    for (let i = 0; i < 6; i++) { const last = i === 5, p = last ? d.clone() : around(d, i * 2, 5, h * 0.7), fall = 0.62; at(Math.max(0, impact - fall - (5 - i) * 0.13), () => fx.orbFall(p.clone().add(V(-h * 0.9, h * 2.4, -h * 0.2)), p.clone().setY(h * 0.2), '#ff5a14', '#ffcf8a', h * (last ? 0.27 : 0.13), fall)); at(impact - (5 - i) * 0.13, () => { sfx.hit(); fx.shake = 0.08; fx.glow(p.clone().setY(h * 0.2), '#ff8a30', h * 1.2, 0.35); fx.ring(p, color, h * 0.6, 0.5); rocks(fx, p, h, 14); }); }
    at(impact, () => { sfx.boom(); fx.shake = 0.22; fx.glow(mid, '#fff0d0', h * 3, 0.4); fx.glow(mid, color, h * 4.2, 0.8); fx.ring(d, glow, h * 2, 0.9); for (let i = 0; i < 7; i++) lava(fx, i ? around(d, i, 6, h * 0.6) : d, h * (i ? 1 : 1.7), h * (i ? 0.13 : 0.32), i * 0.03); rocks(fx, d, h, 150); });
  },
};

const ICE = '#7fdcff';
const frosty: Kit = {
  s1: ({ fx, a, d, h, src, mid, dir, at, impact, glow }) => {
    sfx.cast(); const from = src.clone().addScaledVector(dir, h * 0.35); fx.gather(from, glow, h * 0.25, 0.35); at(0.36, () => { for (let i = 0; i < 3; i++) fx.shard(from.clone().add(V(0, (i - 1) * h * 0.13, 0)), mid.clone().add(V(0, (i - 1) * h * 0.08, 0)), ICE, h * 0.38, impact - 0.34 + i * 0.04, i * 0.03); });
    at(impact, () => { sfx.freeze(); fx.glow(mid, glow, h * 1.2); fx.crystals(d, ICE, h * 0.45, 4, h * 0.35, 0.7); fx.puff(mid, '#e8fbff', 40, { speed: h * 1.6, size: h * 0.13, life: 0.6 }); }); void a;
  },
  s2: ({ fx, a, d, h, mid, at, impact, glow }) => {
    sfx.cast(); for (let i = 1; i <= 7; i++) at(impact - 0.3 + i * 0.04, () => { const p = a.clone().lerp(d, i / 8).add(V(0, 0, (i % 2 ? 1 : -1) * h * 0.1)); fx.crystals(p, ICE, h * (0.25 + i * 0.05), 3, h * 0.14, 1); fx.puff(p.clone().setY(h * 0.1), '#eafcff', 5, { speed: h * 0.4, up: h * 0.3, size: h * 0.14, life: 0.6 }); });
    at(impact, () => { sfx.freeze(); sfx.hit(); fx.shake = 0.08; fx.ring(d, glow, h * 1.3); fx.glow(mid, ICE, h * 2); fx.crystals(d, '#9fe8ff', h * 1.05, 12, h * 0.6, 1.2); fx.puff(mid, '#f2fdff', 70, { speed: h * 1.4, size: h * 0.15, life: 0.9 }); });
  },
  s3: ({ fx, a, h, src, dir, at, glow }) => { sfx.guard(); at(0.18, () => { const f = a.clone().addScaledVector(dir.clone().setY(0).normalize(), h * 0.5); for (let i = -2; i <= 2; i++) fx.crystals(f.clone().add(V(-Math.abs(i) * h * 0.06 * Math.sign(dir.x), 0, i * h * 0.17)), ICE, h * (1.05 - Math.abs(i) * 0.17), 1, 0, 1.2); fx.ring(a, glow, h * 0.9); fx.puff(src, '#eafcff', 30, { speed: h * 0.6, up: h * 0.3, size: h * 0.13, life: 0.9 }); }); },
  ulti: ({ fx, a, d, h, src, mid, at, impact, glow }) => {
    sfx.charge(); fx.ring(a, glow, h, 0.9); fx.ring(a, ICE, h * 1.2, 0.9, 0.5); fx.gather(src, ICE, h * 0.8, 1.4);
    for (let i = 0; i < 26; i++) at(0.35 + i * 0.055, () => { const g = i * 0.9, r = h * (0.95 - i * 0.02); for (let j = 0; j < 3; j++) fx.puff(d.clone().add(V(Math.cos(g + j * 2.1) * r, h * (0.1 + ((i * 0.13 + j * 0.3) % 1.1)), Math.sin(g + j * 2.1) * r)), j ? '#ffffff' : ICE, 3, { speed: h * 0.35, size: h * 0.13, life: 0.6 }); });
    at(impact, () => { sfx.boom(); sfx.freeze(); fx.shake = 0.17; fx.glow(mid, '#ffffff', h * 3.4, 0.45); fx.glow(mid, ICE, h * 4.2, 0.8); fx.ring(d, '#ffffff', h * 2, 0.9); fx.ring(d, ICE, h * 1.4, 0.9, 0.12); fx.crystals(d, '#8fe4ff', h * 1.6, 18, h * 0.85, 1.5); fx.puff(mid, '#eafcff', 160, { speed: h * 2.6, size: h * 0.18, life: 1.2 }); });
  },
};
export const HERO_FX: Partial<Record<PetId, Kit>> = { zappy, magma, frosty };
/** Balasan perisai S3 ke penyerang. */
export const COUNTER_FX: Partial<Record<PetId, (fx: Fx, from: THREE.Vector3, to: THREE.Vector3, h: number) => void>> = {
  zappy: (fx, from, to, h) => fx.bolts(from, to.clone().setY(h * 0.5), '#fff3a0', 4, h * 0.012, 0.5),
  frosty: (fx, _f, to, h) => fx.crystals(to, ICE, h * 0.5, 6, h * 0.4, 0.8),
  magma: (fx, _f, to, h) => lava(fx, to, h * 0.8, h * 0.2),
};
