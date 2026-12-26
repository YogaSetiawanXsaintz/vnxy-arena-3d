import * as THREE from 'three';
import type { PetId } from '../data';
import { sfx } from '../sound';
import type { Fx } from './fx';
import { around, V, type Kit } from './heroFx';
import { blast, spiral } from './mythicFx';
/** Efek skill hero Limited Edition: TURNAROUND (Fire). */
const R1 = '#e3142e', R2 = '#ff5a6a', R3 = '#ff9a6a', P1 = '#ff9aa6', W = '#ffffff';
const lift = (p: THREE.Vector3, y: number) => p.clone().setY(y);
const add = (p: THREE.Vector3, x: number, y: number, z = 0) => p.clone().add(V(x, y, z));
/** Ruby mahkota di dahi. */
const brow = (a: THREE.Vector3, h: number, s: number) => a.clone().add(V(s * h * 0.14, h * 0.84, h * 0.24));
const embers = (fx: Fx, p: THREE.Vector3, h: number, n: number) => { fx.puff(p, R1, n, { speed: h * 1.1, up: h * 0.8, size: h * 0.13, life: 0.9 }); fx.puff(p, R3, Math.round(n / 3), { speed: h * 0.8, up: h * 1.1, size: h * 0.08, life: 1 }); };
const flame = (fx: Fx, p: THREE.Vector3, h: number, r: number, delay = 0) => { fx.pillar(p, R1, h, r, 0.8, delay); fx.pillar(p, P1, h * 0.65, r * 0.55, 0.75, delay); };
/** Burn meledak: api dan pecahan ruby menyembur dari tubuh musuh. */
export const scarletBurst = (fx: Fx, d: THREE.Vector3, h: number) => { const m = lift(d, h * 0.5); fx.shake = 0.18; fx.glow(m, R3, h * 2.2, 0.4); fx.ring(d, R2, h * 1.5, 0.6); for (let i = 0; i < 8; i++) fx.shard(m, add(m, Math.cos(i * 0.785) * h, Math.sin(i * 0.785) * h * 0.8, h * 0.15), i % 2 ? R1 : R2, h * 0.3, 0.45); flame(fx, d, h * 1.5, h * 0.3); embers(fx, m, h, 60); };

const turnaround: Kit = {
  s1: ({ fx, a, h, mid, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1, c = brow(a, h, s); sfx.charge(); fx.gather(c, R2, h * 0.24, 0.45); at(0.2, () => { fx.icon('star', c, R1, h * 0.42, 0.45, { spin: 2, core: P1 }); fx.glow(c, R2, h * 0.7, 0.45); });
    for (let i = 0; i < 5; i++) at(impact - 0.24 + i * 0.03, () => { if (i === 0) sfx.laser(); fx.shard(add(c, s * h * 0.12, (i - 2) * h * 0.1, (i % 2) * h * 0.1), add(mid, 0, (i - 2) * h * 0.09), i % 2 ? R2 : R1, h * (i === 2 ? 0.5 : 0.32), 0.22); });
    at(impact, () => { sfx.hit(); fx.shake = 0.07; fx.glow(mid, R2, h * 1.3); for (let i = 0; i < 7; i++) fx.shard(mid, add(mid, Math.cos(i * 0.9) * h * 0.65, Math.sin(i * 0.9) * h * 0.55, h * 0.1), i % 2 ? R1 : R2, h * 0.18, 0.35); embers(fx, mid, h, 26); });
  },
  s2: ({ fx, a, h, src, at, impact, glow }) => {
    sfx.guard(); for (let i = 0; i < 3; i++) at(0.08 + i * 0.08, () => fx.stream(spiral(a, h * 0.68, h * 0.5, h * (0.08 + i * 0.22), h * (0.35 + i * 0.28), 1.25, i * 2.09), [P1, R2, P1][i], h * 0.085, 1.1, { hold: 0.6, solid: i !== 1 }));
    at(impact, () => { sfx.heal(); fx.ring(a, glow, h * 1.05); fx.ring(a, R1, h * 0.8, 0.8, 0.12); fx.wave(src.clone().add(V(0, 0, h * 0.35)), R2, h * 0.64, 1, V(0, 0, 1)); fx.icon('star', src.clone().add(V(0, 0, h * 0.42)), R1, h * 0.75, 0.75, { core: P1, hold: 0.6 }); for (let i = 0; i < 8; i++) flame(fx, around(a, i, 8, h * 0.58), h * 0.5, h * 0.075, i * 0.03); embers(fx, src, h, 24); });
  },
  s3: ({ fx, a, d, h, mid, at, impact }) => {
    sfx.cast(); fx.gather(lift(a, h * 0.5), R1, h * 0.5, 0.35);
    at(0.36, () => { sfx.boom(); for (let i = 0; i < 4; i++) fx.stream(spiral(a, h * 0.45, h * 1.05, h * 0.25, h * (0.3 + i * 0.14), 1.1, i * 1.57), i % 2 ? '#c8203a' : R1, h * 0.08, 0.75, { hold: 0.35, solid: i === 1 }); for (let i = 0; i < 8; i++) fx.shard(around(lift(a, h * 0.5), i, 8, h * 0.35), around(lift(a, h * 0.55), i + 2, 8, h * 1.1), i % 2 ? R2 : R1, h * 0.26, 0.45); });
    for (let i = 0; i < 4; i++) at(0.5 + i * 0.08, () => flame(fx, a.clone().lerp(d, 0.3 + i * 0.17), h * 0.6, h * 0.09));
    at(impact, () => { sfx.boom(); fx.shake = 0.13; for (let i = 0; i < 5; i++) fx.stream(spiral(d, h * (0.95 - i * 0.04), h * 0.25, 0.04, h * (0.9 + i * 0.12), 1.8, i * 1.257), [R1, '#c8203a', '#d8482a', R1, '#c8203a'][i], h * 0.07, 0.95, { hold: 0.45 }); fx.ring(d, R2, h * 1.6); fx.glow(mid, R1, h * 1.5, 0.35); for (let i = 0; i < 7; i++) flame(fx, around(d, i, 7, h * 0.75), h * 0.85, h * 0.1, i * 0.035); embers(fx, mid, h, 60); });
  },
  ulti: ({ fx, a, d, h, mid, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1, c = brow(a, h, s), top = lift(a, h * 1.18).add(V(s * h * 0.15, 0, h * 0.2)); sfx.charge(); fx.ring(a, R1, h, 0.9); fx.ring(a, P1, h * 1.2, 0.9, 0.5); fx.gather(c, R2, h * 0.4, 0.6);
    at(0.35, () => { fx.icon('crown', c, W, h * 0.95, impact - 0.4, { to: top, from: 0.15, hold: 0.96, core: R1 }); fx.glow(top, R1, h * 1.6, impact - 0.4); }); at(0.8, () => fx.icon('sun', add(top, 0, 0, -h * 0.1), R1, h * 1.35, impact - 0.85, { spin: 2, hold: 0.95, core: R2 }));
    for (let i = 0; i < 6; i++) at(0.55 + i * 0.17, () => { flame(fx, around(a, i, 6, h * 0.6), h * 0.6, h * 0.08); fx.shard(around(lift(a, h * 0.2), i, 6, h * 0.8), top, i % 2 ? R2 : R1, h * 0.2, 0.4); });
    at(impact - 0.22, () => { sfx.laser(); fx.icon('crown', top, W, h * 1.05, 0.24, { to: add(mid, 0, h * 0.2), from: 1, hold: 0.98, core: R1 }); fx.orbFall(top, mid, R1, P1, h * 0.22, 0.24); });
    at(impact, () => { blast(fx, d, mid, h * 0.8, R1, R2, 110); fx.ring(d, R1, h * 1.7, 1, 0.1); for (let i = 0; i < 10; i++) flame(fx, around(d, i, 10, h * (i % 2 ? 1.15 : 0.6)), h * (i % 2 ? 0.9 : 1.35), h * 0.12, i * 0.03); for (let i = 0; i < 12; i++) fx.shard(mid, add(mid, Math.cos(i * 0.524) * h * 1.25, Math.sin(i * 0.524) * h * 0.95, h * 0.2), i % 2 ? R1 : R2, h * 0.36, 0.55); fx.crystals(d, R1, h * 0.8, 8, h * 0.6, 1.1); fx.icon('crown', add(mid, 0, h * 0.75), W, h * 0.9, 0.9, { core: R1, hold: 0.6 }); embers(fx, mid, h, 80); });
  },
};
export const LIMITED_FX: Partial<Record<PetId, Kit>> = { turnaround_fire: turnaround };
/** Perisai Crimson Veil membalas: api merah membakar penyerang. */
export const LIMITED_COUNTER: Partial<Record<PetId, (fx: Fx, from: THREE.Vector3, to: THREE.Vector3, h: number) => void>> = {
  turnaround_fire: (fx, from, to, h) => { fx.shard(from, lift(to, h * 0.5), R2, h * 0.3, 0.2); flame(fx, to, h * 1.1, h * 0.22); embers(fx, lift(to, h * 0.4), h, 34); },
};
