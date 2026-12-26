import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { PETS, type PetId, type SkillKey } from '../data';
import { view } from '../view';
import { Fx } from './fx';
import { DUR, IMPACT, poseAt, Rig, type Clip } from './pose';
import { sfx } from '../sound';
import { COUNTER_FX, HERO_FX } from './heroFx';
import { MYTHIC_COUNTER, MYTHIC_FX } from './mythicFx';
import { ROYAL_COUNTER, ROYAL_FX } from './royalFx';
import { EPIC_COUNTER, EPIC_FX } from './epicFx';
import { LIMITED_COUNTER, LIMITED_FX, scarletBurst } from './limitedFx';
const KITS = { ...HERO_FX, ...MYTHIC_FX, ...ROYAL_FX, ...EPIC_FX, ...LIMITED_FX }, COUNTERS = { ...COUNTER_FX, ...MYTHIC_COUNTER, ...ROYAL_COUNTER, ...EPIC_COUNTER, ...LIMITED_COUNTER };

export interface Spot { key: string; pet: PetId; el: HTMLElement; yaw: number; turnable: boolean }
/** Karakter gelap diberi cahaya sendiri lebih kuat supaya tetap terbaca di arena. */
const BRIGHT: Partial<Record<PetId, number>> = { voidra: 1.5, shadow: 0.6, nyxar: 0.9, astrion: 0.6, thunderion: 0.45, noctis: 0.7, thalassian: 0.85, feniks: 0.65, stryker: 0.8 };
/** Gerakan tiap skill per karakter. */
const CLIPS: Record<PetId, Record<SkillKey, Clip>> = {
  pyro: { s1: 'jab', s2: 'erupt', s3: 'guard', ulti: 'sunThrow' },
  shadow: { s1: 'slash', s2: 'shadowDive', s3: 'prism', ulti: 'voidSpin' },
  frosty: { s1: 'toss', s2: 'sweep', s3: 'prism', ulti: 'blizzard' },
  zappy: { s1: 'volt', s2: 'summon', s3: 'charge', ulti: 'storm' },
  magma: { s1: 'hammer', s2: 'stomp', s3: 'guard', ulti: 'roar' },
  aquaris: { s1: 'flow', s2: 'sweep', s3: 'pray', ulti: 'wavePush' },
  terron: { s1: 'whip', s2: 'kneel', s3: 'guard', ulti: 'raise' },
  solaris: { s1: 'ray', s2: 'summon', s3: 'pray', ulti: 'nova' },
  ignara: { s1: 'claw', s2: 'breath', s3: 'guard', ulti: 'fly' },
  voidra: { s1: 'slash', s2: 'lift', s3: 'prism', ulti: 'collapse' },
  frostyx: { s1: 'spinBlade', s2: 'spear', s3: 'prism', ulti: 'winter' },
  voltrix: { s1: 'uppercut', s2: 'cage', s3: 'charge', ulti: 'thunderGod' },
  celestor: { s1: 'thrust', s2: 'summon', s3: 'pray', ulti: 'ascend' },
  astrion: { s1: 'orbit', s2: 'trace', s3: 'prism', ulti: 'galaxy' },
  sylvara: { s1: 'bow', s2: 'bloom', s3: 'pray', ulti: 'worldTree' },
  frostbane: { s1: 'lance', s2: 'cleave', s3: 'guard', ulti: 'kingSlam' },
  thunderion: { s1: 'combo', s2: 'leap', s3: 'charge', ulti: 'godHand' },
  pyrax: { s1: 'blitz', s2: 'spinKick', s3: 'charge', ulti: 'phoenix' },
  nyxar: { s1: 'blink', s2: 'chains', s3: 'prism', ulti: 'eclipse' },
  aurelion: { s1: 'swing', s2: 'command', s3: 'guard', ulti: 'coronate' },
  pinkara: { s1: 'kiss', s2: 'waltz', s3: 'pray', ulti: 'finale' },
  aquaron: { s1: 'bash', s2: 'vortex', s3: 'guard', ulti: 'leviathan' },
  flareon: { s1: 'iai', s2: 'triple', s3: 'stance', ulti: 'dragonCut' },
  solvex: { s1: 'disc', s2: 'sunflare', s3: 'pray', ulti: 'dawn' },
  zephyra: { s1: 'feather', s2: 'cyclone', s3: 'pray', ulti: 'tempest' },
  luxion: { s1: 'javelin', s2: 'magnet', s3: 'charge', ulti: 'rail' },
  terravox: { s1: 'boulder', s2: 'fistUp', s3: 'guard', ulti: 'crush' },
  cryon: { s1: 'cross', s2: 'skate', s3: 'prism', ulti: 'glacier' },
  viridis: { s1: 'leafBarrage', s2: 'lotusField', s3: 'twinGale', ulti: 'treeOfLife' },
  stryker: { s1: 'thunderFang', s2: 'serpentBind', s3: 'goldDragon', ulti: 'thunderNova' },
  feniks: { s1: 'phoenixCall', s2: 'rebirth', s3: 'ringDance', ulti: 'supernova' },
  thalassian: { s1: 'pearlShot', s2: 'blessing', s3: 'tidalRush', ulti: 'maelstrom' },
  aurora: { s1: 'iceLance', s2: 'frostGuard', s3: 'iceTempest', ulti: 'absoluteZero' },
  noctis: { s1: 'voidBolt', s2: 'abyssWall', s3: 'reaper', ulti: 'eternalAbyss' },
  elysia: { s1: 'bowShot', s2: 'lotus', s3: 'petalStorm', ulti: 'eternal' },
  turnaround_fire: { s1: 'crownShot', s2: 'veil', s3: 'inferno', ulti: 'scarlet' },
  robot: { s1: 'shoot', s2: 'plasma', s3: 'charge', ulti: 'megaBeam' },
};
/** Shadow menyelam ke lantai (S2): bagian di bawah lantai tidak digambar. */
const FLOOR = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.04);
class Actor {
  root = new THREE.Group(); body = new THREE.Group(); rig: Rig; mats: THREE.MeshStandardMaterial[] = []; clip: Clip = 'idle'; t = 0; at = new THREE.Vector3(); h = 1; flash = 0; alpha = 0; yaw = 0; shield: THREE.Mesh; shieldOn = false; /** ditarik ke pusaran: t berjalan sampai d, x = arah tarikan */ tug = { t: 0, d: 0, x: 0 }; ice = false; iceU = { value: 0 }; ring: THREE.Mesh; private sh: THREE.Mesh;
  constructor(src: THREE.Object3D, public spot: Spot, fx: Fx) {
    const m = clone(src); m.traverse((o) => { const x = o as THREE.Mesh; if (x.isMesh) { x.frustumCulled = false; x.material = (x.material as THREE.MeshStandardMaterial).clone(); const m = x.material as THREE.MeshStandardMaterial; this.mats.push(m); if (spot.pet === 'shadow' || spot.pet === 'nyxar' || spot.pet === 'noctis') m.clippingPlanes = [FLOOR];
      // sisi samping diwarnai lewat COLOR_0; cahaya emisi harus ikut warnanya
      m.onBeforeCompile = (s) => {
        s.uniforms.uIce = this.iceU;
        // sisi dalam badan (hanya terlihat lewat celah kecil di ketiak) diwarnai langsung tanpa hitungan cahaya: jauh lebih ringan
        s.fragmentShader = 'uniform float uIce;\n' + s.fragmentShader
          .replace('#include <color_fragment>', '#include <color_fragment>\n#ifdef DOUBLE_SIDED\nif (!gl_FrontFacing) { gl_FragColor = vec4(diffuseColor.rgb * .8, 1.);\n#include <colorspace_fragment>\nreturn; }\n#endif')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#if defined( USE_COLOR_ALPHA ) || defined( USE_COLOR )\ntotalEmissiveRadiance *= vColor.rgb;\n#endif')
          .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, vec3(.16, .6, 1.) * (.4 + 1.3 * dot(outgoingLight, vec3(.36))), uIce * .82);\n#include <opaque_fragment>');
      }; } });
    this.body.add(m); this.root.add(this.body); this.rig = new Rig(m); const col = PETS[spot.pet].color;
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), new THREE.MeshBasicMaterial({ map: fx.tex, color: '#000', transparent: true, opacity: 0.6, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.004; this.root.add(sh); this.sh = sh;
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.46, 56), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })); this.ring.rotation.x = -Math.PI / 2; this.ring.position.y = 0.006; if (!spot.turnable) this.root.add(this.ring);
    this.shield = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 3), new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(PETS[spot.pet].glow) }, a: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying float f;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);f=pow(1.-abs(dot(n,normalize(-p.xyz))),2.2);gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 c;uniform float a;varying float f;void main(){float k=min(1.,(f*1.3+.08)*a);gl_FragColor=vec4(c,k);}' })); this.shield.position.y = 0.5; this.root.add(this.shield);
  }
  play(c: Clip) { this.clip = c; this.t = 0; }
  /** Buang data GPU milik salinan ini saja; bentuk & tekstur model dipakai bersama lewat cache. */
  free() {
    this.mats.forEach((m) => m.dispose()); this.root.traverse((o) => { const s = o as THREE.SkinnedMesh; if (s.isSkinnedMesh) s.skeleton.dispose(); });
    for (const o of [this.sh, this.ring, this.shield]) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); }
  }
}
/** Model yang disimpan di memori: cukup untuk satu battle 3 vs 3; sisanya dibuang dari yang paling lama tidak dipakai. */
const KEEP = 7;

class Stage {
  private r?: THREE.WebGLRenderer; private scene = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(28, 16 / 9, 0.1, 200); fx = new Fx();
  private cache = new Map<PetId, Promise<THREE.Object3D>>(); private spots = new Map<string, Spot>(); private actors = new Map<string, Actor>(); private last = 0; private time = 0; private w = 0; private hh = 0; hd = true; failed = false; frozen = false;
  /** Layar VS menutupi arena: berhenti menggambar, dan hero dimuat setelah animasi masuknya selesai. */
  cover: unknown = null; get covered() { return !!this.cover; } private line: Promise<unknown> = Promise.resolve();
  /** Gambar satu frame di balik layar VS supaya shader dan tekstur sudah siap saat arena terlihat. */
  async warm() { await new Promise((r) => setTimeout(r, 80)); if (this.r && !this.failed) this.step(0.016); }
  attach(canvas: HTMLCanvasElement) {
    if (this.r) return;
    try { this.r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { this.failed = true; return; }
    this.r.setClearColor(0, 0); this.r.toneMapping = THREE.NoToneMapping; this.r.localClippingEnabled = true;
    this.cam.position.set(0, 3.6, 11); this.cam.lookAt(0, 0.9, 0);
    const key = new THREE.DirectionalLight('#fff4e4', 1.9), rimA = new THREE.DirectionalLight('#5fb4ff', 2.2), rimB = new THREE.DirectionalLight('#c07bff', 1.5); key.position.set(3, 6, 8); rimA.position.set(-6, 3, -4); rimB.position.set(6, 3, -4);
    this.scene.add(new THREE.HemisphereLight('#dcecff', '#4a4a8a', 1.15), key, rimA, rimB, this.fx.g); requestAnimationFrame(this.loop);
  }
  /** File GLB; bila hosting preview tidak melayani .glb, pakai salinan .json (base64) kalau ada. */
  private async bytes(id: PetId): Promise<ArrayBuffer> {
    const url = `${import.meta.env.BASE_URL}models/${id}`;
    try { const r = await fetch(url + '.glb'); if (r.ok) { const b = await r.arrayBuffer(); if (new DataView(b).getUint32(0, true) === 0x46546c67) return b; } } catch { /* coba cadangan */ }
    const r = await fetch(url + '.json'); if (!r.ok) throw new Error('Model tidak bisa dimuat: ' + id);
    const s = atob(((await r.json()) as { glb: string }[])[0].glb), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer;
  }
  load(id: PetId) {
    let p = this.cache.get(id); if (p) { this.cache.delete(id); this.cache.set(id, p); }
    if (!p) {
      const l = new GLTFLoader();
      // gambar tekstur dimuat lewat <img> (lebih aman di WebView & halaman ber-CSP daripada fetch blob)
      l.register((parser) => { (parser as unknown as { textureLoader: THREE.Loader }).textureLoader = new THREE.TextureLoader(); return { name: 'img-texture' }; });
      const quiet = this.covered ? new Promise((r) => setTimeout(r, 750)) : undefined, prev = this.line; // satu hero selesai dulu baru berikutnya
      p = this.bytes(id).then(async (buf) => { await quiet; await prev; return l.parseAsync(buf, ''); }).then((g) => {
        const o = g.scene; o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o, true), h = b.max.y - b.min.y, w = new THREE.Group(); // tinggi dinormalkan = 1, telapak di y=0
        o.scale.multiplyScalar(1 / h); o.position.set(-(b.min.x + b.max.x) / 2 / h, -b.min.y / h, -(b.min.z + b.max.z) / 2 / h); w.add(o); return w as THREE.Object3D;
      });
      p.catch(() => this.cache.delete(id)); this.cache.set(id, p); this.line = p.catch(() => undefined); this.trim();
    }
    return p;
  }
  private trim() {
    const used = new Set([...this.spots.values()].map((s) => s.pet));
    for (const [id, p] of this.cache) { if (this.cache.size <= KEEP) return; if (used.has(id) || p === [...this.cache.values()].pop()) continue; this.cache.delete(id);
      void p.then((o) => o.traverse((x) => { const m = x as THREE.Mesh; if (!m.isMesh) return; m.geometry.dispose(); for (const v of Object.values(m.material as THREE.MeshStandardMaterial)) if (v instanceof THREE.Texture) v.dispose(); (m.material as THREE.Material).dispose(); }), () => undefined); }
  }
  add(s: Spot) {
    this.spots.set(s.key, s); if (this.failed) return;
    void this.load(s.pet).then((src) => { if (this.spots.get(s.key) !== s) return; this.drop(s.key); const a = new Actor(src, s, this.fx); a.yaw = s.yaw; this.actors.set(s.key, a); this.scene.add(a.root); }).catch(() => undefined);
  }
  remove(s: Spot) { if (this.spots.get(s.key) !== s) return; this.spots.delete(s.key); this.drop(s.key); }
  private drop(k: string) { const a = this.actors.get(k); if (!a) return; this.scene.remove(a.root); a.free(); this.actors.delete(k); }
  actor(k: string) { return this.actors.get(k); }
  turn(k: string, d: number) { const a = this.actors.get(k); if (a) a.yaw += d; }
  play(k: string, c: Clip) { this.actors.get(k)?.play(c); }
  /** Beku: karakter diam, membiru, dan terkurung kristal es. */
  setFrozen(k: string, on: boolean) {
    const a = this.actors.get(k); if (!a || a.ice === on) return; a.ice = on;
    if (on) sfx.freeze(); this.fx.puff(a.at.clone().setY(a.h * 0.5), '#d8f7ff', 40, { speed: a.h, size: a.h * 0.13, life: 0.7 }); this.fx.crystals(a.at, '#8fe4ff', a.h * 0.6, 7, a.h * 0.42, on ? 1.6 : 0.5);
  }
  setShield(k: string, on: boolean) { const a = this.actors.get(k); if (a) a.shieldOn = on; }
  hit(k: string, big: boolean, fall: boolean) { const a = this.actors.get(k); if (!a) return; a.flash = 1; a.play(fall ? 'lose' : 'hit'); this.fx.shake = Math.max(this.fx.shake, big ? 0.16 : 0.05); }

  /** Mainkan skill; kembalikan detik saat mengenai & lama total. */
  skill(from: string, to: string, pet: PetId, k: SkillKey) {
    const clip = CLIPS[pet][k];
    const a = this.actors.get(from), d = this.actors.get(to), impact = IMPACT[clip]!, fx = this.fx, { color, glow } = PETS[pet]; a?.play(clip);
    if (a && d) {
      const h = a.h, mid = d.at.clone().setY(d.h * 0.5), src = a.at.clone().setY(h * 0.55), dir = mid.clone().sub(src).normalize(); const at = (s: number, f: () => void) => setTimeout(f, s * 1000);
      const own = KITS[pet]?.[k];
      if (own) own({ fx, a: a.at, d: d.at, h, src, mid, dir, impact, at, color, glow, pull: (s) => { d.tug = { t: 0, d: s, x: Math.sign(a.at.x - d.at.x) }; } });
      else if (k === 's3') { sfx.guard(); at(0.2, () => { fx.ring(a.at, glow, h * 0.9); fx.puff(src, glow, 30, { speed: h * 0.7, up: h * 0.5, size: h * 0.16, life: 0.8 });
          if (pet === 'pyro') for (let i = 0; i < 8; i++) fx.pillar(a.at.clone().add(new THREE.Vector3(Math.cos(i * 0.785) * h * 0.5, 0, Math.sin(i * 0.785) * h * 0.5)), i % 2 ? '#ff5a10' : '#ffae2e', h * 0.6, h * 0.09, 0.8, i * 0.03);
          if (pet === 'shadow') fx.crystals(a.at.clone().addScaledVector(dir.clone().setY(0), h * 0.35), color, h * 0.7, 6, h * 0.35, 0.9); }); if (pet === 'robot') { fx.gather(src, color, h * 0.45, 0.45); at(0.42, () => { fx.bolts(a.at.clone(), a.at.clone().setY(h * 1.1), glow, 4, h * 0.011, 0.5); fx.glow(src, color, h * 1.5); }); } }
      else if (k === 's1') {
        if (pet === 'robot') { fx.gather(src.clone().addScaledVector(dir, h * 0.45), glow, h * 0.22, 0.5); at(impact - 0.06, () => { sfx.laser(); fx.beam(src.clone().addScaledVector(dir, h * 0.45), mid, color, h * 0.06); }); } else sfx.cast();
        at(impact, () => { fx.glow(mid, glow, h * 1.2); fx.puff(mid, color, 34, { speed: h * 1.9, size: h * 0.2, life: 0.55 }); if (pet === 'shadow') fx.crystals(d.at, color, h * 0.55, 4, h * 0.4, 0.7); });
      } else if (k === 's2') {
        if (pet === 'pyro') { sfx.cast(); fx.gather(src, '#ff8a20', h * 0.4, 0.4); at(0.2, () => fx.puff(a.at, '#ff8a20', 30, { speed: h * 0.8, size: h * 0.2, life: 0.5 })); at(0.5, () => fx.puff(a.at.clone().setY(h * 0.9), '#ffb43a', 20, { speed: h * 0.5, size: h * 0.16, life: 0.4 }));
          for (let i = 1; i < 5; i++) at(impact + (i - 4) * 0.045 + 0.18, () => fx.pillar(a.at.clone().lerp(d.at, i / 5), i % 2 ? '#ff5a10' : '#ffae2e', h * (0.4 + i * 0.08), h * 0.1, 0.5)); }
        else if (pet === 'shadow') { sfx.cast(); fx.ring(a.at, color, h * 0.8, 0.8); fx.ring(a.at, '#3a1080', h * 0.6, 0.9, 0.15); fx.ring(a.at, glow, h * 0.5, 0.8, 0.35); at(0.3, () => fx.puff(a.at, '#5a1fb0', 50, { speed: h * 0.6, up: h * 0.7, size: h * 0.24, life: 0.7 }));
          for (let i = 1; i < 6; i++) at(0.42 + i * 0.085, () => { sfx.freeze(); fx.crystals(a.at.clone().lerp(d.at, i / 6), color, h * (0.3 + i * 0.05), 3, h * 0.12, 0.7); }); at(1.12, () => { fx.ring(a.at, glow, h * 0.9, 0.6); fx.puff(a.at, color, 40, { speed: h * 0.7, up: h * 0.9, size: h * 0.2, life: 0.6 }); }); }
        else { sfx.charge(); fx.gather(src.clone().addScaledVector(dir, -h * 0.2), glow, h * 0.3, 0.45); for (let i = 0; i < 6; i++) at(0.3 + i * 0.045, () => { const q = a.at.clone().lerp(d.at, i * 0.13); fx.puff(q.clone().setY(h * 0.12), i % 2 ? '#ff9a3c' : '#7fe6ff', 10, { speed: h * 0.5, size: h * 0.16, life: 0.35 }); }); at(impact, () => { sfx.thunder(); fx.shake = 0.1; }); }
        at(impact, () => {
          sfx.boom(); fx.ring(a.at, color, h * 0.8, 0.5); fx.ring(d.at, glow, h * 1.3); fx.glow(mid, color, h * 2);
          if (pet === 'pyro') { for (let i = 0; i < 5; i++) { const q = d.at.clone().add(new THREE.Vector3(Math.cos(i * 1.26) * h * 0.42 * (i ? 1 : 0), 0, Math.sin(i * 1.26) * h * 0.42 * (i ? 1 : 0))); fx.pillar(q, i % 2 ? '#ff5a10' : '#ffae2e', h * (i ? 0.95 : 1.5), h * (i ? 0.12 : 0.24), 0.85, i * 0.05); } fx.puff(d.at, '#ff8a20', 90, { speed: h * 0.9, up: h * 2.2, size: h * 0.24, life: 1, grav: h * 2.4, spread: h * 0.4 }); }
          else if (pet === 'shadow') { fx.crystals(d.at, '#a453ff', h * 1.15, 11, h * 0.6); fx.puff(mid, glow, 60, { speed: h * 1.6, size: h * 0.16, life: 0.9 }); }
          else { fx.bolts(d.at.clone().setY(d.h * 1.9), d.at, glow, 4, h * 0.014, 0.7); fx.bolts(d.at.clone().add(new THREE.Vector3(-h * 0.5, 0.1, 0)), d.at.clone().add(new THREE.Vector3(h * 0.5, d.h, 0)), '#fff', 3, h * 0.009, 0.7); fx.puff(mid, color, 60, { speed: h * 1.6, size: h * 0.17, life: 0.8 }); }
        });
      } else {
        sfx.charge(); fx.ring(a.at, color, h, 0.9); fx.ring(a.at, glow, h * 1.2, 0.9, 0.5);
        if (pet === 'shadow') { fx.gather(src, color, h * 0.8, 1.5); for (let i = 0; i < 6; i++) at(0.3 + i * 0.2, () => fx.crystals(a.at.clone().add(new THREE.Vector3(Math.cos(i * 1.05) * h * 0.55, 0, Math.sin(i * 1.05) * h * 0.55)), color, h * 0.4, 1, 0, 0.8)); }
        if (pet === 'robot') { const m = src.clone().addScaledVector(dir, h * 0.5); at(0.55, () => fx.gather(m, color, h * 0.4, 1.2)); at(0.9, () => fx.bolts(src, m, glow, 6, h * 0.008, 0.7)); }
        if (pet === 'pyro') { const o = a.at.clone().setY(h * 1.02).addScaledVector(dir.clone().setY(0), h * 0.42); fx.gather(o, color, h * 0.5, 1); fx.orbFall(o, mid, '#ff6a10', '#fff0b8', h * 0.19, impact); }
        at(impact, () => {
          sfx.boom(); fx.glow(mid, '#ffffff', h * 3, 0.4); fx.glow(mid, color, h * 4.4, 0.8); fx.ring(d.at, glow, h * 2, 0.9); fx.ring(d.at, color, h * 1.4, 0.9, 0.12);
          if (pet === 'robot') { fx.beam(src.clone().addScaledVector(dir, h * 0.4), mid.clone().addScaledVector(dir, h * 0.4), color, h * 0.2, 0.95); fx.beam(src.clone().addScaledVector(dir, h * 0.4), mid.clone().addScaledVector(dir, h * 0.4), '#1c6dff', h * 0.3, 0.8); fx.bolts(src, mid, glow, 6, h * 0.013, 0.9); }
          if (pet === 'shadow') { fx.crystals(d.at, '#8a35ff', h * 1.6, 18, h * 0.85, 1.4); }
          if (pet === 'pyro') for (let i = 0; i < 4; i++) fx.pillar(d.at, i % 2 ? '#ff4a08' : '#ffc046', h * (1.9 - i * 0.3), h * (0.25 + i * 0.13), 0.9, i * 0.06);
          fx.puff(mid, color, 150, { speed: h * 2.8, size: h * 0.26, life: 1.1 }); fx.puff(mid, glow, 70, { speed: h * 1.6, up: h, size: h * 0.18, life: 1.3 });
        });
      }
    }
    return { impact, total: DUR[clip] };
  }
  /** Perisai membalas: Pyro membakar, Shadow memantulkan kristal ke penyerang. */
  counter(def: string, atk: string, pet: PetId) {
    const d = this.actors.get(def), a = this.actors.get(atk); if (!d || !a) return; const h = d.h, p = a.at.clone().setY(a.h * 0.5), { color, glow } = PETS[pet];
    if (COUNTERS[pet]) COUNTERS[pet]!(this.fx, d.at.clone().setY(h * 0.5), a.at, h);
    else if (pet === 'shadow') { this.fx.beam(d.at.clone().setY(h * 0.5), p, color, h * 0.05, 0.35); this.fx.crystals(a.at, color, h * 0.5, 4, h * 0.35, 0.7); } else { this.fx.pillar(a.at, '#ff7a1a', h, h * 0.2, 0.7); this.fx.puff(p, color, 40, { speed: h * 0.8, up: h, size: h * 0.18, life: 0.8 }); }
    this.fx.glow(p, glow, h); a.flash = 1;
  }
  /** Burn meledak karena Ulti TURNAROUND (Fire). */
  burst(k: string) { const a = this.actors.get(k); if (!a) return; a.flash = 1; scarletBurst(this.fx, a.at, a.h); }
  heal(k: string) {
    const a = this.actors.get(k); if (!a) return; const h = a.h, m = a.at.clone().setY(h * 0.45); sfx.heal(); this.fx.ring(a.at, '#5dff9b', h * 0.8, 0.8); this.fx.ring(a.at, '#c6ffd9', h * 0.6, 0.8, 0.2);
    this.fx.puff(m, '#7dffb0', 45, { speed: h * 0.35, up: h * 0.9, size: h * 0.14, life: 1.2, spread: h * 0.6 });
  }
  private ray = new THREE.Raycaster(); private ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); private n = new THREE.Vector2(); private a = new THREE.Vector3(); private b = new THREE.Vector3();
  private place(x: number, y: number, out: THREE.Vector3) { this.n.set((x / this.w) * 2 - 1, 1 - (y / this.hh) * 2); this.ray.setFromCamera(this.n, this.cam); return this.ray.ray.intersectPlane(this.ground, out); }
  loop = (now: number) => {
    if (!this.frozen) requestAnimationFrame(this.loop); if (this.covered) { this.last = now; return; } this.step(Math.min(0.05, (now - this.last) / 1000 || 0.016)); this.last = now;
  };
  step(dt: number) {
    const r = this.r!; this.time += dt; const { w, h } = view(); const pr = Math.min(devicePixelRatio || 1, this.hd ? 2 : 1); // hanya mengikuti pilihan pemain di Pengaturan, tidak pernah turun sendiri
    if (w !== this.w || h !== this.hh || r.getPixelRatio() !== pr) { this.w = w; this.hh = h; r.setPixelRatio(pr); r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.fx.mat.uniforms.k.value = (h * pr) / (2 * Math.tan(THREE.MathUtils.degToRad(14))); }
    if (!this.actors.size) { r.clear(); return; }
    this.cam.position.set(0, 3.6, 11); this.cam.updateMatrixWorld();
    for (const a of this.actors.values()) {
      const q = view().local(a.spot.el.getBoundingClientRect()); if (!q.h || !this.place(q.x + q.w / 2, q.y + q.h * 0.96, this.a)) { a.root.visible = false; continue; } a.root.visible = true; a.at.copy(this.a);
      const dist = this.b.copy(this.a).sub(this.cam.position).dot(this.cam.getWorldDirection(new THREE.Vector3())); a.h = (q.h * 0.9 * 2 * dist * Math.tan(THREE.MathUtils.degToRad(14))) / this.hh;
    }
    for (const [k, a] of this.actors) {
      const live = !a.ice || a.clip === 'hit' || a.clip === 'lose'; if (live) a.t += dt; if (a.t >= DUR[a.clip]) a.play('idle'); const p = poseAt(a.clip, a.t, this.time + (k === 'ai' ? 1.3 : 0), a.rig.rest); if (live) a.rig.apply(p, dt); const c = a.rig.cur; a.root.position.copy(a.at);
      const o = this.actors.get(k === 'me' ? 'ai' : 'me'); if (o && o !== a) a.root.position.lerp(o.at, c.dash * 0.74); else if (c.dash) a.root.position.x += c.dash * 0.3;
      let tug = 0; if (a.tug.d) { a.tug.t += dt; const q = a.tug.t / a.tug.d; if (q >= 1) a.tug.d = 0; else { tug = q < 0.85 ? (q / 0.85) ** 1.5 : 1 - (q - 0.85) / 0.15; a.root.position.x += a.tug.x * a.h * 0.26 * tug; a.root.position.y += a.h * 0.2 * tug; } }
      a.alpha = Math.min(1, a.alpha + dt * 5); a.root.scale.setScalar(a.h * (0.7 + 0.3 * a.alpha)); a.body.position.y = c.y; a.body.rotation.set(0, a.yaw + c.yaw, 0); a.body.rotateX(c.pitch); if (tug) a.body.rotateX(-0.32 * tug + Math.sin(a.tug.t * 34) * 0.05 * tug);
      a.flash = Math.max(0, a.flash - dt * 4.5); for (const m of a.mats) m.emissiveIntensity = (BRIGHT[a.spot.pet] ?? 0.35) + a.flash * 2.2;
      const sm = (a.shield.material as THREE.ShaderMaterial).uniforms.a; sm.value += ((a.shieldOn ? 1 : 0) - sm.value) * Math.min(1, dt * 9); a.shield.visible = sm.value > 0.02; a.shield.rotation.y += dt; a.iceU.value += ((a.ice ? 1 : 0) - a.iceU.value) * Math.min(1, dt * 8); a.ring.scale.setScalar(1 + 0.05 * Math.sin(this.time * 3));
    }
    this.fx.update(dt); const s = this.fx.shake; this.cam.position.x += (Math.random() - 0.5) * s; this.cam.position.y += (Math.random() - 0.5) * s; r.render(this.scene, this.cam);
  }
}
export const stage = new Stage();
if (import.meta.env.DEV || location.hash === '#uji') (window as unknown as { stage: Stage }).stage = stage;
