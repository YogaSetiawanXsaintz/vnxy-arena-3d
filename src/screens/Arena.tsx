import { useCallback, useEffect, useRef, useState } from 'react';
import { active, aiPick, aiSwap, beginTurn, giveVeil, bestReserve, burnTick, canUse, endTurn, makeFighter, makeTeam, nameOf, pay, resolve, splash, stageStars, starsFor, supportHeal, teamHeal, swapTo, tickTeam, useRegen, type Fighter, type Side, type Team } from '../battle';
import { AI_REWARD, EFFECT_NAME, elEdge, LOSE, PETS, PET_IDS, REALMS, REPLAY, stageInfo, STAGES, STAR3_GEM, STAR_TURNS, SWAP_CD, TURN_TIME, type PetId, type SkillKey } from '../data';
import { Coin, Gem, Icon } from '../icons';
import { sfx } from '../sound';
import { addReward, aiGem, aiLeft, get, questDone, record, setStars } from '../store';
import { stage } from '../three/stage';
import { Art, Btn, Cover, ElBadge, Face, fmt, Modal, PetSpot, type Go } from '../ui';
import { SkillPad } from './SkillPad';
import { Versus, VS_MIN, VS_OUT, type Load } from './Versus';
import type { Match } from './Menus';

const AR = 2096 / 1184, wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const SPOT = { me: { left: '24%', top: '36%', width: '21%', height: '29.500%' }, ai: { left: '59%', top: '36%', width: '21%', height: '29.500%' } };
interface Pop { id: number; side: Side; text: string; cls: string }
interface End { win: boolean; stars: number; coin: number; gem: number; exp: number; bonus: string[] }

/** Penjaga stage biasa tidak punya Regen; bos dan AI BOT punya. */
const foe = (pet: PetId, lv: number, name: string, power: number, regen: boolean) => ({ ...makeFighter('ai', pet, lv, name, power), canRegen: regen });
function setup(m: Match): Record<Side, Team> {
  const s = get(), ids = s.team.filter((x) => s.owned[x]), me = makeTeam(ids.map((x) => makeFighter('me', x, s.owned[x]!, s.name || 'Trainer')));
  if (m.mode === 'stage' && m.realm !== 'cyber') { const i = stageInfo(m.realm, m.stage), r = REALMS.find((x) => x.id === m.realm)!, w = r.name.split(' ')[0].toUpperCase(); return { me, ai: makeTeam(i.enemies.map((e, k) => { const boss = i.boss && k === i.enemies.length - 1; return { ...foe(e, i.level, `${boss ? 'BOS' : 'PENJAGA'} ${w}`, i.power(k), i.boss), ...(boss && i.legend && { name: i.name }) }; })) }; }
  const lv = Math.round(ids.reduce((a, x) => a + s.owned[x]!, 0) / ids.length), high = (x: PetId) => PETS[x].rarity === 'MYTHIC' || PETS[x].rarity === 'LIMITED', myth = ids.filter(high).length; let left = Math.max(myth, lv >= 8 ? 1 : 0); // jumlah hero Mythic lawan setara tim pemain
  const pool = PET_IDS.filter((x) => !ids.includes(x) && PETS[x].rarity !== 'LIMITED') /* AI BOT tidak memakai hero Limited */.sort(() => Math.random() - 0.5), team: PetId[] = [];
  for (const x of [...pool, ...ids]) { if (team.length === ids.length) break; if (high(x)) { if (left <= 0) continue; left--; } team.push(x); }
  return { me, ai: makeTeam(team.map((x) => makeFighter('ai', x, Math.max(1, lv + Math.floor(Math.random() * 3) - 1), 'AI BOT', 0.9))) };
}

export function Arena({ match, go, again }: { match: Match; go: Go; again: (m: Match) => void }) {
  const [, force] = useState(0), re = useCallback(() => force((x) => x + 1), []), f = useRef<Record<Side, Team>>(null!); if (!f.current) { f.current = setup(match); stage.cover = f; }
  const [turn, setTurn] = useState<Side | null>(null), [round, setRound] = useState(1), [log, setLog] = useState('Bersiap…'), [pops, setPops] = useState<Pop[]>([]), [end, setEnd] = useState<End | null>(null), [pause, setPause] = useState(false), [ready, setReady] = useState(false), [load, setLoad] = useState<Load>({ done: 0, total: 3, label: 'Menyiapkan arena…' }), [out, setOut] = useState(false), [err, setErr] = useState(false), [dark, setDark] = useState(''), [left, setLeft] = useState(0);
  const pick = useRef<((k: SkillKey) => void) | null>(null), paused = useRef(false); paused.current = pause;
  const running = useRef(false), limit = useRef(0);
  const regen = useRef<(s: Side) => boolean>(() => false), full = useRef<() => void>(() => undefined);
  const swapping = useRef(false), swap = useRef<(i: number) => void>(() => undefined);
  const T = f.current, me = active(T.me), ai = active(T.ai), realm = REALMS.find((r) => r.id === match.realm);

  useEffect(() => {
    let alive = true, id = 0, turns = 0; const T = f.current, F = { get me() { return active(T.me); }, get ai() { return active(T.ai); } };
    const pop = (side: Side, text: string, cls: string) => { const n = ++id; setPops((p) => [...p, { id: n, side, text, cls }]); setTimeout(() => alive && setPops((p) => p.filter((x) => x.id !== n)), 1100); };
    regen.current = (side) => { const n = running.current && !paused.current ? useRegen(F[side]) : 0; if (!n) return false; stage.heal(side); pop(side, `+${n}`, 'heal'); re(); return true; };
    const hold = async (ms: number) => { await wait(ms); while (alive && paused.current) await wait(120); };
    /** Hero cadangan maju menggantikan yang aktif. */
    const enter = async (side: Side, i: number, free: boolean) => {
      swapping.current = true; const old = stage.actor(side); if (old) { stage.fx.ring(old.at, '#bfe6ff', old.h * 0.8, 0.5); stage.fx.puff(old.at.clone().setY(old.h * 0.5), '#cfe6ff', 40, { speed: old.h * 0.8, up: old.h * 0.5, size: old.h * 0.18, life: 0.6 }); }
      sfx.cast(); const n = swapTo(T[side], i, free); re(); try { await stage.load(n.pet); } catch { /* tampil tanpa model */ } await hold(420); if (!alive) return;
      stage.setShield(side, n.shield || !!n.veil); stage.setFrozen(side, n.ice); const a = stage.actor(side); if (a) { stage.fx.ring(a.at, PETS[n.pet].glow, a.h); stage.fx.pillar(a.at, PETS[n.pet].color, a.h * 1.2, a.h * 0.32, 0.6); } await hold(250); swapping.current = false; re();
    };
    swap.current = (i) => {
      const t = T.me; if (!running.current || paused.current || swapping.current) return;
      if (!pick.current) { sfx.no(); setLog('Tukar hero hanya bisa di giliranmu.'); return; } if (t.swap > 0) { sfx.no(); setLog(`Tukar hero siap dalam ${Math.ceil(t.swap)} detik.`); return; } if (t.list[i].hp <= 0) { sfx.no(); return; }
      setLog(`${PETS[t.list[i].pet].name} maju!`); void enter('me', i, false).then(() => alive && setLog('Giliranmu. Pilih skill!'));
    };
    /** Bila hero aktif tumbang, cadangan maju. Hasil true = tim habis. */
    const fallen = async (side: Side) => {
      const t = T[side], x = active(t); if (x.hp > 0) return false; stage.play(side, 'lose'); const i = bestReserve(t, F[side === 'me' ? 'ai' : 'me']); if (i < 0) return true;
      setLog(`${nameOf(x)} tumbang! ${nameOf(t.list[i])} maju.`); await hold(1150); if (alive) await enter(side, i, true); return false;
    };
    const finish = async (win: boolean) => {
      running.current = false; stage.play(win ? 'me' : 'ai', 'win'); stage.play(win ? 'ai' : 'me', 'lose'); setTurn(null); (win ? sfx.win : sfx.lose)(); await hold(1700); if (!alive) return;
      let coin = 0, gem = 0, stars = 0; const bonus: string[] = []; const exp = win ? (30 + F.ai.level * 6) * T.ai.list.length : 12;
      if (match.mode === 'stage' && match.realm !== 'cyber') { questDone('explore'); if (win) { const i = stageInfo(match.realm, match.stage), had = get().stars[match.realm][match.stage - 1] || 0; stars = stageStars(T.me, T.ai.list.length, turns); coin = had ? Math.round(i.coin * REPLAY) : i.coin; gem = had ? Math.round(i.gem * REPLAY) : i.gem; if (stars >= 3 && had < 3) { gem += STAR3_GEM; bonus.push(`Bintang 3 pertama: +${STAR3_GEM} diamond`); } setStars(match.realm, match.stage, stars); } else coin = Math.round(stageInfo(match.realm, match.stage).coin * LOSE); } else if (win) { stars = starsFor(T.me); coin = (AI_REWARD.coin + AI_REWARD.perLevel * F.ai.level) * T.ai.list.length; gem = aiGem(); const n = aiLeft(get()); if (gem > AI_REWARD.gem) bonus.push(`Bonus VS AI ${AI_REWARD.times - n}/${AI_REWARD.times} hari ini: +${AI_REWARD.first} diamond`); }
      record(win, T.me.list.map((x) => PETS[x.pet].el)); if (win) questDone('win'); const up = addReward(coin, gem, exp); if (up) { coin += up.coin; gem += up.gem; bonus.push(`Naik ke Trainer Lv.${up.level}: +${fmt(up.coin)} koin, +${up.gem} diamond`); } setEnd({ win, stars, coin, gem, exp, bonus });
    };
    const act = async (side: Side, k: SkillKey) => {
      if (side === 'me') turns++;
      const a = F[side], other: Side = side === 'me' ? 'ai' : 'me', d = F[other], sk = PETS[a.pet].skills[k], who = side === 'me' ? 'Kamu' : a.trainer;
      pay(a, k); re(); setLog(`${who} memakai ${sk.name}!`); if (k === 'ulti') setDark(PETS[a.pet].color);
      const { impact, total } = stage.skill(side, other, a.pet, k); await hold(impact * 1000); if (!alive) return;
      if (sk.veil) { setDark(''); const n = giveVeil(T[side]), hl = sk.veil.heal ? teamHeal(T[side], sk.veil.heal) : 0; stage.setShield(side, true); if (sk.veil.heal) { stage.heal(side); if (hl) setTimeout(() => alive && pop(side, `+${hl}`, 'heal'), 350); } pop(side, `Shield ${n}`, 'nrg'); setLog(`${who}: ${sk.name}. Shield ${n} untuk ${PETS[a.pet].name} dan ${sk.veil.team * 100}% Max HP untuk teman, ${sk.veil.turns} giliran.${sk.veil.heal ? ` Tim pulih ${sk.veil.heal * 100}% HP.` : ''}`); re(); await hold(Math.max(500, (total - impact) * 1000)); endTurn(a); re(); return; }
      const h = resolve(a, d, k); setDark('');
      const far = sk.aoe ? splash(a, T[other], k) : []; // serangan area juga mengenai cadangan
      if (sk.guard) { const g = sk.guard, sup = supportHeal(T[side]); h.heal += sup; stage.setShield(side, true); if (sup) stage.heal(side); if (h.heal) pop(side, `+${h.heal}`, 'heal'); if (h.energy) pop(side, `+${h.energy}% Energi`, 'nrg'); setLog(`${who}: ${sk.name}. Tahan ${g.block * 100}% damage${g.reflect ? ' dan pantulkan sebagian' : g.heal ? ' dan pulihkan HP' : g.counter ? `, penyerang ${g.chance ? 'bisa ' : ''}${EFFECT_NAME[g.counter].toLowerCase()}` : ''}.`); }
      else {
        sfx.hit(); stage.setShield(other, d.shield || !!d.veil); stage.hit(other, k === 'ulti', d.hp <= 0); pop(other, `-${h.dmg}${h.edge > 0 ? ' ▲' : h.edge < 0 ? ' ▼' : ''}`, h.crit || k === 'ulti' ? 'crit' : h.blocked ? 'block' : 'dmg');
        if (h.burst) setTimeout(() => { if (!alive) return; stage.burst(other); sfx.boom(); pop(other, `Ledakan -${h.burst}`, 'burst'); }, 380);
        if (far.length) setTimeout(() => alive && pop(other, `Cadangan ${far.map((z) => `-${z.h.dmg + z.h.burst}`).join('  ')}`, 'bench'), 620);
        if (h.absorbed) pop(other, `Diserap ${h.absorbed}`, 'block');
        if (h.veil) setTimeout(() => { if (!alive) return; stage.counter(other, side, 'turnaround_fire'); pop(side, EFFECT_NAME.burn, 'burn'); re(); }, 300);
        if (h.reflect || h.counter) setTimeout(() => { if (!alive) return; stage.counter(other, side, d.pet); sfx.guard(); if (h.reflect) pop(side, `-${h.reflect}`, 'refl'); if (h.counter) pop(side, EFFECT_NAME[h.counter], h.counter); stage.setFrozen(side, a.ice); re(); }, 300);
        if (h.drain) pop(side, `+${h.drain}`, 'heal');
        if (h.energy) pop(side, `+${h.energy}% Energi`, 'nrg');
        if (sk.team && a.hp > 0) { const n = teamHeal(T[side], sk.team); stage.heal(side); if (n) setTimeout(() => alive && pop(side, `+${n}`, 'heal'), h.drain ? 350 : 0); }
        stage.setFrozen(other, d.ice);
        if (h.effect) setTimeout(() => alive && pop(other, EFFECT_NAME[h.effect!], h.effect!), 260);
        setLog(`${who}: ${sk.name}, ${h.dmg} damage${far.length ? ' ke semua musuh' : ''}.${h.burst ? ` Burn meledak, +${h.burst}!` : ''}${h.edge > 0 ? ' Elemen unggul!' : h.edge < 0 ? ' Kalah elemen.' : ''}${h.crit ? ' Kritikal!' : ''}${h.blocked ? h.reflect ? ` Dipantulkan ${h.reflect}!` : h.counter ? ` Penyerang ${EFFECT_NAME[h.counter].toLowerCase()}!` : ' Sebagian ditahan perisai.' : ''}${h.effect ? ` ${nameOf(d)} ${EFFECT_NAME[h.effect].toLowerCase()}.` : ''}`);
      }
      re(); await hold(Math.max(500, (total - impact) * 1000)); endTurn(a); re();
    };
    // Jam battle: cooldown & batas giliran berjalan per detik, berhenti saat jeda
    let last = performance.now();
    const clock = setInterval(() => {
      const now = performance.now(), dt = Math.min(0.5, (now - last) / 1000); last = now; if (!running.current || paused.current) return;
      tickTeam(T.me, dt); tickTeam(T.ai, dt);
      if (pick.current && !swapping.current) { limit.current -= dt; setLeft(Math.max(0, Math.ceil(limit.current))); if (limit.current <= 0 && canUse(F.me, 's1')) pick.current('s1'); }
    }, 100);
    const seen = new Promise<void>((r) => { full.current = r; });
    const run = async () => {
      // Layar VS: tiga langkah asli (latar arena + kedua hero), tampil minimal VS_MIN
      const wants = [{ label: 'Menyiapkan arena…', go: () => new Promise<void>((r) => { const i = new Image(); i.onload = i.onerror = () => r(); i.src = `${import.meta.env.BASE_URL}bg/${REALMS.find((x) => x.id === match.realm)?.bg ?? match.realm}.webp`; }) }, ...[F.me.pet, F.ai.pet].map((x) => ({ label: `Memanggil ${PETS[x].name}…`, go: () => stage.load(x) }))], left = new Set(wants);
      const step = () => alive && setLoad({ done: wants.length - left.size, total: wants.length, label: [...left][0]?.label ?? 'Siap bertanding!' });
      const min = wait(VS_MIN), slot = VS_MIN / (wants.length + 1); // langkah yang sudah ada di memori tetap diberi jeda supaya bar terlihat berjalan
      try { await Promise.all(wants.map(async (w, i) => { await Promise.all([w.go(), wait(slot * (i + 1))]); left.delete(w); step(); })); } catch { if (alive) setErr(true); return; }
      await min; await Promise.all([seen, stage.warm()]); if (!alive) return; // tunggu sampai bar terlihat 100%, sambil menyiapkan 3D di balik layar
      stage.cover = null; setOut(true); await wait(VS_OUT);
      if (!alive) return; void (async () => { for (const t of [T.me, T.ai]) for (const x of t.list) { if (!alive) return; await stage.load(x.pet).catch(() => undefined); await wait(500); } })(); /* cadangan dimuat satu per satu supaya awal battle tidak tersendat */ setReady(true); running.current = true; let side: Side = F.me.spd >= F.ai.spd ? 'me' : 'ai', n = 0; setLog(side === 'me' ? 'Kamu lebih cepat, serang duluan!' : `${nameOf(F.ai)} lebih cepat dan menyerang duluan.`); await hold(1000);
      while (alive) {
        const a = F[side]; beginTurn(T[side]); stage.setShield(side, a.shield || !!a.veil); setTurn(side); setRound(Math.floor(n / 2) + 1); const b = burnTick(a);
        if (b) { pop(side, `-${b}`, 'burn'); re(); if (a.hp <= 0) { if (await fallen(side)) return finish(side !== 'me'); if (!alive) return; side = side === 'me' ? 'ai' : 'me'; n++; continue; } await hold(450); }
        if (a.stun) { setLog(`${nameOf(a)} ${a.ice ? 'membeku' : a.held === 'root' ? 'terikat' : a.held === 'charm' ? 'terpesona' : 'pingsan'} dan kehilangan giliran.`); await hold(1100); a.stun = a.ice = false; stage.setFrozen(side, false); endTurn(a); re(); }
        else {
          let k: SkillKey; if (side === 'me') { setLog('Giliranmu. Pilih skill!'); limit.current = TURN_TIME; setLeft(TURN_TIME); k = await new Promise<SkillKey>((r) => { pick.current = r; re(); }); pick.current = null; limit.current = 0; setLeft(0); } else { await hold(600); if (!alive) return; const w = aiSwap(T.ai, F.me); if (w >= 0) { setLog(`Lawan menukar ke ${nameOf(T.ai.list[w])}.`); await enter('ai', w, false); if (!alive) return; } const a = F.ai; if (a.hp < a.maxHp * 0.45 && regen.current(side)) await hold(600); k = aiPick(a); }
          if (!alive) return; await act(side, k); if (!alive) return; if (await fallen('ai')) return finish(true); if (!alive) return; if (await fallen('me')) return finish(false); if (!alive) return;
        }
        side = side === 'me' ? 'ai' : 'me'; n++; await hold(250);
      }
    };
    void run(); return () => { alive = false; if (stage.cover === f) stage.cover = null; running.current = false; clearInterval(clock); pick.current = null; };
  }, [match, re]);

  const my = turn === 'me' && !!pick.current;
  const edge = elEdge(PETS[me.pet].el, PETS[ai.pet].el);
  const hud = (x: Fighter) => { const p = PETS[x.pet], t = T[x.side], pc = (x.hp / x.maxHp) * 100; return <div className={`hud ${x.side} ${turn === x.side ? 'on' : ''}`} style={{ ['--c' as string]: x.side === 'me' ? p.color : '#ff4d5e' }}><span className="ava" style={{ background: `radial-gradient(circle at 50% 30%, ${p.color}, #0a1238 78%)` }}><Art id={x.pet} /></span><div className="hb"><small>{x.trainer}</small><b className={nameOf(x).length > 12 ? 'long' : nameOf(x).length > 9 ? 'mid' : ''}>{nameOf(x)} <i>Lv.{x.level}</i></b><ElBadge id={x.pet} s={3.200} className="hel" /><div className={`bar hp ${pc < 30 ? 'low' : ''}`}><i style={{ width: pc + '%' }} /><span>{x.hp}/{x.maxHp}</span></div><div className="bar en"><i style={{ width: x.energy + '%' }} /><span>ENERGI {x.energy}%</span></div></div>{t.list.length > 1 && <div className="mates">{t.list.map((m, i) => i !== t.i && <Face key={i} id={m.pet} className={m.hp <= 0 ? 'dead' : m.burn > 0 ? 'lit' : ''}>{m.hp > 0 && m.hp < m.maxHp && <span className="mhp"><i style={{ width: (m.hp / m.maxHp) * 100 + '%' }} /></span>}</Face>)}</div>}<div className="fxs">{x.side === 'ai' && edge !== 0 && <em className={edge > 0 ? 'adv' : 'dis'}>{edge > 0 ? '▲ Kamu unggul' : '▼ Kamu kalah elemen'}</em>}{x.burn > 0 && <em className="burn">Terbakar</em>}{x.slow > 0 && <em className="slow">Lemah</em>}{x.stun && <em className="stun">{x.ice ? 'Beku' : x.held === 'root' ? 'Terikat' : 'Pingsan'}</em>}{x.shield && <em className="shd">Perisai</em>}{x.veil && <em className="shd">Shield {x.veil.hp}</em>}</div></div>; };
  return <>
    <main className="screen arena"><Cover ar={AR}><PetSpot name="me" pet={me.pet} yaw={0.85} turnable={false} style={SPOT.me} /><PetSpot name="ai" pet={ai.pet} yaw={-0.85} turnable={false} style={SPOT.ai} /></Cover><div className="dim" style={{ opacity: dark ? 1 : 0, ['--c' as string]: dark || '#000' }} /></main>
    <div className="over">
      <Cover ar={AR}><div className="hudpos" style={{ left: '32%' }}>{hud(me)}</div><div className="hudpos" style={{ left: '69.800%' }}>{hud(ai)}</div>{pops.map((p) => <span key={p.id} className={`pop ${p.cls}`} style={{ left: p.side === 'me' ? '34.500%' : '69.500%' }}>{p.text}</span>)}</Cover>
      <div className="alogo"><b>VNXY</b><i>ARENA</i></div>
      <div className="abar panel"><div><b>{match.mode === 'stage' ? `Stage ${match.stage}` : 'VS AI'}</b>{realm && <small style={{ color: realm.color }}>{realm.name}</small>}</div><span>Round {round}</span><strong className={turn === 'ai' ? 'foe' : ''}>{turn === 'ai' ? 'Giliran Lawan' : turn === 'me' ? <>Giliran Kamu{left > 0 && <em className={left <= 3 ? 'hurry' : ''}>{left}</em>}</> : 'Bersiap'}</strong></div>
      <Btn kind="red" className="pz" onClick={() => setPause(true)} label="Jeda"><Icon n="pause" s={3} />Pause</Btn>
      <SkillPad me={me} my={my} key={me.pet} onPick={(k) => !swapping.current && pick.current?.(k)} onInfo={setLog} onRegen={() => regen.current('me')} />
      {T.me.list.length > 1 && <div className="bench">{T.me.list.map((x, i) => i !== T.me.i && <button type="button" key={i} aria-label={`Tukar ke ${PETS[x.pet].name}`} className={x.hp <= 0 ? 'dead' : my && T.me.swap <= 0 ? 'ok' : ''} onClick={() => swap.current(i)}><Face id={x.pet}>{T.me.swap > 0 && x.hp > 0 && <><span className="sweep" style={{ ['--l' as string]: (T.me.swap / SWAP_CD) * 100 + '%' }} /><u>{Math.ceil(T.me.swap)}</u></>}</Face><ElBadge id={x.pet} s={3} />{x.hp > 0 && elEdge(PETS[x.pet].el, PETS[ai.pet].el) !== 0 && <i className={elEdge(PETS[x.pet].el, PETS[ai.pet].el) > 0 ? 'adv' : 'dis'}>{elEdge(PETS[x.pet].el, PETS[ai.pet].el) > 0 ? '▲' : '▼'}</i>}<span className="bar hp"><i style={{ width: (x.hp / x.maxHp) * 100 + '%' }} /></span><small>{PETS[x.pet].name}</small></button>)}</div>}
      <div className="log panel" aria-live="polite">{log}</div>
      {!ready && <Versus teams={T} boss={match.mode === 'stage' && match.stage % 5 === 0} load={load} out={out} err={err} onBack={() => go('home')} onFull={() => full.current()} />}
      {pause && !end && <Modal onClose={() => setPause(false)}><h2>Jeda</h2><p>Keluar sekarang berarti battle ini tidak dihitung.</p><div className="row"><Btn kind="navy" onClick={() => go(match.mode === 'stage' ? 'adventure' : 'home')}>Keluar</Btn><Btn kind="gold" onClick={() => setPause(false)}>Lanjut</Btn></div></Modal>}
      {end && <Modal className={end.win ? 'win' : 'los'}><h1>{end.win ? 'MENANG!' : 'KALAH'}</h1>{end.win ? <div className="stars3">{[1, 2, 3].map((z) => <i key={z} className={end.stars >= z ? 'y' : ''} style={{ animationDelay: z * 0.18 + 's' }}><Icon n="star" s={8} /></i>)}</div> : <p>Upgrade karaktermu lalu coba lagi.</p>}{end.win && end.stars < 3 && match.mode === 'stage' && <p className="hint">Bintang 3: menang dalam {STAR_TURNS * T.ai.list.length} giliran.</p>}<div className="got">{end.coin > 0 && <span><Coin s={3.6} />{fmt(end.coin)}</span>}{end.gem > 0 && <span><Gem s={3.6} />{end.gem}</span>}<span>EXP +{end.exp}</span></div>{end.bonus.length > 0 && <div className="bonus">{end.bonus.map((b) => <p key={b}><Icon n="gift" s={2.4} />{b}</p>)}</div>}<div className="row"><Btn kind="navy" onClick={() => go(match.mode === 'stage' ? 'adventure' : 'home')}>{match.mode === 'stage' ? 'Peta' : 'Home'}</Btn>{!end.win && <Btn kind="cyan" onClick={() => go('upgrade')}>Upgrade</Btn>}{end.win && match.mode === 'stage' && match.stage < STAGES ? <Btn kind="gold" onClick={() => again({ ...match, stage: match.stage + 1 })}>Stage berikutnya</Btn> : <Btn kind="gold" onClick={() => again({ ...match })}>Main lagi</Btn>}</div></Modal>}
    </div>
  </>;
}
