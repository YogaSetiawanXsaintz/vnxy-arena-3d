import * as THREE from 'three';
// Karakter memakai rig 27 tulang "mixamorig…" dari VNXY 3D Studio. Rotasi istirahat semua tulang = identitas,
// jadi sumbu lokal = sumbu dunia: x+ menunduk ke depan, lengan/kaki x- = terayun ke depan.
export type Clip = 'idle' | 'wave' | 'jab' | 'shoot' | 'slam' | 'slash' | 'guard' | 'prism' | 'charge' | 'sunThrow' | 'voidSpin' | 'megaBeam' | 'erupt' | 'shadowDive' | 'plasma' | 'volt' | 'summon' | 'storm' | 'hammer' | 'stomp' | 'roar' | 'toss' | 'sweep' | 'blizzard' | 'flow' | 'wavePush' | 'whip' | 'kneel' | 'raise' | 'ray' | 'pray' | 'nova' | 'claw' | 'breath' | 'fly' | 'lift' | 'collapse' | 'spinBlade' | 'spear' | 'winter' | 'uppercut' | 'cage' | 'thunderGod' | 'thrust' | 'ascend' | 'hit' | 'win' | 'lose';
export const DUR: Record<Clip, number> = { idle: Infinity, wave: 1.9, jab: 1.05, shoot: 1.1, slam: 1.35, slash: 1.1, guard: 1, prism: 1, charge: 1.15, sunThrow: 2.5, voidSpin: 2.5, megaBeam: 2.7, erupt: 1.5, shadowDive: 1.7, plasma: 1.35, volt: 1.05, summon: 1.35, storm: 2.6, hammer: 1.15, stomp: 1.35, roar: 2.6, toss: 1.05, sweep: 1.35, blizzard: 2.6, flow: 1.1, wavePush: 2.6, whip: 1.05, kneel: 1.35, raise: 2.6, ray: 1.1, pray: 1.1, nova: 2.6, claw: 1.15, breath: 1.4, fly: 2.7, lift: 1.4, collapse: 2.7, spinBlade: 1.1, spear: 1.35, winter: 2.6, uppercut: 1.05, cage: 1.35, thunderGod: 2.7, thrust: 1.05, ascend: 2.7, hit: 0.55, win: Infinity, lose: Infinity };
/** Detik saat serangan mengenai lawan. */
export const IMPACT: Partial<Record<Clip, number>> = { jab: 0.5, shoot: 0.55, slam: 0.75, slash: 0.52, guard: 0.35, prism: 0.35, charge: 0.45, sunThrow: 1.75, voidSpin: 1.75, megaBeam: 1.75, erupt: 0.78, shadowDive: 0.95, plasma: 0.62, volt: 0.48, summon: 0.75, storm: 1.7, hammer: 0.56, stomp: 0.85, roar: 1.75, toss: 0.6, sweep: 0.8, blizzard: 1.75, flow: 0.55, wavePush: 1.7, whip: 0.5, kneel: 0.75, raise: 1.7, ray: 0.55, pray: 0.4, nova: 1.75, claw: 0.5, breath: 0.7, fly: 1.75, lift: 0.8, collapse: 1.8, spinBlade: 0.5, spear: 0.78, winter: 1.7, uppercut: 0.5, cage: 0.75, thunderGod: 1.75, thrust: 0.55, ascend: 1.75 };

type V = [number, number, number];
/** Arah lengan [ke luar, ke atas, ke depan] relatif badan, jadi pose sama untuk semua karakter apa pun posisi lengan awalnya. */
interface Arm { u: V; f: V }
export interface Pose { b: Record<string, V>; L: Arm; R: Arm; y: number; pitch: number; dash: number; yaw: number }
const ez = (a: number, b: number, t: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const bump = (a: number, b: number, c: number, d: number, t: number) => ez(a, b, t) * (1 - ez(c, d, t));
const mix = (a: V, b: V, k: number) => { for (let i = 0; i < 3; i++) a[i] += (b[i] - a[i]) * k; };
// Kepala chibi lebar dan lengannya pendek: tangan di atas bahu selalu melebar ke luar supaya tidak menembus kepala.
const UP: Arm = { u: [1, 0.4, 0.12], f: [0.85, 0.62, 0.2] }, OPEN: Arm = { u: [1, 0.12, -0.12], f: [0.95, 0.38, 0.12] }, AIM: Arm = { u: [0.22, -0.12, 1], f: [-0.08, 0.02, 1] };
const DOWN: Arm = { u: [0.65, -0.7, 0.6], f: [0.25, -0.6, 0.85] }, BACK: Arm = { u: [0.75, -0.6, -0.55], f: [0.45, -0.25, 0.8] }, FIST: Arm = { u: [0.6, -0.75, 0.4], f: [0.1, 0.02, 1] };
const BLOCK: Arm = { u: [0.55, -0.4, 0.75], f: [-0.45, 0.12, 0.9] }, FLINCH: Arm = { u: [0.95, -0.15, 0.3], f: [0.75, 0.12, 0.65] }, FLOP: Arm = { u: [1, -0.15, 0], f: [1, -0.05, 0.1] }, HELLO: Arm = { u: [1, 0.08, 0.15], f: [0.62, 0.9, 0.3] };

export function poseAt(clip: Clip, t: number, time: number, rest: { L: Arm; R: Arm }): Pose {
  const s = Math.sin(time * 2.4), s2 = Math.sin(time * 1.2);
  const b: Record<string, V> = {
    Spine: [0.03 * s, 0.03 * s2, 0], Spine1: [0.02 * s, 0, 0], Head: [-0.03 * s, 0.09 * s2, 0.02 * s2],
    LeftUpLeg: [0, 0, 0], RightUpLeg: [0, 0, 0], LeftLeg: [0, 0, 0], RightLeg: [0, 0, 0],
  };
  const relax = (r: Arm, q: number): Arm => ({ u: [r.u[0] + 0.05 * s, r.u[1], r.u[2] + 0.07 * q], f: [r.f[0] + 0.03 * s, r.f[1], r.f[2] + 0.22 + 0.06 * q] });
  const p: Pose = { b, L: relax(rest.L, s2), R: relax(rest.R, -s2), y: 0.008 * s, pitch: 0, dash: 0, yaw: 0 };
  const add = (n: string, x: number, y = 0, z = 0) => { const v = b[n] || (b[n] = [0, 0, 0]); v[0] += x; v[1] += y; v[2] += z; };
  const arm = (a: Arm, to: Arm, k: number) => { if (k > 0) { mix(a.u, to.u, k); mix(a.f, to.f, k); } };
  const both = (to: Arm, k: number) => { arm(p.L, to, k); arm(p.R, to, k); };
  switch (clip) {
    case 'wave': {
      const k = bump(0, 0.3, 1.5, 1.9, t); arm(p.R, HELLO, k); p.R.f[0] += Math.sin(t * 11) * 0.3 * k; add('Head', 0, 0, 0.07 * k); add('Spine', 0, 0, 0.05 * k); p.y += Math.abs(Math.sin(t * 5.5)) * 0.03 * k; break;
    }
    case 'jab': {
      const w = bump(0, 0.22, 0.32, 0.46, t), h = bump(0.34, 0.48, 0.66, 0.95, t);
      p.dash = bump(0.12, 0.46, 0.68, 1.02, t); p.y += Math.sin(Math.min(1, Math.max(0, (t - 0.12) / 0.36)) * Math.PI) * 0.1;
      add('Spine', 0.1 * w + 0.16 * h, -0.45 * w + 0.45 * h); arm(p.R, BACK, w); arm(p.R, AIM, h); arm(p.L, FIST, Math.max(w, h));
      add('LeftUpLeg', -0.45 * h); add('LeftLeg', 0.4 * h); add('RightUpLeg', 0.4 * h); add('RightLeg', 0.3 * h); break;
    }
    case 'shoot': {
      const h = bump(0.05, 0.4, 0.8, 1.05, t), r = bump(0.52, 0.58, 0.62, 0.85, t); both(AIM, h); add('Spine', 0.06 * h - 0.18 * r); add('LeftUpLeg', -0.28 * h); add('RightUpLeg', 0.28 * h); p.dash = -0.05 * r; break;
    }
    case 'slam': {
      const u = bump(0, 0.4, 0.58, 0.74, t), d = bump(0.6, 0.76, 1, 1.32, t);
      p.y += 0.16 * u - 0.05 * d; both(UP, u); both(DOWN, d); add('Spine', -0.15 * u + 0.38 * d); add('Head', -0.12 * d);
      add('LeftUpLeg', -0.45 * u - 0.45 * d); add('RightUpLeg', -0.28 * u - 0.45 * d); add('LeftLeg', 0.8 * u + 0.75 * d); add('RightLeg', 0.6 * u + 0.75 * d); break;
    }
    case 'guard': {
      const k = bump(0, 0.22, 0.75, 1, t); both(BLOCK, k); add('Spine', 0.1 * k); add('LeftUpLeg', -0.32 * k); add('RightUpLeg', -0.32 * k); add('LeftLeg', 0.6 * k); add('RightLeg', 0.6 * k); p.y -= 0.03 * k; break;
    }
    case 'slash': { // Shadow S1: melesat sambil berputar, lengan jadi bilah
      const h = bump(0.14, 0.4, 0.62, 1.05, t); p.dash = bump(0.1, 0.46, 0.66, 1.06, t); p.yaw = Math.PI * 2 * ez(0.16, 0.6, t); both(OPEN, h);
      p.y += 0.12 * h; add('Spine', 0.12 * h); add('LeftUpLeg', -0.4 * h); add('LeftLeg', 0.6 * h); add('RightUpLeg', 0.25 * h); break;
    }
    case 'prism': { // Shadow S3: satu telapak menahan ke depan
      const k = bump(0, 0.2, 0.75, 1, t); arm(p.R, AIM, k); arm(p.L, BACK, k); add('Spine', 0.04 * k, 0.3 * k); add('LeftUpLeg', 0.3 * k); add('RightUpLeg', -0.3 * k); break;
    }
    case 'charge': { // Robot S3: merendah lalu membuka lengan, inti dada menyala
      const u = bump(0, 0.25, 0.32, 0.45, t), h = bump(0.34, 0.5, 0.85, 1.15, t); both(FIST, u); both(OPEN, h); add('Spine', 0.25 * u - 0.15 * h); add('LeftUpLeg', -0.35 * u); add('RightUpLeg', -0.35 * u); add('LeftLeg', 0.65 * u); add('RightLeg', 0.65 * u); p.y += 0.08 * h; break;
    }
    case 'sunThrow': { // Pyro Ulti: mengangkat matahari dengan dua tangan lalu melemparnya
      const u = bump(0, 0.45, 1.15, 1.4, t), h = bump(1.2, 1.42, 1.9, 2.4, t); both(UP, u); both(DOWN, h); p.y += 0.05 * u + 0.16 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 1.05) / 0.5))) + 0.012 * Math.sin(t * 30) * u;
      add('Spine', -0.22 * u + 0.42 * h); add('Head', -0.14 * u - 0.1 * h); add('LeftUpLeg', -0.1 * u - 0.55 * h); add('LeftLeg', 0.2 * u + 0.6 * h); add('RightUpLeg', 0.1 * u + 0.35 * h); add('RightLeg', 0.2 * u + 0.35 * h); break;
    }
    case 'voidSpin': { // Shadow Ulti: melayang berputar makin cepat, lalu menghempas kegelapan
      const u = bump(0, 0.5, 1.4, 1.7, t), h = bump(1.45, 1.7, 2.05, 2.45, t); p.yaw = Math.PI * 6 * ez(0.15, 1.6, t) ** 1.6; p.y += 0.24 * u + 0.06 * h; both(OPEN, u); both(AIM, h);
      add('Spine', -0.1 * u + 0.25 * h); add('LeftUpLeg', 0.15 * u); add('RightUpLeg', -0.25 * u); add('LeftLeg', 0.45 * u); add('RightLeg', 0.6 * u); break;
    }
    case 'megaBeam': { // Robot Ulti: kuda-kuda rendah, membidik, bergetar, lalu terdorong mundur saat menembak
      const g = bump(0, 0.35, 0.5, 0.75, t), h = bump(0.5, 0.85, 2.3, 2.65, t), r = bump(1.7, 1.8, 2.25, 2.6, t), sh = Math.sin(t * 70) * 0.014 * h; both(FIST, g); both(AIM, h);
      add('Spine', 0.12 * h - 0.2 * r + sh, sh); add('LeftUpLeg', -0.42 * h); add('LeftLeg', 0.5 * h); add('RightUpLeg', 0.38 * h); add('RightLeg', 0.35 * h); p.y -= 0.05 * h; p.dash = -0.1 * r; break;
    }
    case 'erupt': { // Pyro S2: melompat tinggi, lalu mendarat meninju tanah dengan satu lutut
      const c = bump(0, 0.16, 0.2, 0.32, t), u = bump(0.2, 0.42, 0.52, 0.7, t), d = bump(0.6, 0.76, 1.08, 1.46, t), j = Math.min(1, Math.max(0, (t - 0.2) / 0.54)); p.y += 0.5 * Math.sin(Math.PI * j) - 0.06 * c - 0.1 * d; p.dash = 0.12 * bump(0.25, 0.7, 1.1, 1.48, t);
      arm(p.R, UP, u); arm(p.L, BACK, u); arm(p.R, DOWN, d); arm(p.L, OPEN, d); add('Spine', 0.28 * c - 0.18 * u + 0.52 * d, -0.3 * u + 0.25 * d); add('Head', -0.24 * d); add('LeftUpLeg', -0.5 * c - 0.85 * u - 0.95 * d); add('LeftLeg', 0.9 * c + 1.1 * u + 0.95 * d); add('RightUpLeg', -0.5 * c + 0.25 * u + 0.15 * d); add('RightLeg', 0.9 * c + 0.7 * u + 0.95 * d); break;
    }
    case 'shadowDive': { // Shadow S2: tenggelam ke bayangannya, kristal merambat, lalu muncul lagi
      const c = bump(0, 0.18, 0.24, 0.4, t), s0 = bump(0.2, 0.42, 1.02, 1.3, t), r = bump(1.05, 1.25, 1.4, 1.68, t); p.y += -1.15 * s0 + 0.1 * r; p.yaw = Math.PI * 2 * (ez(0.18, 0.45, t) + ez(1, 1.3, t)); both(BLOCK, c); both(UP, s0); both(OPEN, r); add('Spine', 0.25 * c - 0.1 * r); add('LeftUpLeg', -0.35 * c); add('RightUpLeg', -0.35 * c); add('LeftLeg', 0.65 * c); add('RightLeg', 0.65 * c); break;
    }
    case 'plasma': { // Robot S2: meluncur rendah dengan roket, telapak berisi plasma menghantam dada lawan
      const w = bump(0, 0.24, 0.34, 0.48, t), h = bump(0.4, 0.58, 0.84, 1.12, t), z = Math.sin(t * 65) * 0.02 * h; p.dash = bump(0.26, 0.56, 0.86, 1.28, t); p.y += 0.05 * bump(0.24, 0.4, 0.9, 1.2, t); arm(p.R, BACK, w); arm(p.R, AIM, h); arm(p.L, AIM, w * 0.8); arm(p.L, BACK, h);
      add('Spine', 0.2 * w + 0.3 * h + z, -0.6 * w + 0.5 * h); add('Head', -0.16 * h); add('LeftUpLeg', -0.55 * w - 0.7 * h); add('LeftLeg', 0.75 * w + 0.6 * h); add('RightUpLeg', 0.55 * h); add('RightLeg', 0.5 * w + 0.35 * h); break;
    }
    case 'volt': { // Zappy S1: melesat, tendangan terbang
      const h = bump(0.18, 0.42, 0.6, 0.95, t); p.dash = bump(0.08, 0.44, 0.64, 1, t); p.y += 0.2 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.08) / 0.6))); both(BACK, h);
      add('Spine', -0.28 * h, 0.3 * h); add('RightUpLeg', -1.35 * h); add('LeftUpLeg', 0.35 * h); add('LeftLeg', 0.95 * h); break;
    }
    case 'summon': { // Zappy S2: satu tangan menunjuk langit, lalu ditebaskan ke bawah
      const u = bump(0, 0.35, 0.6, 0.74, t), d = bump(0.62, 0.78, 0.98, 1.3, t); arm(p.R, UP, u); arm(p.L, FIST, Math.max(u, d)); arm(p.R, AIM, d); add('Spine', -0.12 * u + 0.18 * d, 0.2 * u + 0.25 * d); add('Head', -0.12 * u); add('LeftUpLeg', -0.35 * d); add('LeftLeg', 0.3 * d); add('RightUpLeg', 0.25 * d); break;
    }
    case 'storm': { // Zappy Ulti: melayang, badan bergetar oleh listrik
      const u = bump(0, 0.5, 2.05, 2.5, t), z = Math.sin(t * 60) * 0.03 * u; both(UP, u); p.y += 0.2 * u + 0.02 * Math.sin(t * 12) * u; p.L.f[1] += z * 3; p.R.f[1] -= z * 3; add('Spine', -0.12 * u + z, z); add('Head', -0.1 * u); add('LeftUpLeg', 0.15 * u); add('RightUpLeg', -0.35 * u); add('LeftLeg', 0.4 * u); add('RightLeg', 0.8 * u); break;
    }
    case 'hammer': { // Magma S1: maju berat, dua tangan menghantam
      const u = bump(0.05, 0.32, 0.42, 0.55, t), d = bump(0.44, 0.58, 0.78, 1.1, t); p.dash = bump(0.1, 0.46, 0.76, 1.12, t); both(UP, u); both(DOWN, d); p.y += 0.12 * u - 0.03 * d; add('Spine', -0.18 * u + 0.4 * d); add('Head', -0.15 * d); add('LeftUpLeg', -0.4 * d); add('LeftLeg', 0.4 * d); add('RightUpLeg', 0.3 * d); add('RightLeg', 0.3 * d); break;
    }
    case 'stomp': { // Magma S2: mengangkat kaki tinggi lalu menghentak
      const u = bump(0, 0.42, 0.62, 0.8, t), d = bump(0.68, 0.84, 1, 1.3, t); both(FIST, Math.max(u, d)); add('RightUpLeg', -1.15 * u - 0.35 * d); add('RightLeg', 0.9 * u + 0.35 * d); add('LeftUpLeg', -0.1 * d); add('Spine', -0.15 * u + 0.28 * d, 0, 0.1 * u); p.y += 0.03 * u - 0.05 * d; break;
    }
    case 'roar': { // Magma Ulti: mengepal, mengaum ke langit, lalu menurunkan tangan memanggil meteor
      const g = bump(0, 0.35, 0.5, 0.75, t), u = bump(0.5, 0.85, 1.35, 1.6, t), d = bump(1.4, 1.65, 2.05, 2.5, t), z = Math.sin(t * 45) * 0.02 * u; both(FIST, g); both(OPEN, u); both(DOWN, d); add('Spine', 0.25 * g - 0.3 * u + 0.3 * d + z); add('Head', 0.1 * g - 0.18 * u - 0.1 * d); add('LeftUpLeg', -0.3 * g - 0.3 * d); add('RightUpLeg', -0.3 * g - 0.3 * d); add('LeftLeg', 0.55 * g + 0.5 * d); add('RightLeg', 0.55 * g + 0.5 * d); break;
    }
    case 'toss': { // Frosty S1: melempar ke depan
      const w = bump(0, 0.2, 0.28, 0.42, t), h = bump(0.3, 0.44, 0.66, 0.98, t); arm(p.R, BACK, w); arm(p.R, AIM, h); arm(p.L, AIM, w * 0.7); add('Spine', 0.1 * h, -0.4 * w + 0.4 * h); add('LeftUpLeg', -0.3 * h); add('RightUpLeg', 0.25 * h); break;
    }
    case 'sweep': { // Frosty S2: menyapu kedua tangan dari samping bawah ke depan
      const w = bump(0, 0.35, 0.5, 0.68, t), h = bump(0.52, 0.74, 0.98, 1.3, t); arm(p.R, BACK, w); arm(p.L, BLOCK, w); both(AIM, h); add('Spine', 0.15 * w + 0.12 * h, -0.55 * w + 0.2 * h); add('LeftUpLeg', -0.3 * w - 0.25 * h); add('LeftLeg', 0.45 * w + 0.25 * h); add('RightUpLeg', -0.15 * w + 0.25 * h); add('RightLeg', 0.35 * w); p.y -= 0.03 * w; break;
    }
    case 'blizzard': { // Frosty Ulti: berputar pelan di udara dengan tangan terbuka, lalu mengunci
      const u = bump(0, 0.5, 1.4, 1.7, t), h = bump(1.5, 1.75, 2.1, 2.5, t); p.yaw = Math.PI * 2 * ez(0.3, 1.5, t); p.y += 0.16 * u + 0.04 * h; both(OPEN, u); both(BLOCK, h); add('Head', -0.1 * u); add('Spine', -0.08 * u + 0.12 * h); add('LeftUpLeg', 0.1 * u); add('RightUpLeg', -0.2 * u); add('RightLeg', 0.45 * u); break;
    }
    // ---- hero Mythic ----
    case 'flow': { // Aquaris S1: gerakan mengalir, tangan bergantian mendorong air
      const w = bump(0, 0.25, 0.35, 0.5, t), h = bump(0.36, 0.55, 0.75, 1.05, t); arm(p.L, AIM, w); arm(p.R, OPEN, w); arm(p.R, AIM, h); arm(p.L, OPEN, h); add('Spine', 0.05, 0.4 * w - 0.4 * h); add('LeftUpLeg', -0.2 * h); add('RightUpLeg', 0.2 * h); break;
    }
    case 'wavePush': { // Aquaris Ulti: menarik ombak dari belakang lalu mendorong
      const u = bump(0, 0.6, 1.1, 1.45, t), h = bump(1.25, 1.6, 2.05, 2.5, t); both(BACK, u); both(AIM, h); p.y += 0.06 * u + 0.04 * h; add('Spine', -0.25 * u + 0.25 * h, 0.25 * Math.sin(t * 3) * u); add('LeftUpLeg', -0.15 * u - 0.45 * h); add('LeftLeg', 0.3 * u + 0.45 * h); add('RightUpLeg', 0.35 * h); add('RightLeg', 0.3 * u + 0.25 * h); p.dash = 0.06 * h; break;
    }
    case 'whip': { // Terron S1: ayunan cambuk dari samping
      const w = bump(0, 0.24, 0.32, 0.46, t), h = bump(0.34, 0.5, 0.68, 1, t); arm(p.R, UP, w); arm(p.R, AIM, h); arm(p.L, FIST, Math.max(w, h)); add('Spine', 0.1 * h, -0.6 * w + 0.6 * h, 0.08 * w); add('LeftUpLeg', -0.35 * h); add('LeftLeg', 0.3 * h); add('RightUpLeg', 0.3 * h); break;
    }
    case 'kneel': { // Terron S2: berlutut dan menancapkan tangan ke tanah
      const u = bump(0, 0.35, 0.5, 0.66, t), d = bump(0.55, 0.76, 1, 1.32, t); arm(p.R, UP, u); arm(p.R, DOWN, d); arm(p.L, FIST, Math.max(u, d)); add('Spine', -0.1 * u + 0.5 * d); add('Head', -0.2 * d); add('LeftUpLeg', -0.95 * d); add('LeftLeg', 0.95 * d); add('RightUpLeg', 0.15 * d); add('RightLeg', 0.95 * d); p.y += 0.06 * u - 0.12 * d; break;
    }
    case 'raise': { // Terron Ulti: mengangkat bumi perlahan lalu menghempas
      const g = bump(0, 0.4, 0.55, 1.3, t), u = bump(0.6, 1.25, 1.42, 1.62, t), d = bump(1.45, 1.7, 2.05, 2.5, t), z = Math.sin(t * 50) * 0.014 * u; both(DOWN, g); both(UP, u); both(DOWN, d); add('Spine', 0.35 * g * (1 - u) - 0.15 * u + 0.4 * d + z); add('Head', -0.1 * u); add('LeftUpLeg', -0.5 * g * (1 - u) - 0.45 * d); add('RightUpLeg', -0.5 * g * (1 - u) - 0.45 * d); add('LeftLeg', 0.85 * g * (1 - u) + 0.75 * d); add('RightLeg', 0.85 * g * (1 - u) + 0.75 * d); break;
    }
    case 'ray': { // Solaris S1: satu telapak menembak, tangan lain di pinggang
      const h = bump(0.05, 0.4, 0.8, 1.05, t), k = bump(0.52, 0.58, 0.64, 0.85, t); arm(p.R, AIM, h); arm(p.L, FIST, h); add('Spine', 0.04 * h - 0.12 * k, 0.28 * h); add('LeftUpLeg', -0.2 * h); add('RightUpLeg', 0.25 * h); p.dash = -0.04 * k; break;
    }
    case 'pray': { // menyatukan tangan di depan dada, melayang sedikit
      const k = bump(0, 0.28, 0.8, 1.1, t); both(BLOCK, k); p.y += 0.07 * k; add('Head', 0.1 * k); add('LeftUpLeg', 0.08 * k); add('RightUpLeg', -0.12 * k); add('RightLeg', 0.3 * k); break;
    }
    case 'nova': { // Solaris Ulti: meringkuk menyimpan cahaya lalu meledak terbuka
      const c = bump(0, 0.5, 1.45, 1.66, t), h = bump(1.6, 1.78, 2.15, 2.55, t); both(BLOCK, c); both(OPEN, h); p.y += 0.2 * c + 0.24 * h; add('Spine', 0.42 * c - 0.25 * h); add('Head', 0.12 * c - 0.15 * h); add('LeftUpLeg', -0.95 * c + 0.1 * h); add('RightUpLeg', -0.95 * c - 0.15 * h); add('LeftLeg', 1.2 * c + 0.3 * h); add('RightLeg', 1.2 * c + 0.4 * h); break;
    }
    case 'claw': { // Ignara S1: menerkam, cakar kanan lalu kiri
      const w = bump(0, 0.2, 0.3, 0.44, t), h = bump(0.34, 0.48, 0.54, 0.68, t), g = bump(0.54, 0.66, 0.76, 1.05, t); p.dash = bump(0.1, 0.44, 0.76, 1.12, t); p.y += 0.14 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.1) / 0.36))); arm(p.R, UP, w); arm(p.R, DOWN, h); arm(p.L, UP, h); arm(p.L, DOWN, g); arm(p.R, BACK, g);
      add('Spine', 0.2 * h + 0.22 * g, -0.35 * w + 0.45 * h - 0.45 * g); add('LeftUpLeg', -0.45 * Math.max(h, g)); add('LeftLeg', 0.45 * Math.max(h, g)); add('RightUpLeg', 0.35 * Math.max(h, g)); break;
    }
    case 'breath': { // Ignara S2: menarik napas lalu menyembur dengan badan condong
      const u = bump(0, 0.42, 0.52, 0.68, t), h = bump(0.52, 0.7, 1.08, 1.38, t); both(OPEN, u); both(BACK, h); add('Spine', -0.28 * u + 0.3 * h); add('Head', -0.2 * u + 0.02 * Math.sin(t * 60) * h - 0.12 * h); add('LeftUpLeg', -0.3 * h); add('LeftLeg', 0.3 * h); add('RightUpLeg', 0.35 * h); p.y += 0.04 * u; break;
    }
    case 'fly': { // Ignara Ulti: terbang, berputar, lalu menukik
      const u = bump(0.1, 0.6, 1.4, 1.62, t), h = bump(1.45, 1.72, 2.05, 2.5, t); p.y += 0.3 * u; p.yaw = Math.PI * 4 * ez(0.4, 1.45, t); both(OPEN, u); both(AIM, h); p.dash = 0.16 * h; add('Spine', -0.1 * u + 0.38 * h); add('LeftUpLeg', 0.2 * u + 0.2 * h); add('RightUpLeg', -0.3 * u - 0.45 * h); add('LeftLeg', 0.5 * u + 0.3 * h); add('RightLeg', 0.75 * u + 0.5 * h); break;
    }
    case 'lift': { // Voidra S2: mengangkat tangan, lalu mengepal meremas gravitasi
      const u = bump(0, 0.35, 0.62, 0.78, t), h = bump(0.66, 0.82, 1.05, 1.36, t); arm(p.L, UP, u); arm(p.L, BLOCK, h); arm(p.R, BACK, Math.max(u, h)); p.y += 0.07 * Math.max(u, h); add('Spine', -0.08 * u + 0.12 * h, -0.2 * u - 0.1 * h); add('Head', -0.06 * u + 0.05 * h); add('RightLeg', 0.35 * Math.max(u, h)); break;
    }
    case 'collapse': { // Voidra Ulti: tangan terbuka lebar menutup perlahan, ruang ikut runtuh
      const u = bump(0, 0.5, 0.9, 1.7, t), h = bump(0.95, 1.72, 2.1, 2.6, t); both(OPEN, u); both(BLOCK, h); p.y += 0.24 * Math.max(u, h); add('Spine', -0.15 * u + 0.2 * h); add('Head', -0.1 * u + 0.06 * h); add('LeftUpLeg', 0.1); add('RightUpLeg', -0.25 * Math.max(u, h)); add('RightLeg', 0.55 * Math.max(u, h)); add('LeftLeg', 0.2 * Math.max(u, h)); break;
    }
    case 'spinBlade': { // Frostyx S1: melompat memutar berlawanan arah lalu menebas ke bawah
      const h = bump(0.36, 0.5, 0.68, 1.02, t), w = bump(0.05, 0.22, 0.36, 0.48, t); p.dash = bump(0.08, 0.45, 0.7, 1.06, t); p.yaw = -Math.PI * 2 * ez(0.08, 0.46, t); p.y += 0.2 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.08) / 0.42))); both(UP, w); both(DOWN, h); add('Spine', 0.3 * h); add('LeftUpLeg', -0.4 * h - 0.4 * w); add('LeftLeg', 0.5 * h + 0.6 * w); add('RightUpLeg', 0.3 * h - 0.3 * w); add('RightLeg', 0.6 * w); break;
    }
    case 'spear': { // Frostyx S2: memanggil tombak dengan dua jari ke langit
      const u = bump(0, 0.3, 0.6, 0.74, t), d = bump(0.62, 0.78, 1, 1.32, t); arm(p.L, UP, u); arm(p.R, BLOCK, u); arm(p.L, DOWN, d); arm(p.R, BACK, d); add('Spine', -0.12 * u + 0.25 * d, -0.25 * u - 0.2 * d); add('Head', -0.12 * u); add('RightUpLeg', -0.3 * d); add('RightLeg', 0.3 * d); break;
    }
    case 'winter': { // Frostyx Ulti: menyilang tangan mengumpulkan dingin, lalu membukanya dengan hentakan
      const c = bump(0, 0.45, 1.35, 1.55, t), h = bump(1.5, 1.7, 2.1, 2.5, t); both(BLOCK, c); both(OPEN, h); p.y += 0.12 * c + 0.02 * Math.sin(t * 8) * c - 0.04 * h; add('Spine', 0.16 * c + 0.05 * h); add('Head', 0.1 * c - 0.08 * h); add('LeftUpLeg', -0.35 * h); add('RightUpLeg', -0.35 * h - 0.15 * c); add('LeftLeg', 0.6 * h); add('RightLeg', 0.6 * h + 0.4 * c); break;
    }
    case 'uppercut': { // Voltrix S1: merunduk masuk lalu pukulan ke atas
      const w = bump(0.05, 0.28, 0.36, 0.48, t), h = bump(0.36, 0.52, 0.66, 0.98, t); p.dash = bump(0.06, 0.4, 0.66, 1.02, t); p.y += -0.08 * w + 0.2 * h; arm(p.R, DOWN, w); arm(p.R, UP, h); arm(p.L, FIST, Math.max(w, h)); add('Spine', 0.35 * w - 0.2 * h, -0.4 * w + 0.4 * h); add('LeftUpLeg', -0.6 * w - 0.7 * h); add('LeftLeg', 0.9 * w + 0.9 * h); add('RightUpLeg', -0.3 * w + 0.2 * h); add('RightLeg', 0.7 * w); break;
    }
    case 'cage': { // Voltrix S2: membuka tangan lalu menepukkannya
      const u = bump(0, 0.35, 0.55, 0.72, t), h = bump(0.6, 0.76, 1, 1.32, t); both(OPEN, u); both(AIM, h); add('Spine', -0.12 * u + 0.16 * h); p.y += 0.05 * u; add('LeftUpLeg', -0.25 * h); add('RightUpLeg', 0.2 * h); break;
    }
    case 'thunderGod': { // Voltrix Ulti: melesat bolak-balik empat kali lalu menghantam
      const m = Math.min(1, Math.max(0, (t - 0.35) / 1.2)), z = t > 0.35 && t < 1.55 ? Math.abs(Math.sin(m * Math.PI * 3)) : 0, h = bump(1.52, 1.74, 1.98, 2.5, t); p.dash = Math.max(z, h); p.yaw = t > 0.35 && t < 1.55 ? Math.PI * 2 * Math.floor(m * 6) + Math.sin(m * 40) * 0.4 : 0; both(BACK, z > 0 ? 1 : 0); both(UP, bump(1.4, 1.55, 1.62, 1.75, t)); both(DOWN, h); add('Spine', 0.3 * z + 0.35 * h); p.y += 0.12 * z + 0.22 * bump(1.4, 1.56, 1.62, 1.76, t); add('LeftUpLeg', -0.5 * z - 0.4 * h); add('RightUpLeg', 0.5 * z + 0.25 * h); add('LeftLeg', 0.7 * z + 0.4 * h); add('RightLeg', 0.5 * z); break;
    }
    case 'thrust': { // Celestor S1: melempar tombak dari atas bahu
      const w = bump(0, 0.24, 0.32, 0.46, t), h = bump(0.34, 0.5, 0.7, 1, t); arm(p.R, UP, w); arm(p.L, AIM, w); arm(p.R, AIM, h); arm(p.L, BACK, h); add('Spine', -0.12 * w + 0.22 * h, -0.5 * w + 0.45 * h); add('LeftUpLeg', -0.45 * w - 0.4 * h); add('LeftLeg', 0.4 * w + 0.35 * h); add('RightUpLeg', 0.15 * w + 0.35 * h); break;
    }
    case 'ascend': { // Celestor Ulti: naik perlahan ke cahaya, tangan terbuka, lalu menjatuhkan hukuman
      const u = bump(0, 0.8, 1.4, 1.62, t), h = bump(1.5, 1.74, 2.1, 2.6, t); p.y += 0.3 * u + 0.12 * h; both(OPEN, u); arm(p.R, UP, bump(0.8, 1.2, 1.45, 1.62, t)); arm(p.R, AIM, h); arm(p.L, OPEN, h); add('Head', -0.15 * u); add('Spine', -0.12 * u + 0.18 * h, 0.2 * h); add('LeftUpLeg', 0.12 * u); add('RightUpLeg', -0.2 * u); add('RightLeg', 0.4 * u); add('LeftLeg', 0.15 * u); break;
    }
    case 'hit': { const k = bump(0, 0.08, 0.2, 0.55, t); both(FLINCH, k); add('Spine', -0.32 * k); add('Head', -0.12 * k); add('LeftUpLeg', -0.3 * k); p.dash = -0.09 * k; break; }
    case 'win': { const j = Math.abs(Math.sin(t * 4.2)), k = ez(0, 0.25, t); p.y += j * 0.13 * k; both(UP, k); p.L.f[1] += 0.12 * s; p.R.f[1] += 0.12 * s; add('Head', -0.06 * k); add('LeftLeg', 0.45 * j * k); add('LeftUpLeg', -0.32 * j * k); break; }
    case 'lose': { const k = ez(0, 0.9, t); p.pitch = -1.45 * k; p.y = 0.12 * k; both(FLOP, k); add('Head', 0, 0.2 * k); add('LeftLeg', 0.3 * k); break; }
  }
  return p;
}

const NAMES = ['Spine', 'Spine1', 'Head', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg'];
const A = new THREE.Vector3(), B = new THREE.Vector3(), qU = new THREE.Quaternion(), qF = new THREE.Quaternion();
export class Rig {
  bones: Record<string, THREE.Object3D> = {}; rest: { L: Arm; R: Arm }; cur: { b: Record<string, V>; L?: Arm; R?: Arm; y: number; pitch: number; dash: number; yaw: number } = { b: {}, y: 0, pitch: 0, dash: 0, yaw: 0 };
  constructor(root: THREE.Object3D) {
    root.traverse((o) => { if ((o as THREE.Bone).isBone) this.bones[o.name.replace(/^mixamorig:?/, '')] = o; });
    // posisi tulang anak = arah tulang saat istirahat
    const dir = (n: string, s: number): V => { const v = this.bones[n].position.clone().normalize(); return [v.x * s, v.y, v.z]; };
    this.rest = { L: { u: dir('LeftForeArm', 1), f: dir('LeftHand', 1) }, R: { u: dir('RightForeArm', -1), f: dir('RightHand', -1) } };
  }
  apply(p: Pose, dt: number) {
    const k = 1 - Math.exp(-dt * 22), c = this.cur;
    for (const n of NAMES) { const v = p.b[n] || [0, 0, 0], q = c.b[n] || (c.b[n] = [...v] as V); mix(q, v, k); this.bones[n]?.rotation.set(q[0], q[1], q[2]); }
    for (const [S, name, sx] of [['L', 'Left', 1], ['R', 'Right', -1]] as const) {
      const a = c[S] || (c[S] = { u: [...p[S].u] as V, f: [...p[S].f] as V }), r = this.rest[S]; mix(a.u, p[S].u, k); mix(a.f, p[S].f, k);
      const rot = (from: V, to: V, q: THREE.Quaternion) => q.setFromUnitVectors(A.set(from[0] * sx, from[1], from[2]).normalize(), B.set(to[0] * sx, to[1], to[2]).normalize());
      rot(r.u, a.u, qU); rot(r.f, a.f, qF); this.bones[name + 'Arm']?.quaternion.copy(qU); this.bones[name + 'ForeArm']?.quaternion.copy(qU.invert().multiply(qF));
    }
    c.y += (p.y - c.y) * k; c.pitch += (p.pitch - c.pitch) * k; c.dash += (p.dash - c.dash) * k; c.yaw = p.yaw;
  }
}
