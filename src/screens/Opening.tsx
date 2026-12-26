import { useEffect, useRef, useState } from 'react';
import { LOBBIES } from '../data';
import { avatarOf, favOf, get } from '../store';
import { stage } from '../three/stage';
import { sfx } from '../sound';

const B = import.meta.env.BASE_URL, wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const P: [string, string, string][] = [['M30 1 38 20 57 8 50 38 30 65 10 38 3 8 22 20z', '#1d7bff', '#101d4e'], ['M30 1 38 20 30 34 22 20z', '#bff3ff', '#26386f'], ['M57 8 50 38 30 48 38 20z', '#45c4ff', '#172863'], ['M3 8 10 38 30 48 22 20z', '#7fdcff', '#1c2f6b'], ['M10 38 30 48 50 38 30 65z', '#1560e0', '#0c1742']];
const Gem = ({ lit = false }: { lit?: boolean }) => <svg viewBox="0 0 60 66" aria-hidden>{P.map(([d, a, b]) => <path key={d} d={d} fill={lit ? a : b} stroke={lit ? '#e8fdff' : '#5f86d6'} strokeWidth=".5" />)}</svg>;
const pic = (src: string) => new Promise<void>((r) => { const i = new Image(); i.onload = () => { void i.decode().catch(() => undefined).then(() => r()); }; i.onerror = () => r(); i.src = B + src; });
/** Paling singkat (ms) layar ini terlihat, dan batas tunggu satu file supaya pemain tidak pernah terkunci di sini. */
const MIN = 2200, LIMIT = 30000;

/** Layar pembuka: persen = bagian file yang benar-benar selesai dimuat. Tombol masuk baru ada di 100%. */
export function Opening({ done }: { done: () => void }) {
  const [p, setP] = useState(0), [label, setLabel] = useState('Memeriksa data pemain'), [out, setOut] = useState(false), [no, setNo] = useState(0), full = p >= 100, gone = useRef(false);
  useEffect(() => {
    let alive = true, real = 0, shown = 0, last = performance.now(); const me = {}; stage.cover = me; // lobby tidak digambar selama tertutup
    const s = get(), pet = favOf(s), team = [...new Set([pet, avatarOf(s), ...s.team])];
    const jobs: { w: number; t: string; go: () => Promise<unknown> }[] = [
      { w: 1, t: 'Memeriksa data pemain', go: () => document.fonts?.ready ?? Promise.resolve() },
      { w: 2, t: 'Memuat latar lobby', go: () => pic(`${LOBBIES[s.lobby].file}.webp`) },
      { w: 4, t: 'Memanggil hero', go: () => stage.load(pet) },
      ...team.map((id) => ({ w: 1, t: 'Menyiapkan tim', go: () => pic(`art/${id}.webp`) })),
      ...['adventure', 'ai', 'buat', 'gabung'].map((n) => ({ w: 0.5, t: 'Membuka arena', go: () => pic(`mode/${n}.webp`) })),
      { w: 1, t: 'Membuka peta', go: () => pic('bg/peta.webp') },
    ], total = jobs.reduce((a, j) => a + j.w, 0), t0 = performance.now();
    void (async () => { for (const j of jobs) { if (!alive) return; setLabel(j.t); await Promise.race([Promise.resolve().then(j.go).catch(() => undefined), wait(LIMIT)]); real += (j.w / total) * 100; } await stage.warm(); real = 100; })();
    const tick = (n: number) => {
      if (!alive) return; const dt = Math.min(0.1, (n - last) / 1000); last = n; // angka bergerak halus, tidak pernah melewati yang sudah selesai dimuat
      shown = Math.min(real, shown + Math.max(18, (real - shown) * 5) * dt, ((n - t0) / MIN) * 100); if (real >= 100 && shown > 99.9) shown = 100; setP(shown);
      if (shown < 100) requestAnimationFrame(tick); else if (stage.cover === me) stage.cover = null;
    };
    requestAnimationFrame(tick); return () => { alive = false; if (stage.cover === me) stage.cover = null; };
  }, []);
  const tap = () => { if (gone.current) return; if (!full) { setNo((x) => x + 1); return; } gone.current = true; sfx.tap(); setOut(true); setTimeout(done, 420); };
  return <div className={`opening ${full ? 'full' : ''} ${out ? 'out' : ''}`} role="button" tabIndex={0} aria-label={full ? 'Ketuk untuk masuk' : 'Memuat game'} onClick={tap}>
    <img className="obg" src={`${B}lobby/es.webp`} alt="" /><div className="osh" /><div className="halo" style={{ opacity: 0.1 + p * 0.008 }} />{full && <div className="wv" />}
    <div className="gem"><div><Gem /></div><div className="up" style={{ transform: `translateY(${100 - p}%)` }}><div style={{ transform: `translateY(${p - 100}%)` }}><Gem lit /></div></div></div>
    <h1>VNXY <i>ARENA</i></h1>
    {!full || !out ? <div className="onum"><b>{Math.floor(p)}<small>%</small></b><span key={no} className={no && !full ? 'no' : ''}>{full ? 'Siap!' : no ? 'Tunggu sampai 100%' : label + '…'}</span></div> : null}
    {full && <strong className="ogo">Ketuk untuk masuk</strong>}
  </div>;
}
