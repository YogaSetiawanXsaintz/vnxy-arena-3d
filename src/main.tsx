import '@fontsource/kanit/latin-500.css';
import '@fontsource/kanit/latin-700.css';
import '@fontsource/kanit/latin-700-italic.css';
import '@fontsource/kanit/latin-800-italic.css';
import './styles.css';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Adventure, BattleMenu, Collection, Home, Shop, Upgrade, type Match } from './screens/Menus';
import { Arena } from './screens/Arena';
import { get, resetSave, rollDay, set, useSave } from './store';
import { stage } from './three/stage';
import { Btn, Cover, Modal } from './ui';
import { useView } from './view';

declare const __VERSION__: string;
const BG: Record<string, [string, number, number]> = { home: ['home', 2048 / 1152, 0.75], upgrade: ['home', 2048 / 1152, 0.75], battle: ['home', 2048 / 1152, 0.75], adventure: ['map', 2096 / 1184, 0.3] };

function Settings({ close }: { close: () => void }) {
  const s = useSave(), [sure, setSure] = useState(false);
  return <Modal onClose={close}><h2>Pengaturan</h2><label className="opt">Nama Trainer<input value={s.name} maxLength={12} onChange={(e) => set({ name: e.target.value })} /></label>
    <div className="opt">Suara<Btn kind={s.sound ? 'green' : 'navy'} onClick={() => set({ sound: !s.sound })}>{s.sound ? 'Aktif' : 'Mati'}</Btn></div>
    <div className="opt">Grafik<Btn kind={s.hd ? 'green' : 'navy'} onClick={() => { set({ hd: !s.hd }); stage.hd = !s.hd; }}>{s.hd ? 'Tajam' : 'Hemat baterai'}</Btn></div>
    <div className="opt">Ulang dari awal<Btn kind="red" onClick={() => { if (sure) { resetSave(); close(); } else setSure(true); }}>{sure ? 'Yakin hapus progres?' : 'Reset progres'}</Btn></div>
    <div className="row"><small>Versi {__VERSION__}</small><Btn kind="gold" onClick={close}>Tutup</Btn></div></Modal>;
}

function App() {
  const v = useView(), [scr, setScr] = useState('home'), [match, setMatch] = useState<Match | null>(null), [cfg, setCfg] = useState(false), [msg, setMsg] = useState<{ t: string; k: number } | null>(null), cv = useRef<HTMLCanvasElement>(null), tm = useRef(0), [flat, setFlat] = useState(false);
  useEffect(() => { stage.hd = get().hd; stage.attach(cv.current!); setFlat(stage.failed); const f = () => rollDay(); addEventListener('focus', f); return () => removeEventListener('focus', f); }, []);
  const go = useCallback((s: string) => { setMatch(null); setScr(s); }, []), toast = useCallback((t: string) => { clearTimeout(tm.current); setMsg({ t, k: Date.now() }); tm.current = window.setTimeout(() => setMsg(null), 2200); }, []);
  const p = { go, toast, fight: (m: Match) => setMatch({ ...m }) }, bg = match ? [match.realm, 2096 / 1184, 0.5] as [string, number, number] : BG[scr];
  return <div id="game" className={v.rotated ? 'rot' : ''} style={{ width: v.w, height: v.h }}>
    <div className={`bg ${match ? '' : 'bg-' + scr}`}>{bg && <Cover ar={bg[1]} fy={bg[2]}><img key={bg[0]} src={`${import.meta.env.BASE_URL}bg/${bg[0]}.webp`} alt="" /></Cover>}</div>
    {match ? null : scr === 'home' ? <Home {...p} settings={() => setCfg(true)} /> : scr === 'adventure' ? <Adventure {...p} /> : scr === 'collection' ? <Collection {...p} /> : scr === 'shop' ? <Shop {...p} /> : scr === 'upgrade' ? <Upgrade {...p} /> : <BattleMenu {...p} />}
    {match && <Arena key={JSON.stringify(match) + (match as Match & { k?: number }).k} match={match} go={go} again={(m) => setMatch({ ...m, k: Date.now() } as Match)} />}
    <canvas ref={cv} />
    {flat && <p className="nogl">HP atau browser ini tidak mendukung tampilan 3D (WebGL).</p>}
    {cfg && <Settings close={() => setCfg(false)} />}
    {msg && <div className="toast" key={msg.k}>{msg.t}</div>}
  </div>;
}
createRoot(document.getElementById('root')!).render(<App />);
