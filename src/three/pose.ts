import * as THREE from 'three';
// Karakter memakai rig 27 tulang "mixamorig…" dari VNXY 3D Studio. Rotasi istirahat semua tulang = identitas,
// jadi sumbu lokal = sumbu dunia: x+ menunduk ke depan, lengan/kaki x- = terayun ke depan.
export type Clip = 'idle' | 'wave' | 'leafBarrage' | 'lotusField' | 'twinGale' | 'treeOfLife' | 'thunderFang' | 'serpentBind' | 'goldDragon' | 'thunderNova' | 'phoenixCall' | 'rebirth' | 'ringDance' | 'supernova' | 'pearlShot' | 'blessing' | 'tidalRush' | 'maelstrom' | 'iceLance' | 'frostGuard' | 'iceTempest' | 'absoluteZero' | 'voidBolt' | 'abyssWall' | 'reaper' | 'eternalAbyss' | 'crownShot' | 'veil' | 'inferno' | 'scarlet' | 'bowShot' | 'lotus' | 'petalStorm' | 'eternal' | 'jab' | 'shoot' | 'slam' | 'slash' | 'guard' | 'prism' | 'charge' | 'sunThrow' | 'voidSpin' | 'megaBeam' | 'erupt' | 'shadowDive' | 'plasma' | 'volt' | 'summon' | 'storm' | 'hammer' | 'stomp' | 'roar' | 'toss' | 'sweep' | 'blizzard' | 'flow' | 'wavePush' | 'whip' | 'kneel' | 'raise' | 'ray' | 'pray' | 'nova' | 'claw' | 'breath' | 'fly' | 'lift' | 'collapse' | 'spinBlade' | 'spear' | 'winter' | 'uppercut' | 'cage' | 'thunderGod' | 'thrust' | 'ascend' | 'orbit' | 'trace' | 'galaxy' | 'bow' | 'bloom' | 'worldTree' | 'lance' | 'cleave' | 'kingSlam' | 'combo' | 'leap' | 'godHand' | 'blitz' | 'spinKick' | 'phoenix' | 'blink' | 'chains' | 'eclipse' | 'swing' | 'command' | 'coronate' | 'kiss' | 'waltz' | 'finale' | 'bash' | 'vortex' | 'leviathan' | 'iai' | 'triple' | 'stance' | 'dragonCut' | 'disc' | 'sunflare' | 'dawn' | 'feather' | 'cyclone' | 'tempest' | 'javelin' | 'magnet' | 'rail' | 'boulder' | 'fistUp' | 'crush' | 'cross' | 'skate' | 'glacier' | 'hit' | 'win' | 'lose';
export const DUR: Record<Clip, number> = { idle: Infinity, wave: 1.9, leafBarrage: 1.25, lotusField: 1.65, twinGale: 1.75, treeOfLife: 3.05, thunderFang: 1.15, serpentBind: 1.7, goldDragon: 1.75, thunderNova: 2.95, phoenixCall: 1.25, rebirth: 1.5, ringDance: 1.75, supernova: 2.95, pearlShot: 1.2, blessing: 1.4, tidalRush: 1.7, maelstrom: 2.95, iceLance: 1.15, frostGuard: 1.35, iceTempest: 1.65, absoluteZero: 2.9, voidBolt: 1.1, abyssWall: 1.35, reaper: 1.7, eternalAbyss: 2.9, crownShot: 1.15, veil: 1.35, inferno: 1.6, scarlet: 2.8, bowShot: 1.15, lotus: 1.4, petalStorm: 1.6, eternal: 2.8, jab: 1.05, shoot: 1.1, slam: 1.35, slash: 1.1, guard: 1, prism: 1, charge: 1.15, sunThrow: 2.5, voidSpin: 2.5, megaBeam: 2.7, erupt: 1.5, shadowDive: 1.7, plasma: 1.35, volt: 1.05, summon: 1.35, storm: 2.6, hammer: 1.15, stomp: 1.35, roar: 2.6, toss: 1.05, sweep: 1.35, blizzard: 2.6, flow: 1.1, wavePush: 2.6, whip: 1.05, kneel: 1.35, raise: 2.6, ray: 1.1, pray: 1.1, nova: 2.6, claw: 1.15, breath: 1.4, fly: 2.7, lift: 1.4, collapse: 2.7, spinBlade: 1.1, spear: 1.35, winter: 2.6, uppercut: 1.05, cage: 1.35, thunderGod: 2.7, thrust: 1.05, ascend: 2.7, orbit: 1.15, trace: 1.6, galaxy: 2.8, bow: 1.15, bloom: 1.5, worldTree: 2.8, lance: 1.1, cleave: 1.4, kingSlam: 2.7, combo: 1.2, leap: 1.6, godHand: 2.8, blitz: 1.15, spinKick: 1.45, phoenix: 2.8, blink: 1.15, chains: 1.5, eclipse: 2.8, swing: 1.2, command: 1.45, coronate: 2.8, kiss: 1.2, waltz: 1.7, finale: 2.8, bash: 1.1, vortex: 1.6, leviathan: 2.8, iai: 1.25, triple: 1.75, stance: 1.1, dragonCut: 2.9, disc: 1.2, sunflare: 1.55, dawn: 2.8, feather: 1.1, cyclone: 1.75, tempest: 2.8, javelin: 1.15, magnet: 1.55, rail: 2.8, boulder: 1.35, fistUp: 1.5, crush: 2.8, cross: 1.15, skate: 1.85, glacier: 2.8, hit: 0.55, win: Infinity, lose: Infinity };
/** Detik saat serangan mengenai lawan. */
export const IMPACT: Partial<Record<Clip, number>> = { leafBarrage: 0.66, lotusField: 0.82, twinGale: 1, treeOfLife: 1.95, thunderFang: 0.56, serpentBind: 0.92, goldDragon: 1, thunderNova: 1.9, phoenixCall: 0.68, rebirth: 0.62, ringDance: 0.95, supernova: 1.9, pearlShot: 0.64, blessing: 0.6, tidalRush: 0.92, maelstrom: 1.9, iceLance: 0.62, frostGuard: 0.6, iceTempest: 0.9, absoluteZero: 1.85, voidBolt: 0.55, abyssWall: 0.6, reaper: 0.98, eternalAbyss: 1.9, crownShot: 0.62, veil: 0.6, inferno: 0.85, scarlet: 1.8, bowShot: 0.62, lotus: 0.6, petalStorm: 0.9, eternal: 1.8, jab: 0.5, shoot: 0.55, slam: 0.75, slash: 0.52, guard: 0.35, prism: 0.35, charge: 0.45, sunThrow: 1.75, voidSpin: 1.75, megaBeam: 1.75, erupt: 0.78, shadowDive: 0.95, plasma: 0.62, volt: 0.48, summon: 0.75, storm: 1.7, hammer: 0.56, stomp: 0.85, roar: 1.75, toss: 0.6, sweep: 0.8, blizzard: 1.75, flow: 0.55, wavePush: 1.7, whip: 0.5, kneel: 0.75, raise: 1.7, ray: 0.55, pray: 0.4, nova: 1.75, claw: 0.5, breath: 0.7, fly: 1.75, lift: 0.8, collapse: 1.8, spinBlade: 0.5, spear: 0.78, winter: 1.7, uppercut: 0.5, cage: 0.75, thunderGod: 1.75, thrust: 0.55, ascend: 1.75, orbit: 0.6, trace: 0.95, galaxy: 1.85, bow: 0.62, bloom: 0.8, worldTree: 1.75, lance: 0.5, cleave: 0.72, kingSlam: 1.75, combo: 0.5, leap: 0.85, godHand: 1.85, blitz: 0.5, spinKick: 0.72, phoenix: 1.8, blink: 0.55, chains: 0.8, eclipse: 1.8, swing: 0.55, command: 0.7, coronate: 1.8, kiss: 0.62, waltz: 0.95, finale: 1.8, bash: 0.5, vortex: 0.92, leviathan: 1.8, iai: 0.58, triple: 1.02, stance: 0.35, dragonCut: 1.88, disc: 0.6, sunflare: 0.88, dawn: 1.82, feather: 0.56, cyclone: 0.98, tempest: 1.8, javelin: 0.56, magnet: 0.88, rail: 1.78, boulder: 0.74, fistUp: 0.84, crush: 1.82, cross: 0.54, skate: 1.02, glacier: 1.86 };

type V = [number, number, number];
/** Arah lengan [ke luar, ke atas, ke depan] relatif badan, jadi pose sama untuk semua karakter apa pun posisi lengan awalnya. */
interface Arm { u: V; f: V }
/** w = arah senjata di tangan kiri (hanya hero yang memegang senjata); bawaan = arah istirahat. */
export interface Pose { w: V; /** arah tongkat di tangan kanan (Viridis) */ v: V; /** putaran cincin di kedua tangan (Feniks) */ ring: number; b: Record<string, V>; L: Arm; R: Arm; y: number; pitch: number; dash: number; yaw: number }
const ez = (a: number, b: number, t: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const bump = (a: number, b: number, c: number, d: number, t: number) => ez(a, b, t) * (1 - ez(c, d, t));
const mix = (a: V, b: V, k: number) => { for (let i = 0; i < 3; i++) a[i] += (b[i] - a[i]) * k; };
// Kepala chibi lebar dan lengannya pendek: tangan di atas bahu selalu melebar ke luar supaya tidak menembus kepala.
const UP: Arm = { u: [1, 0.4, 0.12], f: [0.85, 0.62, 0.2] }, OPEN: Arm = { u: [1, 0.12, -0.12], f: [0.95, 0.38, 0.12] }, AIM: Arm = { u: [0.22, -0.12, 1], f: [-0.08, 0.02, 1] };
const DOWN: Arm = { u: [0.65, -0.7, 0.6], f: [0.25, -0.6, 0.85] }, BACK: Arm = { u: [0.75, -0.6, -0.55], f: [0.45, -0.25, 0.8] }, FIST: Arm = { u: [0.6, -0.75, 0.4], f: [0.1, 0.02, 1] };
const BLOCK: Arm = { u: [0.55, -0.4, 0.75], f: [-0.45, 0.12, 0.9] }, FLINCH: Arm = { u: [0.95, -0.15, 0.3], f: [0.75, 0.12, 0.65] }, FLOP: Arm = { u: [1, -0.15, 0], f: [1, -0.05, 0.1] }, HELLO: Arm = { u: [1, 0.08, 0.15], f: [0.62, 0.9, 0.3] };

/** Arah trisula Thalassian di modelnya: [ke luar, ke atas, ke depan]. */
const WREST: V = [0.43, 0.9, -0.05];
const VREST: V = [0.233, 0.966, 0.108];
export function poseAt(clip: Clip, t: number, time: number, rest: { L: Arm; R: Arm }): Pose {
  const s = Math.sin(time * 2.4), s2 = Math.sin(time * 1.2);
  const b: Record<string, V> = {
    Spine: [0.03 * s, 0.03 * s2, 0], Spine1: [0.02 * s, 0, 0], Head: [-0.03 * s, 0.09 * s2, 0.02 * s2],
    LeftUpLeg: [0, 0, 0], RightUpLeg: [0, 0, 0], LeftLeg: [0, 0, 0], RightLeg: [0, 0, 0],
  };
  const relax = (r: Arm, q: number): Arm => ({ u: [r.u[0] + 0.05 * s, r.u[1], r.u[2] + 0.07 * q], f: [r.f[0] + 0.03 * s, r.f[1], r.f[2] + 0.22 + 0.06 * q] });
  const p: Pose = { w: [...WREST] as V, v: [...VREST] as V, ring: 0, b, L: relax(rest.L, s2), R: relax(rest.R, -s2), y: 0.008 * s, pitch: 0, dash: 0, yaw: 0 };
  const add = (n: string, x: number, y = 0, z = 0) => { const v = b[n] || (b[n] = [0, 0, 0]); v[0] += x; v[1] += y; v[2] += z; };
  const arm = (a: Arm, to: Arm, k: number) => { if (k > 0) { mix(a.u, to.u, k); mix(a.f, to.f, k); } };
  const both = (to: Arm, k: number) => { arm(p.L, to, k); arm(p.R, to, k); };
  const aim = (to: V, k: number) => { if (k > 0) mix(p.w, to, k); }, aimR = (to: V, k: number) => { if (k > 0) mix(p.v, to, k); };
  switch (clip) {
    case 'wave': {
      const k = bump(0, 0.3, 1.5, 1.9, t); arm(p.R, HELLO, k); p.R.f[0] += Math.sin(t * 11) * 0.3 * k; add('Head', 0, 0, 0.07 * k); add('Spine', 0, 0, 0.05 * k); p.y += Math.abs(Math.sin(t * 5.5)) * 0.03 * k; break;
    }
    case 'crownShot': { // TURNAROUND S1: menunduk, ruby di dahi menyala, lalu tangan menunjuk
      const w = bump(0, 0.25, 0.4, 0.56, t), h = bump(0.46, 0.62, 0.82, 1.12, t); arm(p.L, FIST, w); arm(p.R, BACK, w); arm(p.R, AIM, h); arm(p.L, BACK, h); add('Head', 0.16 * w - 0.1 * h); add('Spine', 0.1 * w + 0.08 * h, -0.3 * w + 0.4 * h); add('LeftUpLeg', -0.35 * h); add('LeftLeg', 0.35 * h); add('RightUpLeg', 0.3 * h); p.y += 0.05 * w; break;
    }
    case 'veil': { // TURNAROUND S2: satu putaran, lengan menutup seperti dibungkus cape
      const o = bump(0, 0.2, 0.42, 0.6, t), k = bump(0.42, 0.62, 1.02, 1.34, t); p.yaw = Math.PI * 2 * ez(0.06, 0.6, t); both(OPEN, o); both(BLOCK, k); add('Spine', 0.12 * k); add('LeftUpLeg', -0.3 * k); add('RightUpLeg', -0.3 * k); add('LeftLeg', 0.55 * k); add('RightLeg', 0.55 * k); p.y += 0.1 * o - 0.03 * k; break;
    }
    case 'inferno': { // TURNAROUND S3: ancang-ancang lalu berputar 360 derajat di udara
      const w = bump(0, 0.24, 0.36, 0.5, t), k = bump(0.36, 0.55, 0.95, 1.3, t); p.yaw = -0.7 * w + Math.PI * 2 * ez(0.36, 0.95, t); arm(p.R, BACK, w); arm(p.L, BLOCK, w); both(OPEN, k); p.dash = 0.3 * bump(0.36, 0.7, 1, 1.5, t); p.y += 0.24 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.36) / 0.7))); add('Spine', 0.2 * w, 0, 0.12 * k); add('LeftUpLeg', -0.35 * w - 0.45 * k); add('LeftLeg', 0.6 * w + 0.7 * k); add('RightUpLeg', 0.25 * k); add('RightLeg', 0.5 * w + 0.35 * k); break;
    }
    case 'scarlet': { // TURNAROUND Ulti: melayang memanggil mahkota, lalu menjatuhkannya
      const u = bump(0.1, 0.7, 1.55, 1.74, t), h = bump(1.64, 1.84, 2.25, 2.75, t); both(UP, u); both(AIM, h); p.y += 0.32 * u + 0.06 * h; add('Spine', -0.18 * u + 0.3 * h); add('Head', -0.26 * u - 0.1 * h); add('LeftUpLeg', 0.15 * u - 0.45 * h); add('RightUpLeg', -0.3 * u + 0.35 * h); add('RightLeg', 0.65 * u + 0.25 * h); add('LeftLeg', 0.2 * u + 0.45 * h); break;
    }
    case 'bowShot': { // Elysia S1: menarik busur kristal, lalu melepas
      const w = bump(0, 0.28, 0.54, 0.62, t), h = bump(0.56, 0.66, 0.86, 1.12, t); arm(p.L, AIM, Math.max(w, h)); arm(p.R, FIST, w); arm(p.R, OPEN, h); p.yaw = -0.45 * w - 0.2 * h; add('Spine', -0.06 * w + 0.06 * h, 0.35 * w + 0.15 * h); add('Head', 0, 0.15 * w); add('LeftUpLeg', -0.3 * (w + h)); add('LeftLeg', 0.25 * (w + h)); add('RightUpLeg', 0.22 * (w + h)); p.y += 0.03 * h; break;
    }
    case 'lotus': { // Elysia S2: tangan di dada, lalu mekar terbuka sambil melayang
      const k = bump(0, 0.24, 0.46, 0.62, t), o = bump(0.46, 0.66, 1.05, 1.38, t); both(BLOCK, k); both(OPEN, o); p.y += 0.05 * k + 0.16 * o; add('Head', 0.14 * k - 0.12 * o); add('Spine', 0.08 * k - 0.08 * o); add('RightUpLeg', -0.3 * o); add('RightLeg', 0.6 * o); add('LeftUpLeg', 0.08 * o); break;
    }
    case 'petalStorm': { // Elysia S3: dua putaran balet, lalu mengarahkan badai
      const k = bump(0.05, 0.3, 0.72, 0.92, t), h = bump(0.78, 0.95, 1.2, 1.55, t); p.yaw = Math.PI * 4 * ez(0.08, 0.88, t); arm(p.L, UP, k); arm(p.R, OPEN, k); both(AIM, h); p.y += 0.16 * k; add('Spine', 0.1 * h, 0, 0.1 * k); add('RightUpLeg', -0.55 * k + 0.22 * h); add('RightLeg', 1.05 * k); add('LeftUpLeg', -0.3 * h); add('LeftLeg', 0.3 * h); break;
    }
    case 'eternal': { // Elysia Ulti: berdoa memanggil mahkota, naik dengan tangan terbuka, lalu menjatuhkannya
      const q = bump(0, 0.3, 0.5, 0.75, t), u = bump(0.55, 0.95, 1.56, 1.74, t), h = bump(1.64, 1.84, 2.25, 2.75, t); both(BLOCK, q); both(UP, u); both(OPEN, h); p.y += 0.06 * q + 0.1 * u + 0.08 * h; p.yaw = Math.PI * 2 * ez(0.5, 1.2, t); add('Head', 0.16 * q - 0.22 * u); add('Spine', -0.14 * u + 0.12 * h); add('LeftUpLeg', 0.12 * u); add('RightUpLeg', -0.35 * u - 0.2 * h); add('RightLeg', 0.75 * u + 0.4 * h); add('LeftLeg', 0.18 * u); break;
    }
    case 'leafBarrage': { // Viridis S1: tongkat ditarik ke belakang, lalu diayun mendatar menebar daun
      const w = bump(0, 0.28, 0.44, 0.6, t), h = bump(0.5, 0.68, 0.9, 1.22, t); arm(p.R, BACK, w); arm(p.L, AIM, w); arm(p.R, AIM, h); arm(p.L, OPEN, h); aimR([0.8, 0.55, -0.4], w); aimR([-0.15, 0.3, 1], h); p.yaw = -0.5 * w + 0.35 * h; add('Spine', -0.06 * w + 0.14 * h, -0.4 * w + 0.45 * h); add('Head', 0, 0.35 * w - 0.25 * h); add('LeftUpLeg', -0.35 * w - 0.4 * h); add('LeftLeg', 0.4 * w + 0.35 * h); add('RightUpLeg', 0.2 * w + 0.35 * h); add('RightLeg', 0.2 * w + 0.15 * h); p.y += 0.05 * h; p.dash = 0.08 * h; break;
    }
    case 'lotusField': { // Viridis S2: tongkat diketuk ke tanah, satu lutut turun, tangan kiri mengundang teratai mekar
      const u = bump(0, 0.24, 0.38, 0.54, t), k = bump(0.42, 0.6, 1.2, 1.62, t), o = bump(0.72, 0.9, 1.2, 1.6, t); arm(p.R, UP, u); arm(p.L, FIST, u); arm(p.R, FIST, k); arm(p.L, AIM, k); arm(p.L, UP, o); aimR([0, 1, 0.05], Math.max(u, k)); p.y += 0.1 * u - 0.15 * k; add('Spine', -0.08 * u + 0.2 * k - 0.12 * o, 0.15 * k); add('Head', 0.14 * k - 0.24 * o); add('LeftUpLeg', -0.95 * k); add('LeftLeg', 1.05 * k); add('RightUpLeg', 0.1 * k - 0.15 * u); add('RightLeg', 0.95 * k + 0.4 * u); break;
    }
    case 'twinGale': { // Viridis S3: berputar dua kali dengan tongkat terentang, lalu mengirim kedua pusaran
      const k = bump(0.08, 0.32, 0.78, 0.94, t), h = bump(0.84, 1.02, 1.28, 1.7, t); p.yaw = Math.PI * 4 * ez(0.12, 0.92, t); arm(p.R, OPEN, k); arm(p.L, OPEN, k); aimR([1, 0.12, 0.2], k); both(AIM, h); aimR([0.1, 0.55, 0.85], h); p.y += 0.2 * k + 0.05 * h; add('Spine', -0.06 * k + 0.18 * h, 0, 0.1 * k); add('Head', -0.06 * k - 0.06 * h); add('LeftUpLeg', 0.1 * k - 0.4 * h); add('LeftLeg', 0.25 * k + 0.4 * h); add('RightUpLeg', -0.55 * k + 0.3 * h); add('RightLeg', 1 * k + 0.2 * h); break;
    }
    case 'treeOfLife': { // Viridis Ulti: melayang mengangkat tongkat, menancapkannya, lalu membuka tangan saat pohon tumbuh
      const u = bump(0.05, 0.5, 1.15, 1.35, t), k = bump(1.25, 1.45, 1.75, 1.95, t), o = bump(1.8, 2, 2.45, 3, t); arm(p.R, UP, u); arm(p.L, UP, u); arm(p.R, FIST, k); arm(p.L, FIST, k); arm(p.R, OPEN, o); arm(p.L, OPEN, o); aimR([0, 1, 0], Math.max(u, k)); aimR([0.25, 1, 0], o); p.y += 0.32 * u - 0.1 * k + 0.16 * o; p.yaw = Math.PI * 2 * ez(0.3, 1.1, t); add('Head', -0.24 * u + 0.14 * k - 0.18 * o); add('Spine', -0.12 * u + 0.3 * k - 0.1 * o); add('LeftUpLeg', 0.12 * u - 0.4 * k); add('LeftLeg', 0.25 * u + 0.5 * k + 0.15 * o); add('RightUpLeg', -0.35 * u + 0.15 * k - 0.2 * o); add('RightLeg', 0.75 * u + 0.4 * k + 0.45 * o); break;
    }
    case 'thunderFang': { // Stryker S1: melesat rendah, menusuk dengan belati kanan lalu kiri
      const w = bump(0, 0.18, 0.26, 0.38, t), x = bump(0.3, 0.42, 0.48, 0.56, t), y = bump(0.48, 0.57, 0.72, 0.98, t); p.dash = 0.9 * bump(0.2, 0.42, 0.74, 1.1, t); both(BACK, w); arm(p.R, AIM, x); arm(p.L, BACK, x); arm(p.L, AIM, y); arm(p.R, BACK, y); p.y -= 0.09 * w + 0.05 * Math.max(x, y); add('Spine', 0.35 * w + 0.28 * Math.max(x, y), 0.55 * x - 0.6 * y); add('Head', -0.2 * Math.max(w, x, y), -0.4 * x + 0.4 * y); add('LeftUpLeg', -0.7 * w - 0.75 * x + 0.5 * y); add('LeftLeg', 0.8 * w + 0.6 * x + 0.2 * y); add('RightUpLeg', 0.3 * w + 0.55 * x - 0.75 * y); add('RightLeg', 0.5 * w + 0.2 * x + 0.65 * y); break;
    }
    case 'serpentBind': { // Stryker S2: kedua belati menari melepas ular petir, lalu ditarik mengunci lilitan
      const c = bump(0, 0.18, 0.5, 0.68, t), h = bump(0.52, 0.68, 0.84, 0.96, t), g = bump(0.88, 1.02, 1.34, 1.66, t), q = t * 13; both({ u: [0.75, 0.1 + 0.35 * Math.sin(q), 0.75], f: [0.35 * Math.cos(q), 0.5 * Math.sin(q), 1] }, c); p.L.f[1] -= 0.7 * Math.sin(q) * c; both(AIM, h); both(BLOCK, g); p.yaw = 0.25 * Math.sin(t * 6.5) * c; add('Spine', 0.05 * c + 0.22 * h - 0.26 * g + 0.02 * Math.sin(t * 60) * g, 0.2 * Math.sin(q * 0.5) * c); add('Head', -0.05 * h + 0.06 * g); add('LeftUpLeg', -0.2 * c - 0.5 * h - 0.25 * g); add('LeftLeg', 0.2 * c + 0.45 * h + 0.35 * g); add('RightUpLeg', 0.15 * c + 0.35 * h - 0.3 * g); add('RightLeg', 0.2 * h + 0.5 * g); p.dash = 0.08 * h - 0.09 * g; p.y -= 0.04 * g; break;
    }
    case 'goldDragon': { // Stryker S3: berlutut menancapkan belati, lalu bangkit berputar melepas naga
      const d = bump(0, 0.28, 0.44, 0.58, t), u = bump(0.44, 0.64, 0.86, 0.98, t), h = bump(0.9, 1.04, 1.3, 1.7, t); both(DOWN, d); both(UP, u); arm(p.R, AIM, h); arm(p.L, OPEN, h); p.yaw = Math.PI * 2 * ez(0.44, 0.88, t); p.y += -0.14 * d + 0.3 * u + 0.02 * h; add('Spine', 0.5 * d - 0.16 * u + 0.14 * h, 0.3 * h); add('Head', -0.2 * d - 0.16 * u, -0.25 * h); add('LeftUpLeg', -0.95 * d + 0.1 * u - 0.45 * h); add('LeftLeg', 1.05 * d + 0.25 * u + 0.4 * h); add('RightUpLeg', 0.1 * d - 0.35 * u + 0.32 * h); add('RightLeg', 0.95 * d + 0.8 * u + 0.15 * h); break;
    }
    case 'thunderNova': { // Stryker Ulti: melompat tinggi, menyilangkan belati mengumpulkan petir, lalu menghunjam lawan seperti kilat
      const c = bump(0, 0.2, 0.28, 0.42, t), u = bump(0.3, 0.6, 1.62, 1.78, t), k = bump(0.55, 0.8, 1.2, 1.4, t), v = bump(1.2, 1.42, 1.68, 1.8, t), h = bump(1.76, 1.88, 2.22, 2.5, t); both(BACK, c); both(BLOCK, k); both(UP, v); both(DOWN, h); p.y += -0.12 * c + 0.62 * u - 0.1 * h + 0.3 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 2.28) / 0.5))); p.dash = 0.86 * bump(1.68, 1.86, 2.26, 2.8, t); p.yaw = Math.PI * 2 * ez(0.3, 0.8, t); const z = Math.sin(t * 55) * 0.015 * u;
      add('Spine', 0.35 * c + 0.1 * k - 0.24 * v + 0.55 * h + z); add('Head', -0.2 * c - 0.18 * v - 0.2 * h); add('LeftUpLeg', -0.8 * c - 0.5 * k + 0.2 * v - 0.85 * h); add('LeftLeg', 1.2 * c + 0.9 * k + 0.4 * v + 0.9 * h); add('RightUpLeg', -0.6 * c - 0.15 * k + 0.05 * v + 0.35 * h); add('RightLeg', 1.1 * c + 0.7 * k + 0.7 * v + 0.6 * h); break;
    }
    case 'phoenixCall': { // Feniks S1: menunduk mengumpulkan api, lalu mengibaskan tangan ke atas-depan melepas burung api
      const w = bump(0, 0.28, 0.42, 0.56, t), h = bump(0.46, 0.64, 0.9, 1.22, t); both(BACK, w); arm(p.R, AIM, h); arm(p.L, UP, h); p.ring = Math.PI * 2 * ez(0.1, 1.1, t); p.y += -0.09 * w + 0.12 * h; p.dash = 0.08 * h; add('Spine', 0.32 * w - 0.1 * h, 0.35 * h); add('Head', -0.2 * w - 0.06 * h, -0.2 * h); add('LeftUpLeg', -0.55 * w - 0.15 * h); add('LeftLeg', 0.85 * w + 0.2 * h); add('RightUpLeg', -0.35 * w + 0.25 * h); add('RightLeg', 0.75 * w + 0.45 * h); break;
    }
    case 'rebirth': { // Feniks S2: meringkuk seperti telur api, lalu lahir kembali dengan tangan terbentang
      const c = bump(0, 0.26, 0.48, 0.64, t), o = bump(0.5, 0.72, 1.12, 1.48, t); both(BLOCK, c); both(UP, o); p.ring = Math.PI * 2 * ez(0.3, 1.2, t); p.y += -0.16 * c + 0.28 * o; add('Spine', 0.5 * c - 0.2 * o); add('Head', 0.3 * c - 0.22 * o); add('LeftUpLeg', -1.1 * c + 0.1 * o); add('RightUpLeg', -1.1 * c - 0.3 * o); add('LeftLeg', 1.5 * c + 0.25 * o); add('RightLeg', 1.5 * c + 0.7 * o); break;
    }
    case 'ringDance': { // Feniks S3: berputar maju dengan kedua cincin, menebas silang, lalu melompat mundur sambil berputar
      const w = bump(0, 0.22, 0.34, 0.5, t), k = bump(0.34, 0.5, 0.84, 0.94, t), h = bump(0.84, 0.96, 1.12, 1.32, t), r = bump(1.14, 1.3, 1.42, 1.72, t); p.yaw = -0.6 * w + Math.PI * 4 * ez(0.34, 0.9, t); both(BACK, w); both(OPEN, k); both(BLOCK, h); both(UP, r); p.ring = Math.PI * 6 * ez(0.2, 1.1, t); p.dash = 0.9 * bump(0.36, 0.84, 1.12, 1.56, t); p.y += -0.07 * w + 0.16 * k + 0.34 * r; p.yaw += Math.PI * 2 * ez(1.14, 1.56, t);
      add('Spine', 0.2 * w + 0.3 * h, 0, 0.14 * k); add('LeftUpLeg', -0.4 * w - 0.3 * k - 0.65 * h - 0.7 * r); add('LeftLeg', 0.55 * w + 0.5 * k + 0.5 * h + 1.1 * r); add('RightUpLeg', 0.2 * w + 0.3 * k + 0.45 * h - 0.7 * r); add('RightLeg', 0.4 * w + 0.4 * k + 0.2 * h + 1.1 * r); break;
    }
    case 'supernova': { // Feniks Ulti: terbang, membentuk matahari di atas kepala, lalu menjatuhkannya
      const c = bump(0, 0.28, 0.42, 0.62, t), u = bump(0.4, 0.8, 1.56, 1.74, t), h = bump(1.66, 1.86, 2.32, 2.88, t), f = Math.sin(t * 11) * u; both(BLOCK, c); both(UP, u); p.L.u[1] += 0.18 * f; p.R.u[1] += 0.18 * f; both(DOWN, h); p.ring = Math.PI * 8 * ez(0.4, 2, t); p.y += -0.1 * c + 0.36 * u + 0.03 * f + 0.08 * h; add('Head', 0.15 * c - 0.26 * u + 0.05 * h); add('Spine', 0.25 * c - 0.18 * u + 0.38 * h); add('LeftUpLeg', -0.6 * c + 0.2 * u - 0.5 * h); add('LeftLeg', 0.9 * c + 0.35 * u + 0.5 * h); add('RightUpLeg', -0.5 * c - 0.28 * u + 0.35 * h); add('RightLeg', 0.85 * c + 0.75 * u + 0.35 * h); break;
    }
    case 'pearlShot': { // Thalassian S1: trisula diangkat memanggil kerang, lalu ditusukkan ke depan
      const w = bump(0, 0.26, 0.44, 0.58, t), h = bump(0.48, 0.63, 0.84, 1.16, t); arm(p.L, UP, w); arm(p.R, AIM, w); arm(p.L, AIM, h); arm(p.R, BACK, h); aim([0.1, 1, 0], w); aim([0, 0.12, 1], h); p.yaw = -0.25 * w - 0.3 * h; add('Spine', -0.12 * w + 0.16 * h, 0.2 * w - 0.25 * h); add('Head', -0.08 * w, 0.2 * h); add('RightUpLeg', -0.3 * w - 0.5 * h); add('RightLeg', 0.4 * w + 0.45 * h); add('LeftUpLeg', 0.1 * w + 0.38 * h); add('LeftLeg', 0.15 * h); p.dash = 0.1 * h; break;
    }
    case 'blessing': { // Thalassian S2: trisula diangkat, lalu ditancapkan sambil mengangkat tangan kanan
      const u = bump(0, 0.22, 0.4, 0.56, t), k = bump(0.44, 0.6, 1.04, 1.38, t); arm(p.L, UP, u); arm(p.R, FIST, u); arm(p.L, FIST, k); arm(p.R, UP, k); aim([0, 1, 0.05], Math.max(u, k)); p.y += 0.14 * u - 0.03 * k; add('Head', -0.1 * u - 0.12 * k); add('Spine', -0.1 * u - 0.04 * k); add('LeftLeg', 0.5 * u + 0.15 * k); add('LeftUpLeg', -0.25 * u - 0.1 * k); add('RightUpLeg', -0.15 * k); add('RightLeg', 0.2 * k); break;
    }
    case 'tidalRush': { // Thalassian S3: kuda-kuda tombak, menerjang bersama ombak menembus lawan, lalu kembali
      const w = bump(0, 0.3, 0.5, 0.62, t), h = bump(0.52, 0.7, 1.02, 1.22, t), r = bump(1.1, 1.24, 1.36, 1.62, t); arm(p.L, BACK, w); arm(p.R, AIM, w); arm(p.L, AIM, h); arm(p.R, BACK, h); aim([0, 0.05, 1], Math.max(w, h)); p.dash = -0.12 * w + 0.98 * bump(0.56, 0.86, 1.04, 1.5, t); p.y += -0.08 * w + 0.2 * h + 0.24 * r; p.yaw = -Math.PI * 2 * ez(1.06, 1.5, t); arm(p.L, UP, r); arm(p.R, OPEN, r);
      add('Spine', 0.22 * w + 0.42 * h - 0.1 * r, 0.25 * w); add('Head', -0.1 * w - 0.3 * h); add('RightUpLeg', -0.65 * w - 0.5 * h - 0.4 * r); add('RightLeg', 0.75 * w + 0.5 * h + 0.8 * r); add('LeftUpLeg', 0.3 * w + 0.65 * h); add('LeftLeg', 0.35 * w + 0.35 * h + 0.4 * r); break;
    }
    case 'maelstrom': { // Thalassian Ulti: melayang memutar trisula di atas kepala, lalu menghunjamkannya ke lantai
      const u = bump(0.05, 0.45, 1.5, 1.72, t), h = bump(1.68, 1.9, 2.35, 2.9, t), g = ez(0.35, 1.6, t) * Math.PI * 6; arm(p.L, UP, u); arm(p.R, OPEN, u); both(DOWN, h); aim([Math.cos(g), 0.25, Math.sin(g)], u); aim([0, -1, 0.3], h); p.y += 0.34 * u + 0.02 * h; p.yaw = Math.PI * 2 * ez(0.6, 1.6, t); add('Head', -0.2 * u - 0.1 * h); add('Spine', -0.12 * u + 0.36 * h); add('LeftUpLeg', 0.12 * u - 0.55 * h); add('LeftLeg', 0.3 * u + 0.6 * h); add('RightUpLeg', -0.3 * u + 0.35 * h); add('RightLeg', 0.65 * u + 0.35 * h); break;
    }
    case 'iceLance': { // Aurora S1: tombak es tumbuh di atas tangan kanan, lalu dilempar
      const w = bump(0, 0.28, 0.44, 0.58, t), h = bump(0.48, 0.62, 0.82, 1.12, t); arm(p.R, UP, w); arm(p.L, AIM, w); arm(p.R, AIM, h); arm(p.L, BACK, h); p.yaw = -0.4 * w + 0.15 * h; add('Spine', -0.14 * w + 0.16 * h, -0.25 * w + 0.35 * h); add('Head', -0.06 * w, 0.2 * w - 0.1 * h); add('LeftUpLeg', -0.35 * w - 0.45 * h); add('LeftLeg', 0.45 * w + 0.4 * h); add('RightUpLeg', 0.12 * w + 0.35 * h); p.y += 0.06 * w; p.dash = 0.06 * h; break;
    }
    case 'frostGuard': { // Aurora S2: tangan diangkat, lalu menekan ke bawah membangun dinding es
      const u = bump(0, 0.24, 0.4, 0.56, t), k = bump(0.44, 0.62, 1.02, 1.34, t); both(UP, u); both(BLOCK, k); p.y += 0.12 * u - 0.02 * k; add('Head', -0.14 * u + 0.08 * k); add('Spine', -0.12 * u + 0.08 * k); add('RightUpLeg', -0.25 * u); add('RightLeg', 0.55 * u + 0.15 * k); add('LeftUpLeg', -0.18 * k); add('LeftLeg', 0.3 * k); break;
    }
    case 'iceTempest': { // Aurora S3: melayang, satu putaran anggun, lalu menyapu badai ke depan
      const u = bump(0.04, 0.3, 0.68, 0.9, t), h = bump(0.76, 0.94, 1.22, 1.6, t); p.yaw = -Math.PI * 2 * ez(0.1, 0.84, t); arm(p.R, UP, u); arm(p.L, OPEN, u); arm(p.R, OPEN, h); arm(p.L, AIM, h); p.y += 0.26 * u + 0.06 * h; add('Spine', -0.06 * u + 0.14 * h, 0.3 * h); add('Head', -0.12 * u, -0.2 * h); add('LeftUpLeg', 0.1 * u - 0.25 * h); add('RightUpLeg', -0.4 * u + 0.25 * h); add('RightLeg', 0.85 * u + 0.2 * h); add('LeftLeg', 0.2 * u + 0.25 * h); break;
    }
    case 'absoluteZero': { // Aurora Ulti: naik tinggi, menahan dingin di dada, lalu menjatuhkan gletser
      const c = bump(0.05, 0.4, 0.75, 1.05, t), u = bump(0.8, 1.15, 1.6, 1.78, t), h = bump(1.68, 1.87, 2.3, 2.85, t); both(BLOCK, c); both(UP, u); both(DOWN, h); p.y += 0.12 * c + 0.3 * u + 0.04 * h; p.yaw = Math.PI * 2 * ez(0.55, 1.25, t); add('Head', 0.18 * c - 0.24 * u - 0.12 * h); add('Spine', 0.1 * c - 0.16 * u + 0.34 * h); add('LeftUpLeg', 0.15 * u - 0.5 * h); add('LeftLeg', 0.25 * u + 0.5 * h); add('RightUpLeg', -0.3 * u + 0.3 * h); add('RightLeg', 0.7 * u + 0.3 * h); break;
    }
    case 'voidBolt': { // Noctis S1: menarik kegelapan di sisi pinggang, lalu mendorong satu telapak
      const w = bump(0, 0.24, 0.4, 0.52, t), h = bump(0.42, 0.56, 0.78, 1.08, t); arm(p.R, BACK, w); arm(p.L, BLOCK, w); arm(p.R, AIM, h); arm(p.L, BACK, h); add('Spine', 0.16 * w + 0.14 * h, -0.6 * w + 0.55 * h); add('Head', 0, 0.45 * w - 0.35 * h); add('LeftUpLeg', -0.45 * w - 0.6 * h); add('LeftLeg', 0.6 * w + 0.55 * h); add('RightUpLeg', 0.2 * w + 0.45 * h); add('RightLeg', 0.4 * w + 0.15 * h); p.y -= 0.05 * w + 0.03 * h; p.dash = 0.12 * h; break;
    }
    case 'abyssWall': { // Noctis S2: jubah diayun setengah putaran, lalu satu tangan menahan ke depan
      const o = bump(0, 0.2, 0.4, 0.58, t), k = bump(0.42, 0.62, 1.02, 1.34, t); p.yaw = Math.PI * 2 * ez(0.08, 0.58, t); arm(p.R, OPEN, o); arm(p.L, BLOCK, o); arm(p.L, AIM, k); arm(p.R, FIST, k); add('Spine', 0.1 * k, 0.3 * k); add('Head', 0, -0.25 * k); add('LeftUpLeg', -0.45 * k); add('LeftLeg', 0.5 * k); add('RightUpLeg', 0.32 * k); add('RightLeg', 0.3 * k); p.y -= 0.05 * k; break;
    }
    case 'reaper': { // Noctis S3: tenggelam ke bayangan, muncul di depan menebas dua kali, lalu menebas dari belakang
      const s0 = bump(0.04, 0.2, 0.3, 0.42, t), s1 = bump(0.7, 0.78, 0.82, 0.92, t), s2 = bump(1.2, 1.32, 1.36, 1.5, t), front = t > 0.25 && t < 0.8, back = t >= 0.8 && t < 1.34, x = bump(0.4, 0.48, 0.52, 0.6, t), y = bump(0.54, 0.62, 0.68, 0.76, t), z = bump(0.88, 0.98, 1.12, 1.26, t);
      p.y -= 1.15 * Math.max(s0, s1, s2); p.dash = front ? 0.86 : back ? 1.72 : 0; p.yaw = back ? Math.PI : 0; arm(p.R, UP, bump(0.3, 0.38, 0.42, 0.5, t)); arm(p.R, DOWN, x); arm(p.L, OPEN, x); arm(p.L, DOWN, y); arm(p.R, OPEN, y); both(UP, bump(0.82, 0.88, 0.9, 0.98, t)); both(DOWN, z);
      add('Spine', 0.25 * Math.max(x, y) + 0.4 * z, 0.6 * x - 0.6 * y); add('LeftUpLeg', -0.5 * Math.max(x, z)); add('LeftLeg', 0.45 * Math.max(x, z)); add('RightUpLeg', 0.4 * Math.max(x, z) - 0.6 * y); add('RightLeg', 0.4 * y + 0.2 * z); break;
    }
    case 'eternalAbyss': { // Noctis Ulti: melayang membuka jurang, menarik musuh dengan kepalan, lalu meledakkannya
      const u = bump(0.05, 0.5, 1.05, 1.3, t), g = bump(1.1, 1.35, 1.72, 1.86, t), h = bump(1.78, 1.94, 2.35, 2.85, t), z = Math.sin(t * 52) * 0.014 * g; both(OPEN, u); arm(p.R, FIST, g); arm(p.L, BACK, g); both(AIM, h); p.y += 0.3 * u + 0.2 * g + 0.08 * h; add('Head', -0.14 * u + 0.1 * g); add('Spine', -0.1 * u - 0.12 * g + 0.26 * h + z, -0.35 * g); add('LeftUpLeg', 0.12 * u - 0.2 * g - 0.4 * h); add('LeftLeg', 0.3 * u + 0.5 * g + 0.4 * h); add('RightUpLeg', -0.2 * u + 0.35 * h); add('RightLeg', 0.55 * u + 0.4 * g + 0.2 * h); break;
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
    // ---- hero generasi 3 ----
    case 'orbit': { // Astrion S1: tangan memutar mengumpulkan bintang, lalu menjentik ke depan
      const w = bump(0, 0.22, 0.4, 0.55, t), h = bump(0.42, 0.58, 0.8, 1.1, t); arm(p.R, OPEN, w); arm(p.L, BLOCK, w); p.R.f[1] += 0.5 * Math.sin(t * 14) * w; p.R.f[2] += 0.5 * Math.cos(t * 14) * w; arm(p.R, AIM, h); arm(p.L, BACK, h); add('Spine', 0.02, -0.25 * w + 0.35 * h); p.y += 0.06 * Math.max(w, h); add('RightLeg', 0.3 * Math.max(w, h)); break;
    }
    case 'trace': { // Astrion S2: menggambar rasi bintang di udara dengan satu tangan
      const k = bump(0, 0.18, 0.82, 0.96, t), h = bump(0.86, 1, 1.2, 1.55, t), q = Math.min(1, Math.max(0, (t - 0.15) / 0.65)) * 4, z = Math.floor(q) % 2 ? 1 - (q % 1) : q % 1; arm(p.R, AIM, k); p.R.u[0] += (z - 0.4) * 1 * k; p.R.f[1] += (0.75 - q * 0.36) * k; arm(p.L, BACK, k); both(OPEN, h); p.y += 0.05 * k; add('Spine', -0.06 * h, (z - 0.5) * -0.3 * k); add('Head', 0, (z - 0.5) * -0.25 * k); break;
    }
    case 'galaxy': { // Astrion Ulti: melayang tegak, kedua tangan memutar galaksi, lalu menariknya jatuh
      const u = bump(0, 0.6, 1.45, 1.7, t), h = bump(1.6, 1.84, 2.2, 2.7, t); p.y += 0.34 * u + 0.05 * h; both(UP, u); const a = t * 4; p.L.f[0] += 0.4 * Math.cos(a) * u; p.R.f[0] -= 0.4 * Math.cos(a) * u; p.L.f[2] += 0.5 * Math.sin(a) * u; p.R.f[2] -= 0.5 * Math.sin(a) * u; both(DOWN, h); p.yaw = 0.5 * Math.sin(t * 2) * u; add('Head', -0.16 * u + 0.05 * h); add('Spine', -0.1 * u + 0.25 * h); add('LeftUpLeg', 0.12 * u); add('RightUpLeg', -0.3 * u); add('RightLeg', 0.6 * u); add('LeftLeg', 0.2 * u); break;
    }
    case 'bow': { // Sylvara S1: berdiri menyamping, menarik busur, lalu melepas
      const k = bump(0, 0.22, 0.72, 1.1, t), d = bump(0.15, 0.5, 0.6, 0.66, t), r = bump(0.6, 0.66, 0.75, 0.95, t); arm(p.L, AIM, k); arm(p.R, { u: [0.9, 0.05, -0.1], f: [-0.75, 0.1, 0.65] }, d); arm(p.R, OPEN, r); add('Spine', 0, -0.6 * k); add('Head', 0, 0.5 * k); add('LeftUpLeg', -0.3 * k); add('RightUpLeg', 0.3 * k); p.dash = -0.04 * r; break;
    }
    case 'bloom': { // Sylvara S2: berlutut menyentuh tanah dengan lembut, lalu mengangkat bunga
      const d = bump(0, 0.35, 0.58, 0.8, t), u = bump(0.62, 0.86, 1.1, 1.45, t); both(DOWN, d); both(UP, u); add('Spine', 0.45 * d - 0.14 * u); add('Head', -0.1 * d - 0.12 * u); add('LeftUpLeg', -0.9 * d); add('LeftLeg', 0.95 * d); add('RightUpLeg', 0.1 * d); add('RightLeg', 0.9 * d + 0.2 * u); p.y += -0.11 * d + 0.08 * u; break;
    }
    case 'worldTree': { // Sylvara Ulti: tangan menengadah naik perlahan sambil berayun, lalu terbuka lebar
      const c = bump(0, 0.35, 0.5, 0.9, t), u = bump(0.5, 1.4, 1.6, 1.75, t), h = bump(1.6, 1.8, 2.2, 2.7, t); both(BLOCK, c); both(UP, u); both(OPEN, h); p.y += 0.12 * c + 0.26 * u + 0.12 * h; add('Spine', 0.12 * c - 0.12 * u - 0.08 * h, 0, 0.09 * Math.sin(t * 3.4) * u); add('Head', 0.12 * c - 0.18 * u); add('LeftLeg', 0.35 * u); add('RightLeg', 0.5 * u); add('RightUpLeg', -0.2 * u); break;
    }
    case 'lance': { // Frostbane S1: kuda-kuda lalu menusuk lurus dengan bahu di depan
      const w = bump(0, 0.24, 0.32, 0.44, t), h = bump(0.34, 0.48, 0.7, 1.02, t); p.dash = 0.72 * bump(0.24, 0.48, 0.72, 1.04, t); arm(p.R, BACK, w); arm(p.L, BLOCK, w); arm(p.R, AIM, h); arm(p.L, BACK, h); add('Spine', 0.12 * w + 0.24 * h, -0.55 * w + 0.6 * h); add('LeftUpLeg', -0.35 * w - 0.75 * h); add('LeftLeg', 0.5 * w + 0.7 * h); add('RightUpLeg', 0.1 * w + 0.55 * h); add('RightLeg', 0.3 * w + 0.15 * h); p.y -= 0.05 * h; break;
    }
    case 'cleave': { // Frostbane S2: mengayun senjata berat dari belakang kepala ke tanah
      const u = bump(0, 0.4, 0.52, 0.68, t), d = bump(0.56, 0.72, 1, 1.35, t); both(UP, u); both(DOWN, d); add('Spine', -0.3 * u + 0.6 * d, 0.2 * u); add('Head', -0.05 * u - 0.28 * d); add('LeftUpLeg', -0.55 * u - 0.6 * d); add('LeftLeg', 0.6 * u + 0.6 * d); add('RightUpLeg', 0.35 * d); add('RightLeg', 0.35 * d); p.y -= 0.06 * d; p.dash = 0.12 * d; break;
    }
    case 'kingSlam': { // Frostbane Ulti: mengangkat pedang raja, diam, lalu menancapkannya sambil berlutut
      const u = bump(0.1, 0.6, 1.45, 1.66, t), d = bump(1.55, 1.75, 2.25, 2.65, t), z = Math.sin(t * 55) * 0.012 * u; both({ u: [0.75, 0.25, 0.55], f: [0.1, 0.95, 0.35] }, u); both(DOWN, d); add('Spine', -0.18 * u + 0.45 * d + z); add('Head', -0.1 * u - 0.15 * d); add('LeftUpLeg', -0.95 * d); add('LeftLeg', 0.95 * d); add('RightUpLeg', 0.15 * d); add('RightLeg', 0.95 * d); p.y += 0.05 * u - 0.12 * d; break;
    }
    case 'combo': { // Thunderion S1: pukulan kiri, langsung disusul kanan
      const a = bump(0.12, 0.26, 0.34, 0.46, t), h = bump(0.38, 0.5, 0.74, 1.08, t); p.dash = bump(0.06, 0.28, 0.78, 1.12, t); arm(p.R, FIST, a); arm(p.L, FIST, h); arm(p.L, AIM, a); arm(p.R, AIM, h); add('Spine', 0.14 * a + 0.2 * h, -0.5 * a + 0.55 * h); add('LeftUpLeg', -0.45 * Math.max(a, h)); add('LeftLeg', 0.4 * Math.max(a, h)); add('RightUpLeg', 0.4 * Math.max(a, h)); break;
    }
    case 'leap': { // Thunderion S2: melompat tinggi ke arah lawan lalu menghantam tanah
      const c = bump(0, 0.18, 0.22, 0.34, t), j = Math.min(1, Math.max(0, (t - 0.24) / 0.58)), u = bump(0.22, 0.42, 0.6, 0.78, t), d = bump(0.74, 0.86, 1.08, 1.4, t); p.dash = 0.86 * bump(0.24, 0.82, 1.1, 1.52, t); p.y += 0.72 * Math.sin(Math.PI * j) - 0.06 * c - 0.09 * d + 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 1.1) / 0.42)));
      both(BACK, c); both(UP, u); both(DOWN, d); add('Spine', 0.3 * c - 0.25 * u + 0.5 * d); add('Head', -0.2 * d); add('LeftUpLeg', -0.5 * c - 0.9 * u - 0.7 * d); add('RightUpLeg', -0.5 * c - 0.6 * u - 0.5 * d); add('LeftLeg', 0.9 * c + 1.2 * u + 0.9 * d); add('RightLeg', 0.9 * c + 1 * u + 0.8 * d); break;
    }
    case 'godHand': { // Thunderion Ulti: satu tangan menggenggam langit, berputar ambil ancang-ancang, lalu melempar
      const u = bump(0, 0.45, 1.35, 1.6, t), w = bump(1.3, 1.55, 1.68, 1.82, t), h = bump(1.68, 1.86, 2.2, 2.7, t), z = Math.sin(t * 60) * 0.03 * u; arm(p.R, UP, u); arm(p.L, FIST, u); p.R.f[1] += z * 2; arm(p.R, BACK, w); arm(p.L, AIM, w); arm(p.R, AIM, h); arm(p.L, BACK, h); add('Spine', -0.16 * u + z - 0.1 * w + 0.34 * h, 0.2 * u - 0.7 * w + 0.6 * h); add('Head', -0.2 * u); add('LeftUpLeg', -0.3 * w - 0.6 * h); add('LeftLeg', 0.35 * w + 0.55 * h); add('RightUpLeg', 0.5 * h); p.y += 0.03 * u + 0.16 * w; break;
    }
    case 'blitz': { // Pyrax S1: melesat rendah menembus lawan, lalu berputar kembali
      const h = bump(0.18, 0.36, 0.62, 0.9, t); p.dash = 1.22 * bump(0.16, 0.5, 0.64, 1.02, t); both(BACK, h); arm(p.R, OPEN, bump(0.4, 0.5, 0.6, 0.8, t)); p.yaw = -Math.PI * 2 * ez(0.58, 0.9, t); add('Spine', 0.55 * h); add('Head', -0.35 * h); add('LeftUpLeg', -0.8 * h); add('LeftLeg', 0.6 * h); add('RightUpLeg', 0.75 * h); add('RightLeg', 0.5 * h); p.y -= 0.05 * h; break;
    }
    case 'spinKick': { // Pyrax S2: lompat berputar, tendangan melingkar
      const j = Math.min(1, Math.max(0, (t - 0.18) / 0.8)), h = bump(0.4, 0.62, 0.86, 1.1, t); p.dash = 0.8 * bump(0.12, 0.6, 0.86, 1.3, t); p.y += 0.34 * Math.sin(Math.PI * j); p.yaw = Math.PI * 4 * ez(0.2, 0.98, t); both(OPEN, bump(0.1, 0.35, 0.95, 1.3, t)); add('Spine', -0.2 * h, 0, 0.15 * h); add('RightUpLeg', -1.35 * h); add('LeftUpLeg', 0.2 * h); add('LeftLeg', 0.6 * h); break;
    }
    case 'phoenix': { // Pyrax Ulti: mengepakkan lengan seperti sayap, naik tinggi, lalu menukik menabrak
      const u = bump(0.1, 0.7, 1.4, 1.65, t), h = bump(1.5, 1.8, 2.1, 2.65, t), f = Math.sin(t * 13) * u; p.y += 0.5 * u + 0.04 * f; both(OPEN, u); p.L.u[1] += 0.5 * f; p.R.u[1] += 0.5 * f; p.L.f[1] += 0.7 * f; p.R.f[1] += 0.7 * f; both(BACK, h); p.dash = h; add('Spine', -0.1 * u + 0.6 * h); add('Head', -0.1 * u - 0.4 * h); add('LeftUpLeg', 0.2 * u + 0.35 * h); add('RightUpLeg', 0.1 * u + 0.5 * h); add('LeftLeg', 0.3 * u + 0.3 * h); add('RightLeg', 0.5 * u + 0.2 * h); break;
    }
    case 'blink': { // Nyxar S1: lenyap ke lantai, muncul di belakang lawan, lalu mencakar
      const s0 = bump(0.02, 0.16, 0.26, 0.4, t), s1 = bump(0.76, 0.86, 0.9, 1.02, t), back = t > 0.21 && t < 0.88 ? 1 : 0, h = bump(0.42, 0.55, 0.7, 0.84, t); p.y -= 1.15 * Math.max(s0, s1); p.dash = back * 1.75; p.yaw = back * Math.PI; arm(p.R, UP, bump(0.28, 0.4, 0.44, 0.54, t)); arm(p.R, DOWN, h); arm(p.L, BACK, h); add('Spine', 0.35 * h, 0.4 * h); add('LeftUpLeg', -0.4 * h); add('RightUpLeg', 0.35 * h); break;
    }
    case 'chains': { // Nyxar S2: melempar rantai dari dua tangan, lalu menyentaknya mundur
      const h = bump(0.05, 0.32, 0.62, 0.74, t), y = bump(0.66, 0.82, 1.08, 1.45, t), z = Math.sin(t * 40) * 0.02 * y; both(AIM, h); both(BACK, y); add('Spine', 0.16 * h - 0.32 * y + z); add('Head', 0.1 * y); add('LeftUpLeg', -0.3 * h - 0.5 * y); add('LeftLeg', 0.25 * h + 0.2 * y); add('RightUpLeg', 0.3 * h - 0.2 * y); add('RightLeg', 0.6 * y); p.dash = -0.09 * y; break;
    }
    case 'eclipse': { // Nyxar Ulti: menutup wajah saat gerhana, lalu menebas dari segala arah
      const c = bump(0, 0.4, 0.9, 1.1, t), m = Math.min(1, Math.max(0, (t - 1) / 0.75)), on = t > 1 && t < 1.75 ? 1 : 0, i = Math.floor(m * 6), h = bump(1.68, 1.82, 2.15, 2.65, t); both(BLOCK, c); p.y += 0.2 * c - (on ? 1.15 * Math.max(0, Math.cos((m * 6 % 1) * 6.283)) ** 3 : 0); if (on) { p.dash = i % 2 ? 1.7 : 0.75; p.yaw = i % 2 ? Math.PI : 0; arm(i % 2 ? p.L : p.R, OPEN, 1); arm(i % 2 ? p.R : p.L, DOWN, 1); add('Spine', 0.3, i % 2 ? 0.5 : -0.5); } both(OPEN, h); p.dash += 0.6 * h; add('Spine', 0.1 * c - 0.1 * h); add('Head', 0.15 * c - 0.1 * h); add('LeftUpLeg', -0.3 * h); add('RightUpLeg', 0.25 * h - 0.2 * c); add('RightLeg', 0.45 * c); break;
    }
    case 'swing': { // Aurelion S1: ayunan pedang besar mendatar dengan dua tangan
      const w = bump(0, 0.28, 0.38, 0.52, t), h = bump(0.4, 0.56, 0.78, 1.12, t); p.dash = 0.5 * bump(0.2, 0.52, 0.78, 1.14, t); arm(p.R, OPEN, w); arm(p.L, { u: [-0.1, -0.1, 1], f: [-0.9, 0.1, 0.4] }, w); arm(p.L, OPEN, h); arm(p.R, { u: [-0.1, -0.1, 1], f: [-0.9, 0.1, 0.4] }, h); add('Spine', 0.08, -0.85 * w + 0.85 * h); add('Head', 0, 0.5 * w - 0.4 * h); add('LeftUpLeg', -0.4 * h); add('LeftLeg', 0.35 * h); add('RightUpLeg', 0.35 * h); break;
    }
    case 'command': { // Aurelion S2: satu tangan di pinggang, telapak kanan memberi titah
      const u = bump(0, 0.35, 0.5, 0.66, t), h = bump(0.54, 0.7, 1.05, 1.4, t); arm(p.L, FIST, Math.max(u, h)); arm(p.R, UP, u); arm(p.R, AIM, h); add('Spine', -0.14 * u + 0.1 * h, 0.25 * h); add('Head', -0.14 * u + 0.04 * h); add('LeftUpLeg', -0.55 * h); add('LeftLeg', 0.45 * h); add('RightUpLeg', 0.15 * h); p.y += 0.02 * u; break;
    }
    case 'coronate': { // Aurelion Ulti: menengadah menerima mahkota, lalu menurunkannya ke lawan
      const u = bump(0, 0.55, 1.4, 1.62, t), h = bump(1.55, 1.8, 2.2, 2.7, t); both({ u: [0.95, 0.15, 0.35], f: [0.45, 0.95, 0.35] }, u); both(DOWN, h); p.y += 0.16 * u; add('Spine', -0.2 * u + 0.32 * h); add('Head', -0.24 * u - 0.1 * h); add('LeftUpLeg', 0.06 * u - 0.35 * h); add('LeftLeg', 0.15 * u + 0.4 * h); add('RightUpLeg', -0.12 * u + 0.2 * h); add('RightLeg', 0.3 * u); break;
    }
    case 'kiss': { // Pinkara S1: ciuman jauh yang berubah jadi hati
      const w = bump(0, 0.24, 0.42, 0.56, t), h = bump(0.46, 0.62, 0.84, 1.15, t); arm(p.R, { u: [0.7, -0.35, 0.7], f: [-0.35, 0.75, 0.65] }, w); arm(p.L, BACK, Math.max(w, h)); arm(p.R, AIM, h); p.R.f[1] += 0.25 * h; add('Spine', 0.02 * w + 0.1 * h, -0.15 * w + 0.3 * h, 0.1 * w); add('Head', 0.06 * w, 0, 0.14 * w - 0.08 * h); add('LeftLeg', 0.75 * h); add('RightUpLeg', -0.08 * h); break;
    }
    case 'waltz': { // Pinkara S2: tiga putaran balet dengan satu kaki terangkat, lalu menunjuk
      const u = bump(0.05, 0.3, 0.8, 0.98, t), h = bump(0.84, 1, 1.25, 1.65, t); p.yaw = Math.PI * 6 * ez(0.1, 0.94, t); both(OPEN, u); p.L.f[1] += 0.35 * u; p.R.f[1] += 0.35 * u; p.y += 0.12 * u; add('RightUpLeg', -0.55 * u); add('RightLeg', 1.25 * u); add('LeftUpLeg', 0.05 * u); arm(p.R, AIM, h); arm(p.L, UP, h); add('Spine', 0.08 * h, 0.25 * h, 0.08 * h); add('LeftLeg', 0.55 * h); break;
    }
    case 'finale': { // Pinkara Ulti: melayang, tangan membentuk hati di atas kepala, lalu merentang
      const u = bump(0, 0.6, 1.42, 1.64, t), h = bump(1.58, 1.8, 2.25, 2.7, t); p.yaw = Math.PI * 4 * ez(0.1, 1.1, t); p.y += 0.3 * u + 0.22 * h; both({ u: [1, 0.42, 0.1], f: [0.35, 1, 0.15] }, u); both(OPEN, h); p.L.f[1] += 0.2 * h; p.R.f[1] += 0.2 * h; add('Spine', -0.06 * u - 0.12 * h, 0, 0.06 * Math.sin(t * 5) * u); add('Head', 0, 0, 0.12 * Math.sin(t * 2.5) * u); add('LeftLeg', 0.35 * u + 0.8 * h); add('RightLeg', 0.55 * u + 0.25 * h); add('RightUpLeg', -0.2 * u); break;
    }
    // ---- hero Epic: Aquaron, Flareon, Solvex, Zephyra, Luxion, Terravox, Cryon ----
    case 'bash': {
      const w = bump(0, 0.2, 0.28, 0.42, t), h = bump(0.32, 0.46, 0.68, 1, t); p.dash = 0.92 * bump(0.16, 0.48, 0.7, 1.04, t); arm(p.L, BLOCK, Math.max(w, h)); arm(p.R, BACK, w); arm(p.R, FIST, h); add('Spine', 0.2 * w + 0.28 * h, 0.35 * w - 0.75 * h); add('Head', 0, 0.4 * h); add('LeftUpLeg', -0.7 * h - 0.3 * w); add('LeftLeg', 0.6 * h + 0.5 * w); add('RightUpLeg', 0.55 * h - 0.3 * w); add('RightLeg', 0.25 * h + 0.5 * w); break;
    }
    case 'vortex': {
      const k = bump(0, 0.25, 0.7, 0.9, t), h = bump(0.76, 0.94, 1.15, 1.55, t), a = t * 11; both(AIM, k); p.L.u[0] += 0.45 * Math.cos(a) * k; p.R.u[0] -= 0.45 * Math.cos(a) * k; p.L.f[1] += 0.55 * Math.sin(a) * k; p.R.f[1] += 0.55 * Math.sin(a) * k; both(DOWN, h); add('Spine', 0.06 * k + 0.32 * h, 0.3 * Math.cos(a) * k); add('LeftUpLeg', -0.3 * k - 0.45 * h); add('RightUpLeg', -0.3 * k - 0.3 * h); add('LeftLeg', 0.5 * k + 0.6 * h); add('RightLeg', 0.5 * k + 0.55 * h); p.y -= 0.05 * Math.max(k, h); break;
    }
    case 'leviathan': {
      const d = bump(0, 0.35, 0.7, 1.05, t), u = bump(0.8, 1.3, 1.55, 1.72, t), h = bump(1.6, 1.82, 2.2, 2.7, t); both(DOWN, d); arm(p.R, UP, u); arm(p.L, OPEN, u); arm(p.R, AIM, h); arm(p.L, BACK, h); add('Spine', 0.5 * d - 0.22 * u + 0.3 * h, -0.4 * u + 0.45 * h); add('Head', -0.15 * d - 0.15 * u); add('LeftUpLeg', -0.95 * d - 0.6 * h); add('LeftLeg', 1 * d + 0.5 * h); add('RightUpLeg', 0.1 * d + 0.45 * h); add('RightLeg', 0.95 * d + 0.25 * h); p.y += -0.13 * d + 0.12 * u; p.dash = 0.1 * h; break;
    }
    case 'iai': {
      const c = bump(0, 0.22, 0.42, 0.52, t), h = bump(0.46, 0.58, 0.84, 1.15, t); p.dash = 1.18 * bump(0.44, 0.58, 0.8, 1.16, t); arm(p.R, { u: [-0.1, -0.6, 0.7], f: [-0.9, -0.2, 0.3] }, c); arm(p.L, FIST, c); arm(p.R, OPEN, h); arm(p.L, BACK, h); add('Spine', 0.42 * c + 0.18 * h, 0.7 * c - 0.7 * h); add('Head', -0.2 * c, -0.45 * c + 0.4 * h); add('LeftUpLeg', -0.85 * Math.max(c, h)); add('LeftLeg', 0.85 * Math.max(c, h)); add('RightUpLeg', 0.45 * Math.max(c, h)); add('RightLeg', 0.45 * c + 0.15 * h); p.y -= 0.08 * Math.max(c, h); break;
    }
    case 'triple': {
      const a = bump(0.2, 0.36, 0.44, 0.56, t), e = bump(0.48, 0.62, 0.72, 0.84, t), h = bump(0.82, 1.02, 1.25, 1.65, t), u = bump(0.7, 0.86, 0.92, 1.02, t); p.dash = 0.5 * bump(0.1, 0.32, 1.25, 1.7, t) + 0.36 * bump(0.75, 1, 1.25, 1.7, t); arm(p.R, OPEN, a); arm(p.L, BACK, a); arm(p.R, BLOCK, e); arm(p.L, OPEN, e); both(UP, u); both(DOWN, h); p.yaw = Math.PI * 2 * ez(0.5, 0.86, t); add('Spine', 0.12 * a + 0.12 * e - 0.15 * u + 0.45 * h, -0.55 * a + 0.55 * e); add('LeftUpLeg', -0.4 * a - 0.75 * h); add('RightUpLeg', -0.35 * e + 0.45 * h); add('LeftLeg', 0.35 * a + 0.7 * h); add('RightLeg', 0.35 * e + 0.3 * h); p.y += 0.14 * u; break;
    }
    case 'stance': {
      const k = bump(0, 0.25, 0.8, 1.1, t); arm(p.R, { u: [0.9, 0.2, 0.3], f: [-0.5, 0.25, 0.85] }, k); arm(p.L, AIM, k); add('Spine', 0.08 * k, -0.6 * k); add('Head', 0, 0.55 * k); add('LeftUpLeg', -0.75 * k); add('LeftLeg', 0.75 * k); add('RightUpLeg', 0.4 * k); add('RightLeg', 0.5 * k); p.y -= 0.07 * k; break;
    }
    case 'dragonCut': {
      const c = bump(0, 0.4, 1.62, 1.78, t), h = bump(1.76, 1.9, 2.35, 2.8, t), z = Math.sin(t * 58) * 0.012 * c; arm(p.R, { u: [-0.1, -0.6, 0.7], f: [-0.9, -0.2, 0.3] }, c); arm(p.L, FIST, c); arm(p.R, UP, h); arm(p.L, BACK, h); p.dash = 1.3 * bump(1.72, 1.88, 2.3, 2.85, t); add('Spine', 0.5 * c - 0.1 * h + z, 0.8 * c - 0.6 * h); add('Head', -0.24 * c, -0.5 * c + 0.2 * h); add('LeftUpLeg', -1 * c - 0.6 * h); add('LeftLeg', 1.05 * c + 0.6 * h); add('RightUpLeg', 0.5 * c + 0.5 * h); add('RightLeg', 0.6 * c + 0.2 * h); p.y -= 0.11 * c + 0.05 * h; break;
    }
    case 'disc': {
      const w = bump(0, 0.2, 0.42, 0.56, t), h = bump(0.46, 0.62, 0.84, 1.15, t); p.yaw = Math.PI * 2 * ez(0.1, 0.55, t); arm(p.R, OPEN, w); arm(p.L, BLOCK, w); arm(p.R, AIM, h); arm(p.L, OPEN, h); add('Spine', 0.12 * h, 0.35 * h, -0.1 * w); add('LeftUpLeg', -0.35 * w - 0.35 * h); add('LeftLeg', 0.6 * w + 0.3 * h); add('RightUpLeg', 0.3 * h); p.y += 0.05 * w; break;
    }
    case 'sunflare': {
      const u = bump(0, 0.35, 0.66, 0.84, t), h = bump(0.72, 0.9, 1.15, 1.5, t), a = t * 9; both(UP, u); p.L.f[2] += 0.4 * Math.sin(a) * u; p.R.f[2] -= 0.4 * Math.sin(a) * u; both(AIM, h); p.L.u[1] += 0.25 * h; p.R.u[1] += 0.25 * h; p.y += 0.1 * u; add('Spine', -0.16 * u + 0.16 * h, 0.2 * Math.sin(a) * u); add('Head', -0.14 * u); add('LeftUpLeg', -0.35 * h); add('LeftLeg', 0.25 * u + 0.3 * h); add('RightUpLeg', 0.3 * h); break;
    }
    case 'dawn': {
      const g = bump(0, 0.3, 0.45, 1.2, t), u = bump(0.45, 1.35, 1.6, 1.76, t), h = bump(1.64, 1.86, 2.25, 2.7, t); both(DOWN, g); both(UP, u); both(OPEN, h); p.L.u[2] += 0.7 * h; p.R.u[2] += 0.7 * h; p.y += 0.36 * u + 0.1 * h; add('Spine', 0.3 * g * (1 - u) - 0.18 * u + 0.22 * h); add('Head', 0.12 * g - 0.3 * u); add('LeftUpLeg', 0.1 * u); add('RightUpLeg', -0.25 * u); add('RightLeg', 0.55 * u); add('LeftLeg', 0.15 * u + 0.3 * h); break;
    }
    case 'feather': {
      const w = bump(0, 0.2, 0.3, 0.44, t), h = bump(0.36, 0.54, 0.72, 1.05, t); p.y += 0.16 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.05) / 0.85))); both(BLOCK, w); both(OPEN, h); p.L.u[2] += 0.5 * h; p.R.u[2] += 0.5 * h; add('Spine', 0.18 * w - 0.08 * h); add('LeftUpLeg', -0.3 * w + 0.25 * h); add('RightUpLeg', -0.55 * w - 0.15 * h); add('RightLeg', 0.9 * w + 0.4 * h); add('LeftLeg', 0.35 * w + 0.5 * h); break;
    }
    case 'cyclone': {
      const k = bump(0.08, 0.35, 1.05, 1.35, t), h = bump(0.92, 1.05, 1.25, 1.65, t); p.yaw = Math.PI * 8 * ez(0.1, 1.2, t); p.y += 0.3 * k; arm(p.L, UP, k); arm(p.R, OPEN, k); both(OPEN, h); add('Spine', 0, 0, 0.14 * k); add('Head', -0.08 * k); add('LeftLeg', 0.85 * k); add('RightUpLeg', 0.12 * k); add('LeftUpLeg', -0.45 * k); break;
    }
    case 'tempest': {
      const u = bump(0.05, 0.5, 1.5, 1.7, t), h = bump(1.6, 1.82, 2.25, 2.7, t), f = Math.sin(t * 10); both({ u: [1, 0.15 + 0.5 * f, -0.1], f: [1, 0.1 + 0.75 * f, 0.05] }, u); both(AIM, h); p.y += (0.26 + 0.05 * Math.sin(t * 10 + 2)) * u + 0.08 * h; p.dash = 0.2 * h; add('Spine', 0.14 * u + 0.42 * h); add('Head', -0.2 * u - 0.25 * h); add('LeftUpLeg', 0.35 * u + 0.3 * h); add('RightUpLeg', 0.2 * u + 0.5 * h); add('LeftLeg', 0.4 * u + 0.4 * h); add('RightLeg', 0.6 * u + 0.2 * h); break;
    }
    case 'javelin': {
      const w = bump(0, 0.24, 0.36, 0.5, t), h = bump(0.4, 0.56, 0.76, 1.1, t); p.dash = 0.22 * bump(0.05, 0.42, 0.78, 1.12, t); p.y += 0.24 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.08) / 0.66))); arm(p.R, { u: [0.9, 0.35, -0.55], f: [0.2, 0.85, 0.25] }, w); arm(p.L, AIM, w); arm(p.R, DOWN, h); arm(p.L, BACK, h); add('Spine', -0.28 * w + 0.38 * h, -0.45 * w + 0.4 * h); add('LeftUpLeg', -0.7 * w - 0.35 * h); add('LeftLeg', 0.5 * w + 0.3 * h); add('RightUpLeg', 0.5 * w + 0.35 * h); add('RightLeg', 0.75 * w + 0.35 * h); break;
    }
    case 'magnet': {
      const u = bump(0, 0.3, 0.6, 0.8, t), h = bump(0.7, 0.9, 1.15, 1.5, t), z = Math.sin(t * 60) * 0.025 * u; both({ u: [1, 0.1, 0.45], f: [0.7, 0.2, 0.9] }, u); both({ u: [0.35, -0.05, 0.95], f: [-0.55, 0.05, 0.85] }, h); p.L.f[1] += z * 4; p.R.f[1] -= z * 4; p.y += 0.12 * u + 0.05 * h; add('Spine', -0.08 * u + 0.14 * h); add('LeftUpLeg', 0.1 * u - 0.2 * h); add('RightUpLeg', -0.25 * u + 0.15 * h); add('RightLeg', 0.6 * u); break;
    }
    case 'rail': {
      const k = bump(0, 0.4, 2.3, 2.75, t), r = bump(1.74, 1.82, 2, 2.5, t), z = Math.sin(t * 72) * 0.012 * bump(0.5, 1.5, 1.72, 1.8, t); arm(p.R, AIM, k); arm(p.L, { u: [0.1, -0.3, 0.95], f: [-0.75, 0.1, 0.65] }, k); p.R.u[1] += 0.35 * r; add('Spine', 0.14 * k - 0.32 * r + z, 0.35 * k); add('Head', -0.06 * k, -0.25 * k); add('LeftUpLeg', -0.95 * k); add('LeftLeg', 1 * k); add('RightUpLeg', 0.2 * k); add('RightLeg', 0.95 * k); p.y -= 0.12 * k; p.dash = -0.16 * r; break;
    }
    case 'boulder': {
      const d = bump(0, 0.22, 0.3, 0.46, t), u = bump(0.32, 0.52, 0.58, 0.72, t), h = bump(0.6, 0.76, 0.98, 1.3, t); both(DOWN, d); both(UP, u); both(AIM, h); p.L.u[1] -= 0.25 * h; p.R.u[1] -= 0.25 * h; add('Spine', 0.55 * d - 0.3 * u + 0.38 * h); add('Head', -0.12 * d); add('LeftUpLeg', -0.7 * d - 0.45 * h); add('RightUpLeg', -0.7 * d + 0.3 * h); add('LeftLeg', 1 * d + 0.15 * u + 0.4 * h); add('RightLeg', 1 * d + 0.15 * u + 0.25 * h); p.y += -0.1 * d + 0.05 * u; p.dash = 0.1 * h; break;
    }
    case 'fistUp': {
      const w = bump(0, 0.3, 0.36, 0.5, t), d = bump(0.38, 0.52, 0.62, 0.78, t), u = bump(0.66, 0.86, 1.1, 1.45, t); arm(p.R, UP, w); arm(p.R, DOWN, d); arm(p.R, { u: [0.8, 0.35, 0.55], f: [0.25, 1, 0.3] }, u); arm(p.L, FIST, Math.max(w, d, u)); add('Spine', -0.12 * w + 0.5 * d - 0.15 * u, -0.3 * w + 0.35 * d - 0.2 * u); add('Head', -0.15 * d - 0.1 * u); add('LeftUpLeg', -0.9 * d - 0.2 * u); add('LeftLeg', 0.95 * d + 0.2 * u); add('RightUpLeg', 0.1 * d + 0.15 * u); add('RightLeg', 0.9 * d); p.y += -0.11 * d + 0.04 * u; break;
    }
    case 'crush': {
      const g = bump(0, 0.3, 0.42, 0.62, t), u = bump(0.5, 1, 1.55, 1.78, t), h = bump(1.66, 1.84, 2.25, 2.7, t), z = Math.sin(t * 48) * 0.016 * u; both(FIST, g); both({ u: [1, 0.05, 0.2], f: [1, 0.35, 0.3] }, u); both({ u: [0.35, -0.05, 0.95], f: [-0.6, 0.05, 0.85] }, h); add('Spine', 0.25 * g - 0.22 * u + 0.3 * h + z); add('Head', -0.12 * u); for (const s of ['Left', 'Right']) { add(s + 'UpLeg', -0.4 * g - 0.35 * u - 0.45 * h); add(s + 'Leg', 0.7 * g + 0.6 * u + 0.7 * h); } p.y -= 0.05 * Math.max(g, u) + 0.07 * h; break;
    }
    case 'cross': {
      const w = bump(0, 0.2, 0.36, 0.48, t), h = bump(0.4, 0.54, 0.72, 1.05, t); p.dash = bump(0.1, 0.46, 0.7, 1.08, t); p.y += 0.18 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.1) / 0.45))); both({ u: [-0.05, 0.05, 1], f: [-0.8, 0.35, 0.5] }, w); both({ u: [1, -0.15, 0.5], f: [0.9, -0.35, 0.45] }, h); add('Spine', -0.1 * w + 0.25 * h); add('LeftUpLeg', -0.6 * w - 0.55 * h); add('LeftLeg', 0.9 * w + 0.5 * h); add('RightUpLeg', -0.3 * w + 0.4 * h); add('RightLeg', 0.9 * w + 0.3 * h); break;
    }
    case 'skate': {
      const k = bump(0.08, 0.3, 1.2, 1.6, t), h = bump(0.92, 1.05, 1.25, 1.6, t), q = Math.sin(t * 9); p.dash = 1.25 * bump(0.12, 0.7, 1.1, 1.75, t); p.yaw = Math.PI * 4 * ez(0.55, 1.2, t); arm(p.L, OPEN, k); arm(p.R, BACK, k); arm(p.R, OPEN, h); add('Spine', 0.35 * k, 0.3 * q * k, 0.16 * q * k); add('Head', -0.25 * k); add('LeftUpLeg', -0.5 * k + 0.4 * q * k); add('RightUpLeg', 0.35 * k - 0.4 * q * k); add('LeftLeg', 0.55 * k); add('RightLeg', 0.6 * k); p.y -= 0.03 * k; break;
    }
    case 'glacier': {
      const c = bump(0, 0.3, 0.4, 0.55, t), u = bump(0.45, 0.9, 1.55, 1.72, t), h = bump(1.68, 1.88, 2.3, 2.7, t); both(BACK, c); both(UP, u); both(DOWN, h); p.y += -0.08 * c + 0.46 * u - 0.1 * h; p.dash = 0.3 * bump(1.5, 1.86, 2.25, 2.72, t); add('Spine', 0.35 * c - 0.28 * u + 0.52 * h); add('Head', -0.15 * u - 0.2 * h); add('LeftUpLeg', -0.55 * c - 0.7 * u - 0.9 * h); add('LeftLeg', 0.95 * c + 1.1 * u + 0.95 * h); add('RightUpLeg', -0.55 * c - 0.2 * u + 0.15 * h); add('RightLeg', 0.95 * c + 0.9 * u + 0.95 * h); break;
    }
    case 'hit': { const k = bump(0, 0.08, 0.2, 0.55, t); both(FLINCH, k); add('Spine', -0.32 * k); add('Head', -0.12 * k); add('LeftUpLeg', -0.3 * k); p.dash = -0.09 * k; break; }
    case 'win': { const j = Math.abs(Math.sin(t * 4.2)), k = ez(0, 0.25, t); p.y += j * 0.13 * k; both(UP, k); p.L.f[1] += 0.12 * s; p.R.f[1] += 0.12 * s; add('Head', -0.06 * k); add('LeftLeg', 0.45 * j * k); add('LeftUpLeg', -0.32 * j * k); break; }
    case 'lose': { const k = ez(0, 0.9, t); p.pitch = -1.45 * k; p.y = 0.12 * k; both(FLOP, k); add('Head', 0, 0.2 * k); add('LeftLeg', 0.3 * k); break; }
  }
  return p;
}

const NAMES = ['Spine', 'Spine1', 'Head', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg'];
const A = new THREE.Vector3(), B = new THREE.Vector3(), qU = new THREE.Quaternion(), qF = new THREE.Quaternion();
const qR = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1);
export class Rig {
  bones: Record<string, THREE.Object3D> = {}; rest: { L: Arm; R: Arm }; cur: { w?: V; v?: V; b: Record<string, V>; L?: Arm; R?: Arm; y: number; pitch: number; dash: number; yaw: number } = { b: {}, y: 0, pitch: 0, dash: 0, yaw: 0 };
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
      if (S === 'L' && this.bones.LeftHandTip) { const w = c.w || (c.w = [...p.w] as V); mix(w, p.w, k); rot(WREST, w, qU); this.bones.LeftHandTip.quaternion.copy(qF.clone().invert().multiply(qU).multiply(qR.setFromAxisAngle(Z, p.ring))); }
      if (S === 'R' && this.bones.RightHandTip) { const w = c.v || (c.v = [...p.v] as V); mix(w, p.v, k); rot(VREST, w, qU); this.bones.RightHandTip.quaternion.copy(qF.clone().invert().multiply(qU).multiply(qR.setFromAxisAngle(Z, -p.ring))); }
    }
    c.y += (p.y - c.y) * k; c.pitch += (p.pitch - c.pitch) * k; c.dash += (p.dash - c.dash) * k; c.yaw = p.yaw;
  }
}
