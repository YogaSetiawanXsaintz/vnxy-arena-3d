import { useEffect, useRef, useState } from 'react';
import { canUse, type Fighter } from '../battle';
import { PETS, REGEN, SKILL_KEYS, type SkillKey } from '../data';
import { Icon } from '../icons';
import { sfx } from '../sound';

/** Tombol skill gaya MOBA: selama cooldown tombol gelap, tidak bisa dipakai, dan menampilkan hitungan mundur detik. */
export function SkillPad({ me, my, onPick, onInfo, onRegen }: { me: Fighter; my: boolean; onPick: (k: SkillKey) => void; onInfo: (s: string) => void; onRegen: () => boolean }) {
  const [, draw] = useState(0), was = useRef<Record<string, boolean>>({}), [flash, setFlash] = useState<Record<string, number>>({}), [bad, setBad] = useState<{ k: SkillKey | 'regen'; n: number } | null>(null), hold = useRef(0), held = useRef(false);
  useEffect(() => {
    const t = setInterval(() => {
      for (const k of SKILL_KEYS) { const ok = canUse(me, k); if (ok && was.current[k] === false) { setFlash((f) => ({ ...f, [k]: Date.now() })); if (k !== 's1') sfx.ready(); } was.current[k] = ok; }
      const ok = me.regen <= 0; if (ok && was.current.regen === false) { setFlash((f) => ({ ...f, regen: Date.now() })); sfx.ready(); } was.current.regen = ok;
      draw((x) => x + 1);
    }, 66);
    return () => clearInterval(t);
  }, [me]);
  const p = PETS[me.pet], S = p.skills;
  const tapRegen = () => { if (onRegen()) { onInfo(`Regen: pulih ${REGEN.heal * 100}% HP.`); return; } sfx.no(); setBad((b) => ({ k: 'regen', n: (b?.n ?? 0) + 1 })); onInfo(me.regen > 0 ? `Regen masih cooldown, ${Math.ceil(me.regen)} detik lagi.` : me.hp >= me.maxHp ? 'HP masih penuh.' : 'Regen belum bisa dipakai.'); };
  const rg = me.regen > 0;
  return <><div className="skills" style={{ ['--c' as string]: p.color, ['--g' as string]: p.glow }}>{SKILL_KEYS.map((k) => {
    const s = S[k], ok = canUse(me, k), ult = k === 'ulti', cd = me.cd[k], left = ult ? 100 - me.energy : (cd / s.cd) * 100;
    return <button type="button" key={k} className={`sk ${k} ${ok ? (my ? 'go' : 'rest') : 'cd'} ${bad?.k === k ? 'bad' + (bad.n % 2) : ''}`} aria-label={s.name} aria-disabled={!my || !ok} onContextMenu={(e) => e.preventDefault()} onPointerEnter={(e) => { if (e.pointerType === 'mouse' && my) onInfo(`${s.name}: ${s.short ?? s.desc}`); }}
      onPointerDown={() => { held.current = false; hold.current = window.setTimeout(() => { held.current = true; onInfo(`${s.name}: ${s.short ?? s.desc}`); }, 420); }} onPointerUp={() => clearTimeout(hold.current)} onPointerLeave={() => clearTimeout(hold.current)}
      onClick={() => { if (held.current) return; if (my && ok) { sfx.tap(); onPick(k); return; } sfx.no(); setBad((b) => ({ k, n: (b?.n ?? 0) + 1 })); onInfo(ok ? 'Tunggu giliranmu.' : ult ? `${s.name} butuh energi 100%.` : `${s.name} masih cooldown, ${Math.ceil(cd)} detik lagi.`); }}>
      <span className="in">{s.img ? <img className="skimg" src={`${import.meta.env.BASE_URL}skill/${s.img}.webp`} alt="" draggable={false} /> : <Icon n={s.icon} s={ult ? 7.5 : 4.8} />}{!ok && <><span className="sweep" style={{ ['--l' as string]: left + '%' }} /><u>{ult ? <>{me.energy}<small>%</small></> : cd < 1 ? cd.toFixed(1) : Math.ceil(cd)}</u></>}{ok && flash[k] && <span className="flash" key={flash[k]} />}<i>{ult ? 'Ulti' : k.toUpperCase()}</i></span><small>{s.name}</small></button>;
  })}</div>
    <button type="button" className={`sk regen ${rg ? 'cd' : 'go'} ${bad?.k === 'regen' ? 'bad' + (bad.n % 2) : ''}`} aria-label="Regen" onContextMenu={(e) => e.preventDefault()} onClick={tapRegen}><span className="in"><Icon n="regen" s={6} />{rg && <><span className="sweep" style={{ ['--l' as string]: (me.regen / REGEN.cd) * 100 + '%' }} /><u>{me.regen < 1 ? me.regen.toFixed(1) : Math.ceil(me.regen)}</u></>}{!rg && flash.regen && <span className="flash" key={flash.regen} />}</span><small>Regen</small></button></>;
}
