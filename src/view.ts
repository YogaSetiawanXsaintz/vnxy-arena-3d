import { useSyncExternalStore } from 'react';
// Game selalu mendatar. Bila HP dipegang tegak, seluruh layar diputar 90° supaya tetap penuh.
export interface View { w: number; h: number; rotated: boolean; rem: number; local: (r: DOMRect) => { x: number; y: number; w: number; h: number } }
let v: View;
const calc = () => {
  const W = innerWidth, H = innerHeight, rotated = H > W, w = rotated ? H : W, h = rotated ? W : H, rem = Math.min(h / 72, w / 122);
  document.documentElement.style.fontSize = rem + 'px';
  v = { w, h, rotated, rem, local: (r) => (rotated ? { x: r.top, y: W - r.right, w: r.height, h: r.width } : { x: r.left, y: r.top, w: r.width, h: r.height }) };
};
calc();
const subs = new Set<() => void>();
addEventListener('resize', () => { calc(); subs.forEach((f) => f()); });
export const view = () => v;
export const useView = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, view);
/** Kotak gambar latar yang menutupi layar (seperti object-fit: cover) dengan titik fokus vertikal. */
/** Latar arena rata bawah & tengah, menutup layar penuh, diperbesar secukupnya sampai kaki hero jatuh di garis `floor` gambar. */
export function arenaCover(ar: number, floor: number) {
  const c = cover(2096 / 1184), feet = v.h - (c.top + c.height * 0.64), w0 = Math.max(v.w, v.h * ar), k = Math.max(1, feet / ((1 - floor) * (w0 / ar))), w = w0 * k, h = w / ar;
  return { left: (v.w - w) / 2, top: v.h - h, width: w, height: h };
}
export function cover(ar: number, fy = 0.5) { const w = Math.max(v.w, v.h * ar), h = w / ar; return { left: (v.w - w) / 2, top: (v.h - h) * fy, width: w, height: h }; }
