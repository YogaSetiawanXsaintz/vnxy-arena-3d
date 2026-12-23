import * as THREE from 'three';
// Karakter memakai rig 27 tulang "mixamorig…" dari VNXY 3D Studio. Rotasi istirahat semua tulang = identitas,
// jadi sumbu lokal = sumbu dunia: x+ menunduk ke depan, lengan/kaki x- = terayun ke depan.
export type Clip = 'idle' | 'wave' | 'jab' | 'shoot' | 'slam' | 'guard' | 'ulti' | 'hit' | 'win' | 'lose';
export const DUR: Record<Clip, number> = { idle: Infinity, wave: 1.9, jab: 1.05, shoot: 1.1, slam: 1.35, guard: 1, ulti: 2.5, hit: 0.55, win: Infinity, lose: Infinity };
/** Detik saat serangan mengenai lawan. */
export const IMPACT: Partial<Record<Clip, number>> = { jab: 0.5, shoot: 0.55, slam: 0.75, guard: 0.35, ulti: 1.75 };

type V = [number, number, number];
export interface Pose { b: Record<string, V>; y: number; pitch: number; yaw: number; dash: number }
const ez = (a: number, b: number, t: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const bump = (a: number, b: number, c: number, d: number, t: number) => ez(a, b, t) * (1 - ez(c, d, t));

export function poseAt(clip: Clip, t: number, time: number): Pose {
  const s = Math.sin(time * 2.4), s2 = Math.sin(time * 1.2);
  const b: Record<string, V> = {
    Spine: [0.03 * s, 0.03 * s2, 0], Spine1: [0.02 * s, 0, 0], Head: [-0.03 * s, 0.09 * s2, 0.02 * s2],
    LeftArm: [0.06 * s2, 0, -0.1 + 0.05 * s], RightArm: [-0.06 * s2, 0, 0.1 - 0.05 * s],
    LeftForeArm: [-0.25 - 0.05 * s, 0, 0], RightForeArm: [-0.25 + 0.05 * s, 0, 0],
    LeftUpLeg: [0, 0, 0], RightUpLeg: [0, 0, 0], LeftLeg: [0, 0, 0], RightLeg: [0, 0, 0],
  };
  const p: Pose = { b, y: 0.008 * s, pitch: 0, yaw: 0, dash: 0 };
  const add = (n: string, x: number, y = 0, z = 0) => { const v = b[n] || (b[n] = [0, 0, 0]); v[0] += x; v[1] += y; v[2] += z; };
  switch (clip) {
    case 'wave': {
      const k = bump(0, 0.3, 1.5, 1.9, t), w = Math.sin(t * 11) * 0.35 * k;
      add('RightArm', 0, 0, -1.75 * k); add('RightForeArm', 0.25 * k, 0, -0.45 * k + w); add('Head', 0, 0, 0.12 * k); p.y += Math.abs(Math.sin(t * 5.5)) * 0.04 * k; break;
    }
    case 'jab': {
      const w = bump(0, 0.22, 0.32, 0.46, t), h = bump(0.34, 0.48, 0.66, 0.95, t);
      p.dash = bump(0.12, 0.46, 0.68, 1.02, t); p.y += Math.sin(Math.min(1, Math.max(0, (t - 0.12) / 0.36)) * Math.PI) * 0.12;
      add('Spine', 0.12 * w + 0.22 * h, -0.5 * w + 0.55 * h); add('RightArm', 0.7 * w - 1.5 * h, 0, 0.3 * w + 0.5 * h); add('RightForeArm', -1.3 * w + 0.2 * h);
      add('LeftArm', -0.5 * w + 0.6 * h); add('LeftForeArm', -0.8 * w); add('LeftUpLeg', -0.5 * h); add('LeftLeg', 0.4 * h); add('RightUpLeg', 0.45 * h); add('RightLeg', 0.3 * h); break;
    }
    case 'shoot': {
      const h = bump(0.05, 0.4, 0.8, 1.05, t), r = bump(0.52, 0.58, 0.62, 0.85, t);
      add('RightArm', -1.45 * h - 0.2 * r, 0, 0.5 * h); add('LeftArm', -1.45 * h - 0.2 * r, 0, -0.5 * h); add('RightForeArm', 0.2 * h); add('LeftForeArm', 0.2 * h);
      add('Spine', 0.1 * h - 0.25 * r); add('LeftUpLeg', -0.3 * h); add('RightUpLeg', 0.3 * h); p.dash = -0.05 * r; break;
    }
    case 'slam': {
      const u = bump(0, 0.45, 0.58, 0.74, t), d = bump(0.6, 0.76, 1, 1.32, t);
      p.y += 0.16 * u - 0.05 * d; add('LeftArm', -2.5 * u - 0.7 * d, 0, 0.2 * u); add('RightArm', -2.5 * u - 0.7 * d, 0, -0.2 * u);
      add('Spine', -0.2 * u + 0.5 * d); add('Head', -0.15 * d); add('LeftUpLeg', -0.5 * u - 0.45 * d); add('RightUpLeg', -0.3 * u - 0.45 * d); add('LeftLeg', 0.9 * u + 0.8 * d); add('RightLeg', 0.7 * u + 0.8 * d); break;
    }
    case 'guard': {
      const k = bump(0, 0.22, 0.75, 1, t); add('LeftArm', -1.1 * k, 0.5 * k, -0.4 * k); add('RightArm', -1.1 * k, -0.5 * k, 0.4 * k); add('LeftForeArm', -1.2 * k); add('RightForeArm', -1.2 * k);
      add('Spine', 0.15 * k); add('LeftUpLeg', -0.35 * k); add('RightUpLeg', -0.35 * k); add('LeftLeg', 0.65 * k); add('RightLeg', 0.65 * k); p.y -= 0.03 * k; break;
    }
    case 'ulti': {
      const u = bump(0, 0.7, 1.45, 1.75, t), h = bump(1.45, 1.7, 2.05, 2.45, t);
      p.y += 0.2 * u + 0.08 * h + 0.03 * Math.sin(t * 9) * u; add('LeftArm', -0.4 * u - 1.5 * h, 0, 1.3 * u - 0.45 * h); add('RightArm', -0.4 * u - 1.5 * h, 0, -1.3 * u + 0.45 * h);
      add('Spine', -0.3 * u + 0.35 * h); add('Head', -0.25 * u + 0.05 * h); add('LeftUpLeg', 0.25 * u); add('RightUpLeg', -0.35 * u); add('LeftLeg', 0.6 * u); add('RightLeg', 0.75 * u); break;
    }
    case 'hit': {
      const k = bump(0, 0.08, 0.2, 0.55, t); add('Spine', -0.45 * k); add('Head', -0.3 * k); add('LeftArm', -0.7 * k, 0, 0.5 * k); add('RightArm', -0.7 * k, 0, -0.5 * k); add('LeftUpLeg', -0.35 * k); p.dash = -0.09 * k; break;
    }
    case 'win': {
      const j = Math.abs(Math.sin(t * 4.2)); p.y += j * 0.16; add('LeftArm', -0.2, 0, 1.7 + 0.15 * s); add('RightArm', -0.2, 0, -1.7 - 0.15 * s); add('Head', -0.12); add('LeftLeg', 0.5 * j); add('LeftUpLeg', -0.35 * j); break;
    }
    case 'lose': {
      const k = ez(0, 0.9, t); p.pitch = -1.45 * k; p.y = 0.12 * k; add('LeftArm', 0, 0, 0.7 * k); add('RightArm', 0, 0, -0.7 * k); add('Head', 0, 0.3 * k); add('LeftLeg', 0.35 * k); break;
    }
  }
  return p;
}

const NAMES = ['Spine', 'Spine1', 'Head', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg'];
export class Rig {
  bones: Record<string, THREE.Object3D> = {}; cur: Pose = { b: {}, y: 0, pitch: 0, yaw: 0, dash: 0 };
  constructor(root: THREE.Object3D) { root.traverse((o) => { if ((o as THREE.Bone).isBone) this.bones[o.name.replace(/^mixamorig:?/, '')] = o; }); }
  apply(p: Pose, dt: number) {
    const k = 1 - Math.exp(-dt * 22), c = this.cur;
    for (const n of NAMES) {
      const v = p.b[n] || [0, 0, 0], q = c.b[n] || (c.b[n] = [...v] as V); for (let i = 0; i < 3; i++) q[i] += (v[i] - q[i]) * k;
      this.bones[n]?.rotation.set(q[0], q[1], q[2]);
    }
    c.y += (p.y - c.y) * k; c.pitch += (p.pitch - c.pitch) * k; c.dash += (p.dash - c.dash) * k;
  }
}
