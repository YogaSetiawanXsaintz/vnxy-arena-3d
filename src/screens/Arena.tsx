import { useCallback, useEffect, useRef, useState } from 'react';
import { aiPick, burnTick, canUse, endTurn, makeFighter, pay, resolve, starsFor, tick, useRegen, type Fighter, type Side } from '../battle';
import { EFFECT_NAME, PETS, PET_IDS, REALMS, stageInfo, STAGES, TURN_TIME, type PetId, type SkillKey } from '../data';
import { Coin, Gem, Icon } from '../icons';
import { sfx } from '../sound';
import { addReward, get, questDone, setStars } from '../store';
import { stage } from '../three/stage';
import { Art, Btn, Cover, fmt, Modal, PetSpot, type Go } from '../ui';
import { SkillPad } from './SkillPad';
import type { Match } from './Menus';

const AR = 2096 / 1184, wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const SPOT = { me: { left: '24%', top: '36%', width: '21%', height: '29.500%' }, ai: { left: '59%', top: '36%', width: '21%', height: '29.500%' } };
interface Pop { id: number; side: Side; text: string; cls: string }
interface End { win: boolean; stars: number; coin: number; gem: number; exp: number }

/** Penjaga stage biasa tidak punya Regen; bos dan AI BOT punya. */
const foe = (pet: PetId, lv: number, name: string, power: number, regen: boolean) => ({ ...makeFighter('ai', pet, lv, name, power), canRegen: regen });
function setup(m: Match) {
  const s = get(), lv = s.owned[s.pet] || 1, me = makeFighter('me', s.pet, lv, s.name || 'Trainer');
  if (m.mode === 'stage' && m.realm !== 'cyber') { const i = stageInfo(m.realm, m.stage), r = REALMS.find((x) => x.id === m.realm)!; return { me, ai: foe(i.enemy, i.level, `${i.boss ? 'BOS' : 'PENJAGA'} ${r.name.split(' ')[0].toUpperCase()}`, i.boss ? 0.8 : 0.74, i.boss) }; }
  const high = (x: PetId) => PETS[x].rarity === 'MYTHIC', pool = PET_IDS.filter((x) => x !== s.pet && (!high(x) || high(s.pet) || lv >= 8)); // hero Mythic baru muncul setelah level 8
  return { me, ai: makeFighter('ai', pool[Math.floor(Math.random() * pool.length)], Math.max(1, lv + Math.floor(Math.random() * 3) - 1), 'AI BOT', 0.88) };
}

export function Arena({ match, go, again }: { match: Match; go: Go; again: (m: Match) => void }) {
  const [, force] = useState(0), re = useCallback(() => force((x) => x + 1), []), f = useRef<Record<Side, Fighter>>(null!); if (!f.current) f.current = setup(match);
  const [turn, setTurn] = useState<Side | null>(null), [round, setRound] = useState(1), [log, setLog] = useState('Bersiap…'), [pops, setPops] = useState<Pop[]>([]), [end, setEnd] = useState<End | null>(null), [pause, setPause] = useState(false), [ready, setReady] = useState(false), [err, setErr] = useState(false), [dark, setDark] = useState(''), [left, setLeft] = useState(0);
  const pick = useRef<((k: SkillKey) => void) | null>(null), paused = useRef(false); paused.current = pause;
  const running = useRef(false), limit = useRef(0);
  const regen = useRef<(s: Side) => boolean>(() => false);
  const { me, ai } = f.current, realm = REALMS.find((r) => r.id === match.realm);

  useEffect(() => {
    let alive = true, id = 0; const F = f.current;
    const pop = (side: Side, text: string, cls: string) => { const n = ++id; setPops((p) => [...p, { id: n, side, text, cls }]); setTimeout(() => alive && setPops((p) => p.filter((x) => x.id !== n)), 1100); };
    regen.current = (side) => { const n = running.current && !paused.current ? useRegen(F[side]) : 0; if (!n) return false; stage.heal(side); pop(side, `+${n}`, 'heal'); re(); return true; };
    const hold = async (ms: number) => { await wait(ms); while (alive && paused.current) await wait(120); };
    const finish = async (win: boolean) => {
      running.current = false; stage.play(win ? 'me' : 'ai', 'win'); stage.play(win ? 'ai' : 'me', 'lose'); setTurn(null); (win ? sfx.win : sfx.lose)(); await hold(1700); if (!alive) return;
      let coin = 0, gem = 0, stars = 0; const exp = win ? 40 + F.ai.level * 8 : 12;
      if (match.mode === 'stage' && match.realm !== 'cyber') { questDone('explore'); if (win) { const i = stageInfo(match.realm, match.stage), had = get().stars[match.realm][match.stage - 1] || 0; stars = starsFor(F.me); coin = had ? Math.round(i.coin * 0.4) : i.coin; gem = had ? 0 : i.gem; setStars(match.realm, match.stage, stars); } } else if (win) { stars = starsFor(F.me); coin = 200 + 40 * F.ai.level; }
      if (win) questDone('win'); addReward(coin, gem, exp); setEnd({ win, stars, coin, gem, exp });
    };
    const act = async (side: Side, k: SkillKey) => {
      const a = F[side], other: Side = side === 'me' ? 'ai' : 'me', d = F[other], sk = PETS[a.pet].skills[k], who = side === 'me' ? 'Kamu' : a.trainer;
      pay(a, k); re(); setLog(`${who} memakai ${sk.name}!`); if (k === 'ulti') setDark(PETS[a.pet].color);
      const { impact, total } = stage.skill(side, other, a.pet, k); await hold(impact * 1000); if (!alive) return;
      const h = resolve(a, d, k); setDark('');
      if (sk.guard) { const g = sk.guard; stage.setShield(side, true); if (h.heal) pop(side, `+${h.heal}`, 'heal'); if (h.energy) pop(side, `+${h.energy}% Energi`, 'nrg'); setLog(`${who}: ${sk.name}. Tahan ${g.block * 100}% damage${g.reflect ? ' dan pantulkan sebagian' : g.heal ? ' dan pulihkan HP' : g.counter ? `, penyerang ${g.chance ? 'bisa ' : ''}${EFFECT_NAME[g.counter].toLowerCase()}` : ''}.`); }
      else {
        sfx.hit(); if (h.blocked) stage.setShield(other, false); stage.hit(other, k === 'ulti', d.hp <= 0); pop(other, `-${h.dmg}`, h.crit || k === 'ulti' ? 'crit' : h.blocked ? 'block' : 'dmg');
        if (h.reflect || h.counter) setTimeout(() => { if (!alive) return; stage.counter(other, side, d.pet); sfx.guard(); if (h.reflect) pop(side, `-${h.reflect}`, 'refl'); if (h.counter) pop(side, EFFECT_NAME[h.counter], h.counter); stage.setFrozen(side, a.ice); re(); }, 300);
        if (h.drain) pop(side, `+${h.drain}`, 'heal');
        stage.setFrozen(other, d.ice);
        if (h.effect) setTimeout(() => alive && pop(other, EFFECT_NAME[h.effect!], h.effect!), 260);
        setLog(`${who}: ${sk.name}, ${h.dmg} damage.${h.crit ? ' Kritikal!' : ''}${h.blocked ? h.reflect ? ` Dipantulkan ${h.reflect}!` : h.counter ? ` Penyerang ${EFFECT_NAME[h.counter].toLowerCase()}!` : ' Sebagian ditahan perisai.' : ''}${h.effect ? ` ${PETS[d.pet].name} ${EFFECT_NAME[h.effect].toLowerCase()}.` : ''}`);
      }
      re(); await hold(Math.max(500, (total - impact) * 1000)); endTurn(a); re();
    };
    // Jam battle: cooldown & batas giliran berjalan per detik, berhenti saat jeda
    let last = performance.now();
    const clock = setInterval(() => {
      const now = performance.now(), dt = Math.min(0.5, (now - last) / 1000); last = now; if (!running.current || paused.current) return;
      tick(F.me, dt); tick(F.ai, dt);
      if (pick.current && limit.current > 0) { limit.current -= dt; setLeft(Math.ceil(limit.current)); if (limit.current <= 0 && canUse(F.me, 's1')) pick.current('s1'); }
    }, 100);
    const run = async () => {
      try { await Promise.all([stage.load(F.me.pet), stage.load(F.ai.pet)]); } catch { if (alive) setErr(true); return; }
      if (!alive) return; setReady(true); running.current = true; let side: Side = F.me.spd >= F.ai.spd ? 'me' : 'ai', n = 0; setLog(side === 'me' ? 'Kamu lebih cepat, serang duluan!' : `${PETS[F.ai.pet].name} lebih cepat dan menyerang duluan.`); await hold(1000);
      while (alive) {
        const a = F[side]; setTurn(side); setRound(Math.floor(n / 2) + 1); const b = burnTick(a);
        if (b) { pop(side, `-${b}`, 'burn'); re(); if (a.hp <= 0) return finish(side !== 'me'); await hold(450); }
        if (a.stun) { setLog(`${PETS[a.pet].name} ${a.ice ? 'membeku' : 'pingsan'} dan kehilangan giliran.`); await hold(1100); a.stun = a.ice = false; stage.setFrozen(side, false); endTurn(a); re(); }
        else {
          let k: SkillKey; if (side === 'me') { setLog('Giliranmu. Pilih skill!'); limit.current = TURN_TIME; setLeft(TURN_TIME); k = await new Promise<SkillKey>((r) => { pick.current = r; re(); }); pick.current = null; limit.current = 0; setLeft(0); } else { await hold(700); if (!alive) return; if (a.hp < a.maxHp * 0.45 && regen.current(side)) await hold(600); k = aiPick(a); }
          if (!alive) return; await act(side, k); if (!alive) return; if (F.ai.hp <= 0) return finish(true); if (F.me.hp <= 0) return finish(false);
        }
        side = side === 'me' ? 'ai' : 'me'; n++; await hold(250);
      }
    };
    void run(); return () => { alive = false; running.current = false; clearInterval(clock); pick.current = null; };
  }, [match, re]);

  const my = turn === 'me' && !!pick.current;
  const hud = (x: Fighter) => { const p = PETS[x.pet], pc = (x.hp / x.maxHp) * 100; return <div className={`hud ${x.side} ${turn === x.side ? 'on' : ''}`} style={{ ['--c' as string]: x.side === 'me' ? p.color : '#ff4d5e' }}><span className="ava" style={{ background: `radial-gradient(circle at 50% 30%, ${p.color}, #0a1238 78%)` }}><Art id={x.pet} /></span><div className="hb"><small>{x.trainer}</small><b>{p.name} <i>Lv.{x.level}</i></b><div className={`bar hp ${pc < 30 ? 'low' : ''}`}><i style={{ width: pc + '%' }} /><span>{x.hp}/{x.maxHp}</span></div><div className="bar en"><i style={{ width: x.energy + '%' }} /><span>ENERGI {x.energy}%</span></div></div><div className="fxs">{x.burn > 0 && <em className="burn">Terbakar</em>}{x.slow > 0 && <em className="slow">Lemah</em>}{x.stun && <em className="stun">{x.ice ? 'Beku' : 'Pingsan'}</em>}{x.shield && <em className="shd">Perisai</em>}</div></div>; };
  return <>
    <main className="screen arena"><Cover ar={AR}><PetSpot name="me" pet={me.pet} yaw={0.85} turnable={false} style={SPOT.me} /><PetSpot name="ai" pet={ai.pet} yaw={-0.85} turnable={false} style={SPOT.ai} /></Cover><div className="dim" style={{ opacity: dark ? 1 : 0, ['--c' as string]: dark || '#000' }} /></main>
    <div className="over">
      <Cover ar={AR}><div className="hudpos" style={{ left: '32%' }}>{hud(me)}</div><div className="hudpos" style={{ left: '69.800%' }}>{hud(ai)}</div>{pops.map((p) => <span key={p.id} className={`pop ${p.cls}`} style={{ left: p.side === 'me' ? '34.500%' : '69.500%' }}>{p.text}</span>)}</Cover>
      <div className="alogo"><b>VNXY</b><i>PET ARENA</i></div>
      <div className="abar panel"><div><b>{match.mode === 'stage' ? `Stage ${match.stage}` : 'VS AI'}</b>{realm && <small style={{ color: realm.color }}>{realm.name}</small>}</div><span>Round {round}</span><strong className={turn === 'ai' ? 'foe' : ''}>{turn === 'ai' ? 'Giliran Lawan' : turn === 'me' ? <>Giliran Kamu{left > 0 && <em className={left <= 3 ? 'hurry' : ''}>{left}</em>}</> : 'Bersiap'}</strong></div>
      <Btn kind="red" className="pz" onClick={() => setPause(true)} label="Jeda"><Icon n="pause" s={3} />Pause</Btn>
      <SkillPad me={me} my={my} onPick={(k) => pick.current?.(k)} onInfo={setLog} onRegen={() => regen.current('me')} />
      <div className="log panel" aria-live="polite">{log}</div>
      {!ready && <div className="vs"><div><Art id={me.pet} /><b>{PETS[me.pet].name}</b></div><strong>VS</strong><div><Art id={ai.pet} /><b>{PETS[ai.pet].name}</b></div><p>{err ? 'Karakter gagal dimuat. Periksa koneksi internet.' : 'Memuat karakter 3D…'}</p>{err && <Btn kind="gold" onClick={() => go('home')}>Kembali</Btn>}</div>}
      {pause && !end && <Modal><h2>Jeda</h2><p>Keluar sekarang berarti battle ini tidak dihitung.</p><div className="row"><Btn kind="navy" onClick={() => go(match.mode === 'stage' ? 'adventure' : 'home')}>Keluar</Btn><Btn kind="gold" onClick={() => setPause(false)}>Lanjut</Btn></div></Modal>}
      {end && <Modal className={end.win ? 'win' : 'los'}><h1>{end.win ? 'MENANG!' : 'KALAH'}</h1>{end.win ? <div className="stars3">{[1, 2, 3].map((z) => <i key={z} className={end.stars >= z ? 'y' : ''} style={{ animationDelay: z * 0.18 + 's' }}><Icon n="star" s={8} /></i>)}</div> : <p>Upgrade karaktermu lalu coba lagi.</p>}<div className="got">{end.coin > 0 && <span><Coin s={3.6} />{fmt(end.coin)}</span>}{end.gem > 0 && <span><Gem s={3.6} />{end.gem}</span>}<span>EXP +{end.exp}</span></div><div className="row"><Btn kind="navy" onClick={() => go(match.mode === 'stage' ? 'adventure' : 'home')}>{match.mode === 'stage' ? 'Peta' : 'Home'}</Btn>{!end.win && <Btn kind="cyan" onClick={() => go('upgrade')}>Upgrade</Btn>}{end.win && match.mode === 'stage' && match.stage < STAGES ? <Btn kind="gold" onClick={() => again({ ...match, stage: match.stage + 1 })}>Stage berikutnya</Btn> : <Btn kind="gold" onClick={() => again({ ...match })}>Main lagi</Btn>}</div></Modal>}
    </div>
  </>;
}
