import '@fontsource/kanit/latin-500.css';
import '@fontsource/kanit/latin-700.css';
import '@fontsource/kanit/latin-700-italic.css';
import '@fontsource/kanit/latin-800-italic.css';
import './styles.css';
import { music, sync } from './music';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Adventure, BattleMenu, Collection, Home, Shop, Upgrade, type Match } from './screens/Menus';
import { Arena } from './screens/Arena';
import { Opening } from './screens/Opening';
import { Profile } from './screens/Profile';
import { held } from './leave';
import { LOBBIES, REALMS } from './data';
import { get, resetSave, rollDay, set, testClearRealm, testNextDay, UNLIMITED, useSave } from './store';
import { stage } from './three/stage';
import { Btn, Cover, Modal } from './ui';
import { APP, UpdateBox, VERSION, findUpdate, type Update } from './update';
import { arenaCover, useView } from './view';
import './touch';

const BG: Record<string, [string, number, number]> = { home: ['home', 2048 / 1152, 0.75], upgrade: ['home', 2048 / 1152, 0.75], battle: ['home', 2048 / 1152, 0.75] };

function Settings({ close, found }: { close: () => void; found: (u: Update) => void }) {
  const s = useSave(), [sure, setSure] = useState(false), [chk, setChk] = useState('Cek update'), [uji, setUji] = useState('Tamatkan realm');
  const check = () => { setChk('Mengecek…'); findUpdate().then((u) => { if (u) found(u); else setChk('Sudah terbaru'); }, () => setChk('Gagal, coba lagi')); };
  return <Modal onClose={close} className="cfg"><h2>Pengaturan</h2>
    <div className="opt">Suara<Btn kind={s.sound ? 'green' : 'navy'} onClick={() => set({ sound: !s.sound })}>{s.sound ? 'Aktif' : 'Mati'}</Btn></div>
    <div className="opt">Musik<Btn kind={s.music ? 'green' : 'navy'} onClick={() => { set({ music: !s.music }); void sync(); }}>{s.music ? 'Aktif' : 'Mati'}</Btn></div>
    <div className="opt">Grafik<Btn kind={s.hd ? 'green' : 'navy'} onClick={() => { set({ hd: !s.hd }); stage.hd = !s.hd; }}>{s.hd ? 'Tajam' : 'Hemat baterai'}</Btn></div>
    <div className="opt">Ulang dari awal<Btn kind="red" onClick={() => { if (sure) { resetSave(); close(); } else setSure(true); }}>{sure ? 'Yakin hapus progres?' : 'Reset progres'}</Btn></div>
    {UNLIMITED && <div className="opt">Uji Login<Btn kind="navy" onClick={() => { testNextDay(); close(); }}>Lompat 1 hari</Btn></div>}
    {UNLIMITED && <div className="opt">Uji Adventure<Btn kind="navy" onClick={() => setUji(testClearRealm() ? `Tamat: ${REALMS.filter((r) => get().stars[r.id][14]).length}/6 realm` : 'Semua tamat')}>{uji}</Btn></div>}
    {APP && <div className="opt">Pembaruan<Btn kind="navy" onClick={check}>{chk}</Btn></div>}
    <div className="row"><small>Versi {VERSION}</small><Btn kind="gold" onClick={close}>Tutup</Btn></div></Modal>;
}

function App() {
  const lob = LOBBIES[useSave().lobby], v = useView(), [scr, setScr] = useState('home'), [match, setMatch] = useState<Match | null>(null), [cfg, setCfg] = useState(false), [msg, setMsg] = useState<{ t: string; k: number } | null>(null), cv = useRef<HTMLCanvasElement>(null), tm = useRef(0), [flat, setFlat] = useState(false), [open, setOpen] = useState(true), [upd, setUpd] = useState<Update | null>(null);
  useEffect(() => { stage.hd = get().hd; stage.attach(cv.current!); setFlat(stage.failed); const f = () => rollDay(); addEventListener('focus', f); return () => removeEventListener('focus', f); }, []);
  const go = useCallback((s: string) => { if (held(s)) return; setMatch(null); setScr(s); }, []), toast = useCallback((t: string) => { clearTimeout(tm.current); setMsg({ t, k: Date.now() }); tm.current = window.setTimeout(() => setMsg(null), 2200); }, []);
  // Tombol kembali Android: tutup jendela teratas, jeda battle, atau pulang ke Home. false = boleh keluar aplikasi
  const inMatch = !!match;
  useEffect(() => {
    window.vnxyBack = () => { const m = [...document.querySelectorAll<HTMLElement>('#game .modal')].pop(), z = document.querySelector<HTMLElement>('.pz'), d = document.querySelector<HTMLElement>('.pdone'); if (m) m.click(); else if (d) d.click(); else if (inMatch) z?.click(); else if (scr !== 'home') go('home'); else return false; return true; };
    const f = () => { if (document.hidden && !document.querySelector('#game .modal')) document.querySelector<HTMLElement>('.pz')?.click(); };
    document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f);
  }, [inMatch, scr, go]);
  // Cek update saat dibuka dan setiap kembali ke game (game bisa lama tersimpan di daftar aplikasi). "Nanti" = tidak ditawari lagi untuk versi itu sampai game dibuka ulang
  const later = useRef(0);
  useEffect(() => {
    let last = 0; const f = () => { if (document.hidden || Date.now() - last < 60000) return; last = Date.now(); findUpdate().then((u) => { if (u && u.code > later.current) setUpd((c) => (c && c.code >= u.code ? c : u)); }, () => { last = 0; /* tanpa internet: coba lagi nanti */ }); };
    f(); document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f);
  }, []);
  const song = match?.realm ?? 'menu'; useEffect(() => music(song), [song]);
  const p = { go, toast, fight: (m: Match) => setMatch({ ...m }) }, realm = REALMS.find((x) => x.id === match?.realm), bg = match ? [realm?.bg ?? match.realm, 2096 / 1184, 0.5] as [string, number, number] : BG[scr], lobby = !match && (scr === 'home' || scr === 'profil');
  return <div id="game" className={v.rotated ? 'rot' : ''} style={{ width: v.w, height: v.h }}>
    <div className={`bg ${match ? '' : 'bg-' + scr}`}>{realm?.floor ? <div className="cover" style={arenaCover(16 / 9, realm.floor)}><img key={realm.bg} src={`${import.meta.env.BASE_URL}bg/${realm.bg}.webp`} alt="" /></div> : lobby ? <Cover ar={lob.ar} fy={0.75}><img key={lob.file} src={`${import.meta.env.BASE_URL}${lob.file}.webp`} alt="" /></Cover> : bg && <Cover ar={bg[1]} fy={bg[2]}><img key={bg[0]} src={`${import.meta.env.BASE_URL}bg/${bg[0]}.webp`} alt="" /></Cover>}</div>
    {match ? null : scr === 'home' ? <Home {...p} settings={() => setCfg(true)} /> : scr === 'profil' ? <Profile {...p} /> : scr === 'adventure' ? <Adventure {...p} /> : scr === 'collection' ? <Collection {...p} /> : scr === 'shop' || scr === 'latar' ? <Shop key={scr} {...p} start={scr === 'latar' ? 'BG' : 'ALL'} /> : scr === 'upgrade' ? <Upgrade {...p} /> : <BattleMenu {...p} />}
    {match && <Arena key={JSON.stringify(match) + (match as Match & { k?: number }).k} match={match} go={go} again={(m) => setMatch({ ...m, k: Date.now() } as Match)} />}
    <canvas ref={cv} />
    {flat && <p className="nogl">HP atau browser ini tidak mendukung tampilan 3D (WebGL).</p>}
    {cfg && <Settings close={() => setCfg(false)} found={(u) => { setCfg(false); setUpd(u); }} />}
    {upd && !match && <UpdateBox u={upd} close={() => { later.current = upd.code; setUpd(null); }} />}
    {open && <Opening done={() => setOpen(false)} />}
    {msg && <div className="toast" key={msg.k}>{msg.t}</div>}
  </div>;
}
createRoot(document.getElementById('root')!).render(<App />);
