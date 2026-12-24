import { useState } from 'react';
import { LOGIN, LOGIN_FULL, PETS, type PetId } from '../data';
import { Coin, Gem, Icon } from '../icons';
import { sfx } from '../sound';
import { claimLogin, loginReady, useSave } from '../store';
import { Art, Badge, Btn, fmt, Modal, Stats, Tags } from '../ui';

/** Hadiah login 7 hari. */
export function LoginModal({ onClose, toast }: { onClose: () => void; toast: (t: string) => void }) {
  const s = useSave(), [hero, setHero] = useState<PetId | null>(null), ready = loginReady(s), done = !ready && s.login.n === 0 ? 7 : s.login.n;
  const take = () => { const w = claimLogin(); if (!w) return; if (w.hero) { sfx.win(); setHero(w.hero); } else { sfx.coin(); toast(`Hadiah login: +${fmt(w.coin || w.gem)} ${w.coin ? 'koin' : 'diamond'}!`); } };
  if (hero) return <Modal onClose={onClose} className="gotpet"><h2>Kamu dapat hero Mythic!</h2><div className="buy"><Art id={hero} /><div><h2>{PETS[hero].name}</h2><Badge r="MYTHIC" /><Tags id={hero} /><Stats id={hero} lv={1} /></div></div><div className="row"><Btn kind="gold" onClick={onClose}>Mantap!</Btn></div></Modal>;
  return <Modal onClose={onClose} className="login"><h2>Hadiah Login 7 Hari</h2><p>Ambil satu hadiah tiap hari. Hari yang terlewat tidak mengulang dari awal.</p>
    <div className="days">{LOGIN.map((w, i) => <div key={i} className={`day ${i < done ? 'ok' : i === done && ready ? 'now' : ''} ${w.mythic ? 'myth' : ''}`}><b>Hari {i + 1}</b>{w.mythic ? <><span className="mh"><Icon n="crown" s={5} /><strong>Hero Mythic acak</strong></span><small>Pasti yang belum kamu punya.<br />Sudah lengkap? Jadi {LOGIN_FULL} diamond.</small></> : <>{w.coin ? <Coin s={6} /> : <Gem s={6} />}<strong>{fmt(w.coin || w.gem || 0)}</strong></>}{i < done && <span className="okk"><Icon n="check" s={5} /></span>}</div>)}</div>
    <div className="row"><Btn kind="navy" onClick={onClose}>Tutup</Btn><Btn kind="gold" disabled={!ready} onClick={take}>{ready ? `Ambil hari ${s.login.n + 1}` : 'Kembali besok'}</Btn></div></Modal>;
}
