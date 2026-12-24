import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { ELEMENTS, EL_SCENE, LOBBIES, PETS, powerOf, type PetId } from '../data';
import { active, nameOf, type Side, type Team } from '../battle';
import { Icon } from '../icons';
import { sfx } from '../sound';
import { Art, Btn, Face, fmt, Logo } from '../ui';

/** Lama tampil paling sebentar (ms), supaya kedua hero sempat terlihat. */
export const VS_MIN = 2600, VS_OUT = 420;
/** Kemajuan pemuatan sebenarnya. done === total = siap bertanding. */
export interface Load { done: number; total: number; label: string }

const hsl = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; return { h: !d ? 0 : 60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4), s: !d ? 0 : d / (1 - Math.abs(2 * l - 1)), l }; };
/** Warna neon kedua sisi dari warna hero; bila terlalu mirip, sisi lawan digeser supaya tetap terbaca beda. */
function neon(a: PetId, b: PetId): Record<Side, string> {
  const x = hsl(PETS[a].color), y = hsl(PETS[b].color), css = (c: typeof x) => `hsl(${Math.round(c.h)} ${Math.round(Math.max(0.75, c.s) * 100)}% ${Math.round(Math.min(0.64, Math.max(0.56, c.l)) * 100)}%)`;
  const gap = Math.abs(((x.h - y.h + 540) % 360) - 180); if (gap < 32) y.h = (x.h + (x.h > 200 && x.h < 330 ? 130 : 230)) % 360; return { me: css(x), ai: css(y) };
}
const BOLT = 'M590 -20 566 120 584 128 548 262 570 270 528 420 552 426 505 580 530 588 484 742 500 748 440 1020';
const TWIG = ['M566 120 520 170 530 196 488 240', 'M548 262 612 318 600 344 660 392', 'M528 420 470 470 482 492 430 540', 'M505 580 566 640 556 660 604 720', 'M484 742 440 790 450 806 410 850'];

/** boss = tampilkan lawan terakhir (bos) sebagai wajah tim lawan. */
export function Versus({ teams, boss, load, out, err, onBack }: { teams: Record<Side, Team>; boss: boolean; load: Load; out: boolean; err: boolean; onBack: () => void }) {
  const f = { me: active(teams.me), ai: boss ? teams.ai.list[teams.ai.list.length - 1] : active(teams.ai) }, col = useMemo(() => neon(f.me.pet, f.ai.pet), []), tip = useMemo(() => { const t = (id: PetId) => { const k = PETS[id].skills[(['s1', 's2', 's3', 'ulti'] as const)[Math.floor(Math.random() * 4)]]; return `${k.name}: ${k.desc}`; }; return { me: t(f.me.pet), ai: t(f.ai.pet) }; }, []);
  const [pc, setPc] = useState(0);
  useEffect(() => { const a = setTimeout(sfx.thunder, 480); return () => clearTimeout(a); }, []);
  // Bar mengikuti pemuatan asli: merayap di dalam langkah yang sedang berjalan, dan baru 100% saat semua selesai
  useEffect(() => { const goal = load.done >= load.total ? 100 : ((load.done + 0.85) / load.total) * 100, t = setInterval(() => setPc((p) => (Math.abs(goal - p) < 0.4 ? goal : p + (goal - p) * (goal === 100 ? 0.3 : 0.045))), 50); return () => clearInterval(t); }, [load.done, load.total]);
  const base = import.meta.env.BASE_URL, mask = (n: string): CSSProperties => { const u = `url(${base}vs/${n}.webp)`; return { WebkitMaskImage: u, maskImage: u }; };
  const half = (s: Side) => { const x = f[s], p = PETS[x.pet], e = ELEMENTS[p.el]; return <div className={`vh ${s}`} style={{ ['--c' as string]: col[s] }}>
    <img className="vscene" src={`${base}${LOBBIES[EL_SCENE[p.el]].file}.webp`} alt="" /><i className="vtint" /><i className="vline" /><i className="vdots" />
    <span className="vbits" aria-hidden>{Array.from({ length: 11 }, (_, i) => <span key={i} style={{ left: (i * 37 + 8) % 96 + '%', animationDelay: -((i * 0.83) % 4) + 's', animationDuration: 3 + (i % 4) * 0.7 + 's' }}><Icon n={e.icon} s={1.4 + (i % 3) * 0.9} /></span>)}</span>
    <div className="vhero"><Art id={x.pet} /></div></div>; };
  const plate = (s: Side) => { const x = f[s], e = ELEMENTS[PETS[x.pet].el], t = teams[s]; return <div className={`vplate ${s}`} style={{ ['--c' as string]: col[s] }}><span className="vel"><Icon n={e.icon} s={5.4} /></span><div className="vname"><small>{x.trainer}</small><b>{nameOf(x)}</b><p><span>Lv.{x.level}</span><i>Power</i><strong>{fmt(powerOf({ hp: x.maxHp, atk: x.atk, spd: x.spd }))}</strong></p></div>{t.list.length > 1 && <div className="mates">{t.list.map((m, i) => m !== x && <Face key={i} id={m.pet} />)}</div>}</div>; };
  return <div className={`vsx ${out ? 'out' : ''}`} style={{ ['--a' as string]: col.me, ['--b' as string]: col.ai } as CSSProperties}>
    {half('me')}{half('ai')}
    <svg className="vbolt" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden><path className="g" d={BOLT} />{TWIG.map((d) => <path key={d} className="t" d={d} />)}<path className="w" d={BOLT} /></svg>
    <div className="vletters" aria-label="VS"><i className="v" style={mask('v')} /><i className="s" style={mask('s')} /></div>
    <div className="vtop"><Logo /><h1><span>Memuat Pertandingan</span></h1></div>
    <i className="vfoot" />{plate('me')}{plate('ai')}
    <p className="vtip me"><b>TIP:</b> {tip.me}</p><p className="vtip ai"><b>TIP:</b> {tip.ai}</p>
    <div className="vload">{err ? <><p className="verr">Karakter gagal dimuat. Periksa koneksi internet.</p><Btn kind="gold" onClick={onBack}>Kembali</Btn></> : <><div className="vbar" role="progressbar" aria-valuenow={Math.round(pc)}><i style={{ width: pc + '%' }} /></div><p><Icon n="bolt" s={2.4} />Memuat… {Math.round(pc)}%</p><small>{load.label}</small></>}</div>
  </div>;
}
