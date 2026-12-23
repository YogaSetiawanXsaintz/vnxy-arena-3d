import { useEffect, useState } from 'react';
import { Btn, Modal } from './ui';

/** Cek & pasang update dari GitHub Releases. Hanya aktif di dalam APK (window.VNXY dari Updater.java). */
interface Native { info(): string; update(url: string, size: number): void; cancel(): void }
declare global { interface Window { VNXY?: Native; vnxyUpdate?: (s: string, pct: number) => void; vnxyBack?: () => boolean } }
declare const __VERSION__: string;
interface Rel { tag_name: string; body: string; assets: { name: string; size: number; browser_download_url: string }[] }
export interface Update { code: number; name: string; notes: string[]; url: string; size: number }

const API = 'https://api.github.com/repos/YogaSetiawanXsaintz/vnxy-arena-3d/releases?per_page=100';
export const APP = (() => { try { return window.VNXY ? JSON.parse(window.VNXY.info()) as { name: string; code: number; test: boolean } : null; } catch { return null; } })();
export const VERSION = APP ? APP.name + (APP.test ? ' TEST' : '') : __VERSION__;

/** Versi TEST hanya melihat rilis "uji-…", versi resmi hanya melihat "v…". null = sudah terbaru. */
export async function findUpdate(): Promise<Update | null> {
  if (!APP) return null;
  const r = await fetch(API, { headers: { Accept: 'application/vnd.github+json' } });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  let best: Update | null = null;
  for (const x of await r.json() as Rel[]) {
    const m = (APP.test ? /^uji-(.+\.(\d+))$/ : /^v(.+\.(\d+))$/).exec(x.tag_name), a = x.assets.find((f) => f.name.endsWith('.apk'));
    if (m && a && +m[2] > (best?.code ?? APP.code)) best = { code: +m[2], name: m[1], url: a.browser_download_url, size: a.size, notes: (x.body || '').split('\n').map((l) => l.replace(/^[\s*•-]+/, '').trim()).filter(Boolean).slice(0, 4) };
  }
  return best;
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
