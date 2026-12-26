import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ELEMENTS, PETS, rarityName, roleOf, statsAt, type PetId, type Rarity } from './data';
import { Coin, Gem, Icon } from './icons';
import { sfx } from './sound';
import { UNLIMITED, useSave } from './store';
import { stage } from './three/stage';
import { cover, useView, view } from './view';

export type Go = (s: string) => void;
export const fmt = (n: number) => n.toLocaleString('id-ID');
export function Btn({ children, onClick, kind = 'blue', className = '', disabled, style, label }: { children: ReactNode; onClick?: () => void; kind?: string; className?: string; disabled?: boolean; style?: CSSProperties; label?: string }) {
  return <button type="button" aria-label={label} className={`btn ${kind} ${className}`} disabled={disabled} style={style} onClick={() => { sfx.tap(); onClick?.(); }}>{children}</button>;
}
export function Wallet() { const s = useSave(); return <div className="wallet"><span className="pill"><Coin s={4.4} /><b className={UNLIMITED ? 'inf' : ''}>{UNLIMITED ? '∞' : fmt(s.coins)}</b></span><span className="pill"><Gem s={4.2} /><b className={UNLIMITED ? 'inf' : ''}>{UNLIMITED ? '∞' : fmt(s.gems)}</b></span></div>; }
export function Top({ icon, title, go }: { icon: string; title: string; go: Go }) {
  return <header className="top"><div className="ttl"><span className="orb"><Icon n={icon} s={4} /></span><h1>{title}</h1></div><Wallet /><Btn className="sq" onClick={() => go('home')} label="Kembali ke Home"><Icon n="home" s={4} /></Btn></header>;
}
export const Badge = ({ r }: { r: Rarity }) => <span className={`badge r-${r}`}>{rarityName(r)}</span>;
export function Price({ id, s = 3 }: { id: PetId; s?: number }) { const p = PETS[id].price; return p.coin ? <span className="price"><Coin s={s} />{fmt(p.coin)}</span> : <span className="price gem"><Gem s={s} />{p.gem}</span>; }
/** Geser foto wajah di lingkaran untuk hero bertanduk/berhiasan tinggi. */
const FACE: Partial<Record<PetId, string>> = { zappy: '50% 42%', frosty: '50% 55%', celestor: '50% 45%', voltrix: '50% 40%', terron: '50% 40%', aquaris: '50% 25%', solaris: '50% 15%', ignara: '50% 20%' };
export const Art = ({ id, className = '' }: { id: PetId; className?: string }) => <img className={`art ${className}`} style={{ ['--fy' as string]: FACE[id] ?? '50% 0' }} src={`${import.meta.env.BASE_URL}art/${id}.webp`} alt="" draggable={false} />;
export function Stats({ id, lv, next }: { id: PetId; lv: number; next?: boolean }) {
  const a = statsAt(id, lv), b = statsAt(id, lv + 1);
  return <dl className={`stats ${next ? 'next' : ''}`}>{([['heart', 'HP', a.hp, b.hp, '#ff4d6d'], ['sword', 'ATK', a.atk, b.atk, '#ffa53d'], ['wing', 'SPD', a.spd, b.spd, '#7fd6ff']] as const).map(([i, n, x, y, c]) => <div key={n}><dt><Icon n={i} s={3.2} style={{ color: c }} />{n}</dt><dd>{x}{next && <em>{y}</em>}</dd></div>)}</dl>;
}
/** mini = satu baris kecil, menyatu dengan profil di lobby. */
export const Logo = ({ mini = false }: { mini?: boolean }) => <div className={mini ? 'minilogo' : 'logo'}><svg viewBox="0 0 60 66" aria-hidden><path d="M30 1 38 20 57 8 50 38 30 65 10 38 3 8 22 20z" fill="#1d7bff" /><path d="M30 1 38 20 30 34 22 20z" fill="#bff3ff" /><path d="M57 8 50 38 30 48 38 20z" fill="#45c4ff" /><path d="M3 8 10 38 30 48 22 20z" fill="#7fdcff" /><path d="M10 38 30 48 50 38 30 65z" fill="#1560e0" /></svg><div><b>VNXY</b><i>ARENA</i></div></div>;
/** Menu samping gaya melayang: ikon di atas, tulisan di bawah. Tambah menu: satu baris di sini. Adventure & Battle ada di tombol MODE. */
const NAV: [string, string, string][] = [['profil', 'Profil', 'user'], ['collection', 'Collection', 'cards'], ['shop', 'Shop', 'shop'], ['upgrade', 'Upgrade', 'up']];
export const Side = ({ on, go }: { on?: string; go: Go }) => <nav>{NAV.map(([k, t, i]) => <button type="button" key={k} className={`nav ${k === on ? 'on' : ''}`} onClick={() => { sfx.tap(); go(k); }}><Icon n={i} s={5.4} /><span>{t}</span></button>)}</nav>;
/** Nama hero yang sedang tampil, di bawah podium lobby. */
export function PetName({ id, style }: { id: PetId; style?: CSSProperties }) { const s = useSave(), p = PETS[id]; return <div className={`petname r-${p.rarity}`} style={style}><b>{p.name}</b><em>{rarityName(p.rarity)}</em><span>Lv.{s.owned[id]}</span></div>; }
/** Tempat karakter 3D berdiri: telapak kaki di tepi bawah kotak, tinggi mengikuti kotak. */
export function PetSpot({ pet, name = 'show', yaw = 0, turnable = true, style, onTap }: { pet: PetId; name?: string; yaw?: number; turnable?: boolean; style?: CSSProperties; onTap?: () => void }) {
  const el = useRef<HTMLDivElement>(null), drag = useRef<{ p: number; m: number } | null>(null);
  useEffect(() => { const s = { key: name, pet, el: el.current!, yaw, turnable }; stage.add(s); return () => stage.remove(s); }, [pet, name, yaw, turnable]);
  const pos = (e: React.PointerEvent) => (view().rotated ? e.clientY : e.clientX);
  return <div ref={el} className="spot" style={style}
    onPointerDown={(e) => { if (!turnable) return; drag.current = { p: pos(e), m: 0 }; e.currentTarget.setPointerCapture(e.pointerId); }}
    onPointerMove={(e) => { const d = drag.current; if (!d) return; const x = pos(e) - d.p; d.p += x; d.m += Math.abs(x); stage.turn(name, x * 0.012); }}
    onPointerUp={() => { const d = drag.current; drag.current = null; if (d && d.m < 6) { sfx.tap(); stage.play(name, 'wave'); onTap?.(); } }} />;
}
export function Cover({ ar, fy, children, className = '' }: { ar: number; fy?: number; children?: ReactNode; className?: string }) { useView(); return <div className={`cover ${className}`} style={cover(ar, fy)}>{children}</div>; }
/** Jendela selalu di atas karakter 3D, jadi dipasang langsung di akar game. */
export function Modal({ children, onClose, className = '' }: { children: ReactNode; onClose?: () => void; className?: string }) { return createPortal(<div className="modal" onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}><div className={`panel box ${className}`} role="dialog">{children}</div></div>, document.getElementById('game')!); }

export const ElBadge = ({ id, s = 3.800, className = '' }: { id: PetId; s?: number; className?: string }) => { const e = ELEMENTS[PETS[id].el]; return <span className={`elb ${className}`} title={e.name} style={{ width: s + 'rem', height: s + 'rem', background: e.color }}><Icon n={e.icon} s={s * 0.68} /></span>; };
export const Tags = ({ id }: { id: PetId }) => { const p = PETS[id], e = ELEMENTS[p.el], r = roleOf(p); return <div className="tags"><span style={{ background: e.color }}><Icon n={e.icon} s={2.4} />{e.name}</span><span><Icon n={r.icon} s={2.4} />{r.name}</span></div>; };
export const Face = ({ id, children, className = '', ...r }: { id: PetId; children?: ReactNode; className?: string } & React.HTMLAttributes<HTMLSpanElement>) => <span {...r} className={`ava ${className}`} style={{ background: `radial-gradient(circle at 50% 30%, ${PETS[id].color}, #0a1238 78%)` }}><Art id={id} />{children}</span>;
