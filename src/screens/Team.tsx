import { useState } from 'react';
import { ELEMENTS, PETS, PET_IDS, roleOf, ROLES, TEAM_SIZE, type El, type PetId, type Role } from '../data';
import { Icon } from '../icons';
import { sfx } from '../sound';
import { setTeam, useSave } from '../store';
import { Btn, ElBadge, Face, Modal, Tags } from '../ui';

/** Baris tiga hero dalam tim. */
export function TeamRow({ onTap }: { onTap?: (i: number) => void }) {
  const s = useSave();
  return <div className="trow">{Array.from({ length: TEAM_SIZE }, (_, i) => { const id = s.team[i]; return <button type="button" key={i} className={`tslot ${i === 0 ? 'lead' : ''}`} aria-label={id ? PETS[id].name : 'Slot kosong'} onClick={() => { sfx.tap(); onTap?.(i); }}>{id ? <><Face id={id} /><ElBadge id={id} s={3.200} /><small>{PETS[id].name}</small></> : <><span className="ava empty"><Icon n="users" s={4} /></span><small>Kosong</small></>}{i === 0 && <i className="cr"><Icon n="crown" s={2.600} /></i>}</button>; })}</div>;
}
const RING: El[] = ['air', 'api', 'es', 'alam', 'petir', 'air'];
const Chip = ({ e }: { e: El }) => <span className="echip" style={{ background: ELEMENTS[e].color }}><Icon n={ELEMENTS[e].icon} s={2.200} />{ELEMENTS[e].name}</span>;
export const Chart = () => <div className="chart">{RING.map((e, i) => <span key={i}>{i > 0 && <b>›</b>}<Chip e={e} /></span>)}<i /><Chip e="cahaya" /><b>⇄</b><Chip e="gelap" /></div>;

export function TeamModal({ onClose }: { onClose: () => void }) {
  const s = useSave(), [role, setRole] = useState<Role | null>(null), [last, setLast] = useState<PetId>(s.pet), mine = PET_IDS.filter((x) => s.owned[x] && (!role || PETS[x].role === role));
  const toggle = (id: PetId) => { setLast(id); if (s.team.includes(id)) { if (s.team.length > 1) { sfx.tap(); setTeam(s.team.filter((x) => x !== id)); } else sfx.no(); } else { sfx.up(); setTeam(s.team.length < TEAM_SIZE ? [...s.team, id] : [...s.team.slice(0, TEAM_SIZE - 1), id]); } };
  return <Modal onClose={onClose} className="team"><div className="th"><h2>Atur Tim</h2><Btn kind="gold" className="mini" onClick={onClose}>Selesai</Btn></div>
    <div className="tb"><div className="tl"><TeamRow onTap={(i) => { const id = s.team[i]; if (id) { setLast(id); setTeam([id, ...s.team.filter((x) => x !== id)]); } }} /><p>Ketuk slot untuk menjadikannya ketua. Ketua maju duluan.</p><div className="tinfo"><b>{PETS[last].name}</b><Tags id={last} /><p>{roleOf(PETS[last]).desc}</p></div></div>
      <div className="tr"><div className="rf"><button type="button" className={!role ? 'on' : ''} onClick={() => setRole(null)}>Semua</button>{(Object.keys(ROLES) as Role[]).map((r) => <button type="button" key={r} className={role === r ? 'on' : ''} onClick={() => { sfx.tap(); setRole(r); }}>{ROLES[r].name}</button>)}</div>
        <div className="roster scr">{mine.map((id) => { const n = s.team.indexOf(id); return <button type="button" key={id} className={n >= 0 ? 'in' : ''} onClick={() => toggle(id)}><Face id={id} /><ElBadge id={id} s={3} />{n >= 0 && <u>{n + 1}</u>}<small>{PETS[id].name}</small><em>Lv.{s.owned[id]}</em></button>; })}{!mine.length && <p className="empty">Belum punya hero dengan role ini.</p>}</div></div></div>
    <Chart /></Modal>;
}
