import { get } from './store';
let ctx: AudioContext | null = null;
/** Mesin audio bersama untuk efek suara & musik. */
export function audio() { try { ctx ??= new AudioContext(); if (ctx.state === 'suspended' && !document.hidden) void ctx.resume(); return ctx; } catch { return null; } }
const ac = () => (get().sound ? audio() : null);
// browser baru mengizinkan suara setelah layar disentuh; aplikasi yang disembunyikan harus diam
for (const e of ['pointerup', 'keydown']) addEventListener(e, () => { if (ctx?.state === 'suspended' && !document.hidden) void ctx.resume(); }, true);
document.addEventListener('visibilitychange', () => { if (ctx) void (document.hidden ? ctx.suspend() : ctx.resume()); });
function tone(f0: number, f1: number, dur: number, type: OscillatorType, vol: number, at = 0) {
  const c = ac(); if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur);
}
function noise(dur: number, freq: number, vol: number, at = 0) {
  const c = ac(); if (!c) return; const t = c.currentTime + at, n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol; s.connect(f).connect(g).connect(c.destination); s.start(t);
}
export const sfx = {
  tap: () => tone(620, 880, 0.08, 'triangle', 0.12),
  coin: () => { tone(990, 990, 0.08, 'square', 0.05); tone(1320, 1320, 0.22, 'square', 0.05, 0.08); },
  no: () => tone(220, 150, 0.18, 'square', 0.05),
  up: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.2, 'triangle', 0.13, i * 0.08)),
  cast: () => tone(180, 900, 0.4, 'sawtooth', 0.05),
  charge: () => { tone(80, 700, 1.2, 'sawtooth', 0.07); tone(160, 1400, 1.2, 'triangle', 0.06); },
  laser: () => tone(1500, 160, 0.35, 'sawtooth', 0.09),
  hit: () => { noise(0.22, 1400, 0.4); tone(170, 55, 0.2, 'sine', 0.35); },
  boom: () => { noise(0.9, 700, 0.8); tone(120, 28, 0.8, 'sine', 0.5); },
  guard: () => { tone(440, 880, 0.35, 'sine', 0.14); tone(660, 1320, 0.45, 'sine', 0.08, 0.06); },
  ready: () => { tone(880, 1320, 0.12, 'sine', 0.07); },
  heal: () => [659, 880, 1175].forEach((f, i) => tone(f, f * 1.02, 0.35, 'sine', 0.11, i * 0.09)),
  thunder: () => { noise(0.5, 3500, 0.5); noise(1, 400, 0.6, 0.05); tone(1800, 90, 0.18, 'sawtooth', 0.08); },
  freeze: () => [1568, 2093, 2637].forEach((f, i) => tone(f, f * 0.98, 0.3, 'triangle', 0.07, i * 0.05)),
  win: () => [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, f, 0.28, 'triangle', 0.15, i * 0.13)),
  lose: () => [440, 392, 330, 262].forEach((f, i) => tone(f, f * 0.97, 0.38, 'triangle', 0.13, i * 0.2)),
};
