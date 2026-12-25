import type { CSSProperties, ReactNode } from 'react';
import { Icon } from '../icons';
import { sfx } from '../sound';
import { AI_REWARD } from '../data';
import { aiLeft, useSave } from '../store';
import { Modal } from '../ui';

/** Popup PILIH MODE dari tombol MODE di Home. Gambar kartu: public/mode/<img>.webp. */
function Card({ img, pos, color, icon, title, text, act, className = '', onTap, children }: { img: string; pos: string; color: string; icon: string; title: string; text: string; act: ReactNode; className?: string; onTap?: () => void; children?: ReactNode }) {
  return <button type="button" className={`mcard ${className}`} disabled={!onTap} style={{ ['--c' as string]: color, backgroundImage: `var(--shade),url(${import.meta.env.BASE_URL}mode/${img}.webp)`, backgroundPosition: `center,${pos}` } as CSSProperties} onClick={() => { sfx.tap(); onTap?.(); }}>{children}<span className="mico"><Icon n={icon} s={6} /></span><span className="mtx"><b>{title}</b><small>{text}</small></span>{act}</button>;
}
export function ModeModal({ onClose, onAdventure, onAi }: { onClose: () => void; onAdventure: () => void; onAi: () => void }) {
  const n = aiLeft(useSave()), soon = <em className="msoon">Segera hadir</em>;
  return <Modal onClose={onClose} className="modes3"><h2 className="mttl">PILIH MODE</h2><button type="button" className="mx" aria-label="Tutup" onClick={() => { sfx.tap(); onClose(); }}><Icon n="close" s={4.4} /></button>
    <Card className="adv3" img="adventure" pos="50% 22%" color="#ffbf3a" icon="map" title="Adventure" text="Kalahkan penjaga tiap realm." onTap={onAdventure} act={<span className="btn gold">PETA<Icon n="play" s={2.8} /></span>}><i className="ribbon">MULAI DARI SINI</i></Card>
    <Card img="ai" pos="50% 45%" color="#3aa8ff" icon="bot" title="Main Solo vs AI" text={n ? `Menang: +${AI_REWARD.first} diamond, sisa ${n}x hari ini.` : 'Tim 3 vs 3, kumpulkan koin dan EXP.'} onTap={onAi} act={<span className="btn cyan">MULAI<Icon n="play" s={2.6} /></span>} />
    <Card img="buat" pos="50% 45%" color="#a457ff" icon="door" title="Buat Room" text="Buat room dan undang teman." act={soon} />
    <Card className="gbg" img="gabung" pos="50% 10%" color="#30d584" icon="users" title="Gabung Room" text="Masukkan kode untuk bergabung." act={soon} />
  </Modal>;
}
