import { view } from './view';
/**
 * Sentuhan yang andal di WebView Android:
 * - Tombol tetap merespons walau jempol lain masih menempel di layar (browser tidak mengirim "click" saat ada dua jari).
 * - Daftar (.scr) tetap bisa digeser bila scroll bawaan browser tidak mau jalan, dan bisa ditarik dengan mouse.
 */
interface P { x: number; y: number; lx: number; ly: number; far: number; btn: HTMLElement | null; sc: HTMLElement | null; drag: boolean; vx: number; vy: number; t: number }
const now = new Map<number, P>(), TAP = 16, DRAG = 24; let block = 0, glide = 0;
const button = (t: EventTarget | null) => (t as Element | null)?.closest?.('button') as HTMLElement | null;
const local = (dx: number, dy: number) => (view().rotated ? [dy, -dx] : [dx, dy]);
addEventListener('pointerdown', (e) => {
  cancelAnimationFrame(glide);
  now.set(e.pointerId, { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, far: 0, btn: button(e.target), sc: (e.target as Element).closest?.('.scr') as HTMLElement | null, drag: false, vx: 0, vy: 0, t: e.timeStamp });
}, true);
addEventListener('pointermove', (e) => {
  const p = now.get(e.pointerId); if (!p) return; p.far = Math.max(p.far, Math.hypot(e.clientX - p.x, e.clientY - p.y));
  // bila scroll bawaan jalan, browser mengirim pointercancel lebih dulu dan bagian ini tidak dipakai
  if (p.sc && p.far > (e.pointerType === 'mouse' ? 6 : DRAG)) {
    const [dx, dy] = local(e.clientX - p.lx, e.clientY - p.ly), dt = Math.max(1, e.timeStamp - p.t); if (p.drag) { p.sc.scrollLeft -= dx; p.sc.scrollTop -= dy; p.vx = p.vx * 0.6 + (dx / dt) * 0.4; p.vy = p.vy * 0.6 + (dy / dt) * 0.4; } p.drag = true;
  }
  p.lx = e.clientX; p.ly = e.clientY; p.t = e.timeStamp;
}, true);
addEventListener('pointercancel', (e) => now.delete(e.pointerId), true);
document.addEventListener('pointerup', (e) => {
  const p = now.get(e.pointerId); now.delete(e.pointerId); if (!p) return;
  if (p.drag) {
    block = performance.now() + 350; let { vx, vy } = p, last = performance.now(); const sc = p.sc!; if (e.timeStamp - p.t > 80) return;
    const go = (t: number) => { const dt = Math.min(40, t - last); last = t; sc.scrollLeft -= vx * dt; sc.scrollTop -= vy * dt; const f = Math.exp(-dt / 260); vx *= f; vy *= f; if (Math.hypot(vx, vy) > 0.03) glide = requestAnimationFrame(go); }; glide = requestAnimationFrame(go); return;
  }
  if (e.pointerType === 'mouse' || !p.btn?.isConnected || p.far > TAP || button(document.elementFromPoint(e.clientX, e.clientY)) !== p.btn) return;
  p.btn.click(); block = performance.now() + 500; // "click" bawaan yang menyusul diabaikan supaya tidak terpencet dua kali
});
addEventListener('click', (e) => { if (e.isTrusted && e.detail > 0 && performance.now() < block) { e.stopPropagation(); e.preventDefault(); } }, true);
