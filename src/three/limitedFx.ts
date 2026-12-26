import * as THREE from 'three';
import type { PetId } from '../data';
import { sfx } from '../sound';
import type { Fx } from './fx';
import { around, V, type Kit } from './heroFx';
import { blast, spiral } from './mythicFx';
/** Efek skill hero Limited Edition: TURNAROUND (Fire), Elysia, Aurora, dan Noctis. */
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
// ---- Elysia: kristal merah muda-ungu, teratai, dan mahkota ----
const K1 = '#e64fd0', K2 = '#8f4dff', K3 = '#ff9ce6', K4 = '#ffcf9a';
const dust = (fx: Fx, p: THREE.Vector3, h: number, n: number) => { fx.puff(p, K1, n, { speed: h * 1.1, up: h * 0.5, size: h * 0.11, life: 0.9 }); fx.puff(p, K4, Math.round(n / 4), { speed: h * 0.8, up: h * 0.7, size: h * 0.06, life: 1.1 }); };
/** Teratai: kelopak mengembang dari satu titik, menghadap kamera. */
const bloom = (fx: Fx, c: THREE.Vector3, h: number, n: number, r: number, size: number, col: string, d: number, delay = 0) => { for (let i = 0; i < n; i++) { const w = (i / n) * 6.283 + (delay ? 0.26 : 0); fx.icon('petal', add(c, Math.cos(w) * r, Math.sin(w) * r, (delay ? -h * 0.05 : 0) + i * 0.002), col, size, d, { rot: w - Math.PI / 2, from: 0.1, hold: 0.7, core: col === K2 ? '#c9a6ff' : '#ffc4f0', delay, gem: true }); } };
const elysia: Kit = {
  s1: ({ fx, a, h, mid, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1, c = lift(a, h * 0.52).add(V(s * h * 0.42, 0, h * 0.2)); sfx.charge(); fx.gather(c, K1, h * 0.3, 0.5);
    const bow = Array.from({ length: 15 }, (_, i) => { const w = (i / 14 - 0.5) * 2.5; return add(c, s * h * (0.3 * Math.cos(w) - 0.12), Math.sin(w) * h * 0.42); });
    at(0.12, () => { fx.stream(bow, K4, h * 0.035, 0.75, { solid: true, hold: 0.7 }); fx.stream(bow, K1, h * 0.06, 0.75, { hold: 0.7 }); fx.icon('star', c, K2, h * 0.32, 0.5, { spin: 3, core: K3 }); });
    at(impact - 0.2, () => { sfx.laser(); fx.shard(c, mid, K1, h * 0.75, 0.2); for (let i = 0; i < 4; i++) fx.shard(add(c, 0, (i - 1.5) * h * 0.14), add(mid, 0, (i - 1.5) * h * 0.16), i % 2 ? K2 : K3, h * 0.26, 0.22 + i * 0.015); });
    at(impact, () => { sfx.hit(); fx.shake = 0.07; fx.glow(mid, K1, h * 1.2); for (let i = 0; i < 8; i++) fx.shard(mid, add(mid, Math.cos(i * 0.785) * h * 0.7, Math.sin(i * 0.785) * h * 0.6, h * 0.1), i % 2 ? K1 : K2, h * 0.2, 0.36); fx.crystals(mid.clone().setY(0), K2, h * 0.35, 5, h * 0.35, 0.7); dust(fx, mid, h, 28); });
  },
  s2: ({ fx, a, h, src, at, impact }) => {
    const c = src.clone().add(V(0, 0, -h * 0.35)); sfx.guard(); fx.gather(src, K3, h * 0.5, 0.45); fx.ring(a, K2, h * 0.9, 0.8);
    at(impact - 0.12, () => { bloom(fx, c, h, 8, h * 0.6, h * 0.44, K2, 1.05, 0.08); bloom(fx, c, h, 8, h * 0.44, h * 0.46, K1, 1); });
    at(impact, () => { sfx.heal(); fx.ring(a, K1, h * 1.15); fx.ring(a, K4, h * 0.85, 0.9, 0.12); for (let i = 0; i < 6; i++) fx.crystals(around(a, i, 6, h * 0.62), i % 2 ? K1 : K2, h * 0.24, 2, h * 0.08, 1); dust(fx, src, h, 30); });
  },
  s3: ({ fx, a, d, h, mid, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1; sfx.cast();
    for (let i = 0; i < 3; i++) at(0.08 + i * 0.1, () => fx.stream(spiral(a, h * 0.3, h * 0.85, h * 0.1, h * (0.6 + i * 0.2), 1.5, i * 2.09), [K1, K2, K1][i], h * 0.05, 0.8, { hold: 0.4 }));
    for (let i = 0; i < 12; i++) at(0.3 + i * 0.04, () => { const p = around(lift(a, h * (0.3 + (i % 4) * 0.16)), i, 12, h * 0.6); fx.icon('petal', p, i % 3 ? K1 : K2, h * 0.17, 0.6, { to: add(mid, (Math.random() - 0.5) * h * 0.8, (Math.random() - 0.5) * h * 0.7, h * 0.15), spin: 6 * s, arc: h * 0.25, core: '#ffc4f0', hold: 0.85, gem: true }); });
    at(impact, () => { sfx.boom(); fx.shake = 0.12; for (let i = 0; i < 4; i++) fx.stream(spiral(d, h * 0.9, h * 0.25, 0.04, h * (0.95 + i * 0.12), 1.7, i * 1.571), [K1, K2, '#c43fb4', K2][i], h * 0.055, 0.95, { hold: 0.45 }); fx.ring(d, K1, h * 1.5); fx.glow(mid, K1, h * 1.4, 0.35);
      for (let i = 0; i < 12; i++) fx.icon('petal', around(lift(d, h * (0.15 + (i % 4) * 0.2)), i, 12, h * 0.5), i % 2 ? K1 : K2, h * 0.2, 0.85, { to: around(lift(d, h * (0.5 + (i % 4) * 0.22)), i + 4, 12, h * 0.95), spin: 5, core: '#ffc4f0', hold: 0.6, gem: true }); for (let i = 0; i < 6; i++) fx.shard(around(lift(d, h * 0.2), i, 6, h * 0.9), add(mid, 0, h * 0.2), i % 2 ? K2 : K1, h * 0.28, 0.4); dust(fx, mid, h, 50); });
  },
  ulti: ({ fx, a, d, h, mid, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1, top = lift(a, h * 1.3), sky = add(lift(d, h * 1.25), 0, 0, h * 0.15); sfx.charge(); fx.ring(a, K2, h, 0.9); fx.gather(lift(a, h * 0.5), K1, h * 0.55, 0.6);
    for (let i = 0; i < 8; i++) at(0.35 + i * 0.1, () => fx.crystals(around(a, i, 8, h * 0.75), i % 2 ? K1 : K2, h * 0.36, 2, h * 0.1, 1.1));
    at(0.6, () => { fx.icon('crown', top, K4, h * 0.42, impact - 0.85, { from: 0.1, hold: 0.95, core: K1, gem: true }); });
    at(0.95, () => { for (const m of [-1, 1]) for (let i = 0; i < 5; i++) { const w = 0.15 + i * 0.3; fx.icon('petal', lift(a, h * 0.72).add(V(m * Math.cos(w) * h * 0.62, Math.sin(w) * h * 0.62, -h * 0.3 - i * 0.004)), i % 2 ? K2 : K1, h * (0.66 - i * 0.04), impact - 1, { rot: m > 0 ? w - Math.PI / 2 : Math.PI / 2 - w, from: 0.1, hold: 0.9, core: i % 2 ? '#c9a6ff' : '#ffc4f0', delay: i * 0.04, gem: true }); } });
    at(impact - 0.34, () => { sfx.laser(); fx.icon('crown', top, K4, h * 0.95, 0.34, { to: add(mid, 0, h * 0.35), arc: h * 0.4, from: 0.8, hold: 0.98, core: K1, gem: true }); for (let i = 0; i < 7; i++) fx.shard(add(sky, (i - 3) * h * 0.25, h * 0.5), add(mid, (i - 3) * h * 0.16, -h * 0.2), i % 2 ? K2 : K1, h * 0.5, 0.28 + (i % 3) * 0.04); });
    at(impact, () => { sfx.boom(); fx.shake = 0.2; fx.glow(mid, K1, h * 1.5, 0.3); fx.ring(d, K2, h * 1.7, 1, 0.1); fx.crystals(d, K1, h * 0.85, 9, h * 0.75, 1.2); fx.crystals(d, K2, h * 0.6, 8, h * 1.05, 1.15); bloom(fx, add(mid, 0, 0, -h * 0.3), h, 10, h * 0.85, h * 0.55, K2, 1, 0.06); bloom(fx, add(mid, 0, 0, -h * 0.25), h, 10, h * 0.6, h * 0.55, K1, 1); for (let i = 0; i < 12; i++) fx.shard(mid, add(mid, Math.cos(i * 0.524) * h * 1.25, Math.sin(i * 0.524) * h * 0.95, h * 0.2), i % 2 ? K1 : K2, h * 0.36, 0.55); fx.icon('crown', add(mid, 0, h * 0.55), K4, h * 0.6, 0.95, { core: K1, hold: 0.6, gem: true }); dust(fx, mid, h, 70); });
  },
};
// ---- Aurora: kristal es biru, salju, dan lantai membeku ----
const I1 = '#2f9bff', I2 = '#1f5fe0', I3 = '#8fe0ff', I4 = '#eafaff';
const snow = (fx: Fx, p: THREE.Vector3, h: number, n: number) => { fx.puff(p, I3, n, { speed: h * 0.9, up: h * 0.35, size: h * 0.09, life: 1.1, spread: h * 0.3 }); fx.puff(p, I1, Math.round(n / 2), { speed: h * 1.2, size: h * 0.14, life: 0.7 }); };
/** Kepingan salju bersisi enam menghadap kamera. */
const flake = (fx: Fx, c: THREE.Vector3, r: number, col: string, d: number, delay = 0, spin = 0.6) => fx.icon('flake', c, col, r * 2, d, { spin, from: 0.1, hold: 0.7, core: I4, delay, gem: true });
/** Lantai membeku: kristal rendah melingkar yang merambat keluar. */
const iceFloor = (fx: Fx, p: THREE.Vector3, h: number, r: number, d: number) => { for (let q = 1; q < 4; q++) for (let i = 0; i < 4 + q * 2; i++) { const o = around(p, i + q * 0.4, 4 + q * 2, (r * q) / 3); setTimeout(() => fx.crystals(o, i % 2 ? I1 : I3, h * (0.12 + 0.05 * (i % 3)), 2, h * 0.07, d), q * 70); } fx.ring(p, I3, r * 1.15, 0.9); };
const aurora: Kit = {
  s1: ({ fx, a, h, mid, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1, c = lift(a, h * 1.1).add(V(-s * h * 0.12, 0, h * 0.3)); sfx.charge(); fx.gather(c, I1, h * 0.28, 0.45);
    for (let i = 0; i < 6; i++) at(0.06 + i * 0.05, () => fx.shard(add(c, Math.cos(i * 1.05) * h * 0.42, Math.sin(i * 1.05) * h * 0.42), c, i % 2 ? I1 : I3, h * 0.17, 0.2));
    at(0.2, () => fx.icon('crystal', c, I1, h * 0.62, impact - 0.36, { rot: -s * 1.35, from: 0.1, hold: 0.95, core: I4, gem: true }));
    at(impact - 0.18, () => { sfx.laser(); fx.icon('crystal', c, I1, h * 0.85, 0.19, { to: mid, rot: -s * 1.75, from: 1, hold: 0.98, core: I4, gem: true }); fx.shard(add(c, 0, h * 0.1), add(mid, 0, h * 0.14), I3, h * 0.36, 0.2); fx.shard(add(c, 0, -h * 0.1), add(mid, 0, -h * 0.14), I3, h * 0.36, 0.2); fx.stream([c, c.clone().lerp(mid, 0.5).add(V(0, h * 0.05, 0)), mid], I1, h * 0.05, 0.4); });
    at(impact, () => { sfx.freeze(); fx.shake = 0.07; fx.glow(mid, I1, h * 1.2); for (let i = 0; i < 9; i++) fx.shard(mid, add(mid, Math.cos(i * 0.698) * h * 0.72, Math.sin(i * 0.698) * h * 0.62, h * 0.1), i % 2 ? I1 : I3, h * 0.2, 0.36); fx.crystals(mid.clone().setY(0), I1, h * 0.38, 6, h * 0.34, 0.8); snow(fx, mid, h, 26); });
  },
  s2: ({ fx, a, h, src, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1, front = src.clone().add(V(s * h * 0.42, 0, h * 0.35)); sfx.guard(); fx.gather(src, I3, h * 0.5, 0.45);
    for (let i = 0; i < 2; i++) at(0.08 + i * 0.12, () => fx.stream(spiral(a, h * 0.75, h * 0.5, h * 0.05, h * (0.7 + i * 0.25), 1.3, i * 3.14), i ? I3 : I1, h * 0.05, 0.8, { hold: 0.4 }));
    at(impact - 0.1, () => { sfx.freeze(); for (let i = 0; i < 10; i++) if (i !== 2 && i !== 3) fx.crystals(around(a, i, 10, h * 0.66), i % 2 ? I1 : I3, h * (i > 4 ? 0.62 : 0.26), 2, h * 0.08, 1.15); });
    at(impact, () => { fx.ring(a, I1, h * 1.1); fx.ring(a, I3, h * 0.8, 0.9, 0.12); fx.wave(front, I1, h * 0.5, 1, V(0, 0, 1)); fx.icon('aegis', front, I1, h * 0.72, 0.95, { from: 0.1, hold: 0.7, core: I3, gem: true }); flake(fx, add(front, 0, h * 0.02, 0.05), h * 0.17, I2, 0.95, 0, 0.5); snow(fx, src, h, 28); });
  },
  s3: ({ fx, a, d, h, mid, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1; sfx.cast(); fx.ring(a, I1, h * 0.9, 0.8);
    for (let i = 0; i < 3; i++) at(0.1 + i * 0.1, () => fx.stream(spiral(a, h * 0.35, h * 0.95, h * 0.1, h * (0.7 + i * 0.2), 1.5, i * 2.09), [I1, I2, I3][i], h * 0.05, 0.8, { hold: 0.4 }));
    for (let i = 0; i < 9; i++) at(impact - 0.42 + i * 0.045, () => fx.shard(add(lift(a, h * (0.5 + (i % 3) * 0.22)), s * h * 0.35, 0, h * 0.15), add(mid, (Math.random() - 0.5) * h * 0.6, (Math.random() - 0.5) * h * 0.6, h * 0.1), i % 2 ? I1 : I3, h * 0.22, 0.34));
    at(impact, () => { sfx.freeze(); fx.shake = 0.12; for (let i = 0; i < 5; i++) fx.stream(spiral(d, h * 0.28, h * (0.75 + i * 0.07), 0.04, h * (0.95 + i * 0.12), 2, i * 1.257), [I1, I2, I3, I1, I2][i], h * 0.055, 1, { hold: 0.5 }); iceFloor(fx, d, h, h * 1.05, 1.1); fx.glow(mid, I1, h * 1.4, 0.35); for (let i = 0; i < 7; i++) flake(fx, around(lift(d, h * (0.25 + (i % 4) * 0.28)), i, 7, h * 0.85), h * 0.13, i % 2 ? I1 : I3, 0.8, i * 0.04, 4); snow(fx, mid, h, 60); });
    at(impact + 0.22, () => { for (let i = 0; i < 7; i++) fx.shard(add(mid, (i - 3) * h * 0.24 - s * h * 0.2, h * 1.1, h * 0.1), add(mid, (i - 3) * h * 0.22, -h * 0.35, h * 0.1), i % 2 ? I1 : I3, h * 0.3, 0.26 + (i % 3) * 0.05); });
  },
  ulti: ({ fx, a, d, h, mid, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1, sky = add(lift(d, h * 1.75), -s * h * 0.15, 0, h * 0.1), back = lift(a, h * 0.85).add(V(0, 0, -h * 0.4)); sfx.charge(); fx.ring(a, I1, h, 0.9); fx.gather(lift(a, h * 0.5), I1, h * 0.55, 0.7);
    for (let i = 0; i < 10; i++) at(0.3 + i * 0.08, () => fx.crystals(around(a, i, 10, h * 0.78), i % 2 ? I1 : I3, h * 0.42, 2, h * 0.1, 1.2)); // singgasana es
    at(0.7, () => { flake(fx, back, h * 0.95, I1, impact - 0.75, 0, 1); fx.ring(d, I2, h * 1.2, 0.9); }); iceFloorLate(fx, d, h, at);
    at(1.05, () => { fx.icon('crystal', sky, I1, h * 1.35, impact - 1.2, { from: 0.05, hold: 0.97, core: I4, gem: true }); for (const m of [-1, 1]) fx.icon('crystal', add(sky, m * h * 0.34, h * 0.12, -0.02), I2, h * 0.95, impact - 1.2, { from: 0.05, hold: 0.97, core: I3, rot: m * 0.22, gem: true }); fx.gather(sky, I3, h * 0.6, 0.6); });
    at(impact - 0.18, () => { sfx.laser(); fx.icon('crystal', sky, I1, h * 1.35, 0.2, { to: add(mid, 0, h * 0.1), from: 1, hold: 0.98, core: I4, gem: true }); for (let i = 0; i < 6; i++) fx.shard(add(sky, (i - 2.5) * h * 0.3, 0), add(mid, (i - 2.5) * h * 0.26, -h * 0.35), i % 2 ? I1 : I3, h * 0.55, 0.19); });
    at(impact, () => { sfx.boom(); sfx.freeze(); fx.shake = 0.22; fx.glow(mid, I1, h * 1.7, 0.35); fx.ring(d, I1, h * 2, 1); fx.ring(d, I3, h * 1.4, 1, 0.12); fx.crystals(d, I1, h * 1.35, 9, h * 0.5, 1.35); fx.crystals(d, I3, h * 0.95, 10, h * 0.9, 1.3); fx.crystals(d, I2, h * 0.6, 10, h * 1.35, 1.25);
      for (let i = 0; i < 9; i++) { const w = 0.1 + (i / 8) * 2.94; fx.icon('crystal', add(lift(d, h * 0.25), Math.cos(w) * h * 0.75, Math.sin(w) * h * 0.75, -h * 0.35 - i * 0.003), i % 2 ? I1 : I2, h * (i % 2 ? 0.95 : 0.75), 1.1, { rot: w - Math.PI / 2, from: 0.05, hold: 0.65, core: I3, gem: true }); }
      for (let i = 0; i < 14; i++) fx.shard(mid, add(mid, Math.cos(i * 0.449) * h * 1.35, Math.sin(i * 0.449) * h, h * 0.2), i % 2 ? I1 : I3, h * 0.34, 0.55); snow(fx, mid, h, 90); });
    at(impact + 0.2, () => flake(fx, add(mid, 0, h * 0.85, h * 0.1), h * 0.34, I1, 0.75, 0, 1));
  },
};
/** Lantai di kaki lawan membeku sebelum gletser jatuh. */
function iceFloorLate(fx: Fx, d: THREE.Vector3, h: number, at: (s: number, f: () => void) => void) { at(1.15, () => { sfx.freeze(); iceFloor(fx, d, h, h * 0.95, 0.9); }); }
// ---- Noctis: energi ungu, bayangan, tebasan, dan jurang ----
const D1 = '#8b3dff', D2 = '#4a17b8', D3 = '#d05cff', D4 = '#efd6ff';
const dark = (fx: Fx, p: THREE.Vector3, h: number, n: number) => { fx.puff(p, D1, n, { speed: h, up: h * 0.4, size: h * 0.14, life: 0.9 }); fx.puff(p, D3, Math.round(n / 3), { speed: h * 1.2, up: h * 0.5, size: h * 0.07, life: 1 }); };
const pool = (fx: Fx, p: THREE.Vector3, h: number) => { fx.ring(p, D1, h * 0.75, 0.55); fx.ring(p, D2, h * 0.55, 0.6, 0.06); fx.puff(p, D2, 34, { speed: h * 0.6, up: h * 0.9, size: h * 0.2, life: 0.6 }); };
const noctis: Kit = {
  s1: ({ fx, a, h, mid, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1, c = lift(a, h * 0.42).add(V(-s * h * 0.25, 0, h * 0.35)), out = lift(a, h * 0.5).add(V(s * h * 0.4, 0, h * 0.2)); sfx.charge(); fx.gather(c, D1, h * 0.3, 0.42); at(0.12, () => { fx.icon('star', c, D2, h * 0.42, 0.34, { spin: 5, core: D3, hold: 0.8, gem: true }); fx.bolts(add(c, -h * 0.2, -h * 0.18), add(c, h * 0.2, h * 0.2), D3, 2, h * 0.008, 0.3); });
    at(impact - 0.2, () => { sfx.laser(); fx.icon('crystal', out, D1, h * 0.6, 0.21, { to: mid, rot: -s * 1.5, from: 0.9, hold: 0.98, core: D4, gem: true }); fx.shard(out, mid, D1, h * 0.7, 0.2); fx.shard(add(out, 0, h * 0.09), add(mid, 0, h * 0.16), D3, h * 0.3, 0.17); fx.shard(add(out, 0, -h * 0.09), add(mid, 0, -h * 0.16), D3, h * 0.3, 0.17); for (const m of [-1, 1]) fx.stream([out, out.clone().lerp(mid, 0.35).add(V(0, m * h * 0.16, 0)), out.clone().lerp(mid, 0.7).add(V(0, -m * h * 0.12, 0)), mid], m > 0 ? D1 : D2, h * 0.045, 0.45, { hold: 0.3 }); });
    at(impact, () => { sfx.hit(); fx.shake = 0.08; fx.glow(mid, D1, h * 1.3); fx.icon('star', add(mid, 0, 0, h * 0.2), D1, h * 0.85, 0.4, { spin: 1.4, core: D4, hold: 0.4, gem: true }); for (let i = 0; i < 8; i++) fx.shard(mid, add(mid, Math.cos(i * 0.785) * h * 0.7, Math.sin(i * 0.785) * h * 0.6, h * 0.1), i % 2 ? D1 : D3, h * 0.17, 0.36); dark(fx, mid, h, 34); });
  },
  s2: ({ fx, a, h, src, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1, front = src.clone().add(V(s * h * 0.42, 0, h * 0.35)); sfx.guard(); pool(fx, a, h);
    for (let i = 0; i < 3; i++) at(0.06 + i * 0.09, () => fx.stream(spiral(a, h * 0.7, h * 0.45, h * 0.04, h * (0.55 + i * 0.25), 1.3, i * 2.09), [D1, D2, D3][i], h * 0.055, 0.9, { hold: 0.5 }));
    at(impact, () => { fx.ring(a, D1, h * 1.1); fx.ring(a, D3, h * 0.8, 0.9, 0.12); fx.icon('aegis', front, D2, h * 0.74, 0.95, { from: 0.1, hold: 0.7, core: D1, gem: true }); fx.icon('crystal', add(front, 0, 0, 0.05), D3, h * 0.36, 0.95, { from: 0.1, hold: 0.7, core: D4, gem: true }); fx.wave(front, D1, h * 0.5, 1, V(0, 0, 1)); for (let i = 0; i < 6; i++) fx.crystals(around(a, i, 6, h * 0.7), i % 2 ? D1 : D2, h * 0.32, 2, h * 0.06, 1); dark(fx, src, h, 30); });
  },
  s3: ({ fx, a, d, h, mid, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1, z = add(mid, 0, 0, h * 0.25); sfx.cast(); pool(fx, a, h);
    at(0.2, () => { for (let i = 0; i < 3; i++) fx.stream([lift(a, h * (0.12 + i * 0.16)), a.clone().lerp(d, 0.5).setY(h * (0.2 + i * 0.12)), add(lift(d, h * (0.15 + i * 0.16)), -s * h * 0.3, 0)], [D1, D2, D3][i], h * 0.05, 0.42, { hold: 0.2 }); pool(fx, add(d, -s * h * 0.35, 0), h); });
    at(0.46, () => { sfx.hit(); fx.slash(z, D1, h * 0.72, 0.5, 0.34); fx.glow(mid, D1, h * 0.7); dark(fx, mid, h, 14); });
    at(0.62, () => { sfx.hit(); fx.slash(z, D3, h * 0.72, 3.3, 0.34); fx.glow(mid, D1, h * 0.7); dark(fx, mid, h, 14); });
    at(0.76, () => pool(fx, add(d, s * h * 0.35, 0), h));
    at(impact, () => { sfx.boom(); fx.shake = 0.14; fx.slash(z, D1, h * 1.05, 0.9, 0.45); fx.slash(z, D3, h * 1.05, 4, 0.45, 0.04); fx.icon('moon', z, D1, h * 1.1, 0.5, { spin: -3 * s, from: 0.5, core: D4, hold: 0.4, gem: true }); fx.glow(mid, D1, h * 1.5, 0.35); fx.ring(d, D1, h * 1.4); for (let i = 0; i < 8; i++) fx.shard(mid, add(mid, Math.cos(i * 0.785) * h * 0.95, Math.sin(i * 0.785) * h * 0.75, h * 0.15), i % 2 ? D1 : D3, h * 0.26, 0.4); dark(fx, mid, h, 55); });
    at(1.42, () => pool(fx, a, h));
  },
  ulti: ({ fx, a, d, h, mid, dir, at, impact, pull }) => {
    const s = Math.sign(dir.x) || 1, c = add(lift(d, h * 0.72), -s * h * 0.36, 0, -h * 0.3); sfx.charge(); pool(fx, a, h); fx.ring(a, D1, h, 0.9, 0.3); fx.gather(lift(a, h * 0.5), D1, h * 0.55, 0.7);
    for (let i = 0; i < 6; i++) at(0.2 + i * 0.09, () => fx.crystals(around(a, i, 6, h * 0.72), i % 2 ? D1 : D2, h * 0.36, 2, h * 0.08, 1.1));
    at(0.6, () => { sfx.thunder(); fx.hole(c, D1, h * 0.36, impact - 0.55); fx.ring(d, D2, h * 1.5, 1); });
    for (let i = 0; i < 9; i++) at(0.8 + i * 0.1, () => { const w = i * 0.9; fx.stream(Array.from({ length: 14 }, (_, q) => { const k = q / 13, r = h * (1.15 - 0.85 * k), g = w + k * 3.4; return add(c, Math.cos(g) * r, Math.sin(g) * r * 0.62, h * 0.1); }), [D1, D3, D2][i % 3], h * 0.045, 0.6, { hold: 0.2 }); fx.shard(add(c, Math.cos(w) * h * 1.1, Math.sin(w) * h * 0.8, h * 0.1), c, i % 2 ? D1 : D3, h * 0.2, 0.4); });
    at(1.05, () => pull(impact - 1.02));
    at(impact, () => { sfx.boom(); fx.shake = 0.24; fx.glow(mid, D1, h * 2, 0.4); fx.ring(d, D1, h * 2, 1); fx.ring(d, D3, h * 1.4, 1, 0.12); fx.icon('star', add(mid, 0, 0, h * 0.2), D1, h * 1.9, 0.6, { spin: 0.8, from: 0.1, core: D4, hold: 0.35, gem: true }); fx.wave(mid, D3, h * 1.3, 0.7, V(0, 0, 1)); fx.wave(mid, D1, h * 0.95, 0.8, V(0, 0, 1)); fx.crystals(d, D1, h * 1.05, 9, h * 0.75, 1.2); fx.crystals(d, D2, h * 0.7, 9, h * 1.2, 1.15);
      for (let i = 0; i < 5; i++) fx.stream(spiral(d, h * 0.3, h * 1.25, h * 0.1, h * (0.5 + i * 0.2), 1.3, i * 1.257), [D1, D2, D3, D1, D2][i], h * 0.06, 0.9, { hold: 0.35 }); for (let i = 0; i < 14; i++) fx.shard(mid, add(mid, Math.cos(i * 0.449) * h * 1.4, Math.sin(i * 0.449) * h, h * 0.2), i % 2 ? D1 : D3, h * 0.34, 0.55); fx.bolts(add(mid, -h * 0.8, -h * 0.4), add(mid, h * 0.8, h * 0.5), D3, 3, h * 0.01, 0.5); dark(fx, mid, h, 100); });
  },
};
// ---- Thalassian: ombak, kerang mutiara, tetes air, dan pusaran samudra ----
const O1 = '#1f8fff', O2 = '#0b4fc4', O3 = '#3fdcff', O4 = '#e6fcff', OP = '#a46bff';
const splashUp = (fx: Fx, p: THREE.Vector3, h: number, n: number) => { fx.puff(p, O1, n, { speed: h * 0.9, up: h * 1.3, size: h * 0.11, life: 0.9, grav: h * 2.6 }); fx.puff(p, O3, Math.round(n / 2), { speed: h * 1.1, up: h * 1.5, size: h * 0.07, life: 1, grav: h * 2.6 }); };
/** Kerang kipas biru dengan rusuk ungu yang membuka dari pangkalnya. */
const scallop = (fx: Fx, c: THREE.Vector3, r: number, d: number) => { fx.icon('shell', c, O2, r * 1.5, d, { from: 0.1, hold: 0.75, core: O1, gem: true }); for (let i = 0; i < 8; i++) { const w = 0.37 + (i / 7) * 2.4; fx.icon('crystal', add(c, Math.cos(w) * r * 0.5, Math.sin(w) * r * 0.54 - r * 0.42, 0.02 + i * 0.002), i % 2 ? O3 : OP, r * 0.86, d, { rot: w - Math.PI / 2, from: 0.1, hold: 0.75, core: O4, gem: true }); } fx.icon('drop', add(c, 0, -r * 0.55, 0.05), O4, r * 0.24, d, { hold: 0.75, core: OP, gem: true }); };
/** Air mancur melingkar. */
const geyser = (fx: Fx, p: THREE.Vector3, h: number, r: number) => { fx.pillar(p, O1, h, r, 0.8); fx.pillar(p, O3, h * 0.7, r * 0.55, 0.75, 0.05); };
const thalassian: Kit = {
  s1: ({ fx, a, h, mid, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1, c = lift(a, h * 0.52).add(V(s * h * 0.62, 0, h * 0.25)); sfx.charge(); fx.gather(c, O3, h * 0.3, 0.45); fx.ring(a, O1, h * 0.8, 0.7);
    at(0.14, () => scallop(fx, c, h * 0.5, impact + 0.2)); at(0.3, () => fx.icon('star', add(c, 0, 0, 0.05), OP, h * 0.34, 0.3, { spin: 3, core: O4, gem: true }));
    at(impact - 0.2, () => { sfx.laser(); fx.orbFall(c, mid, O3, O4, h * 0.1, 0.2); for (const m of [-1, 1]) { fx.stream([c, c.clone().lerp(mid, 0.4).add(V(0, m * h * 0.13, 0)), mid], m > 0 ? O1 : OP, h * 0.04, 0.42, { hold: 0.25 }); fx.orbFall(add(c, 0, m * h * 0.14), add(mid, 0, m * h * 0.16), OP, O4, h * 0.05, 0.2); } });
    at(impact, () => { sfx.hit(); fx.shake = 0.08; fx.glow(mid, O1, h * 1.2); fx.ring(mid.clone().setY(0), O3, h * 1.1); fx.wave(mid, O1, h * 0.6, 0.5, V(0, 0, 1)); for (let i = 0; i < 9; i++) { const w = i * 0.698; fx.icon('drop', mid, i % 2 ? O1 : O3, h * 0.17, 0.5, { to: add(mid, Math.cos(w) * h * 0.7, Math.sin(w) * h * 0.6, h * 0.1), rot: w - Math.PI / 2, core: O4, gem: true, hold: 0.5 }); } splashUp(fx, mid, h, 30); });
  },
  s2: ({ fx, a, h, src, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1, front = src.clone().add(V(s * h * 0.45, h * 0.1, h * 0.35)), top = lift(a, h * 1.15).add(V(0, 0, h * 0.2)); sfx.guard(); fx.gather(top, O3, h * 0.3, 0.45);
    at(0.12, () => fx.icon('drop', top, O1, h * 0.5, impact - 0.1, { to: front, from: 0.1, hold: 0.98, core: O4, gem: true })); for (let i = 0; i < 3; i++) at(0.1 + i * 0.1, () => fx.stream(spiral(a, h * 0.75, h * 0.5, h * 0.05, h * (0.6 + i * 0.22), 1.3, i * 2.09), [O1, O3, O2][i], h * 0.05, 0.95, { hold: 0.45 }));
    at(impact, () => { sfx.heal(); fx.icon('drop', front, O1, h * 0.78, 0.95, { from: 0.6, hold: 0.7, core: O3, gem: true }); fx.icon('star', add(front, 0, -h * 0.08, 0.05), O4, h * 0.3, 0.9, { spin: 0.8, core: O1, hold: 0.7, gem: true }); fx.wave(front, O3, h * 0.52, 1, V(0, 0, 1)); fx.ring(a, O1, h * 1.15); fx.ring(a, O3, h * 0.85, 0.9, 0.12); for (let i = 0; i < 8; i++) at(i * 0.03, () => geyser(fx, around(a, i, 8, h * 0.66), h * 0.42, h * 0.06)); for (let i = 0; i < 7; i++) { const p = around(lift(a, h * 0.15), i, 7, h * 0.55); fx.icon('drop', p, i % 2 ? O1 : O3, h * 0.13, 0.95, { to: add(p, 0, h * 0.8), core: O4, gem: true, delay: i * 0.03 }); } splashUp(fx, src, h, 24); });
  },
  s3: ({ fx, a, d, h, mid, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1; sfx.charge(); fx.gather(lift(a, h * 0.4), O1, h * 0.45, 0.45); fx.ring(a, O3, h * 0.9, 0.7);
    for (let i = 0; i < 3; i++) at(0.12 + i * 0.1, () => fx.stream(spiral(a, h * 0.8, h * 0.4, h * 0.05, h * (0.35 + i * 0.15), 1.2, i * 2.09), [O1, O2, O3][i], h * 0.045, 0.6, { hold: 0.3 }));
    at(0.52, () => { sfx.cast(); fx.tide(add(a, -s * h * 0.3, 0, -h * 0.25), add(d, -s * h * 0.05, 0, -h * 0.25), h * 0.85, 0.62); for (let i = 0; i < 3; i++) fx.stream([lift(a, h * (0.2 + i * 0.18)), a.clone().lerp(d, 0.5).setY(h * (0.28 + i * 0.18)), add(lift(d, h * (0.25 + i * 0.18)), s * h * 0.5, 0)], [O1, O3, O2][i], h * 0.05, 0.6, { hold: 0.25 }); });
    for (let i = 1; i < 5; i++) at(0.56 + i * 0.07, () => splashUp(fx, a.clone().lerp(d, i / 5), h, 12));
    at(impact, () => { sfx.boom(); fx.shake = 0.15; const z = add(mid, 0, 0, h * 0.25); for (const y of [-0.17, 0, 0.17]) fx.stream([add(z, -s * h * 0.75, y * h * 0.6), add(z, 0, y * h), add(z, s * h * 0.95, y * h * 1.5)], y ? O1 : O4, h * (y ? 0.04 : 0.055), 0.5, { hold: 0.2 }); fx.slash(z, O3, h * 0.95, 0.6, 0.42); fx.glow(mid, O1, h * 1.4, 0.35); fx.ring(d, O1, h * 1.5); fx.crystals(d, O1, h * 0.6, 7, h * 0.55, 0.8); for (let i = 0; i < 5; i++) geyser(fx, around(d, i, 5, h * 0.55), h * 0.75, h * 0.09); splashUp(fx, mid, h, 55); });
  },
  ulti: ({ fx, a, d, h, mid, dir, at, impact, pull }) => {
    const s = Math.sign(dir.x) || 1, top = lift(a, h * 1.35); sfx.charge(); fx.ring(a, O1, h, 0.9); fx.gather(top, O3, h * 0.5, 0.8);
    for (let i = 0; i < 7; i++) at(0.3 + i * 0.13, () => fx.stream(spiral(a, h * 0.35, h * 0.85, h * 0.9, h * (1.1 + (i % 3) * 0.15), 1.1, i * 1.9), [O1, O3, O2][i % 3], h * 0.04, 0.5, { hold: 0.2 }));
    at(0.55, () => { sfx.cast(); fx.ring(d, O2, h * 1.6, 1); }); // pusaran di lantai, makin lama makin tinggi
    for (let i = 0; i < 12; i++) at(0.6 + i * 0.095, () => fx.stream(spiral(d, h * (1.4 - i * 0.03), h * 0.42, h * 0.5 + i * 0.02 * h, 0.03, 1.5, i * 1.3), [O1, O2, O3, O1][i % 4], h * 0.055, 0.75, { hold: 0.35 }));
    for (let i = 0; i < 6; i++) at(1.0 + i * 0.13, () => geyser(fx, around(d, i, 6, h * 1.05), h * 0.7, h * 0.08)); at(1.05, () => pull(impact - 1.02));
    at(impact - 0.2, () => { sfx.laser(); for (const y of [-1, 0, 1]) fx.shard(add(lift(d, h * 2.1), -s * h * 0.35 + y * h * 0.2, 0, h * 0.1), add(mid, y * h * 0.22, -h * 0.2, h * 0.1), y ? O3 : O1, h * (y ? 0.55 : 0.85), 0.2); });
    at(impact, () => { sfx.boom(); fx.shake = 0.24; fx.glow(mid, O1, h * 1.3, 0.3); fx.ring(d, O1, h * 2.1, 1); fx.ring(d, O3, h * 1.5, 1, 0.12); fx.pillar(d, O1, h * 2, h * 0.24, 0.7); for (let i = 0; i < 9; i++) at(i * 0.025, () => geyser(fx, around(d, i, 9, h * 0.95), h * (0.8 + (i % 3) * 0.25), h * 0.11));
      for (let i = 0; i < 6; i++) fx.stream(spiral(d, h * 0.55, h * 1.35, h * 0.05, h * (0.45 + i * 0.2), 1.6, i * 1.047), [O1, O2, O3, O1, O2, O3][i], h * 0.065, 1, { hold: 0.4 }); for (let i = 0; i < 12; i++) { const w = i * 0.524; fx.icon('drop', mid, i % 2 ? O1 : O3, h * 0.28, 0.75, { to: add(mid, Math.cos(w) * h * 1.25, Math.sin(w) * h * 0.95, h * 0.2), rot: w - Math.PI / 2, core: O4, gem: true, hold: 0.55 }); } splashUp(fx, mid, h, 60); });
    at(impact + 0.12, () => scallop(fx, add(mid, 0, h * 0.25, -h * 0.3), h * 1.15, 0.8));
  },
};
// ---- Feniks: burung api, bara kelahiran, cincin api, dan matahari ----
const F1 = '#ff5a14', F2 = '#c81e08', F3 = '#ffae2a', F4 = '#fff0b0';
const spark = (fx: Fx, p: THREE.Vector3, h: number, n: number) => { fx.puff(p, F1, n, { speed: h * 1.1, up: h * 0.9, size: h * 0.1, life: 0.9 }); fx.puff(p, F3, Math.round(n / 2), { speed: h * 0.9, up: h * 1.3, size: h * 0.06, life: 1.1 }); };
const blaze = (fx: Fx, p: THREE.Vector3, h: number, r: number, delay = 0) => { fx.pillar(p, F2, h, r, 0.85, delay); fx.pillar(p, F1, h * 0.7, r * 0.6, 0.8, delay + 0.03); };
/** Burung api dengan ekor bara. */
const phoenix = (fx: Fx, c: THREE.Vector3, r: number, d: number, o: { to?: THREE.Vector3; rot?: number; from?: number; arc?: number; hold?: number } = {}) => { fx.icon('bird', c, F2, r * 1.16, d, { ...o, core: F1, gem: true }); const f = (p?: THREE.Vector3) => p?.clone().add(V(0, r * 0.03, 0.05)); fx.icon('bird', f(c)!, F3, r * 0.74, d, { ...o, to: f(o.to), core: F4, gem: true }); };
/** Cincin api pipih yang berputar. */
const hoop = (fx: Fx, c: THREE.Vector3, r: number, d: number, spin: number, o: { to?: THREE.Vector3; arc?: number } = {}) => { fx.icon('sun', c, F1, r * 1.25, d, { spin, from: 0.3, hold: 0.8, core: F2, gem: true, ...o }); fx.icon('sun', c.clone().add(V(0, 0, 0.04)), F3, r * 0.62, d, { spin: -spin, from: 0.3, hold: 0.8, core: F4, gem: true, ...o, to: o.to?.clone().add(V(0, 0, 0.04)) }); };
const feniks: Kit = {
  s1: ({ fx, a, h, mid, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1, c = lift(a, h * 0.75).add(V(s * h * 0.5, 0, h * 0.25)); sfx.charge(); fx.gather(lift(a, h * 0.4), F1, h * 0.4, 0.45); fx.ring(a, F1, h * 0.85, 0.7);
    for (let i = 0; i < 5; i++) at(0.08 + i * 0.05, () => blaze(fx, around(a, i, 5, h * 0.55), h * 0.4, h * 0.06)); at(0.3, () => phoenix(fx, c, h * 0.62, impact - 0.5, { from: 0.05, hold: 0.97 }));
    at(impact - 0.2, () => { sfx.laser(); phoenix(fx, c, h * 0.78, 0.21, { to: mid, from: 0.8, rot: -s * 0.5, hold: 0.98 }); for (const m of [-1, 0, 1]) fx.stream([c, c.clone().lerp(mid, 0.5).add(V(0, h * (0.1 + m * 0.14), 0)), mid], m ? F1 : F3, h * 0.04, 0.45, { hold: 0.25 }); });
    at(impact, () => { sfx.hit(); fx.shake = 0.09; fx.glow(mid, F1, h * 1.2); fx.ring(mid.clone().setY(0), F1, h * 1.2); phoenix(fx, add(mid, 0, h * 0.15, h * 0.1), h * 0.8, 0.5, { to: add(mid, 0, h * 0.75, h * 0.1), hold: 0.4 }); for (let i = 0; i < 8; i++) { const w = i * 0.785; fx.icon('petal', mid, i % 2 ? F1 : F3, h * 0.2, 0.5, { to: add(mid, Math.cos(w) * h * 0.75, Math.sin(w) * h * 0.65, h * 0.1), rot: w - Math.PI / 2, core: F4, gem: true, hold: 0.5 }); } blaze(fx, mid.clone().setY(0), h * 0.8, h * 0.13); spark(fx, mid, h, 34); });
  },
  s2: ({ fx, a, h, src, at, impact }) => {
    const c = src.clone().add(V(0, 0, h * 0.35)), back = lift(a, h * 0.72).add(V(0, 0, -h * 0.35)); sfx.charge(); fx.gather(src, F1, h * 0.5, 0.5); fx.icon('drop', add(c, 0, h * 0.05), F2, h * 0.95, impact + 0.06, { from: 0.15, hold: 0.85, core: F1, gem: true }); fx.icon('drop', add(c, 0, -h * 0.06, 0.15), F3, h * 0.5, impact + 0.06, { from: 0.1, hold: 0.85, core: F4, gem: true });
    for (let i = 0; i < 4; i++) at(0.08 + i * 0.09, () => fx.stream(spiral(a, h * 0.8, h * 0.4, h * 0.05, h * (0.5 + i * 0.2), 1.3, i * 1.571), [F1, F2, F3, F1][i], h * 0.045, 0.8, { hold: 0.4 }));
    at(impact, () => { sfx.heal(); fx.glow(src, F3, h * 1.1, 0.3); phoenix(fx, back, h * 1.15, 1, { to: add(back, 0, h * 0.22), from: 0.1, hold: 0.65 }); fx.ring(a, F1, h * 1.15); fx.ring(a, F3, h * 0.85, 0.9, 0.12); for (let i = 0; i < 10; i++) blaze(fx, around(a, i, 10, h * 0.68), h * 0.42, h * 0.06, i * 0.025); for (let i = 0; i < 8; i++) { const w = i * 0.785; fx.icon('drop', c, i % 2 ? F1 : F3, h * 0.15, 0.7, { to: add(c, Math.cos(w) * h * 0.75, Math.sin(w) * h * 0.65), rot: w - Math.PI / 2, core: F4, gem: true, hold: 0.55 }); } spark(fx, src, h, 34); });
  },
  s3: ({ fx, a, d, h, mid, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1, z = add(mid, 0, 0, h * 0.25); sfx.cast(); fx.gather(lift(a, h * 0.45), F1, h * 0.4, 0.35); fx.ring(a, F2, h * 0.9, 0.7);
    for (let i = 0; i < 6; i++) at(0.34 + i * 0.09, () => { const q = a.clone().lerp(d, i * 0.13); fx.stream(spiral(q, h * 0.35, h * 0.8, h * (0.2 + (i % 3) * 0.12), h * (0.45 + (i % 3) * 0.14), 1.1, i * 2), [F1, F3, F2][i % 3], h * 0.05, 0.5, { hold: 0.25 }); blaze(fx, q, h * 0.4, h * 0.07); });
    at(0.62, () => { sfx.laser(); for (const m of [-1, 1]) hoop(fx, add(lift(a, h * 0.5), s * h * 0.6, m * h * 0.15, h * 0.2), h * 0.34, impact - 0.6, 9 * m, { to: z, arc: m * h * 0.35 }); });
    at(impact, () => { sfx.boom(); fx.shake = 0.15; fx.slash(z, F1, h, 0.8, 0.42); fx.slash(z, F3, h, 3.9, 0.42, 0.05); fx.glow(mid, F1, h * 1.3, 0.35); fx.ring(d, F1, h * 1.5); for (let i = 0; i < 5; i++) fx.stream(spiral(d, h * 0.45, h * (0.85 + i * 0.06), 0.04, h * (0.8 + i * 0.12), 1.7, i * 1.257), [F1, F2, F3, F1, F2][i], h * 0.055, 0.95, { hold: 0.45 }); for (let i = 0; i < 6; i++) blaze(fx, around(d, i, 6, h * 0.65), h * 0.75, h * 0.09, i * 0.03); spark(fx, mid, h, 55); });
    at(impact + 0.3, () => { for (let i = 0; i < 6; i++) fx.icon('drop', add(mid, 0, (i - 2.5) * h * 0.08), F3, h * 0.11, 0.45, { to: lift(a, h * 0.5), arc: h * (0.2 + (i % 3) * 0.12), core: F4, gem: true, delay: i * 0.03 }); });
  },
  ulti: ({ fx, a, d, h, mid, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1, sun = lift(a, h * 1.42).add(V(s * h * 0.25, 0, h * 0.05)), back = lift(a, h * 0.95).add(V(0, 0, -h * 0.4)); sfx.charge(); fx.ring(a, F1, h, 0.9); fx.ring(d, F2, h * 1.3, 1); fx.gather(sun, F1, h * 0.6, 1);
    for (let i = 0; i < 8; i++) at(0.25 + i * 0.09, () => blaze(fx, around(a, i, 8, h * 0.72), h * 0.55, h * 0.08)); at(0.5, () => phoenix(fx, back, h * 1.05, impact - 0.6, { from: 0.05, hold: 0.95 }));
    at(0.7, () => { fx.icon('sun', sun, F1, h * 1.05, impact - 0.9, { spin: 2.4, from: 0.05, hold: 0.98, core: F2, gem: true }); fx.icon('sun', add(sun, 0, 0, 0.04), F3, h * 0.72, impact - 0.9, { spin: -3, from: 0.05, hold: 0.98, core: F4, gem: true }); });
    for (let i = 0; i < 9; i++) at(0.75 + i * 0.1, () => { const w = i * 1.3; fx.shard(add(sun, Math.cos(w) * h * 0.95, Math.sin(w) * h * 0.7), sun, i % 2 ? F1 : F3, h * 0.18, 0.32); blaze(fx, around(d, i, 9, h * 1.05), h * 0.35, h * 0.06); });
    at(impact - 0.2, () => { sfx.laser(); fx.icon('sun', sun, F1, h * 1.05, 0.21, { to: mid, spin: 1, from: 1, hold: 0.98, core: F2, gem: true }); fx.icon('sun', add(sun, 0, 0, 0.04), F3, h * 0.72, 0.21, { to: add(mid, 0, 0, 0.04), spin: -1, from: 1, hold: 0.98, core: F4, gem: true }); fx.stream([sun, sun.clone().lerp(mid, 0.5).add(V(0, h * 0.2, 0)), mid], F1, h * 0.1, 0.45); });
    at(impact, () => { sfx.boom(); fx.shake = 0.25; fx.glow(mid, F1, h * 1.6, 0.4); fx.ring(d, F1, h * 2.1, 1); fx.ring(d, F3, h * 1.5, 1, 0.12); fx.icon('sun', add(mid, 0, h * 0.1, -h * 0.35), F1, h * 2.3, 1, { spin: 0.7, from: 0.1, hold: 0.55, core: F2, gem: true }); fx.icon('sun', add(mid, 0, h * 0.1, -h * 0.3), F3, h * 1.5, 0.9, { spin: -0.9, from: 0.1, hold: 0.5, core: F1, gem: true });
      for (let i = 0; i < 12; i++) blaze(fx, around(d, i, 12, h * (i % 2 ? 1.15 : 0.7)), h * (i % 2 ? 0.8 : 1.2), h * 0.11, i * 0.025); for (let i = 0; i < 12; i++) { const w = i * 0.524; fx.icon('petal', mid, i % 2 ? F1 : F3, h * 0.34, 0.7, { to: add(mid, Math.cos(w) * h * 1.35, Math.sin(w) * h * 1.05, h * 0.2), rot: w - Math.PI / 2, core: F4, gem: true, hold: 0.55 }); } spark(fx, mid, h, 90); });
    at(impact + 0.18, () => phoenix(fx, add(mid, 0, h * 0.2, h * 0.1), h * 1.1, 0.85, { to: add(mid, 0, h * 1, h * 0.1), hold: 0.5 }));
  },
};
// ---- Stryker: petir emas, ular petir, naga emas, dan nova ----
const G1 = '#ffb01a', G2 = '#c97400', G3 = '#ffe070', G4 = '#fffbe2', GB = '#3f7dff';
const zap = (fx: Fx, p: THREE.Vector3, h: number, n: number) => { fx.puff(p, G1, n, { speed: h * 1.5, size: h * 0.09, life: 0.7 }); fx.puff(p, G3, Math.round(n / 2), { speed: h * 1.9, up: h * 0.4, size: h * 0.05, life: 0.8 }); };
/** Sambaran dari langit ke titik p. */
const smite = (fx: Fx, p: THREE.Vector3, h: number, w = 0.012) => { fx.bolts(p.clone().add(V((Math.random() - 0.5) * h * 0.5, h * 2.3, 0)), p, G3, 3, h * w, 0.45); fx.ring(p, G1, h * 0.45, 0.45); };
/** Kepala ular/naga menghadap arah s. */
const beast = (fx: Fx, c: THREE.Vector3, r: number, s: number, d: number, to: THREE.Vector3, arc: number) => { const o = (x: number, y: number, z: number) => V(s * r * x, r * y, z), put = (k: 'dragon' | 'star', v: THREE.Vector3, col: string, q: number, core: string) => fx.icon(k, c.clone().add(v), col, q, d, { to: to.clone().add(v), arc, flip: s, from: 0.5, hold: 0.9, core, gem: true }); put('dragon', o(0, 0, 0), G2, r * 1.55, G1); put('dragon', o(0.02, 0.02, 0.08), G1, r * 1.25, G3); put('star', o(0.12, 0.14, 0.16), GB, r * 0.4, G4); };
const stryker: Kit = {
  s1: ({ fx, a, d, h, mid, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1, z = add(mid, 0, 0, h * 0.25); sfx.charge(); fx.ring(a, G1, h * 0.8, 0.5); fx.bolts(lift(a, 0.05), lift(a, h), G3, 3, h * 0.009, 0.35);
    at(0.2, () => { sfx.thunder(); for (let i = 0; i < 3; i++) fx.bolts(lift(a, h * (0.25 + i * 0.2)), add(lift(d, h * (0.3 + i * 0.18)), -s * h * 0.2, 0), i === 1 ? G4 : G1, 2, h * 0.011, 0.45); });
    at(0.42, () => { sfx.hit(); fx.slash(z, G1, h * 0.62, 0.3, 0.3); fx.glow(mid, G1, h * 0.7); });
    at(impact, () => { sfx.hit(); fx.shake = 0.09; fx.icon('bolt', add(z, 0, h * 0.12), G1, h * 1.05, 0.5, { from: 0.3, hold: 0.5, core: G4, gem: true }); fx.slash(z, G3, h * 0.8, 3.4, 0.35); fx.glow(mid, G1, h * 1.2); fx.ring(d, G1, h * 1.1); for (let i = 0; i < 5; i++) fx.bolts(mid, add(mid, Math.cos(i * 1.257) * h * 0.75, Math.sin(i * 1.257) * h * 0.65), i % 2 ? GB : G3, 1, h * 0.01, 0.4); zap(fx, mid, h, 34); });
  },
  s2: ({ fx, a, d, h, src, mid, dir, at, impact }) => { // berbeda dari Limited lain: ular melilit dan mencuri energi, tanpa perisai
    const s = Math.sign(dir.x) || 1, c = lift(a, h * 0.5).add(V(s * h * 0.45, 0, h * 0.2)); sfx.charge(); fx.gather(c, G1, h * 0.35, 0.5); for (let i = 0; i < 4; i++) at(0.1 + i * 0.1, () => fx.bolts(add(c, -h * 0.22, (i % 2 ? 1 : -1) * h * 0.22), add(c, h * 0.22, (i % 2 ? -1 : 1) * h * 0.22), i % 2 ? GB : G3, 2, h * 0.008, 0.25));
    const path = (m: number) => Array.from({ length: 16 }, (_, i) => { const k = i / 15; return c.clone().lerp(add(d, -s * h * 0.4, h * 0.3), k).add(V(0, Math.sin(k * 11 + m) * h * 0.2 * (1 - k * 0.4), Math.cos(k * 11 + m) * h * 0.12)); });
    at(0.5, () => { sfx.cast(); fx.stream(path(0), G1, h * 0.075, 0.62, { solid: true, hold: 0.3 }); fx.stream(path(3.1), GB, h * 0.03, 0.6, { hold: 0.3 }); beast(fx, c, h * 0.3, s, 0.34, add(d, -s * h * 0.35, h * 0.35, h * 0.2), h * 0.12); });
    at(impact - 0.14, () => { sfx.thunder(); fx.stream(spiral(d, h * 0.62, h * 0.4, h * 0.06, h * 0.98, 3.2, s > 0 ? 3.14 : 0, 60), G1, h * 0.06, 1.25, { solid: true, hold: 1 }); fx.stream(spiral(d, h * 0.64, h * 0.42, h * 0.02, h * 0.94, 3.2, s > 0 ? 3.4 : 0.26, 60), G3, h * 0.022, 1.25, { hold: 1 }); beast(fx, add(lift(d, h * 0.7), -s * h * 0.45, 0, h * 0.35), h * 0.34, s, 1.15, add(lift(d, h * 1.02), -s * h * 0.35, 0, h * 0.4), 0); });
    at(impact, () => { fx.shake = 0.1; fx.glow(mid, G1, h * 1.1, 0.35); fx.ring(d, G1, h * 1.1); for (let i = 0; i < 6; i++) at(i * 0.09, () => fx.bolts(around(lift(d, h * (0.15 + i * 0.13)), i * 2, 6, h * 0.5), around(lift(d, h * (0.25 + i * 0.13)), i * 2 + 3, 6, h * 0.5), i % 2 ? GB : G3, 1, h * 0.009, 0.3)); zap(fx, mid, h, 28); });
    at(impact + 0.28, () => { for (let i = 0; i < 7; i++) fx.icon('bolt', add(mid, 0, (i - 3) * h * 0.09, h * 0.2), GB, h * 0.17, 0.5, { to: src, arc: h * (0.12 + (i % 3) * 0.13), core: G4, gem: true, delay: i * 0.035 }); at(0.5, () => { fx.ring(a, GB, h * 0.8, 0.6); fx.gather(src, GB, h * 0.35, 0.3); }); });
  },
  s3: ({ fx, a, d, h, mid, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1; sfx.charge(); fx.ring(a, G2, h * 1.05, 0.9); for (let i = 0; i < 6; i++) at(0.12 + i * 0.05, () => fx.bolts(a, around(a, i, 6, h * 0.8), G3, 1, h * 0.01, 0.35));
    const up = spiral(a, h * 0.25, h * 0.75, h * 0.02, h * 1.45, 1.6, 0, 30); at(0.4, () => { sfx.cast(); fx.stream(up, G1, h * 0.09, 0.75, { solid: true, hold: 0.3 }); fx.stream(up.map((q) => q.clone().add(V(0, h * 0.08, 0))), G3, h * 0.03, 0.75, { hold: 0.3 }); });
    const top = up[up.length - 1], fly = [top, top.clone().lerp(mid, 0.3).add(V(0, h * 0.35, 0)), top.clone().lerp(mid, 0.65).add(V(0, -h * 0.05, h * 0.2)), add(mid, 0, h * 0.05, h * 0.3), add(mid, s * h * 0.75, h * 0.25, 0), add(mid, s * h * 0.35, h * 0.85, -h * 0.4), add(mid, -s * h * 0.6, h * 0.5, -h * 0.4), add(mid, -s * h * 0.5, -h * 0.15, h * 0.35), add(mid, s * h * 0.55, -h * 0.25, h * 0.3)];
    at(impact - 0.3, () => { fx.stream(fly, G1, h * 0.1, 1.2, { solid: true, hold: 0.6 }); fx.stream(fly.map((q) => q.clone().add(V(0, h * 0.09, 0))), G3, h * 0.035, 1.2, { hold: 0.6 }); beast(fx, top, h * 0.6, s, 0.32, add(mid, 0, h * 0.1, h * 0.35), h * 0.2); });
    at(impact, () => { sfx.boom(); sfx.thunder(); fx.shake = 0.14; fx.glow(mid, G1, h * 1.4, 0.35); fx.ring(d, G1, h * 1.6); fx.ring(d, G3, h * 1.15, 0.9, 0.1); for (let i = 0; i < 6; i++) at(i * 0.06, () => smite(fx, around(d, i * 2 + 1, 6, h * 0.85), h)); for (let i = 0; i < 9; i++) { const w = i * 0.698; fx.icon('petal', mid, i % 2 ? G1 : G2, h * 0.24, 0.6, { to: add(mid, Math.cos(w) * h * 0.95, Math.sin(w) * h * 0.8, h * 0.1), rot: w - Math.PI / 2, core: G4, gem: true, hold: 0.5 }); } zap(fx, mid, h, 55); });
  },
  ulti: ({ fx, a, d, h, mid, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1, top = lift(a, h * 1.2).add(V(s * h * 0.12, 0, h * 0.3)); sfx.charge(); fx.ring(a, G1, h, 0.9); fx.ring(d, G2, h * 1.4, 1.2); fx.gather(top, G1, h * 0.6, 1);
    for (let i = 0; i < 8; i++) at(0.45 + i * 0.13, () => { smite(fx, around(a, i, 8, h * 0.8), h, 0.009); if (i % 3 === 0) sfx.thunder(); }); at(0.75, () => { fx.icon('sun', add(top, 0, 0, -h * 0.55), G1, h * 1.5, impact - 0.95, { spin: 1.6, from: 0.05, hold: 0.96, core: G2, gem: true }); fx.icon('star', add(top, 0, 0, -h * 0.5), G3, h * 1.3, impact - 0.95, { spin: -1, from: 0.05, hold: 0.96, core: G4, gem: true }); });
    for (let i = 0; i < 6; i++) at(1.05 + i * 0.1, () => fx.bolts(top, add(top, Math.cos(i * 2.2) * h * 0.95, Math.sin(i * 2.2) * h * 0.6), i % 2 ? GB : G3, 2, h * 0.01, 0.3));
    at(impact - 0.18, () => { sfx.laser(); fx.bolts(top, mid, G4, 5, h * 0.02, 0.4); fx.bolts(top, mid, G1, 4, h * 0.03, 0.45); fx.icon('bolt', add(mid, 0, h * 0.95, h * 0.1), G1, h * 2.3, 0.75, { from: 0.4, hold: 0.45, core: G4, gem: true }); });
    at(impact, () => { sfx.boom(); sfx.thunder(); fx.shake = 0.26; fx.glow(mid, G1, h * 1.5, 0.4); fx.ring(d, G1, h * 2.1, 1); fx.ring(d, G3, h * 1.5, 1, 0.12); fx.icon('sun', add(mid, 0, 0, -h * 0.4), G1, h * 2.5, 1, { spin: 0.5, from: 0.1, hold: 0.5, core: G2, gem: true }); fx.icon('star', add(mid, 0, 0, -h * 0.35), G3, h * 2.5, 0.9, { spin: 0.4, from: 0.1, hold: 0.45, core: G4, gem: true }); fx.crystals(d, G1, h * 0.75, 8, h * 0.85, 1.1);
      for (let i = 0; i < 10; i++) { at(i * 0.05, () => smite(fx, around(d, i * 3, 10, h * (i % 2 ? 1.2 : 0.75)), h, 0.013)); fx.bolts(mid, add(mid, Math.cos(i * 0.628) * h * 1.35, Math.sin(i * 0.628) * h), i % 2 ? GB : G3, 1, h * 0.012, 0.55); } zap(fx, mid, h, 100); });
  },
};
// ---- Viridis: daun tajam, teratai penyembuh, angin kembar, dan pohon kehidupan ----
const L1 = '#57c81e', L2 = '#1c7f27', L3 = '#b9f24c', L4 = '#f7ffd6', LY = '#ffd45c', LW = '#8a5426';
const pollen = (fx: Fx, p: THREE.Vector3, h: number, n: number) => { fx.puff(p, L1, n, { speed: h * 0.9, up: h * 0.5, size: h * 0.09, life: 1 }); fx.puff(p, LY, Math.round(n / 3), { speed: h * 0.6, up: h * 0.9, size: h * 0.05, life: 1.3 }); };
const leaf = (fx: Fx, a: THREE.Vector3, b: THREE.Vector3, r: number, d: number, i: number, o: { delay?: number; arc?: number; spin?: number; rot?: number } = {}) => fx.icon('petal', a, i % 3 === 0 ? L3 : i % 3 === 1 ? L1 : L2, r, d, { to: b, core: i % 3 === 0 ? L4 : L3, from: 0.4, hold: 0.8, gem: true, ...o });
/** Kelopak penyembuh mengalir dari lawan ke tim sendiri. */
const nurture = (fx: Fx, from: THREE.Vector3, a: THREE.Vector3, h: number, n: number) => { for (let i = 0; i < n; i++) fx.icon('petal', add(from, (i % 3 - 1) * h * 0.15, (i / n - 0.5) * h * 0.6, h * 0.15), i % 2 ? LY : L3, h * 0.15, 0.62, { to: lift(a, h * (0.3 + (i % 4) * 0.14)), arc: h * (0.2 + (i % 3) * 0.16), spin: 4, core: L4, hold: 0.85, gem: true, delay: i * 0.03 }); };
const viridis: Kit = {
  s1: ({ fx, a, h, src, mid, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1, c = lift(a, h * 0.6).add(V(s * h * 0.35, 0, h * 0.25)); sfx.charge(); fx.gather(c, L1, h * 0.35, 0.45); fx.ring(a, L1, h * 0.85, 0.7);
    for (let i = 0; i < 9; i++) { const w = i * 0.698, p = add(c, Math.cos(w) * h * 0.42, Math.sin(w) * h * 0.42), q = add(mid, (i % 3 - 1) * h * 0.1, (i - 4) * h * 0.09, h * 0.12), r = Math.atan2(q.y - p.y, q.x - p.x) - Math.PI / 2; at(0.12 + i * 0.025, () => leaf(fx, c, p, h * 0.27, impact - 0.34, i, { rot: w - Math.PI / 2 })); at(impact - 0.24 + i * 0.03, () => { if (i % 3 === 0) sfx.laser(); leaf(fx, p, q, h * 0.32, 0.2, i, { rot: r }); }); }
    at(impact - 0.2, () => { for (const m of [-1, 1]) fx.stream([c, c.clone().lerp(mid, 0.5).add(V(0, m * h * 0.12, 0)), mid], m > 0 ? L1 : L3, h * 0.035, 0.45, { hold: 0.25 }); });
    at(impact, () => { sfx.hit(); fx.shake = 0.07; fx.glow(mid, L1, h * 1.1); fx.ring(mid.clone().setY(0), L1, h * 1.1); fx.slash(add(mid, 0, 0, h * 0.25), L3, h * 0.75, 0.6, 0.35); for (let i = 0; i < 9; i++) { const w = i * 0.698; leaf(fx, mid, add(mid, Math.cos(w) * h * 0.8, Math.sin(w) * h * 0.65, h * 0.1), h * 0.2, 0.55, i, { spin: 5, rot: w }); } pollen(fx, mid, h, 26); });
    at(impact + 0.2, () => { for (let i = 0; i < 5; i++) fx.icon('star', add(mid, 0, (i - 2) * h * 0.1, h * 0.2), LY, h * 0.16, 0.45, { to: src, arc: h * (0.12 + i * 0.06), core: L4, gem: true, delay: i * 0.03 }); }); // energi ekstra
  },
  s2: ({ fx, a, d, h, src, mid, dir, at, impact }) => { // teratai raksasa mekar di bawah lawan, sarinya menyembuhkan tim; tanpa perisai
    const s = Math.sign(dir.x) || 1, base = lift(d, h * 0.16).add(V(0, 0, h * 0.35)), back = lift(d, h * 0.3).add(V(0, 0, -h * 0.35)); sfx.charge(); fx.ring(a, L3, h * 0.8, 0.7);
    at(0.36, () => { sfx.cast(); fx.ring(a, L1, h * 1.1, 0.7); for (const m of [-1, 1]) fx.stream(Array.from({ length: 10 }, (_, i) => a.clone().lerp(d, i / 9).add(V(0, h * 0.05, m * Math.sin(i * 1.1) * h * 0.2))), m > 0 ? L1 : L2, h * 0.045, 0.75, { solid: true, hold: 0.35 }); }); for (let i = 1; i < 5; i++) at(0.4 + i * 0.07, () => fx.crystals(a.clone().lerp(d, i / 5), L1, h * 0.16, 3, h * 0.12, 0.6));
    at(impact - 0.16, () => { fx.icon('drop', base, L2, h * 0.6, 0.2, { from: 0.2, core: L1, gem: true }); fx.ring(d, L1, h * 1.3, 0.9); });
    at(impact, () => { sfx.heal(); fx.shake = 0.08; fx.glow(mid, L3, h * 1.2, 0.35);
      for (let i = 0; i < 9; i++) { const w = 0.12 + (i / 8) * 2.9; fx.icon('petal', add(back, Math.cos(w) * h * 0.72, Math.sin(w) * h * 0.72, -i * 0.003), i % 2 ? L1 : L2, h * 0.95, 1.15, { rot: w - Math.PI / 2, from: 0.05, hold: 0.7, core: L3, gem: true, delay: 0.04 + Math.abs(i - 4) * 0.02 }); }
      for (let i = 0; i < 7; i++) { const w = 0.05 + (i / 6) * 3.04; fx.icon('petal', add(base, Math.cos(w) * h * 0.52, Math.sin(w) * h * 0.2, i * 0.003), i % 2 ? L3 : L1, h * 0.55, 1.1, { rot: w - Math.PI / 2, from: 0.05, hold: 0.7, core: L4, gem: true, delay: Math.abs(i - 3) * 0.02 }); }
      for (let i = 0; i < 6; i++) fx.pillar(around(d, i, 6, h * 0.55), i % 2 ? L1 : LY, h * 0.7, h * 0.06, 0.8, i * 0.03); pollen(fx, mid, h, 36); });
    at(impact + 0.24, () => { nurture(fx, mid, a, h, 11); at(0.5, () => { fx.ring(a, L3, h * 1.1, 0.8); fx.ring(a, LY, h * 0.8, 0.8, 0.12); fx.icon('petal', add(src, 0, 0, h * 0.4), L3, h * 0.35, 0.6, { from: 0.1, core: L4, gem: true, to: add(src, s * 0, h * 0.5, h * 0.4) }); pollen(fx, src, h, 22); }); });
  },
  s3: ({ fx, a, d, h, mid, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1; sfx.cast(); fx.gather(lift(a, h * 0.5), L1, h * 0.45, 0.4); fx.ring(a, L1, h, 0.8);
    for (let i = 0; i < 5; i++) at(0.12 + i * 0.12, () => { fx.stream(spiral(a, h * 0.85, h * 0.45, h * 0.08, h * (0.4 + (i % 3) * 0.2), 1.1, i * 1.9), [L1, L3, L2][i % 3], h * 0.045, 0.6, { hold: 0.3 }); leaf(fx, around(lift(a, h * 0.3), i * 2, 9, h * 0.7), around(lift(a, h * 0.8), i * 2 + 4, 9, h * 0.8), h * 0.2, 0.6, i, { spin: 6 }); });
    for (const m of [-1, 1]) for (let q = 0; q < 4; q++) at(0.62 + q * 0.09, () => { const p = a.clone().lerp(d, 0.25 + q * 0.2).add(V(0, 0, m * h * (0.55 - q * 0.12))); if (!q) sfx.laser(); for (let j = 0; j < 2; j++) fx.stream(spiral(p, h * 0.1, h * 0.32, 0.03, h * 0.85, 2.2 * m, j * 3.14), m > 0 ? [L1, L3][j] : [L2, LY][j], h * 0.035, 0.42, { hold: 0.3 }); }); // dua pusaran mengapit lawan
    at(impact, () => { sfx.boom(); fx.shake = 0.14; const z = add(mid, 0, 0, h * 0.25); for (const m of [-1, 1]) { fx.slash(z, m > 0 ? L1 : L3, h * 0.95, m > 0 ? 0.7 : 3.8, 0.45); for (let j = 0; j < 3; j++) fx.stream(spiral(add(d, m * h * 0.28, 0), h * 0.15, h * 0.6, 0.04, h * (0.95 + j * 0.15), 2 * m, j * 2.09), [L1, L2, L3][j], h * 0.05, 0.95, { hold: 0.45 }); } fx.glow(mid, L1, h * 1.3, 0.35); fx.ring(d, L1, h * 1.5); for (let i = 0; i < 12; i++) leaf(fx, around(lift(d, h * (0.15 + (i % 4) * 0.2)), i, 12, h * 0.45), around(lift(d, h * (0.5 + (i % 4) * 0.25)), i + 5, 12, h * 1.05), h * 0.22, 0.85, i, { spin: 7 }); pollen(fx, mid, h, 50); });
  },
  ulti: ({ fx, a, d, h, src, mid, dir, at, impact }) => {
    const s = Math.sign(dir.x) || 1, seed = lift(a, h * 1.45).add(V(s * h * 0.1, 0, h * 0.1)), root = d.clone().add(V(0, 0, -h * 0.55)), crown = lift(root, h * 1.22); sfx.charge(); fx.ring(a, L1, h, 0.9); fx.gather(seed, L3, h * 0.5, 0.9);
    for (let i = 0; i < 10; i++) at(0.25 + i * 0.09, () => leaf(fx, around(lift(a, h * 0.1), i, 10, h * 0.9), seed, h * 0.2, 0.5, i, { spin: 5 })); at(0.6, () => { fx.icon('drop', seed, L1, h * 0.45, 0.78, { from: 0.05, hold: 0.95, core: L4, gem: true }); fx.icon('star', add(seed, 0, 0, 0.2), LY, h * 0.35, 0.78, { spin: 2, core: L4, gem: true }); });
    at(1.36, () => { sfx.cast(); fx.icon('drop', seed, L1, h * 0.45, 0.24, { to: lift(d, h * 0.12), arc: h * 0.25, from: 1, hold: 0.95, core: L4, gem: true }); fx.ring(a, L3, h * 1.2, 0.8); });
    at(1.58, () => { sfx.boom(); fx.shake = 0.08; fx.ring(d, L2, h * 1.5, 1); for (let i = 0; i < 9; i++) { const e = around(d, i, 9, h * 1.25); fx.stream([d.clone().setY(0.03), d.clone().lerp(e, 0.4).add(V(0, h * 0.12, 0)), d.clone().lerp(e, 0.75).add(V(0, h * 0.02, 0)), e.setY(h * 0.1)], LW, h * 0.045, 1.9, { solid: true, hold: 0.9 }); } // akar menjalar
      for (let i = 0; i < 6; i++) { const w = i * 1.047; fx.stream(Array.from({ length: 9 }, (_, q) => { const k = q / 8, g = w + k * 2.4, r = h * (0.32 - 0.2 * k); return root.clone().add(V(Math.cos(g) * r, h * 1.05 * k, Math.sin(g) * r * 0.6)); }), i % 3 ? LW : LY, h * (i % 3 ? 0.1 : 0.035), 2, { solid: i % 3 > 0, hold: 1 }); } });
    at(1.78, () => { for (let i = 0; i < 6; i++) { const w = 0.25 + i * 0.53, e = crown.clone().add(V(Math.cos(w) * h * 0.95, Math.sin(w) * h * 0.32, 0)); fx.stream([lift(root, h * 0.78), lift(root, h).lerp(e, 0.4), e], LW, h * 0.05, 1.7, { solid: true, hold: 0.95 }); } });
    at(impact - 0.06, () => { const B = [[0, 0.34, 1.05], [-0.62, 0.2, 0.95], [0.62, 0.2, 0.95], [-1.05, -0.12, 0.72], [1.05, -0.12, 0.72], [-0.32, -0.06, 0.8], [0.34, -0.06, 0.8], [0, 0.6, 0.7]]; B.forEach(([x, y, r], i) => { fx.icon('rock', crown.clone().add(V(x * h, y * h, -0.05 - i * 0.01)), i % 2 ? L2 : L1, h * r, 1.35, { from: 0.05, hold: 0.75, rot: i * 0.9, core: i % 2 ? L1 : L3, gem: true, delay: i * 0.03 }); }); }); // tajuk pohon
    at(impact, () => { sfx.boom(); sfx.heal(); fx.shake = 0.22; fx.glow(mid, L3, h * 1.5, 0.4); fx.ring(d, L1, h * 2.1, 1); fx.ring(d, LY, h * 1.5, 1, 0.12); for (let i = 0; i < 10; i++) fx.crystals(around(d, i, 10, h * (i % 2 ? 1 : 0.6)), i % 2 ? L1 : L2, h * 0.5, 2, h * 0.1, 1.1); for (let i = 0; i < 4; i++) fx.stream(spiral(d, h * 0.5, h * 0.36, 0.05, h * 0.75, 2.4, i * 1.571, 40), i % 2 ? L2 : LW, h * 0.045, 1.4, { solid: true, hold: 1 }); for (let i = 0; i < 16; i++) leaf(fx, crown.clone().add(V((i / 15 - 0.5) * h * 2.4, h * 0.2, h * 0.4)), d.clone().add(V((i / 15 - 0.5) * h * 2.9, h * 0.05, h * 0.5)), h * 0.2, 1.1, i, { spin: i % 2 ? 6 : -6, delay: (i % 5) * 0.07 }); pollen(fx, mid, h, 80); });
    at(impact + 0.4, () => { nurture(fx, add(mid, 0, h * 0.4), a, h, 14); at(0.45, () => { fx.ring(a, L3, h * 1.2, 0.8); pollen(fx, src, h, 26); }); });
  },
};
export const LIMITED_FX: Partial<Record<PetId, Kit>> = { viridis, stryker, feniks, thalassian, turnaround_fire: turnaround, elysia, aurora, noctis };
/** Perisai Crimson Veil membalas: api merah membakar penyerang. */
export const LIMITED_COUNTER: Partial<Record<PetId, (fx: Fx, from: THREE.Vector3, to: THREE.Vector3, h: number) => void>> = {
  turnaround_fire: (fx, from, to, h) => { fx.shard(from, lift(to, h * 0.5), R2, h * 0.3, 0.2); flame(fx, to, h * 1.1, h * 0.22); embers(fx, lift(to, h * 0.4), h, 34); },
};
