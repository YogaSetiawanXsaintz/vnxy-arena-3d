import * as THREE from 'three';
import type { PetId } from '../data';
import { sfx } from '../sound';
import type { Fx } from './fx';
import { around, lava, strike, V, type Kit } from './heroFx';

/** Ledakan standar saat Ulti mengenai: kilat putih, cahaya warna, cincin. */
export const blast = (fx: Fx, d: THREE.Vector3, mid: THREE.Vector3, h: number, c: string, g: string, n = 130) => { sfx.boom(); fx.shake = 0.2; fx.glow(mid, '#ffffff', h * 3, 0.4); fx.glow(mid, c, h * 4.2, 0.8); fx.ring(d, g, h * 2, 0.9); fx.ring(d, c, h * 1.4, 0.9, 0.12); fx.puff(mid, c, n, { speed: h * 2.6, size: h * 0.2, life: 1.1 }); };
export const side = (a: THREE.Vector3, b: THREE.Vector3, k: number, y: number, z: number) => a.clone().lerp(b, k).setY(y).add(V(0, 0, z));
/** Lingkaran/pusaran di sekitar titik p. */
export const spiral = (p: THREE.Vector3, r0: number, r1: number, y0: number, y1: number, turns: number, ph = 0, n = 26) => Array.from({ length: n }, (_, i) => { const k = i / (n - 1), a = ph + k * turns * 6.283, r = r0 + (r1 - r0) * k; return p.clone().add(V(Math.cos(a) * r, y0 + (y1 - y0) * k, Math.sin(a) * r)); });

const aquaris: Kit = {
  s1: ({ fx, a, d, h, src, mid, at, impact }) => {
    sfx.cast(); at(0.32, () => { fx.stream([src, side(a, d, 0.3, h * 0.8, h * 0.25), side(a, d, 0.65, h * 0.35, -h * 0.15), mid], '#2fb4ff', h * 0.09, 0.62, { hold: 0.1 }); fx.stream([src, side(a, d, 0.3, h * 0.35, -h * 0.2), side(a, d, 0.65, h * 0.75, h * 0.2), mid], '#b8f6ff', h * 0.05, 0.62, { hold: 0.1 }); });
    at(impact, () => { sfx.hit(); fx.glow(mid, '#9beeff', h * 1.3); fx.ring(d, '#4cc9ff', h * 0.9); fx.puff(mid, '#c9f7ff', 55, { speed: h * 1.5, up: h * 0.6, size: h * 0.14, life: 0.7, grav: h * 3 }); });
  },
  s2: ({ fx, d, h, mid, at, impact }) => {
    sfx.cast(); at(impact - 0.35, () => { for (let i = 0; i < 4; i++) fx.stream(spiral(d, h * 0.75, h * 0.28, h * 0.05, h * 1.15, 1.6, i * 1.57), i % 2 ? '#bff7ff' : '#2aa6ff', h * 0.06, 1.15, { delay: i * 0.04 }); });
    at(impact, () => { sfx.hit(); fx.shake = 0.08; fx.ring(d, '#2aa6ff', h * 1.4); fx.ring(d, '#c9f7ff', h, 0.7, 0.1); fx.glow(mid, '#4cc9ff', h * 2); fx.puff(d, '#dffbff', 80, { speed: h * 0.9, up: h * 1.8, size: h * 0.15, life: 1, grav: h * 2.6, spread: h * 0.6 }); });
  },
  s3: ({ fx, a, h, src, at, glow }) => { sfx.guard(); at(0.15, () => { fx.stream(spiral(a, h * 0.6, h * 0.5, h * 0.05, h * 0.95, 1.5), '#6fdcff', h * 0.045, 1); fx.stream(spiral(a, h * 0.6, h * 0.5, h * 0.05, h * 0.95, 1.5, 3.14), '#d5faff', h * 0.03, 1); fx.ring(a, glow, h * 0.9); fx.puff(src, '#c9f7ff', 30, { speed: h * 0.5, up: h * 0.6, size: h * 0.15, life: 1 }); }); },
  ulti: ({ fx, a, d, h, src, mid, at, impact, color, glow }) => {
    sfx.charge(); fx.ring(a, color, h, 0.9); fx.gather(src, '#4cc9ff', h * 0.75, 1.1); for (let i = 0; i < 3; i++) at(0.2 + i * 0.25, () => fx.stream(spiral(a, h * 0.8, h * 0.35, h * 0.05, h * 1.1, 1.3, i * 2.1), i % 2 ? '#c9f7ff' : '#2aa6ff', h * 0.05, 0.9));
    const back = a.clone().lerp(d, -0.25), far = a.clone().lerp(d, 1.18); at(0.95, () => { sfx.cast(); fx.tide(back, far, h * 1.55, 1.2); }); at(1.12, () => fx.tide(back, far, h * 1.15, 1.15));
    at(impact, () => { blast(fx, d, mid, h, '#2aa6ff', glow); fx.puff(d, '#e9fcff', 130, { speed: h * 1.3, up: h * 2.4, size: h * 0.18, life: 1.2, grav: h * 3, spread: h * 0.7 }); for (let i = 0; i < 5; i++) fx.pillar(around(d, i, 5, h * 0.5), i % 2 ? '#bff7ff' : '#2aa6ff', h * 1.3, h * 0.12, 0.8, i * 0.04); });
  },
};

const VINE = '#3f8f34';
const thorns = (fx: Fx, p: THREE.Vector3, h: number, n: number, r: number, s: number, d = 1.1) => { for (let i = 0; i < n; i++) fx.crystals(around(p, i, n, r * (0.7 + Math.random() * 0.4)), i % 3 ? '#4d7a35' : '#7a5230', h * s * (0.7 + Math.random() * 0.5), 1, 0, d); };
const leaves = (fx: Fx, p: THREE.Vector3, h: number, n: number) => fx.puff(p, '#9be86a', n, { speed: h * 1.3, up: h * 0.7, size: h * 0.13, life: 1, grav: h * 0.9 });
const terron: Kit = {
  s1: ({ fx, a, d, h, src, mid, at, impact }) => {
    sfx.cast(); at(0.28, () => fx.stream([src, side(a, d, 0.25, h * 1.25, h * 0.3), side(a, d, 0.6, h * 1.05, h * 0.1), mid, mid.clone().add(V(0, -h * 0.25, h * 0.25))], VINE, h * 0.045, 0.75, { solid: true, hold: 0.2 }));
    at(impact, () => { sfx.hit(); fx.slash(mid, '#a6f26a', h * 0.75, 0.4); fx.glow(mid, '#c8ff9a', h * 1.1); leaves(fx, mid, h, 40); });
  },
  s2: ({ fx, a, d, h, mid, at, impact }) => {
    sfx.cast(); at(impact - 0.1, () => { sfx.hit(); fx.ring(a, '#7fd14f', h * 0.8, 0.5); for (let i = 0; i < 6; i++) fx.stream(spiral(d, h * 0.6, h * 0.2, 0, h * 0.85, 1.1, i * 1.05), i % 2 ? VINE : '#6b4a26', h * 0.05, 1.5, { solid: true, delay: i * 0.03, hold: 0.9 }); });
    at(impact + 0.05, () => { sfx.boom(); fx.shake = 0.09; fx.ring(d, '#a6f26a', h * 1.3); fx.glow(mid, '#7fd14f', h * 1.8); thorns(fx, d, h, 8, h * 0.6, 0.55); leaves(fx, mid, h, 50); });
  },
  s3: ({ fx, a, h, src, at, glow }) => { sfx.guard(); at(0.15, () => { for (let i = 0; i < 10; i++) fx.crystals(around(a, i, 10, h * 0.46), i % 2 ? '#7a5230' : '#4d7a35', h * 0.65, 1, 0, 1.2); fx.ring(a, glow, h * 0.9); leaves(fx, src, h * 0.7, 30); }); },
  ulti: ({ fx, a, d, h, src, mid, at, impact, color, glow }) => {
    sfx.charge(); fx.ring(a, color, h, 0.9); fx.gather(src, '#8fe05a', h * 0.7, 1.2); at(0.5, () => { sfx.boom(); fx.shake = 0.07; thorns(fx, a, h, 7, h * 0.65, 0.4, 1.2); });
    for (let i = 0; i < 5; i++) at(impact - 0.75 + i * 0.07, () => { const p = around(d, i, 5, h * 0.5); fx.orbFall(p.clone().add(V(0, h * 1.7, 0)), p.clone().setY(h * 0.2), '#6fae3f', '#6b5236', h * 0.15, 0.75 - i * 0.07); });
    at(impact, () => { blast(fx, d, mid, h, '#6fcf3f', glow, 90); fx.crystals(d, '#4d7a35', h * 1.75, 14, h * 0.8, 1.5); thorns(fx, d, h, 12, h * 0.95, 0.8, 1.4); fx.puff(d, '#8a6a42', 80, { speed: h * 1.2, up: h * 2.2, size: h * 0.2, life: 1, grav: h * 3.2, spread: h * 0.6 }); leaves(fx, mid, h * 1.4, 70); for (let i = 0; i < 4; i++) fx.stream(spiral(d, h * 0.8, h * 0.3, 0, h * 1.2, 1, i * 1.57), VINE, h * 0.06, 1.4, { solid: true, hold: 0.7 }); });
  },
};

export const lightPillar = (fx: Fx, p: THREE.Vector3, h: number, r: number, delay = 0, c = '#ffc53d') => { fx.pillar(p, c, h * 2.6, r, 0.9, delay); fx.pillar(p, '#ffffff', h * 2.6, r * 0.45, 0.8, delay); };
const solaris: Kit = {
  s1: ({ fx, h, src, mid, dir, at, impact, color, glow }) => { const f = src.clone().addScaledVector(dir, h * 0.45); fx.gather(f, glow, h * 0.28, 0.5); at(impact - 0.05, () => { sfx.laser(); fx.beam(f, mid, '#ffb21f', h * 0.08, 0.5); fx.glow(f, glow, h * 0.9); }); at(impact, () => { fx.glow(mid, glow, h * 1.4); fx.puff(mid, color, 40, { speed: h * 1.6, size: h * 0.17, life: 0.6 }); for (let i = 0; i < 4; i++) fx.slash(mid, '#ffe28a', h * 0.5, i * 1.57, 0.35); }); },
  s2: ({ fx, a, d, h, mid, at, impact, color, glow }) => { sfx.cast(); fx.ring(a, color, h * 0.8, 0.7); at(impact, () => { sfx.boom(); fx.shake = 0.1; lightPillar(fx, d, h, h * 0.36); for (let i = 0; i < 6; i++) lightPillar(fx, around(d, i, 6, h * 0.6), h * 0.7, h * 0.08, 0.05 + i * 0.05); fx.ring(d, glow, h * 1.5); fx.glow(mid, '#fff3c0', h * 2.4, 0.5); fx.puff(d, color, 70, { speed: h * 0.8, up: h * 1.8, size: h * 0.17, life: 1.1, spread: h * 0.6 }); }); },
  s3: ({ fx, a, h, src, at, color, glow }) => { sfx.guard(); sfx.heal(); at(0.2, () => { fx.ring(a, glow, h * 1); fx.ring(a, color, h * 0.8, 0.8, 0.15); for (let i = 0; i < 10; i++) fx.beam(src.clone(), src.clone().add(V(Math.cos(i * 0.628) * h * 0.85, Math.sin(i * 0.628) * h * 0.85, 0)), i % 2 ? '#ffc53d' : '#fff0b0', h * 0.018, 0.6); fx.glow(src, glow, h * 1.8, 0.6); }); },
  ulti: ({ fx, a, d, h, src, mid, at, impact, color, glow }) => {
    sfx.charge(); fx.ring(a, color, h, 0.9); fx.ring(a, glow, h * 1.2, 0.9, 0.5); fx.gather(src.clone().setY(h * 0.75), '#ffd35a', h * 0.95, 1.6); at(0.6, () => fx.orbFall(mid.clone().setY(h * 1.55), mid, '#ff9d1a', '#fff8dc', h * 0.42, impact - 0.6)); for (let i = 0; i < 8; i++) at(0.5 + i * 0.14, () => fx.beam(src.clone().setY(h * 0.75), src.clone().setY(h * 0.75).add(V(Math.cos(i * 2.4) * h * 1.2, Math.sin(i * 2.4) * h * 0.9, 0)), glow, h * 0.02, 0.4));
    at(impact, () => { blast(fx, d, mid, h, '#ffab1f', glow, 170); lightPillar(fx, d, h * 1.1, h * 0.55); for (let i = 0; i < 12; i++) fx.beam(mid, mid.clone().add(V(Math.cos(i * 0.524) * h * 1.9, Math.sin(i * 0.524) * h * 1.5, 0)), i % 2 ? '#ffc53d' : '#fff6d5', h * 0.035, 0.7); fx.glow(mid, '#fff6d5', h * 5, 1); });
  },
};

const FIRE = ['#ff3b12', '#ff8a1f', '#ffd24a'];
const ignara: Kit = {
  s1: ({ fx, d, h, mid, at, impact, glow }) => { sfx.cast(); at(impact, () => { sfx.hit(); for (let i = -1; i <= 1; i++) fx.slash(mid.clone().add(V(i * h * 0.12, i * h * 0.08, 0)), '#ff5a1f', h * 0.72, -0.5, 0.42, 0.02 * (i + 1)); fx.glow(mid, glow, h * 1.2); fx.puff(mid, '#ff7a1f', 34, { speed: h * 1.7, size: h * 0.17, life: 0.55 }); }); at(impact + 0.18, () => { sfx.hit(); for (let i = -1; i <= 1; i++) fx.slash(mid.clone().add(V(i * h * 0.12, -i * h * 0.08, 0)), '#ff9a2a', h * 0.72, 1.7, 0.42, 0.02 * (i + 1)); fx.puff(d, '#ff5a1f', 24, { speed: h, up: h, size: h * 0.17, life: 0.6 }); }); },
  s2: ({ fx, h, src, d, mid, dir, at, impact, color, glow }) => {
    const m = src.clone().setY(h * 0.72).addScaledVector(dir, h * 0.32); sfx.cast(); fx.gather(m, glow, h * 0.35, 0.5);
    at(impact - 0.15, () => { sfx.boom(); fx.beam(m, mid, '#ff5a12', h * 0.13, 0.65); fx.beam(m, mid, '#ffc23d', h * 0.07, 0.6); });
    for (let i = 0; i < 12; i++) at(impact - 0.15 + i * 0.035, () => { for (let j = 0; j < 4; j++) { const k = (i / 12 + j * 0.25) % 1; fx.puff(m.clone().lerp(mid, k), FIRE[(i + j) % 3], 3, { speed: h * (0.2 + k * 0.7), size: h * (0.16 + k * 0.22), life: 0.5, spread: h * k * 0.3 }); } });
    at(impact, () => { fx.shake = 0.12; fx.ring(d, color, h * 1.3); fx.glow(mid, '#ff8a1f', h * 2.2, 0.6); for (let i = 0; i < 6; i++) lava(fx, around(d, i, 6, h * 0.45), h * 0.9, h * 0.11, i * 0.04); });
  },
  s3: ({ fx, a, h, src, at, glow }) => { sfx.guard(); at(0.15, () => { fx.ring(a, glow, h * 0.95); fx.stream(spiral(a, h * 0.6, h * 0.5, 0, h, 2), '#ff6a1a', h * 0.05, 1.1); for (let i = 0; i < 8; i++) fx.crystals(around(a, i, 8, h * 0.47), i % 2 ? '#c81e12' : '#ffb02e', h * 0.6, 1, 0, 1.1); fx.puff(src, '#ff8a2a', 26, { speed: h * 0.6, up: h * 0.7, size: h * 0.15, life: 0.8 }); }); },
  ulti: ({ fx, a, d, h, src, mid, at, impact, color, glow }) => {
    sfx.charge(); fx.ring(a, color, h, 0.9); fx.gather(src, '#ff6a1a', h * 0.8, 1.3); for (let i = 0; i < 3; i++) at(0.3 + i * 0.3, () => fx.stream(spiral(a, h * 0.7, h * 0.3, 0, h * 1.3, 1.5, i * 2.1), FIRE[i], h * 0.055, 0.9));
    // naga api: badan panjang meliuk ke musuh lalu melilitnya
    const body = (w: number, c: string, ph: number, delay: number) => fx.stream([src, side(a, d, 0.2, h * 1.35, h * (0.35 + ph)), side(a, d, 0.5, h * 0.75, -h * (0.35 + ph)), side(a, d, 0.75, h * 1.25, h * 0.2), ...spiral(d, h * 0.75, h * 0.35, h * 1.1, h * 0.25, 1.8, ph, 18)], c, w, 1.35, { delay, hold: 0.35 });
    at(1.0, () => { sfx.boom(); body(h * 0.13, '#ff4a12', 0, 0); body(h * 0.075, '#ffd24a', 0.05, 0.03); });
    at(impact, () => { blast(fx, d, mid, h, '#ff5a12', glow, 150); for (let i = 0; i < 8; i++) lava(fx, i ? around(d, i, 7, h * 0.65) : d, h * (i ? 1.1 : 1.9), h * (i ? 0.13 : 0.34), i * 0.03); fx.puff(d, '#ff8a1f', 110, { speed: h * 1.1, up: h * 2.6, size: h * 0.22, life: 1.2, grav: h * 2.2, spread: h * 0.6 }); });
  },
};

const voidra: Kit = {
  s1: ({ fx, a, d, h, src, mid, at, impact, glow }) => { sfx.cast(); fx.puff(src, '#5a1fb0', 26, { speed: h * 0.7, size: h * 0.24, life: 0.6 }); at(impact, () => { sfx.hit(); fx.slash(mid, '#8b3dff', h * 0.95, 0.5, 0.45); fx.slash(mid, '#d9a8ff', h * 0.8, 2.3, 0.45, 0.08); fx.glow(mid, glow, h * 1.2); fx.puff(mid, '#a45cff', 34, { speed: h * 1.5, size: h * 0.16, life: 0.6 }); }); at(impact + 0.25, () => fx.stream([mid, side(d, a, 0.4, h * 1.1, h * 0.2), src], '#c27bff', h * 0.04, 0.6, { hold: 0.05 })); },
  s2: ({ fx, d, h, mid, at, impact, glow }) => { sfx.charge(); at(0.2, () => fx.hole(mid.clone().setY(h * 1.12), '#8b3dff', h * 0.17, impact + 0.1)); for (let i = 0; i < 3; i++) at(0.25 + i * 0.16, () => fx.ring(d, '#8b3dff', h * (1.3 - i * 0.3), 0.45)); at(impact, () => { sfx.boom(); fx.shake = 0.12; fx.pillar(d, '#6a1fe0', h * 1.5, h * 0.55, 0.7); fx.glow(mid, '#8b3dff', h * 2.4, 0.5); fx.ring(d, glow, h * 1.5); fx.crystals(d, '#4a1a8a', h * 0.5, 10, h * 0.7, 0.9); fx.puff(d, '#b06cff', 70, { speed: h * 1.7, size: h * 0.17, life: 0.8 }); }); },
  s3: ({ fx, a, h, src, at, glow }) => { sfx.guard(); at(0.12, () => { fx.stream(spiral(a, h * 0.65, h * 0.4, h * 0.95, h * 0.05, 1.7), '#8b3dff', h * 0.05, 1); fx.stream(spiral(a, h * 0.65, h * 0.4, h * 0.05, h * 0.95, 1.7, 3.14), '#d9a8ff', h * 0.03, 1); fx.ring(a, glow, h * 0.9); fx.puff(src, '#5a1fb0', 45, { speed: h * 0.8, size: h * 0.26, life: 0.9 }); }); },
  ulti: ({ fx, a, d, h, src, mid, at, impact, color, glow }) => {
    sfx.charge(); fx.ring(a, color, h, 0.9); fx.gather(src, '#8b3dff', h * 0.6, 0.9); at(0.45, () => fx.hole(mid.clone().setY(h * 0.62), '#8b3dff', h * 0.42, impact - 0.35)); for (let i = 0; i < 8; i++) at(0.6 + i * 0.13, () => { fx.stream(spiral(d, h * 1.5, h * 0.2, h * (0.1 + (i % 4) * 0.3), h * 0.6, 0.8, i * 0.9), i % 2 ? '#d9a8ff' : '#7a2cff', h * 0.03, 0.6, { hold: 0 }); fx.shake = 0.03; });
    at(impact, () => { blast(fx, d, mid, h, '#8b3dff', glow, 170); fx.crystals(d, '#5a1fb0', h * 1.4, 14, h * 0.9, 1.2); for (let i = 0; i < 4; i++) fx.slash(mid, i % 2 ? '#d9a8ff' : '#7a2cff', h * (1.2 + i * 0.2), i * 1.57, 0.6, i * 0.04); }); at(impact + 0.35, () => fx.stream([mid, side(d, a, 0.4, h * 1.2, h * 0.3), src], '#c27bff', h * 0.06, 0.7, { hold: 0.05 }));
  },
};

const frostyx: Kit = {
  s1: ({ fx, d, h, mid, at, impact, glow }) => { sfx.cast(); at(impact, () => { sfx.freeze(); sfx.hit(); fx.slash(mid, '#4aa8ff', h * 1, 1.1, 0.45); fx.slash(mid, '#d2f1ff', h * 0.8, -0.3, 0.4, 0.07); fx.glow(mid, glow, h * 1.2); fx.crystals(d, '#7cc4ff', h * 0.6, 6, h * 0.45, 0.8); fx.puff(mid, '#eaf8ff', 36, { speed: h * 1.6, size: h * 0.13, life: 0.6 }); }); },
  s2: ({ fx, a, d, h, mid, at, impact, glow }) => { sfx.cast(); fx.ring(a, glow, h * 0.8, 0.7); at(0.15, () => fx.gather(mid.clone().setY(h * 1.7), '#9fd8ff', h * 0.4, 0.5)); at(impact - 0.36, () => fx.drop(d, '#3f9dff', h * 1.5, 1.05, 0, 0.1)); at(impact, () => { sfx.freeze(); sfx.boom(); fx.shake = 0.13; fx.ring(d, glow, h * 1.5); fx.glow(mid, '#7cc4ff', h * 2.2, 0.5); fx.crystals(d, '#5fb2ff', h * 0.85, 14, h * 0.75, 1.2); fx.puff(d, '#eaf8ff', 70, { speed: h * 1.4, up: h, size: h * 0.15, life: 0.9 }); }); },
  s3: ({ fx, a, h, src, dir, at, glow }) => { sfx.guard(); at(0.18, () => { const f = a.clone().addScaledVector(dir.clone().setY(0).normalize(), h * 0.48); for (let i = 0; i < 3; i++) { const p = f.clone().add(V(0, 0, (i - 1) * h * 0.3)); fx.crystals(p, i === 1 ? '#bfe6ff' : '#4aa0ff', h * (i === 1 ? 1.15 : 0.85), 1, 0, 1.3); } fx.slash(src, '#d2f1ff', h * 0.8, 0.8, 0.6); fx.slash(src, '#4aa8ff', h * 0.8, 3.9, 0.6); fx.ring(a, glow, h * 0.9); }); },
  ulti: ({ fx, a, d, h, src, mid, at, impact, color, glow }) => {
    sfx.charge(); fx.ring(a, color, h, 0.9); fx.ring(a, glow, h * 1.2, 0.9, 0.5); fx.gather(src, '#7cc4ff', h * 0.9, 1.4); for (let i = 0; i < 9; i++) at(0.55 + i * 0.12, () => { const k = i / 8; fx.crystals(a.clone().lerp(d, 0.12 + k * 0.7).add(V(0, 0, (i % 2 ? 1 : -1) * h * 0.22)), i % 2 ? '#4aa0ff' : '#bfe6ff', h * (0.35 + k * 0.4), 3, h * 0.16, 1.5); });
    for (let i = 0; i < 6; i++) at(impact - 0.42 + i * 0.07, () => fx.drop(around(d, i, 6, h * 0.55), '#3f9dff', h * 0.75, 0.9, 0, (i % 2 ? 1 : -1) * 0.15));
    at(impact, () => { blast(fx, d, mid, h, '#4aa8ff', '#ffffff', 90); sfx.freeze(); fx.crystals(d, '#8fd0ff', h * 1.8, 20, h * 0.95, 1.6); fx.puff(mid, '#f2fbff', 170, { speed: h * 2.4, size: h * 0.16, life: 1.3 }); });
  },
};

const PV = '#8a4bff', YL = '#ffe93b';
const zap = (fx: Fx, a: THREE.Vector3, b: THREE.Vector3, h: number, n: number, w: number, d = 0.45) => { fx.bolts(a, b, YL, n, h * w, d); fx.bolts(a, b, PV, Math.max(1, n - 1), h * w * 1.8, d); };
const voltrix: Kit = {
  s1: ({ fx, a, d, h, mid, at, impact }) => { sfx.laser(); for (let i = 0; i < 4; i++) at(0.12 + i * 0.07, () => fx.puff(a.clone().lerp(d, 0.2 + i * 0.17).setY(h * 0.3), i % 2 ? PV : YL, 8, { speed: h * 0.5, size: h * 0.15, life: 0.35 })); at(impact, () => { sfx.thunder(); zap(fx, d.clone(), d.clone().setY(h * 1.5), h, 3, 0.013); fx.slash(mid, PV, h * 0.85, 1.9, 0.4); fx.glow(mid, YL, h * 1.4); fx.puff(mid, YL, 36, { speed: h * 1.4, up: h, size: h * 0.15, life: 0.6 }); }); },
  s2: ({ fx, a, d, h, mid, at, impact }) => { sfx.cast(); fx.ring(a, PV, h * 0.8, 0.7); at(impact - 0.1, () => { for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) at(r * 0.13, () => { const p = around(d, i, 7, h * 0.55); fx.bolts(p, p.clone().setY(h * 1.25), i % 2 ? YL : PV, 1, h * 0.012, 0.3); if (r % 2 === 0) { const q = around(d, i + 1, 7, h * 0.55); fx.bolts(p.clone().setY(h * 1.25), q.setY(h * 1.25), YL, 1, h * 0.008, 0.3); } }); }); at(impact, () => { sfx.thunder(); fx.shake = 0.1; fx.ring(d, YL, h * 1.3); fx.ring(d, PV, h * 0.9, 0.7, 0.1); fx.glow(mid, PV, h * 2.4, 0.5); fx.puff(mid, YL, 60, { speed: h * 1.5, size: h * 0.14, life: 0.7 }); }); },
  s3: ({ fx, a, h, src, at }) => { sfx.guard(); fx.gather(src, PV, h * 0.5, 0.45); at(0.42, () => { sfx.thunder(); for (let i = 0; i < 6; i++) zap(fx, src, around(a, i, 6, h * 0.65).setY(h * (0.2 + (i % 3) * 0.4)), h, 1, 0.009, 0.5); fx.ring(a, YL, h); fx.glow(src, YL, h * 1.8, 0.5); }); },
  ulti: ({ fx, a, d, h, src, mid, at, impact }) => {
    sfx.charge(); fx.ring(a, PV, h, 0.9); fx.ring(a, YL, h * 1.2, 0.6, 0.2); fx.gather(src, PV, h * 0.7, 0.5);
    for (let i = 0; i < 6; i++) at(0.45 + i * 0.19, () => { sfx.laser(); const l = around(d, i * 2.3, 6, h * 1.1).setY(h * (0.3 + (i % 3) * 0.35)), r = mid.clone().multiplyScalar(2).sub(l); fx.beam(l, r, i % 2 ? YL : PV, h * 0.035, 0.35); zap(fx, l, r, h, 1, 0.01, 0.35); fx.slash(mid, i % 2 ? YL : PV, h * 0.8, i * 1.1, 0.35); fx.glow(mid, i % 2 ? YL : PV, h * 1.1, 0.25); fx.shake = 0.05; });
    at(impact, () => { blast(fx, d, mid, h, PV, YL, 120); sfx.thunder(); for (let i = 0; i < 4; i++) { const p = i ? around(d, i, 3, h * 0.45) : d, t = p.clone().add(V(0, h * 2.4, 0)); zap(fx, t, p, h, i ? 2 : 5, i ? 0.014 : 0.026, 0.6); } fx.puff(mid, YL, 90, { speed: h * 2.2, size: h * 0.15, life: 1 }); }); at(impact + 0.2, () => strike(fx, around(d, 1, 4, h * 0.6), h)); at(impact + 0.32, () => strike(fx, around(d, 3, 4, h * 0.6), h));
  },
};

const GOLD = '#ffd166', SKY = '#5b95ff';
const celestor: Kit = {
  s1: ({ fx, a, h, src, mid, dir, at, impact, glow }) => { sfx.cast(); const f = src.clone().setY(h * 0.85); fx.gather(f, glow, h * 0.3, 0.35); at(0.36, () => { fx.shard(f.clone().addScaledVector(dir, h * 0.2), mid, '#fff0b8', h * 0.95, impact - 0.33); fx.beam(f, mid, GOLD, h * 0.025, 0.4); }); at(impact, () => { sfx.hit(); fx.glow(mid, '#fff3c8', h * 1.5); fx.slash(mid, SKY, h * 0.65, 0, 0.35); fx.slash(mid, GOLD, h * 0.65, 3.14, 0.35); fx.puff(mid, glow, 40, { speed: h * 1.6, size: h * 0.14, life: 0.6 }); }); void a; },
  s2: ({ fx, a, d, h, mid, at, impact, glow }) => { sfx.cast(); fx.ring(a, GOLD, h * 0.8, 0.7); at(0.2, () => fx.ring(d, GOLD, h * 1.2, 0.8)); for (let i = 0; i < 8; i++) at(impact - 0.34 + i * 0.055, () => { const p = i ? around(d, i, 7, h * 0.55) : d; fx.drop(p, i % 2 ? SKY : GOLD, h * (i ? 0.7 : 1.1), 1, 0, i % 2 ? 0.1 : -0.1); at(0.33, () => { sfx.hit(); fx.glow(p.clone().setY(h * 0.15), '#fff3c8', h * 0.8, 0.3); }); }); at(impact, () => { fx.shake = 0.1; fx.glow(mid, glow, h * 2.2, 0.5); fx.ring(d, SKY, h * 1.4); fx.puff(d, GOLD, 60, { speed: h * 0.9, up: h * 1.3, size: h * 0.14, life: 1 }); }); },
  s3: ({ fx, a, h, src, at, glow }) => { sfx.guard(); sfx.heal(); at(0.18, () => { fx.ring(a, GOLD, h); fx.ring(a, SKY, h * 0.8, 0.8, 0.15); lightPillar(fx, a, h * 0.7, h * 0.4, 0, SKY); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) fx.stream([src, src.clone().add(V(s * h * 0.4, h * (0.35 - i * 0.05), -h * 0.15)), src.clone().add(V(s * h * (0.95 - i * 0.12), h * (0.45 - i * 0.24), -h * 0.2))], i % 2 ? '#cfe0ff' : '#fff0c0', h * 0.05, 1.1, { delay: i * 0.03, hold: 0.7 }); fx.puff(src, glow, 34, { speed: h * 0.5, up: h * 0.6, size: h * 0.13, life: 1.1 }); }); },
  ulti: ({ fx, a, d, h, src, mid, at, impact, glow }) => {
    sfx.charge(); fx.ring(a, GOLD, h, 0.9); fx.ring(a, SKY, h * 1.2, 0.9, 0.5); fx.gather(src.clone().setY(h * 0.9), GOLD, h * 0.8, 1.4); at(0.25, () => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) fx.stream([src.clone().setY(h * 0.75), src.clone().add(V(s * h * 0.45, h * (0.55 - i * 0.05), -h * 0.15)), src.clone().add(V(s * h * (1.15 - i * 0.15), h * (0.65 - i * 0.28), -h * 0.2))], i % 2 ? '#cfe0ff' : '#fff0c0', h * 0.06, 1.8, { delay: i * 0.05, hold: 0.9 }); });
    for (let i = 0; i < 3; i++) at(0.7 + i * 0.25, () => { const y = h * (1.75 - i * 0.12), r = h * (0.5 + i * 0.22); fx.stream(Array.from({ length: 25 }, (_, j) => mid.clone().setY(y).add(V(Math.cos(j * 0.262) * r, 0, Math.sin(j * 0.262) * r))), i % 2 ? SKY : GOLD, h * 0.03, 1.5, { hold: 0.8 }); });
    for (let i = 0; i < 6; i++) at(1.0 + i * 0.1, () => lightPillar(fx, around(d, i, 6, h * 0.7), h * 0.8, h * 0.07, 0, i % 2 ? SKY : GOLD));
    at(impact, () => { blast(fx, d, mid, h, SKY, GOLD, 120); lightPillar(fx, d, h * 1.2, h * 0.6, 0, '#ffe08a'); lightPillar(fx, d, h * 1.2, h * 0.8, 0.12, SKY); for (let i = 0; i < 5; i++) fx.drop(i ? around(d, i, 4, h * 0.5) : d, GOLD, h * (i ? 0.8 : 1.5), 0.9, 0, i ? 0.1 : 0); fx.puff(d, GOLD, 120, { speed: h * 0.9, up: h * 2, size: h * 0.16, life: 1.5, spread: h * 0.8 }); });
  },
};

export const MYTHIC_FX: Partial<Record<PetId, Kit>> = { aquaris, terron, solaris, ignara, voidra, frostyx, voltrix, celestor };
export const MYTHIC_COUNTER: Partial<Record<PetId, (fx: Fx, from: THREE.Vector3, to: THREE.Vector3, h: number) => void>> = {
  terron: (fx, _f, to, h) => { thorns(fx, to, h, 6, h * 0.4, 0.5, 0.8); leaves(fx, to.clone().setY(h * 0.4), h, 20); },
  solaris: (fx, _f, to, h) => lightPillar(fx, to, h * 0.6, h * 0.25),
  ignara: (fx, from, to, h) => { fx.beam(from, to.clone().setY(h * 0.5), '#ff6a1a', h * 0.05, 0.35); lava(fx, to, h * 0.8, h * 0.18); },
  frostyx: (fx, from, to, h) => { for (let i = 0; i < 3; i++) fx.shard(from, to.clone().setY(h * (0.35 + i * 0.15)), '#9fd8ff', h * 0.35, 0.25, i * 0.03); },
};
