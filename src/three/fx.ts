import * as THREE from 'three';
const N = 700;
const tmp = new THREE.Color();
function dot() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!, r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.3, '#ffffffb0'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
function fade() { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d')!, r = g.createLinearGradient(0, 0, 0, 64); r.addColorStop(0, '#fff0'); r.addColorStop(0.55, '#ffffffc0'); r.addColorStop(1, '#fff'); g.fillStyle = r; g.fillRect(0, 0, 4, 64); return new THREE.CanvasTexture(c); }
const add = (color: THREE.ColorRepresentation, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
interface Tw { o: THREE.Object3D; t: number; d: number; delay: number; f: (k: number, o: THREE.Object3D) => void }

/** Partikel + bentuk bercahaya untuk semua skill. Ukuran `h` = tinggi karakter di dunia. */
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
