import { useEffect, useState } from 'react';
import { Btn, Modal } from './ui';

/** Cek & pasang update dari GitHub Releases. Hanya aktif di dalam APK (window.VNXY dari Updater.java). */
interface Native { info(): string; update(url: string, size: number): void; cancel(): void }
declare global { interface Window { VNXY?: Native; vnxyUpdate?: (s: string, pct: number) => void; vnxyBack?: () => boolean } }
declare const __VERSION__: string;
export interface Update { code: number; name: string; notes: string[]; url: string; size: number }

// Ditulis oleh .github/workflows/apk.yml ke cabang "info" (bukan API GitHub: API dibatasi 60 cek per jam per alamat internet)
const INFO = 'https://raw.githubusercontent.com/YogaSetiawanXsaintz/vnxy-arena-3d/info/';
export const APP = (() => { try { return window.VNXY ? JSON.parse(window.VNXY.info()) as { name: string; code: number; test: boolean } : null; } catch { return null; } })();
export const VERSION = APP ? APP.name + (APP.test ? ' TEST' : '') : __VERSION__;

/** Versi TEST membaca uji.json, versi resmi membaca resmi.json. null = sudah terbaru. */
export async function findUpdate(): Promise<Update | null> {
  if (!APP) return null;
  const r = await fetch(`${INFO}${APP.test ? 'uji' : 'resmi'}.json?t=${Math.floor(Date.now() / 60000)}`);
  if (r.status === 404) return null; // belum ada rilis
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const u = await r.json() as Omit<Update, 'notes'> & { notes: string };
  if (!(u.code > APP.code)) return null;
  return { ...u, notes: u.notes.split('\n').map((l) => l.replace(/^[\s*•-]+/, '').trim()).filter(Boolean).slice(0, 4) };
}

export function UpdateBox({ u, close }: { u: Update; close: () => void }) {
  const [st, setSt] = useState(''), [pct, setPct] = useState(0), busy = st === 'progress';
  useEffect(() => { window.vnxyUpdate = (s, p) => { setSt(s === 'cancel' ? '' : s); setPct(p); }; return () => { delete window.vnxyUpdate; }; }, []);
  const start = () => { setSt('progress'); setPct(0); window.VNXY!.update(u.url, u.size); };
  return <Modal className="upd" onClose={busy ? undefined : close}><h2>Versi baru tersedia</h2><p>{APP!.name} → <b>{u.name}</b> ({(u.size / 1048576).toFixed(1).replace('.', ',')} MB)</p>
    {!st && <ul>{u.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>}
    {st && <div className="ubar"><i style={{ width: pct + '%' }} /></div>}
    <p>{busy ? `Mengunduh… ${pct}%` : st === 'ready' ? 'Unduhan selesai. Tekan Update di layar Android.' : st === 'allow' ? 'Izinkan "Pasang aplikasi tak dikenal", lalu kembali ke game.' : st === 'error' ? 'Unduhan gagal. Periksa internet lalu coba lagi.' : 'Hero, level, dan koin kamu tetap ada.'}</p>
    <div className="row">{busy ? <Btn kind="navy" onClick={() => window.VNXY!.cancel()}>Batal</Btn> : <><Btn kind="navy" onClick={close}>Nanti</Btn><Btn kind="gold" onClick={start}>{st ? 'Coba lagi' : 'Update'}</Btn></>}</div></Modal>;
}
