// Halaman preview skill satu hero (bukan bagian game): npx vite build -c vite.pratinjau.ts
import '@fontsource/kanit/latin-500.css';
import '@fontsource/kanit/latin-700.css';
import '@fontsource/kanit/latin-700-italic.css';
import '@fontsource/kanit/latin-800-italic.css';
import './styles.css';
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { makeFighter, resolve } from './battle';
import { cdText, EFFECT_NAME, PETS, roleOf, SKILL_KEYS, type PetId, type SkillKey } from './data';
import { stage } from './three/stage';
import { Badge, Btn, Cover, PetSpot } from './ui';
import { arenaCover, useView } from './view';

const HEROES: Partial<Record<PetId, PetId>> = { viridis: 'shadow', stryker: 'magma', feniks: 'robot', thalassian: 'pyro' }, LIST = Object.keys(HEROES) as PetId[], BG = 'frozen', AR = 2096 / 1184, B = import.meta.env.BASE_URL, wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const SPOT = { me: { left: '24%', top: '36%', width: '21%', height: '29.500%' }, ai: { left: '59%', top: '36%', width: '21%', height: '29.500%' } };
const CSS = `.ptab{position:absolute;left:50%;top:1.8rem;translate:-50% 0;display:flex;gap:1rem}.ptab button{pointer-events:auto;padding:1.1rem 2.2rem;border-radius:1.2rem;border:.3rem solid color-mix(in srgb,var(--c) 60%,#0a1030);background:#081238e0;color:#cfe0ff;font:italic 700 2.4rem/1 Kanit,sans-serif}.ptab .on{background:var(--c);border-color:#fff;color:#fff;text-shadow:0 .2rem .4rem #0008}.pvh{position:absolute;left:2.4rem;top:1.8rem;display:grid;gap:.7rem;justify-items:start}.pvh h1{font-size:4.2rem;font-weight:800;font-style:italic;line-height:1;text-shadow:0 0 1rem #000}.pvh p{font-size:2.1rem;line-height:1.1;text-shadow:0 0 .6rem #000}
.pbtns{position:absolute;right:2.4rem;top:1.8rem;display:flex;gap:1.2rem}.pbtns .btn{pointer-events:auto}.plog{position:absolute;left:34rem;right:3rem;bottom:1.6rem;min-height:11rem;padding:1.2rem 2.4rem;display:grid;align-content:center;gap:.4rem;border-color:var(--c)}.plog b{font-size:2.7rem;font-style:italic}.plog b em{font-size:2rem;color:#ffe38a;margin-left:1.2rem}.plog p{font-size:2.2rem;line-height:1.2}.skills .now .in{box-shadow:0 0 0 .5rem #fff,0 0 2.6rem var(--c)}.ppop{position:absolute;top:24%;translate:-50% 0;font-size:4.6rem;font-weight:800;font-style:italic;text-shadow:0 0 .8rem #000,0 0 .4rem #000;animation:ppop 1.4s both}@keyframes ppop{0%{opacity:0;transform:translateY(3rem) scale(.6)}15%{opacity:1;transform:none}75%{opacity:1}to{opacity:0;transform:translateY(-3rem)}}.pwait{position:absolute;inset:0;display:grid;place-items:center;font-size:3rem;font-weight:700;background:#071233cc}`;
function App() {
  const v = useView(), cv = useRef<HTMLCanvasElement>(null), [HERO, setHero] = useState<PetId>(LIST[0]), FOE = HEROES[HERO]!, p = PETS[HERO], [now, setNow] = useState<SkillKey | null>(null), [see, setSee] = useState<SkillKey>('s1'), [near, setNear] = useState(false), [ready, setReady] = useState(false), [err, setErr] = useState(false), [dark, setDark] = useState(false), [pops, setPops] = useState<{ id: number; x: string; t: string; c: string }[]>([]), busy = useRef(false), n = useRef(0);
  useEffect(() => { stage.hd = true; stage.attach(cv.current!); }, []);
  useEffect(() => { let on = true; setReady(false); setSee('s1'); Promise.all([stage.load(HERO), stage.load(FOE)]).then(() => wait(500)).then(() => on && setReady(true), () => on && setErr(true)); return () => { on = false; }; }, [HERO, FOE]);
  const pop = (me: boolean, t: string, c: string) => { const id = ++n.current; setPops((q) => [...q, { id, x: me ? '34.5%' : '69.5%', t, c }]); setTimeout(() => setPops((q) => q.filter((z) => z.id !== id)), 1400); };
  const play = async (k: SkillKey) => {
    const s = p.skills[k], a = makeFighter('me', HERO, 10, ''), d = makeFighter('ai', FOE, 10, ''); setSee(k); setNow(k); if (k === 'ulti') setDark(true);
    const { impact, total } = stage.skill('me', 'ai', HERO, k); await wait(impact * 1000); setDark(false);
    if (s.veil) { stage.setShield('me', true); if (s.veil.heal) stage.heal('me'); pop(true, `Shield ${Math.round(a.maxHp * s.veil.self)}`, '#8ff0ff'); if (s.veil.heal) setTimeout(() => pop(true, `+${Math.round(a.maxHp * (s.veil?.heal ?? 0))}`, '#7dffb0'), 1000); setTimeout(() => stage.setShield('me', false), 2200); }
    else { const h = resolve(a, d, k, () => 0.5); stage.hit('ai', k === 'ulti', false); pop(false, `-${h.dmg}`, '#ffd84a'); if (h.drain || s.drain) { stage.heal('me'); pop(true, `+${Math.round(h.dmg * (s.drain ?? 0))}`, '#7dffb0'); } if (s.team) setTimeout(() => { stage.heal('me'); pop(true, `Tim +${s.team! * 100}% HP`, '#7dffb0'); }, 700); if (s.sap) setTimeout(() => pop(true, `+${s.sap}% Energi`, '#9fc2ff'), 700); if (s.effect) setTimeout(() => pop(false, `${EFFECT_NAME[s.effect!]}${s.chance! < 1 ? ` ${s.chance! * 100}%` : ''}`, '#9fdcff'), 380); }
    await wait(Math.max(700, (total - impact) * 1000)); setNow(null);
  };
  const run = async (l: readonly SkillKey[]) => { if (busy.current || !ready) return; busy.current = true; if (near) { setNear(false); await wait(600); } for (const k of l) { await play(k); await wait(350); } busy.current = false; };
  const s = p.skills[see], bg = arenaCover(AR, 0.64);
  return <div id="game" className={v.rotated ? 'rot' : ''} style={{ width: v.w, height: v.h }}><style>{CSS}</style>
    <img className="bg" src={`${B}bg/${BG}.webp`} alt="" style={{ position: 'absolute', ...bg, maxWidth: 'none' }} />
    <canvas ref={cv} />
    <main className="screen arena"><Cover ar={AR}>{near ? <PetSpot name="show" pet={HERO} yaw={0.3} style={{ left: '34%', top: '14%', width: '32%', height: '56%' }} /> : <><PetSpot name="me" pet={HERO} yaw={0.85} turnable={false} style={SPOT.me} /><PetSpot name="ai" pet={FOE} yaw={-0.85} turnable={false} style={SPOT.ai} /></>}</Cover><div className="dim" style={{ opacity: dark ? 1 : 0, ['--c' as string]: p.color }} /></main>
    <div className="over"><Cover ar={AR}>{pops.map((q) => <span key={q.id} className="ppop" style={{ left: q.x, color: q.c }}>{q.t}</span>)}</Cover>
      <div className="pvh"><h1>{p.name}</h1><Badge r={p.rarity} /><p>{roleOf(p).name} · {p.element}<br />HP {p.hp} · ATK {p.atk} · SPD {p.spd}</p></div>
      <div className="ptab">{LIST.map((id) => <button type="button" key={id} className={id === HERO ? 'on' : ''} style={{ ['--c' as string]: PETS[id].color }} onClick={() => { if (!busy.current) setHero(id); }}>{PETS[id].name}</button>)}</div>
      <div className="pbtns"><Btn kind="navy" onClick={() => { if (!busy.current) setNear(!near); }}>{near ? 'Lihat skill' : 'Lihat hero'}</Btn><Btn kind="gold" onClick={() => void run(SKILL_KEYS)}>Putar semua</Btn></div>
      <div className="skills" style={{ ['--c' as string]: p.color, ['--g' as string]: p.glow }}>{SKILL_KEYS.map((k) => <button type="button" key={k} className={`sk ${k} go ${now === k ? 'now' : ''}`} aria-label={p.skills[k].name} onClick={() => void run([k])}><span className="in"><img className="skimg" src={`${B}skill/${p.skills[k].img}.webp`} alt="" draggable={false} /><i>{k === 'ulti' ? 'Ulti' : k.toUpperCase()}</i></span><small>{p.skills[k].name}</small></button>)}</div>
      <div className="plog panel" aria-live="polite" style={{ ['--c' as string]: p.color }}>{near ? <><b>{p.name}</b><p>Geser hero untuk memutarnya.</p></> : <><b>{s.name}<em>{see === 'ulti' ? 'Energi 100%' : cdText(s)}</em></b><p>{s.short}</p></>}</div>
      {!ready && <div className="pwait">{err ? 'Gagal memuat. Muat ulang halaman ini.' : 'Memuat hero…'}</div>}
    </div></div>;
}
createRoot(document.getElementById('root')!).render(<App />);
