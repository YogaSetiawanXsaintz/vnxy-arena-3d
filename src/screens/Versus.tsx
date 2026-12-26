import { useEffect, useLayoutEffect, useMemo, useRef, type CSSProperties } from 'react';
import { ELEMENTS, EL_SCENE, PETS, powerOf, type PetId } from '../data';
import { active, nameOf, type Side, type Team } from '../battle';
import { Icon } from '../icons';
import { view } from '../view';
import { Btn, Face, fmt, Logo } from '../ui';

/** Lama tampil paling sebentar (ms), supaya kedua hero sempat terlihat. */
export const VS_MIN = 2600, VS_OUT = 420;
/** Kemajuan pemuatan sebenarnya. done === total = siap bertanding. */
export interface Load { done: number; total: number; label: string }

const hsl = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; return { h: !d ? 0 : 60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4), s: !d ? 0 : d / (1 - Math.abs(2 * l - 1)), l }; };
type Hsl = ReturnType<typeof hsl>;
const css = (c: Hsl, l = c.l) => `hsl(${Math.round(c.h)}, ${Math.round(c.s * 100)}%, ${Math.round(l * 100)}%)`;
/** Warna neon kedua sisi dari warna hero; bila terlalu mirip, sisi lawan digeser supaya tetap terbaca beda. */
function neon(a: PetId, b: PetId): Record<Side, Hsl> {
  const fix = (c: Hsl) => ({ h: c.h, s: Math.max(0.75, c.s), l: Math.min(0.64, Math.max(0.56, c.l)) }), x = fix(hsl(PETS[a].color)), y = fix(hsl(PETS[b].color));
  if (Math.abs(((x.h - y.h + 540) % 360) - 180) < 32) y.h = (x.h + (x.h > 200 && x.h < 330 ? 130 : 198)) % 360; return { me: x, ai: y };
}

// Semua efek berat (cahaya, warna, titik, garis) digambar SEKALI ke kanvas, lalu animasinya hanya menggeser gambar jadi. Jangan ganti ke filter/blend CSS: itu dihitung ulang tiap frame di HP.
const TOP: Record<Side, number> = { me: 58.7, ai: 59.3 }, BOT: Record<Side, number> = { me: 43.7, ai: 44.3 };
const pic = async (src: string) => { const i = new Image(); i.src = import.meta.env.BASE_URL + src; await i.decode(); return i; };
function drawPanel(cv: HTMLCanvasElement, side: Side, c: Hsl, img?: HTMLImageElement) {
  const v = view(), H = 480, full = (H * v.w) / v.h, me = side === 'me', x0 = me ? 0 : (BOT.ai / 100) * full, W = Math.round(me ? (TOP.me / 100) * full : full - x0), g = cv.getContext('2d')!; cv.width = W; cv.height = H;
  g.beginPath(); if (me) { g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo((BOT.me / 100) * full, H); g.lineTo(0, H); } else { g.moveTo((TOP.ai / 100) * full - x0, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(0, H); } g.clip();
  g.fillStyle = '#05040f'; g.fillRect(0, 0, W, H);
  if (img) { const k = Math.max(W / img.width, H / img.height) * 1.04; g.drawImage(img, (W - img.width * k) / 2, (H - img.height * k) / 2, img.width * k, img.height * k); g.fillStyle = '#05040f80'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'color'; g.globalAlpha = 0.75; g.fillStyle = css(c); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  const side2 = g.createLinearGradient(me ? 0 : W, 0, me ? W : 0, 0); side2.addColorStop(0, '#05040f20'); side2.addColorStop(1, '#05040fc8'); g.fillStyle = side2; g.fillRect(0, 0, W, H);
  const hx = me ? 0.24 * full : 0.78 * full - x0, glow = g.createRadialGradient(hx, H * 0.45, 0, hx, H * 0.45, H * 0.62); glow.addColorStop(0, css(c)); glow.addColorStop(1, css(c).replace('hsl', 'hsla').replace(')', ', 0)')); g.globalAlpha = 0.75; g.fillStyle = glow; g.fillRect(0, 0, W, H);
  g.strokeStyle = css(c); for (let i = 0, x = -60; x < W + H; x += 34 + (i % 3) * 22, i++) { g.globalAlpha = i % 2 ? 0.22 : 0.34; g.lineWidth = i % 3 ? 1.2 : 3; g.beginPath(); g.moveTo(x, 0); g.lineTo(x - H * 0.27, H); g.stroke(); }
  g.fillStyle = css(c, 0.72); g.globalAlpha = 0.6; const cx = me ? 0 : W, cy = me ? 0 : H; g.beginPath(); for (let y = 0; y < H; y += 9) for (let x = 0; x < W; x += 9) { const r = 3.4 * (1 - Math.hypot(x - cx, y - cy) / (H * 0.7)); if (r > 0.4) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } } g.fill(); g.globalAlpha = 1;
}
function drawHero(cv: HTMLCanvasElement, img: HTMLImageElement, c: Hsl, flip: boolean) {
  const W = 480, H = 720, p = 44, g = cv.getContext('2d')!, k = Math.min((W - p * 2) / img.width, (H - p) / img.height), w = img.width * k, h = img.height * k; cv.width = W; cv.height = H; if (flip) { g.translate(W, 0); g.scale(-1, 1); }
  for (const [blur, col] of [[40, css(c)], [9, css(c, 0.8)]] as const) { g.shadowBlur = blur; g.shadowColor = col; g.drawImage(img, (W - w) / 2, p, w, h); }
}
function drawLetters(cv: HTMLCanvasElement, v: HTMLImageElement, s: HTMLImageElement, a: Hsl, b: Hsl) {
  cv.width = 660; cv.height = 490; const out = cv.getContext('2d')!; for (const [m, c, x, y] of [[v, a, 6, 6], [s, b, 304, 48]] as const) {
    const t = document.createElement('canvas'); t.width = 345; t.height = 430; const g = t.getContext('2d')!; g.drawImage(m, 0, 0, 345, 430); g.globalCompositeOperation = 'source-in'; const q = g.createLinearGradient(60, 0, 280, 430); q.addColorStop(0, css(c, 0.8)); q.addColorStop(0.45, css(c)); q.addColorStop(1, css(c, 0.36)); g.fillStyle = q; g.fillRect(0, 0, 345, 430);
    out.shadowColor = '#000'; out.shadowBlur = 14; out.shadowOffsetY = 7; out.drawImage(t, x, y); }
}

/** Bar muat: diperbarui langsung ke elemennya, tanpa menggambar ulang seluruh layar. onFull dipanggil sekali, setelah pemain benar-benar melihat 100%. */
function Bar({ load, onFull }: { load: Load; onFull: () => void }) {
  const bar = useRef<HTMLElement>(null), txt = useRef<HTMLSpanElement>(null), pc = useRef(0);
  useEffect(() => {
    const goal = load.done >= load.total ? 100 : ((load.done + 0.85) / load.total) * 100; let end = 0;
    const t = setInterval(() => { const p = pc.current, n = goal === 100 ? Math.min(100, p + Math.max(4, (100 - p) * 0.3)) : p + (goal - p) * 0.09; pc.current = n; if (bar.current) bar.current.style.transform = `translateX(${n - 100}%)`; if (txt.current) txt.current.textContent = `Memuat… ${Math.floor(n)}%`; if (n >= 100) { clearInterval(t); end = window.setTimeout(onFull, 380); } }, 100);
    return () => { clearInterval(t); clearTimeout(end); };
  }, [load.done, load.total]);
  return <><div className="vbar"><i><b ref={bar} /></i></div><p><Icon n="bolt" s={2.4} /><span ref={txt}>Memuat… 0%</span></p><small>{load.label}</small></>;
}
const BOLT = 'M590 -20 566 120 584 128 548 262 570 270 528 420 552 426 505 580 530 588 484 742 500 748 440 1020';
const TWIG = ['M566 120 520 170 530 196 488 240', 'M548 262 612 318 600 344 660 392', 'M528 420 470 470 482 492 430 540', 'M505 580 566 640 556 660 604 720', 'M484 742 440 790 450 806 410 850'];

/** boss = tampilkan lawan terakhir (bos) sebagai wajah tim lawan. */
export function Versus({ teams, boss, load, out, err, onBack, onFull }: { teams: Record<Side, Team>; boss: boolean; load: Load; out: boolean; err: boolean; onBack: () => void; onFull: () => void }) {
  const f = { me: active(teams.me), ai: boss ? teams.ai.list[teams.ai.list.length - 1] : active(teams.ai) }, c = useMemo(() => neon(f.me.pet, f.ai.pet), []), col = { me: css(c.me), ai: css(c.ai) }, tip = useMemo(() => { const t = (id: PetId) => { const k = PETS[id].skills[(['s1', 's2', 's3', 'ulti'] as const)[Math.floor(Math.random() * 4)]]; return `${k.name}: ${k.short ?? k.desc}`; }; return { me: t(f.me.pet), ai: t(f.ai.pet) }; }, []);
  const panel = { me: useRef<HTMLCanvasElement>(null), ai: useRef<HTMLCanvasElement>(null) }, hero = { me: useRef<HTMLCanvasElement>(null), ai: useRef<HTMLCanvasElement>(null) }, vs = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    for (const s of ['me', 'ai'] as const) { const id = f[s].pet; drawPanel(panel[s].current!, s, c[s]);
      void pic(`art/${id}.webp`).then((i) => { const cv = hero[s].current; if (cv) { drawHero(cv, i, c[s], s === 'ai'); cv.classList.add('in'); } }).catch(() => undefined);
      void pic(`lobby/${EL_SCENE[PETS[id].el]}-kecil.webp`).then((i) => { if (panel[s].current) drawPanel(panel[s].current, s, c[s], i); }).catch(() => undefined); }
    void Promise.all([pic('vs/v.webp'), pic('vs/s.webp')]).then(([v, s]) => { if (vs.current) { drawLetters(vs.current, v, s, c.me, c.ai); vs.current.classList.add('in'); } }).catch(() => undefined);
  }, []);
  const half = (s: Side) => { const e = ELEMENTS[PETS[f[s].pet].el]; return <><canvas ref={panel[s]} className={`vh ${s}`} style={{ width: (s === 'me' ? TOP.me : 100 - BOT.ai) + '%' }} /><span className={`vbits ${s}`} style={{ color: css(c[s], 0.8) }} aria-hidden>{[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ left: 6 + i * 19 + '%', animationDelay: -i * 1.3 + 's', animationDuration: 4 + (i % 3) + 's' }}><Icon n={e.icon} s={1.6 + (i % 3)} /></span>)}</span><canvas ref={hero[s]} className={`vhero ${s}`} /></>; };
  const plate = (s: Side) => { const x = f[s], e = ELEMENTS[PETS[x.pet].el], t = teams[s]; return <div className={`vplate ${s}`} style={{ ['--c' as string]: col[s] }}><span className="vel"><Icon n={e.icon} s={5.4} /></span><div className="vname"><small>{x.trainer}</small><b className={nameOf(x).length > 12 ? 'long' : ''}>{nameOf(x)}</b><p><span>Lv.{x.level}</span><i>Power</i><strong>{fmt(powerOf({ hp: x.maxHp, atk: x.atk, spd: x.spd }))}</strong></p></div>{t.list.length > 1 && <div className="mates">{t.list.map((m, i) => m !== x && <Face key={i} id={m.pet} />)}</div>}</div>; };
  return <div className={`vsx ${out ? 'out' : ''}`} style={{ ['--a' as string]: col.me, ['--b' as string]: col.ai } as CSSProperties}>
    {half('me')}{half('ai')}
    <svg className="vbolt" viewBox="400 0 300 1000" preserveAspectRatio="none" aria-hidden><path className="g" d={BOLT} />{TWIG.map((d) => <path key={d} className="t" d={d} />)}<path className="w" d={BOLT} /></svg>
    <canvas ref={vs} className="vletters" role="img" aria-label="VS" />
    <div className="vtop"><Logo /><h1><span>Memuat Pertandingan</span></h1></div>
    <i className="vfoot" />{plate('me')}{plate('ai')}
    <p className="vtip me"><b>TIP:</b> {tip.me}</p><p className="vtip ai"><b>TIP:</b> {tip.ai}</p>
    <div className="vload">{err ? <><p className="verr">Karakter gagal dimuat. Periksa koneksi internet.</p><Btn kind="gold" onClick={onBack}>Kembali</Btn></> : <Bar load={load} onFull={onFull} />}</div>
  </div>;
}
