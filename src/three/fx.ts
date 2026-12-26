import * as THREE from 'three';
const N = 700;
const tmp = new THREE.Color();
function dot() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!, r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.3, '#ffffffb0'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
function fade() { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d')!, r = g.createLinearGradient(0, 0, 0, 64); r.addColorStop(0, '#fff0'); r.addColorStop(0.55, '#ffffffc0'); r.addColorStop(1, '#fff'); g.fillStyle = r; g.fillRect(0, 0, 4, 64); return new THREE.CanvasTexture(c); }
const add = (color: THREE.ColorRepresentation, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
interface Tw { o: THREE.Object3D; t: number; d: number; delay: number; f: (k: number, o: THREE.Object3D) => void }

/** Partikel + bentuk bercahaya untuk semua skill. Ukuran `h` = tinggi karakter di dunia. */
/** Bentuk datar bercahaya: bintang, hati, mahkota, sabit bulan, kelopak, burung api, pedang. Ukuran kira-kira 1. */
export type Icon3 = 'star' | 'heart' | 'crown' | 'moon' | 'petal' | 'bird' | 'sword' | 'sun' | 'wing' | 'fist' | 'rock' | 'crystal' | 'flake' | 'aegis' | 'drop' | 'shell' | 'bolt' | 'dragon';
const outline: Record<Icon3, () => THREE.Shape> = {
  star: () => new THREE.Shape(Array.from({ length: 8 }, (_, i) => { const r = i % 2 ? 0.13 : 0.5, a = (i * Math.PI) / 4 + Math.PI / 2; return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); })),
  heart: () => { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.62, -0.05, -0.6, 0.48, -0.26, 0.48); s.bezierCurveTo(-0.08, 0.48, 0, 0.34, 0, 0.24); s.bezierCurveTo(0, 0.34, 0.08, 0.48, 0.26, 0.48); s.bezierCurveTo(0.6, 0.48, 0.62, -0.05, 0, -0.5); return s; },
  crown: () => new THREE.Shape([[-0.42, -0.3], [0.42, -0.3], [0.5, 0.26], [0.25, 0.02], [0, 0.42], [-0.25, 0.02], [-0.5, 0.26]].map(([x, y]) => new THREE.Vector2(x, y))),
  moon: () => { const s = new THREE.Shape(); s.absarc(0, 0, 0.5, Math.PI * 0.35, Math.PI * 1.65, false); s.absarc(0.24, 0, 0.49, Math.PI * 1.43, Math.PI * 0.57, true); return s; },
  sun: () => { const s = new THREE.Shape(); for (let i = 0; i < 24; i++) { const a = i * 0.2618, r = i % 2 ? 0.33 : 0.5; if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(r, 0); } return s; },
  wing: () => { const s = new THREE.Shape(); s.moveTo(-0.5, -0.2); s.bezierCurveTo(-0.35, 0.3, 0.05, 0.48, 0.5, 0.5); s.lineTo(0.3, 0.3); s.lineTo(0.42, 0.22); s.lineTo(0.2, 0.1); s.lineTo(0.28, -0.02); s.lineTo(0.04, -0.08); s.lineTo(0.08, -0.22); s.lineTo(-0.2, -0.2); s.lineTo(-0.3, -0.34); return s; },
  fist: () => { const s = new THREE.Shape(); s.moveTo(-0.26, -0.5); s.lineTo(0.24, -0.5); s.lineTo(0.26, -0.18); s.lineTo(0.4, -0.02); s.lineTo(0.4, 0.34); for (let i = 0; i < 4; i++) { const x = 0.4 - i * 0.2; s.quadraticCurveTo(x - 0.1, 0.56, x - 0.2, 0.34); } s.lineTo(-0.4, 0); s.lineTo(-0.28, -0.18); return s; },
  rock: () => { const s = new THREE.Shape(); [[-0.5, -0.1], [-0.3, -0.42], [0.12, -0.5], [0.44, -0.24], [0.5, 0.14], [0.22, 0.46], [-0.18, 0.48], [-0.44, 0.24]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; },
  crystal: () => new THREE.Shape([[0, 0.5], [0.15, 0.16], [0.1, -0.3], [0, -0.5], [-0.1, -0.3], [-0.15, 0.16]].map(([x, y]) => new THREE.Vector2(x, y))),
  flake: () => new THREE.Shape(Array.from({ length: 6 }, (_, i) => [[0.075, -0.043], [0.2, -0.03], [0.29, -0.13], [0.335, -0.1], [0.275, -0.03], [0.5, -0.02], [0.5, 0.02], [0.275, 0.03], [0.335, 0.1], [0.29, 0.13], [0.2, 0.03]].map(([x, y]) => new THREE.Vector2(x, y).rotateAround(new THREE.Vector2(), i * 1.0472 + 0.5236))).flat()),
  aegis: () => { const s = new THREE.Shape(); s.moveTo(0, 0.5); s.lineTo(0.14, 0.4); s.lineTo(0.4, 0.38); s.bezierCurveTo(0.42, -0.02, 0.28, -0.3, 0, -0.5); s.bezierCurveTo(-0.28, -0.3, -0.42, -0.02, -0.4, 0.38); s.lineTo(-0.14, 0.4); s.lineTo(0, 0.5); return s; },
  dragon: () => new THREE.Shape([[0.5, 0.06], [0.42, 0.14], [0.24, 0.16], [0.12, 0.26], [-0.02, 0.27], [-0.12, 0.4], [-0.46, 0.52], [-0.26, 0.32], [-0.22, 0.2], [-0.52, 0.24], [-0.34, 0.08], [-0.54, -0.04], [-0.32, -0.08], [-0.42, -0.24], [-0.18, -0.18], [-0.02, -0.26], [0.2, -0.26], [0.4, -0.2], [0.2, -0.14], [0.1, -0.05], [0.3, -0.05], [0.48, -0.02]].map(([x, y]) => new THREE.Vector2(x, y))), // kepala naga dari samping, menghadap kanan
  bolt: () => new THREE.Shape([[0.12, 0.5], [-0.3, -0.06], [-0.04, -0.03], [-0.16, -0.5], [0.3, 0.1], [0.04, 0.07], [0.26, 0.5]].map(([x, y]) => new THREE.Vector2(x, y))),
  shell: () => { const s = new THREE.Shape(); s.moveTo(-0.11, -0.4); s.lineTo(-0.2, -0.5); s.lineTo(0.2, -0.5); s.lineTo(0.11, -0.4); const P = (i: number, r: number) => { const a = 0.02 + (i / 9) * 3.1; return [Math.cos(a) * r, -0.3 + Math.sin(a) * r * 1.12] as const; }; s.lineTo(...P(0, 0.42)); for (let i = 0; i < 9; i++) s.quadraticCurveTo(...P(i + 0.5, 0.74), ...P(i + 1, 0.6 - (i === 8 ? 0.18 : 0))); s.lineTo(-0.11, -0.4); return s; },
  drop: () => { const s = new THREE.Shape(); s.moveTo(0, 0.55); s.bezierCurveTo(0.06, 0.3, 0.34, 0.08, 0.34, -0.17); s.absarc(0, -0.17, 0.34, 0, Math.PI, true); s.bezierCurveTo(-0.34, 0.08, -0.06, 0.3, 0, 0.55); return s; },
  petal: () => { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.38, -0.15, -0.26, 0.4, 0, 0.5); s.bezierCurveTo(0.26, 0.4, 0.38, -0.15, 0, -0.5); return s; },
  bird: () => { const s = new THREE.Shape(); s.moveTo(0, 0.34); s.lineTo(0.09, 0.2); s.bezierCurveTo(0.35, 0.42, 0.75, 0.42, 1.05, 0.62); s.bezierCurveTo(0.98, 0.3, 0.75, 0.02, 0.42, -0.06); s.lineTo(0.5, -0.2); s.lineTo(0.2, -0.14); s.lineTo(0.16, -0.62); s.lineTo(0, -0.34); s.lineTo(-0.16, -0.62); s.lineTo(-0.2, -0.14); s.lineTo(-0.5, -0.2); s.lineTo(-0.42, -0.06); s.bezierCurveTo(-0.75, 0.02, -0.98, 0.3, -1.05, 0.62); s.bezierCurveTo(-0.75, 0.42, -0.35, 0.42, -0.09, 0.2); return s; },
  sword: () => new THREE.Shape([[0, 0.5], [0.075, 0.38], [0.075, -0.2], [0.21, -0.2], [0.21, -0.27], [0.045, -0.27], [0.045, -0.5], [-0.045, -0.5], [-0.045, -0.27], [-0.21, -0.27], [-0.21, -0.2], [-0.075, -0.2], [-0.075, 0.38]].map(([x, y]) => new THREE.Vector2(x, y))),
};
export class Fx {
  g = new THREE.Group(); tex = dot(); up = fade(); shake = 0;
  private tw: Tw[] = []; private i = 0;
  private pos = new Float32Array(N * 3); private col = new Float32Array(N * 3); private size = new Float32Array(N);
  private vel = new Float32Array(N * 3); private life = new Float32Array(N); private max = new Float32Array(N).fill(1); private base = new Float32Array(N); private grav = new Float32Array(N); private rgb = new Float32Array(N * 3);
  private geo = new THREE.BufferGeometry(); mat: THREE.ShaderMaterial;
  constructor() {
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); this.geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3)); this.geo.setAttribute('size', new THREE.BufferAttribute(this.size, 1));
    this.mat = new THREE.ShaderMaterial({
      uniforms: { map: { value: this.tex }, k: { value: 1000 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float size;attribute vec3 color;varying vec3 c;uniform float k;void main(){c=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=size*k/-p.z;gl_Position=projectionMatrix*p;}',
      fragmentShader: 'uniform sampler2D map;varying vec3 c;void main(){vec4 t=texture2D(map,gl_PointCoord);float m=max(max(c.r,c.g),max(c.b,.001));gl_FragColor=vec4(c/m,t.a*m);}',
    });
    const p = new THREE.Points(this.geo, this.mat); p.frustumCulled = false; p.renderOrder = 5; this.g.add(p);
  }
  puff(at: THREE.Vector3, color: string, n: number, o: { speed?: number; up?: number; size?: number; life?: number; grav?: number; spread?: number } = {}) {
    const { speed = 1, up = 0, size = 0.2, life = 0.6, grav = 0, spread = 0 } = o; tmp.set(color);
    for (let a = 0; a < n; a++) {
      const i = this.i = (this.i + 1) % N, th = Math.random() * 6.283, z = Math.random() * 2 - 1, r = Math.sqrt(1 - z * z), v = speed * (0.35 + Math.random() * 0.65);
      this.pos.set([at.x + (Math.random() - 0.5) * spread, at.y + (Math.random() - 0.5) * spread, at.z + (Math.random() - 0.5) * spread], i * 3);
      this.vel.set([Math.cos(th) * r * v, z * v + up * (0.5 + Math.random() * 0.5), Math.sin(th) * r * v], i * 3);
      this.rgb.set([tmp.r, tmp.g, tmp.b], i * 3); this.life[i] = this.max[i] = life * (0.6 + Math.random() * 0.4); this.base[i] = size * (0.5 + Math.random() * 0.7); this.grav[i] = grav;
    }
  }
  private tween(o: THREE.Object3D, d: number, f: Tw['f'], delay = 0) { o.visible = delay <= 0; o.renderOrder = 4; this.g.add(o); this.tw.push({ o, t: 0, d, delay, f }); f(0, o); return o; }
  ring(at: THREE.Vector3, color: string, r: number, d = 0.7, delay = 0) {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 48), add(color)); m.rotation.x = -Math.PI / 2; m.position.set(at.x, 0.03, at.z);
    this.tween(m, d, (k, o) => { o.scale.setScalar(0.1 + r * (1 - (1 - k) ** 3)); m.material.opacity = 1 - k; }, delay);
  }
  glow(at: THREE.Vector3, color: string, r: number, d = 0.35, delay = 0) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false })); s.position.copy(at);
    this.tween(s, d, (k, o) => { o.scale.setScalar(r * (0.4 + k)); s.material.opacity = 1 - k * k; }, delay);
  }
  beam(a: THREE.Vector3, b: THREE.Vector3, color: string, r: number, d = 0.4) {
    const v = b.clone().sub(a), mk = (c: string, w: number) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(w, w, 1, 14, 1, true), add(c)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize());
      this.tween(m, d, (k, o) => { const g = Math.min(1, k * 6); o.scale.set(1 - k * 0.7, v.length() * g, 1 - k * 0.7); o.position.copy(a).addScaledVector(v, g / 2); m.material.opacity = 1 - k ** 3; });
    };
    mk(color, r); mk('#ffffff', r * 0.45);
  }
  crystals(at: THREE.Vector3, color: string, h: number, n: number, spread: number, d = 1.1) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + Math.random() * 0.5, q = i === 0 ? 0 : spread * (0.45 + Math.random() * 0.55), s = h * (i === 0 ? 1 : 0.45 + Math.random() * 0.4);
      const m = new THREE.Mesh(new THREE.ConeGeometry(0.17, 1, 5), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.75, roughness: 0.15, metalness: 0.2, flatShading: true, transparent: true, opacity: 0.93 }));
      m.position.set(at.x + Math.cos(a) * q, 0, at.z + Math.sin(a) * q); m.rotation.set(Math.sin(a) * 0.4 * (q ? 1 : 0), Math.random() * 3, -Math.cos(a) * 0.4 * (q ? 1 : 0));
      this.tween(m, d, (k, o) => { const g = Math.min(1, k * 7), z = 1 - Math.max(0, (k - 0.75) / 0.25); o.scale.set(s * z, s * g * z + 0.001, s * z); o.position.y = (s * g * z) / 2; }, i * 0.018);
    }
  }
  pillar(at: THREE.Vector3, color: string, h: number, r: number, d = 0.8, delay = 0) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1, 1, 20, 1, true), add(color, 0.8)); m.material.map = this.up; m.position.set(at.x, 0, at.z);
    this.tween(m, d, (k, o) => { const g = 1 - (1 - Math.min(1, k * 3)) ** 3; o.scale.set(r * (1 - k * 0.6), h * g + 0.01, r * (1 - k * 0.6)); o.position.y = (h * g) / 2; m.material.opacity = 0.75 * (1 - k); }, delay);
  }
  orbFall(from: THREE.Vector3, to: THREE.Vector3, color: string, core: string, r: number, d: number) {
    const o = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), new THREE.MeshBasicMaterial({ color: core })), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); s.scale.setScalar(5.2); o.add(m, s);
    this.tween(o, d, (k) => { const g = Math.min(1, k / 0.62), f = Math.max(0, (k - 0.62) / 0.38) ** 2; o.scale.setScalar(r * g + 0.001); o.position.lerpVectors(from, to, f); if (Math.random() < 0.6) this.puff(o.position, color, 2, { speed: r * 2, size: r * 0.8, life: 0.5, spread: r }); });
  }
  bolts(a: THREE.Vector3, b: THREE.Vector3, color: string, n: number, w: number, d = 0.55) {
    for (let j = 0; j < n; j++) {
      const l = new THREE.Mesh(new THREE.BufferGeometry(), add(color)); let last = -1;
      this.tween(l, d, (k) => {
        const st = Math.floor(k * 9); if (st === last) return; last = st; const P: THREE.Vector3[] = [], len = a.distanceTo(b);
        for (let i = 0; i <= 8; i++) { const q = a.clone().lerp(b, i / 8); if (i && i < 8) q.add(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(len * 0.22)); P.push(q); }
        l.geometry.dispose(); l.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, false, 'catmullrom', 0), 24, w, 4); l.material.opacity = 1 - k * k;
      }, j * 0.06);
    }
  }
  shard(a: THREE.Vector3, b: THREE.Vector3, color: string, s: number, d: number, delay = 0) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1, 5), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.7, roughness: 0.1, flatShading: true })); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    this.tween(m, d, (k, o) => { o.scale.setScalar(s * Math.min(1, k * 5)); o.position.lerpVectors(a, b, k * k); if (Math.random() < 0.5) this.puff(o.position, '#dff8ff', 1, { speed: s * 0.4, size: s * 0.35, life: 0.35 }); }, delay);
  }
  /** Sabit tebasan menghadap kamera. */
  slash(at: THREE.Vector3, color: string, r: number, tilt: number, d = 0.4, delay = 0) {
    for (const [c, w, k0] of [[color, 0.8, 1], ['#ffffff', 0.92, 0.975]] as const) {
      const m = new THREE.Mesh(new THREE.RingGeometry(w, 1, 40, 1, 0, 2.5), add(c)); m.position.copy(at); m.position.z += r * 0.6;
      this.tween(m, d, (k, o) => { o.rotation.z = tilt - 0.9 + k * 1.5; o.scale.set(r * k0 * (0.75 + k * 0.35), r * k0 * (0.55 + k * 0.25), 1); m.material.opacity = 1 - k ** 2.5; }, delay);
    }
  }
  /** Aliran sepanjang kurva: kepala bergerak dulu, ekor menyusul (air, sulur, naga). */
  stream(pts: THREE.Vector3[], color: string, w: number, d: number, o: { solid?: boolean; delay?: number; hold?: number } = {}) {
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, w, 8), P = g.attributes.position, c = new THREE.Vector3(), cv = new THREE.CatmullRomCurve3(pts); // meruncing di kedua ujung
    for (let i = 0; i <= 64; i++) { cv.getPointAt(i / 64, c); const f = Math.sin(Math.PI * Math.min(1, 0.06 + (i / 64) * 0.94)) ** 0.5; for (let j = 0; j <= 8; j++) { const q = i * 9 + j; P.setXYZ(q, c.x + (P.getX(q) - c.x) * f, c.y + (P.getY(q) - c.y) * f, c.z + (P.getZ(q) - c.z) * f); } }
    const m = new THREE.Mesh(g, o.solid ? new THREE.MeshStandardMaterial({ color, roughness: 0.7, emissive: color, emissiveIntensity: 0.25 }) : add(color)), N = 64 * 48, hold = o.hold ?? 0.35;
    this.tween(m, d, (k) => { const h = Math.min(1, k / 0.45), t = Math.max(0, (k - 0.45 - hold * 0.4) / (0.55 - hold * 0.4)); const s = Math.floor((t * N) / 6) * 6, e = Math.floor((h * N) / 6) * 6; g.setDrawRange(s, Math.max(0, e - s)); const at = cv.getPointAt(h); if (h < 1 && Math.random() < 0.8) this.puff(at, color, 2, { speed: w * 6, size: w * 5, life: 0.4 }); }, o.delay ?? 0);
  }
  /** Lubang hitam: inti gelap, cincin cahaya, partikel tersedot. */
  hole(at: THREE.Vector3, color: string, r: number, d: number) {
    const o = new THREE.Group(), core = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), new THREE.MeshBasicMaterial({ color: '#05010d' })), R = [1.25, 1.6, 2.05].map((q, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(q, 0.05 + i * 0.025, 8, 64), add(i ? color : '#ffffff', 0.9)); m.rotation.x = 1.25; o.add(m); return m; }), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(5.5); s.renderOrder = 3; o.add(s, core); o.position.copy(at);
    this.tween(o, d, (k) => { const g = k < 0.8 ? Math.min(1, k / 0.35) * (1 + 0.05 * Math.sin(k * 60)) : Math.max(0.001, 1 - (k - 0.8) / 0.2); o.scale.setScalar(r * g + 0.001); R.forEach((m, i) => { m.rotation.z = k * (14 - i * 4); }); }); this.gather(at, color, r * 2.6, d * 0.85);
  }
  /** Gelombang air melengkung bergerak dari a ke b. */
  tide(a: THREE.Vector3, b: THREE.Vector3, h: number, d: number) {
    const dir = Math.sign(b.x - a.x) || 1, o = new THREE.Group();
    for (const [c, op, q] of [['#1676d6', 0.82, 1], ['#39b6ff', 0.6, 0.93], ['#c9f7ff', 0.55, 0.86]] as const) { const m = new THREE.Mesh(new THREE.CylinderGeometry(q, q, 1.9 - (1 - q) * 4, 32, 1, true, Math.PI - 1.15 + (1 - q) * 2, 4.05 - (1 - q) * 5), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = Math.PI / 2; m.position.y = 0.96; o.add(m); }
    this.tween(o, d, (k) => { const g = Math.min(1, k * 3) * (k > 0.8 ? 1 - (k - 0.8) / 0.2 : 1) + 0.001; o.position.lerpVectors(a, b, k ** 1.2); o.scale.set(dir * h * 0.72 * g, h * 0.62 * g, h * 0.6 * g); this.puff(o.position.clone().add(new THREE.Vector3(0, h * 0.12, 0)), '#ffffff', 3, { speed: h * 0.7, up: h * 0.4, size: h * 0.2, life: 0.5, spread: h * 0.6, grav: h }); this.puff(o.position.clone().add(new THREE.Vector3(dir * h * 0.45 * g, h * 1.1 * g, 0)), '#e9fcff', 5, { speed: h * 0.6, up: h * 0.3, size: h * 0.17, life: 0.6, spread: h * 0.7, grav: h }); });
  }
  /** Pedang/tombak cahaya jatuh dan menancap. */
  drop(to: THREE.Vector3, color: string, s: number, d: number, delay = 0, tilt = 0.12) {
    const o = new THREE.Group(), blade = new THREE.Mesh(new THREE.ConeGeometry(0.1, 1, 4), new THREE.MeshBasicMaterial({ color: '#ffffff' })), glow = new THREE.Mesh(new THREE.ConeGeometry(0.19, 1.15, 4), add(color, 0.8)), bar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.06), new THREE.MeshBasicMaterial({ color })); blade.rotation.x = glow.rotation.x = Math.PI; bar.position.y = 0.42; o.add(blade, glow, bar); o.rotation.z = tilt;
    this.tween(o, d, (k) => { const f = Math.min(1, k / 0.35) ** 2; o.scale.setScalar(s * (k > 0.8 ? Math.max(0.001, 1 - (k - 0.8) / 0.2) : 1)); o.position.set(to.x + tilt * s * 3 * (1 - f), to.y + s * (0.42 + 3.2 * (1 - f)), to.z); }, delay);
  }
  /** Satu mata rantai, memanjang searah `along`. */
  link(at: THREE.Vector3, color: string, r: number, d: number, twist: number, delay: number, along: THREE.Vector3) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.26, 6, 16), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.9, metalness: 0.4, roughness: 0.3, transparent: true })), o = new THREE.Group(); m.scale.set(1.35, 0.85, 1); m.rotation.x = twist; o.add(m); o.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), along.clone().normalize()); o.position.copy(at);
    this.tween(o, d, (k) => { o.scale.setScalar(r * Math.min(1, k * 8) + 0.001); m.material.opacity = k < 0.8 ? 1 : 1 - (k - 0.8) / 0.2; }, delay);
  }
  /** Cincin tegak menghadap arah `dir` (gelombang suara, perisai). */
  wave(at: THREE.Vector3, color: string, r: number, d: number, dir: THREE.Vector3) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 8, 48), add(color)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.clone().add(new THREE.Vector3(0, 0, 0.55)).normalize()); m.position.copy(at);
    this.tween(m, d, (k, o) => { o.scale.setScalar(r * (0.5 + 0.5 * (1 - (1 - k) ** 3))); m.material.opacity = 1 - k * k; });
  }
  /** Bentuk bercahaya; bisa bergerak ke `to`, berputar, dan membesar dari `from` ke 1. */
  icon(kind: Icon3, at: THREE.Vector3, color: string, r: number, d: number, o: { to?: THREE.Vector3; spin?: number; rot?: number; delay?: number; from?: number; arc?: number; core?: string; hold?: number; /** -1 = dicerminkan kiri-kanan */ flip?: number; /** warna pekat seperti kristal, tanpa cahaya yang menumpuk jadi putih */ gem?: boolean } = {}) {
    const g = new THREE.ShapeGeometry(outline[kind](), 10), m = new THREE.Mesh(g, o.gem ? new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }) : add(color, 0.9)), c = new THREE.Mesh(g.clone(), new THREE.MeshBasicMaterial({ color: o.core ?? '#ffffff', transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide })), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })), q = new THREE.Group(), h = o.hold ?? 0.65;
    c.scale.setScalar(0.72); c.position.z = 0.01; s.scale.setScalar(2.1); s.position.z = -0.01; q.add(m, c); if (!o.gem) q.add(s); if (o.gem) { c.scale.set(0.5, 0.72, 1); c.position.y = -0.06; if (kind === 'drop') c.position.z = 0.04; }
    this.tween(q, d, (k) => { const e = o.from ?? 0.2, a = k < h ? 1 : 1 - (k - h) / (1 - h); q.scale.setScalar(r * (e + (1 - e) * (1 - (1 - Math.min(1, k * 3)) ** 3)) + 0.001); if (o.flip) q.scale.x *= o.flip; q.rotation.z = (o.rot ?? 0) + (o.spin ?? 0) * k; m.material.opacity = 0.9 * a; c.material.opacity = 0.85 * a; s.material.opacity = 0.6 * a; q.position.copy(at); if (o.to) { q.position.lerp(o.to, k * k * (3 - 2 * k)); q.position.y += (o.arc ?? 0) * Math.sin(Math.PI * k); } }, o.delay ?? 0);
  }
  gather(at: THREE.Vector3, color: string, r: number, d: number) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.tex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.position.copy(at);
    this.tween(s, d, (k) => {
      s.scale.setScalar(r * (0.4 + k * 1.4)); s.material.opacity = 0.75 * Math.sin(Math.PI * Math.min(1, k + 0.12));
      for (let a = 0; a < 2; a++) { const i = this.i = (this.i + 1) % N, th = Math.random() * 6.283, z = Math.random() * 2 - 1, q = Math.sqrt(1 - z * z), R = r * (1 + Math.random()), L = 0.45; tmp.set(color); const v = [Math.cos(th) * q, z, Math.sin(th) * q]; this.pos.set([at.x + v[0] * R, at.y + v[1] * R, at.z + v[2] * R], i * 3); this.vel.set(v.map((x) => (-x * R) / L), i * 3); this.rgb.set([tmp.r, tmp.g, tmp.b], i * 3); this.life[i] = this.max[i] = L; this.base[i] = r * 0.16; this.grav[i] = 0; }
    });
  }
  update(dt: number) {
    for (let i = 0; i < N; i++) {
      if (this.life[i] <= 0) { this.size[i] = 0; continue; } this.life[i] -= dt; const k = Math.max(0, this.life[i] / this.max[i]); this.vel[i * 3 + 1] -= this.grav[i] * dt;
      for (let j = 0; j < 3; j++) { this.pos[i * 3 + j] += this.vel[i * 3 + j] * dt; this.col[i * 3 + j] = this.rgb[i * 3 + j] * k; } this.size[i] = this.base[i] * (0.4 + 0.6 * k);
    }
    for (const a of ['position', 'color', 'size']) this.geo.attributes[a].needsUpdate = true;
    this.tw = this.tw.filter((w) => {
      if (w.delay > 0) { w.delay -= dt; if (w.delay > 0) return true; w.o.visible = true; } w.t += dt; const k = Math.min(1, w.t / w.d); w.f(k, w.o); if (k < 1) return true;
      this.g.remove(w.o); w.o.traverse((x) => { const m = x as THREE.Mesh; if (!(x as THREE.Sprite).isSprite) m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose(); }); return false;
    });
    this.shake *= Math.exp(-dt * 6);
  }
}
