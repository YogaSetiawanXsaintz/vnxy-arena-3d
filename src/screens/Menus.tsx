import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cdText, roleOf, STAR3_GEM, WEEKLY, LOBBIES, LOBBY_IDS, type LobbyId, CHESTS, chestReward, DAILY_GIFT, MAX_LEVEL, PETS, PET_IDS, prevRealm, QUESTS, RARITIES, REALMS, REPLAY, SKILL_KEYS, STAGES, TEAM_SIZE, stageInfo, trainerExpMax, upgradeCost, type PetId, type RealmId } from '../data';
import { Coin, Gem, Icon } from '../icons';
import { sfx } from '../sound';
import { avatarOf, favOf, buyLobby, lobbyOwned, buy, chestReady, claimChest, loginReady, setTeam, claimGift, claimQuest, claimWeek, weekReady, nextStage, realmOpen, set, starTotal, UNLIMITED, upgrade, useSave } from '../store';
import { stage } from '../three/stage';
import { Art, Badge, Btn, Cover, ElBadge, Face, fmt, Logo, Modal, PetName, PetSpot, Side, Price, Stats, Tags, Top, Wallet, type Go } from '../ui';
import { frameOf } from '../cosmetics';
import { Avatar } from './Avatar';
import { FrameShop } from './Profile';
import { LoginModal } from './Login';
import { ModeModal } from './Mode';
import { TeamModal, TeamRow } from './Team';

export type Toast = (t: string) => void;
interface P { go: Go; toast: Toast; fight: (m: Match) => void }
export interface Match { mode: 'ai' | 'stage'; realm: RealmId | 'cyber'; stage: number }
const HOME_AR = 2048 / 1152;

/** Jendela login terbuka sendiri sekali saat game dibuka, bila hadiahnya belum diambil. */
let greeted = false;
export function Home({ go, toast, fight, settings }: P & { settings: () => void }) {
  const s = useSave(), lob = LOBBIES[s.lobby], max = trainerExpMax(s.level), fav = favOf(s), [login, setLogin] = useState(false), [mode, setMode] = useState(false);
  useEffect(() => { if (!greeted && loginReady(s)) setLogin(true); greeted = true; }, []);
  // Nama hero di lapisan atas karakter 3D, supaya tidak tertimpa bayangannya
  return <><main className="screen home">{UNLIMITED && <span className="uji">MODE UJI: koin dan diamond tanpa batas</span>}
    <Cover ar={lob.ar} fy={0.75}><PetSpot pet={fav} style={{ left: lob.spot[0] - 13.5 + '%', top: lob.spot[1] - 31.22 * lob.ar + '%', width: '27%', height: 31.22 * lob.ar + '%' }} /></Cover>
    <button type="button" className="profile" aria-label="Buka profil" onClick={() => { sfx.tap(); go('profil'); }}><Avatar pet={avatarOf(s)} frame={frameOf(s.frame)} s={11} /><div><strong>{s.name}</strong><small>Trainer Lv.{s.level}</small><div className="bar exp"><i style={{ width: `${(s.exp / max) * 100}%` }} /><span>EXP {s.exp} / {max}</span></div><Logo mini /></div></button>
    <div className="topright"><Wallet /><Btn className="sq" onClick={settings} label="Pengaturan"><Icon n="gear" s={4} /></Btn></div>
    <Side go={go} />
    <aside className={s.dock ? '' : 'shut'} inert={!s.dock}>
      <button type="button" className="dtab" aria-label="Tutup panel" onClick={() => { sfx.tap(); set({ dock: false }); }}><Icon n="back" s={3.4} style={{ transform: 'scaleX(-1)' }} /></button>
      <section className="quests"><h2>Daily Quest</h2>{QUESTS.map((q) => { const st = s.quest[q.id], r = q.reward as { coin?: number; gem?: number }; return <div key={q.id} className={`q st${st}`}><span className="tick">{st > 0 && <Icon n="check" s={2.4} />}</span><span className="qt">{q.text}</span>{st === 1 ? <Btn kind="green" className="mini" onClick={() => { if (claimQuest(q.id)) { sfx.coin(); toast('Hadiah quest diterima!'); } }}>Ambil</Btn> : <span className="rw">{r.gem ? <Gem s={2.800} /> : <Coin s={2.800} />}{fmt(r.gem || r.coin || 0)}</span>}</div>; })}
        <div className={`q wk st${s.week.got ? 2 : weekReady(s) ? 1 : 0}`}><span className="tick">{s.week.win >= WEEKLY.win ? <Icon n="check" s={2.4} /> : <Icon n="calendar" s={2} />}</span><span className="qt">{s.week.win >= WEEKLY.win ? 'Quest mingguan' : `Mingguan ${s.week.win}/${WEEKLY.win} menang`}</span>{weekReady(s) ? <Btn kind="green" className="mini" onClick={() => { if (claimWeek()) { sfx.up(); toast(`Quest mingguan: +${fmt(WEEKLY.reward.coin)} koin, +${WEEKLY.reward.gem} diamond!`); } }}>Ambil</Btn> : <span className="rw"><Gem s={2.800} />{WEEKLY.reward.gem}</span>}</div></section>
      <section className="gift"><div><h2>Hadiah Harian</h2><p><Coin s={2.6} />{fmt(DAILY_GIFT.coin)} <Gem s={2.6} />{DAILY_GIFT.gem}</p></div><Btn kind="pink" disabled={s.gift} onClick={() => { if (claimGift()) { sfx.coin(); toast('Hadiah harian diterima!'); } }}><Icon n={s.gift ? 'check' : 'gift'} s={2.6} />{s.gift ? 'Sudah' : 'Ambil'}</Btn></section>
      <div className="drow"><Btn kind="pink" className="lgn" onClick={() => setLogin(true)}><Icon n="calendar" s={3} />Login 7 Hari{loginReady(s) && <i className="dot" />}</Btn><Btn kind="navy" className="lgn" onClick={() => go('latar')}><Icon n="image" s={3} />Latar</Btn></div>
    </aside>
    <button type="button" className={`dopen ${s.dock ? 'shut' : ''}`} inert={s.dock} aria-label="Buka hadiah dan quest" onClick={() => { sfx.tap(); set({ dock: true }); }}><Icon n="gift" s={4} /><Icon n="back" s={3} /></button>
    <Btn kind="gold" className="big gomode" onClick={() => setMode(true)}><Icon n="battle" s={6.5} />MODE</Btn>
    {login && <LoginModal onClose={() => setLogin(false)} toast={toast} />}
    {mode && <ModeModal onClose={() => setMode(false)} onAdventure={() => go('adventure')} onAi={() => fight({ mode: 'ai', realm: 'cyber', stage: 0 })} />}
  </main><div className="over tag"><Cover ar={lob.ar} fy={0.75}><PetName id={fav} style={{ left: lob.spot[0] + '%', top: `calc(${lob.spot[1]}% + 1.3rem)` }} /></Cover></div></>;
}

export function Adventure({ go, toast, fight }: P) {
  const s = useSave(), [team, setTeamOpen] = useState(false), [r, setR] = useState<RealmId>(() => [...REALMS].reverse().find((x) => realmOpen(s, x.id))!.id), [n, setN] = useState(() => nextStage(s, r)), map = useRef<HTMLDivElement>(null);
  const realm = REALMS.find((x) => x.id === r)!, i = stageInfo(r, n), last = nextStage(s, r), got = s.stars[r][n - 1] || 0;
  const center = (x: RealmId, behavior: ScrollBehavior) => { const m = map.current!; m.scrollTo({ left: ((m.firstElementChild as HTMLElement).offsetWidth * REALMS.find((q) => q.id === x)!.pos[0]) / 100 - m.clientWidth / 2, behavior }); };
  useLayoutEffect(() => center(r, 'instant'), []); // peta langsung di realm terakhir yang terbuka
  return <main className="screen adv">
    <div className="map scr" ref={map} onWheel={(e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) e.currentTarget.scrollLeft += e.deltaY; }}><div className="land"><img src={`${import.meta.env.BASE_URL}bg/peta.webp`} alt="" draggable={false} />{REALMS.map((x) => { const o = realmOpen(s, x.id), need = `Selesaikan ${prevRealm(x.id)?.name}`; return <button type="button" key={x.id} className={`realm ${r === x.id ? 'on' : ''} ${o ? '' : 'shut'}`} style={{ left: x.pos[0] + '%', top: x.pos[1] + '%', ['--c' as string]: x.color }} onClick={() => { if (!o) { sfx.no(); toast(need); return; } sfx.tap(); setR(x.id); setN(nextStage(s, x.id)); center(x.id, 'smooth'); }}>{!o && <span className="lk"><Icon n="lock" s={3.6} /></span>}<b>{x.name}</b><span className="st"><Icon n="star" s={2.6} />{starTotal(s, x.id)}/{STAGES * 3}</span>{o && CHESTS.some((_, k) => chestReady(s, x.id, k)) && <i className="dot" />}{!o && <small>{need}</small>}</button>; })}</div></div>
    <Top icon="map" title="Adventure" go={go} />
    <section className="panel chests" style={{ ['--c' as string]: realm.color }}><b>Peti Bintang<small><Icon n="star" s={2.2} />{starTotal(s, r)}/{STAGES * 3}</small></b><div className="ctrack"><i style={{ width: (starTotal(s, r) / (STAGES * 3)) * 100 + '%' }} />{CHESTS.map((c, k) => { const w = chestReward(r, k), ready = chestReady(s, r, k), took = s.chest[r]?.includes(k); return <button type="button" key={k} aria-label={`Peti ${c.stars} bintang`} className={ready ? 'rdy' : took ? 'took' : ''} style={{ left: (c.stars / (STAGES * 3)) * 100 + '%' }} onClick={() => { if (claimChest(r, k)) { sfx.up(); toast(`Peti terbuka: +${fmt(w.coin)} koin, +${w.gem} diamond!`); } else { sfx.tap(); toast(took ? 'Peti ini sudah diambil.' : `${c.stars} bintang: ${fmt(w.coin)} koin + ${w.gem} diamond.`); } }}><Icon n={took ? 'check' : 'chest'} s={3.4} /><small>{c.stars}</small></button>; })}</div></section>
    <section className="panel stagebar" style={{ ['--c' as string]: realm.color }}>
      <div className="stages">{Array.from({ length: STAGES }, (_, k) => k + 1).map((k) => { const st = s.stars[r][k - 1] || 0, lock = k > last, boss = k % 5 === 0; return <button type="button" key={k} disabled={lock} className={`stg ${k === n ? 'on' : ''} ${boss ? 'boss' : ''}`} onClick={() => { sfx.tap(); setN(k); }}>{boss && <em><Icon n="crown" s={2.4} /></em>}{lock ? <Icon n="lock" s={2.2} /> : k}<span>{[1, 2, 3].map((z) => <i key={z} className={st >= z ? 'y' : ''}>★</i>)}</span></button>; })}</div>
      <div className="sinfo"><div className="foes">{i.enemies.map((e, k) => <span key={k} className="fo"><Face id={e} /><ElBadge id={e} s={3} /></span>)}</div><div><h2>{realm.name} · Stage {n}</h2><p>{i.boss ? 'Bos' : 'Lawan'}: <b>{i.name} Lv.{i.level}</b>{i.legend && <> <Badge r="LEGENDARY" /></>}{i.enemies.length > 1 && ` +${i.enemies.length - 1} hero`}</p><p className="rwd">{got ? 'Hadiah ulang' : 'Hadiah'}: <Coin s={2.6} />{fmt(got ? Math.round(i.coin * REPLAY) : i.coin)}<Gem s={2.6} />{got ? Math.round(i.gem * REPLAY) : i.gem}{got < 3 && <span className="b3">Bintang 3: <Gem s={2.2} />+{STAR3_GEM}</span>}</p></div></div>
      <Btn kind="navy" className="tm" onClick={() => setTeamOpen(true)}><Icon n="users" s={3.600} />Tim {s.team.length}/{TEAM_SIZE}</Btn>
      <Btn kind="cyan" className="big enter" onClick={() => fight({ mode: 'stage', realm: r, stage: n })}>Enter Stage<Icon n="play" s={3.4} /></Btn>
    </section>
    {team && <TeamModal onClose={() => setTeamOpen(false)} />}
  </main>;
}

function Tabs({ v, on, more = [] }: { v: string; on: (s: string) => void; more?: [string, string][] }) { return <div className="tabs">{['ALL', ...RARITIES].map((r) => <button type="button" key={r} className={`tab r-${r} ${v === r ? 'on' : ''}`} onClick={() => { sfx.tap(); on(r); }}>{r === 'ALL' ? 'Semua' : r[0] + r.slice(1).toLowerCase()}</button>)}{more.map(([k, t]) => <button type="button" key={k} className={`tab ${v === k ? 'on' : ''}`} style={{ ['--r' as string]: '#19b8a6', ['--r2' as string]: '#0b6f7a' }} onClick={() => { sfx.tap(); on(k); }}>{t}</button>)}</div>; }

export function Collection({ go, toast }: P) {
  const s = useSave(), [tab, setTab] = useState('ALL'), [sel, setSel] = useState<PetId>(s.pet), [info, setInfo] = useState(false), [team, setTeamOpen] = useState(false), p = PETS[sel], lv = s.owned[sel]; const list = PET_IDS.filter((x) => tab === 'ALL' || PETS[x].rarity === tab);
  return <main className="screen flat"><Top icon="cards" title="Collection" go={go} />
    <div className="two"><div className="left"><Tabs v={tab} on={setTab} /><div className="grid scr">
      {list.map((id) => <button type="button" key={id} className={`card r-${PETS[id].rarity} ${sel === id ? 'on' : ''} ${s.owned[id] ? '' : 'no'}`} onClick={() => { sfx.tap(); setSel(id); }}><Art id={id} /><ElBadge id={id} className="cel" />{s.team.includes(id) && <span className="act"><Icon n={s.pet === id ? 'crown' : 'check'} s={2.6} /></span>}{!s.owned[id] && <span className="lk"><Icon n="lock" s={5} /></span>}<b>{PETS[id].name}</b><Badge r={PETS[id].rarity} /><small>{s.owned[id] ? `Lv.${s.owned[id]}` : 'Belum punya'}</small></button>)}
      {tab === 'ALL' && [0, 1].map((k) => <div key={k} className="card soon"><Icon n="lock" s={5} /><b>???</b><small>Segera hadir</small></div>)}
      {!list.length && <p className="empty">Belum ada karakter di rarity ini.</p>}
    </div></div>
    <section className="panel detail" style={{ ['--c' as string]: p.color }}><div className="dh"><h2 className={p.name.length > 12 ? 'long' : p.rarity === 'LIMITED' ? 'mid' : ''}>{p.name}</h2><Badge r={p.rarity} /><span>Lv.{lv || 1}</span></div><Tags id={sel} /><div className="show"><i className="plate" /><PetSpot pet={sel} yaw={0.25} style={{ inset: '0 20% 7% 20%' }} /></div>
      <Stats id={sel} lv={lv || 1} />
      {!lv ? <Btn kind="gold" className="wide" onClick={() => go('shop')}><Icon n="shop" s={3.4} />Beli di Shop</Btn> : s.pet === sel ? <Btn kind="green" className="wide" onClick={() => setTeamOpen(true)}><Icon n="crown" s={3.4} />Ketua tim</Btn> : <Btn kind="gold" className="wide" onClick={() => { if (!s.team.includes(sel) && s.team.length >= TEAM_SIZE) { setTeamOpen(true); return; } setTeam(s.team.includes(sel) ? [sel, ...s.team.filter((x) => x !== sel)] : [...s.team, sel]); stage.play('show', 'win'); setTimeout(() => stage.play('show', 'idle'), 1400); sfx.up(); toast(s.team.includes(sel) ? `${p.name} jadi ketua tim!` : `${p.name} masuk tim!`); }}>{s.team.includes(sel) ? 'Jadikan ketua' : 'Masukkan ke tim'}</Btn>}
      <Btn kind="navy" className="wide mini" onClick={() => setInfo(true)}><Icon n={p.skills.s1.icon} s={2.6} />Lihat skill</Btn></section></div>
    {team && <TeamModal onClose={() => setTeamOpen(false)} />}
    {info && <Modal onClose={() => setInfo(false)}><h2>Skill {p.name}</h2><p className="pasif"><b>{roleOf(p).passive}:</b> {roleOf(p).desc}</p><div className="sklist scr">{SKILL_KEYS.map((k) => { const x = p.skills[k]; return <div key={k}>{x.img ? <img className="skpic" src={`${import.meta.env.BASE_URL}skill/${x.img}.webp`} alt="" /> : <Icon n={x.icon} s={4.6} style={{ color: p.glow }} />}<span><b>{k === 'ulti' ? 'Ulti' : k.toUpperCase()} · {x.name}</b><p>{x.desc}</p></span><em>{k === 'ulti' ? 'Energi 100%' : cdText(x)}</em></div>; })}</div><div className="row"><Btn kind="gold" onClick={() => setInfo(false)}>Tutup</Btn></div></Modal>}
  </main>;
}

/** Isi tab Latar di Shop: beli latar lobby atau ganti yang dipakai. */
function LobbyShop({ toast, box }: { toast: Toast; box: React.RefObject<HTMLDivElement | null> }) {
  const s = useSave(), [ask, setAsk] = useState<LobbyId | null>(null), use = (id: LobbyId) => { const had = lobbyOwned(s, id); setAsk(null); if (buyLobby(id)) { sfx.up(); toast(had ? `Latar ${LOBBIES[id].name} dipakai di lobby.` : `Latar ${LOBBIES[id].name} dibeli dan langsung dipakai!`); } else { sfx.no(); toast('Diamond belum cukup. Menangkan stage Adventure.'); } }, a = ask && LOBBIES[ask];
  return <><div className="shop scr" ref={box} onWheel={(e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) e.currentTarget.scrollLeft += e.deltaY; }}>{LOBBY_IDS.map((id) => { const l = LOBBIES[id], own = lobbyOwned(s, id), on = s.lobby === id; return <button type="button" key={id} className={`card tall lob ${on ? 'on' : ''}`} style={{ ['--r' as string]: l.color }} onClick={() => { if (on) { sfx.tap(); toast('Latar ini sedang dipakai.'); } else if (own) use(id); else { sfx.tap(); setAsk(id); } }}><img className="art" src={`${import.meta.env.BASE_URL}lobby/${id}-kecil.webp`} alt="" draggable={false} /><b>{l.name}</b><span className="cost">{on ? <><Icon n="check" s={3} />Dipakai</> : own ? 'Pakai' : <span className="price gem"><Gem s={3.6} />{l.price!.gem}</span>}</span></button>; })}</div>
    <p className="panel tip"><Icon n="info" s={3.4} />Latar hanya mengubah tampilan lobby, tidak menambah kekuatan hero.</p>
    {a && <Modal onClose={() => setAsk(null)}><h2>Beli latar {a.name}?</h2><img className="lobview" src={`${import.meta.env.BASE_URL}${a.file}.webp`} alt="" /><p>{a.desc}</p><p className="lobcost">Harga: <span className="price gem"><Gem s={3} />{a.price!.gem}</span></p><div className="row"><Btn kind="navy" onClick={() => setAsk(null)}>Batal</Btn><Btn kind="gold" onClick={() => use(ask)}>Beli &amp; pakai</Btn></div></Modal>}</>;
}

export function Shop({ go, toast, start = 'ALL' }: P & { start?: string }) {
  const s = useSave(), [tab, setTab] = useState(start), bgs = tab === 'BG', frs = tab === 'FR', [ask, setAsk] = useState<PetId | null>(null), row = useRef<HTMLDivElement>(null), slide = (d: number) => row.current?.scrollBy({ left: d * row.current.clientWidth * 0.8, behavior: 'smooth' }); const list = PET_IDS.filter((x) => tab === 'ALL' || PETS[x].rarity === tab);
  const ok = () => { const id = ask!, r = buy(id); setAsk(null); if (r === 'ok') { sfx.up(); toast(`${PETS[id].name} masuk ke Collection!`); } else { sfx.no(); toast(r === 'coin' ? 'Koin belum cukup.' : 'Diamond belum cukup. Menangkan stage Adventure.'); } };
  return <main className="screen flat"><Top icon="shop" title="Card Shop" go={go} /><Tabs v={tab} on={setTab} more={[['BG', 'Latar'], ['FR', 'Frame']]} />
    {(bgs || frs || list.length > 5) && <><Btn className="sq arw l" onClick={() => slide(-1)} label="Geser kiri"><Icon n="back" s={3.4} /></Btn><Btn className="sq arw r" onClick={() => slide(1)} label="Geser kanan"><Icon n="back" s={3.4} style={{ transform: 'scaleX(-1)' }} /></Btn></>}{bgs ? <LobbyShop toast={toast} box={row} /> : frs ? <FrameShop go={go} toast={toast} box={row} /> : <><div className="shop scr" ref={row} onWheel={(e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) e.currentTarget.scrollLeft += e.deltaY; }}>{list.map((id) => <button type="button" key={id} className={`card tall r-${PETS[id].rarity}`} disabled={!!s.owned[id]} onClick={() => { sfx.tap(); setAsk(id); }}><Art id={id} /><ElBadge id={id} className="cel" /><b className={PETS[id].name.length > 9 ? 'long' : ''}>{PETS[id].name}</b><Badge r={PETS[id].rarity} /><span className="cost">{s.owned[id] ? <><Icon n="check" s={3} />Dimiliki</> : <Price id={id} s={3.6} />}</span></button>)}
      {tab === 'ALL' && [0].map((k) => <div key={k} className="card tall soon"><Icon n="lock" s={6} /><b>???</b><small>Segera hadir</small></div>)}{!list.length && <p className="empty">Belum ada karakter di rarity ini.</p>}</div>
    <p className="panel tip"><Icon n="info" s={3.4} />Kartu dengan rarity lebih tinggi memiliki kekuatan yang lebih besar!</p></>}
    {ask && <Modal onClose={() => setAsk(null)}><h2>Beli {PETS[ask].name}?</h2><div className="buy"><Art id={ask} /><div><Badge r={PETS[ask].rarity} /><Tags id={ask} /><Stats id={ask} lv={1} /><p>Harga: <Price id={ask} s={3} /></p></div></div><div className="row"><Btn kind="navy" onClick={() => setAsk(null)}>Batal</Btn><Btn kind="gold" onClick={ok}>Beli</Btn></div></Modal>}
  </main>;
}

export function Upgrade({ go, toast }: P) {
  const s = useSave(), mine = PET_IDS.filter((x) => s.owned[x]), [sel, setSel] = useState<PetId>(s.pet), p = PETS[sel], lv = s.owned[sel]!, cost = upgradeCost(lv), top = lv >= MAX_LEVEL;
  return <main className="screen upg"><Cover ar={HOME_AR} fy={0.75}><PetSpot pet={sel} style={{ left: '31%', top: '24%', width: '29%', height: '59%' }} /></Cover><Top icon="up" title="Upgrade" go={go} />
    <div className={`panel picker scr ${mine.length > 4 ? 'wide2' : ''}`}>{mine.map((id) => <button type="button" key={id} aria-label={PETS[id].name} className={sel === id ? 'on' : ''} style={{ ['--c' as string]: PETS[id].color }} onClick={() => { sfx.tap(); setSel(id); }}><Art id={id} /></button>)}</div>
    <section className="panel upinfo"><div className="dh"><h2 className={p.name.length > 12 ? 'long' : p.rarity === 'LIMITED' ? 'mid' : ''}>{p.name}</h2><Badge r={p.rarity} /></div><div className="lv"><b>Lv. {lv}</b>{!top && <><Icon n="play" s={2.6} /><b className="g">Lv. {lv + 1}</b></>}</div><div className="bar"><i style={{ width: `${(lv / MAX_LEVEL) * 100}%` }} /><span>{lv} / {MAX_LEVEL}</span></div><Stats id={sel} lv={lv} next={!top} />
      <div className="skl"><span className="si" style={{ color: p.glow }}><Icon n={p.skills.s2.icon} s={4.6} /></span><div><small>Bonus damage skill</small><b>+{lv - 1}%{!top && <><Icon n="play" s={2} /><em>+{lv}%</em></>}</b></div></div></section>
    <Btn kind="gold" className="big upbtn" disabled={top} onClick={() => { if (upgrade(sel)) { sfx.up(); stage.play('show', 'win'); setTimeout(() => stage.play('show', 'idle'), 1200); const a = stage.actor('show'); if (a) { stage.fx.ring(a.at, p.glow, a.h); stage.fx.pillar(a.at, p.color, a.h * 1.3, a.h * 0.4, 0.9); stage.fx.puff(a.at, p.glow, 60, { speed: a.h * 0.6, up: a.h * 1.6, size: a.h * 0.13, life: 1.1 }); } toast(`${p.name} naik ke Lv.${lv + 1}!`); } else { sfx.no(); toast('Koin belum cukup.'); } }}><Icon n="up" s={5.4} /><span>{top ? 'Level maksimal' : <>Upgrade<small><Coin s={2.800} />{fmt(cost)}</small></>}</span></Btn>
  </main>;
}

export function BattleMenu({ go, fight }: P) {
  const s = useSave(), p = PETS[s.pet], lv = s.owned[s.pet]!, [team, setTeamOpen] = useState(false);
  return <main className="screen bm"><Top icon="battle" title="Battle" go={go} />
    <section className="panel mypet" style={{ ['--c' as string]: p.color }}><div className="show"><i className="plate" /><PetSpot pet={s.pet} yaw={0.25} style={{ inset: '0 15% 7% 15%' }} /></div><div className="dh"><h2 className={p.name.length > 12 ? 'long' : p.rarity === 'LIMITED' ? 'mid' : ''}>{p.name}</h2><Badge r={p.rarity} /><span>Lv.{lv}</span></div><TeamRow onTap={() => setTeamOpen(true)} /><Btn kind="gold" className="wide mini2" onClick={() => setTeamOpen(true)}><Icon n="users" s={3} />Atur Tim</Btn><button type="button" className="bname" onClick={() => { sfx.tap(); go('profil'); }}>Nama Trainer<b>{s.name}<Icon n="pencil" s={2.2} /></b></button></section>
    <div className="modes">
      <section className="panel mode m1"><span className="mi"><Icon n="bot" s={7} /></span><div><h2>Main Solo vs AI</h2><p>Tim {s.team.length} vs {s.team.length}, kumpulkan koin dan EXP.</p></div><Btn kind="cyan" onClick={() => fight({ mode: 'ai', realm: 'cyber', stage: 0 })}>MULAI<Icon n="play" s={2.800} /></Btn></section>
      <section className="panel mode m2 off"><span className="mi"><Icon n="door" s={7} /></span><div><h2>Buat Room</h2><p>Buat room dan undang teman.</p></div><span className="soonb">Segera hadir</span></section>
      <section className="panel mode m3 off"><span className="mi"><Icon n="users" s={7} /></span><div><h2>Gabung Room</h2><p>Masukkan kode untuk bergabung.</p></div><span className="soonb">Segera hadir</span></section>
      <section className="panel mode m4"><span className="mi"><Icon n="map" s={7} /></span><div><h2>Adventure</h2><p>Kalahkan penjaga tiap realm.</p></div><Btn kind="gold" onClick={() => go('adventure')}>PETA<Icon n="play" s={2.800} /></Btn></section>
    </div>
    {team && <TeamModal onClose={() => setTeamOpen(false)} />}
  </main>;
}
