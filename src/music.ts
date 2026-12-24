import { audio } from './sound';
import { get } from './store';
/** Musik latar yang berputar mulus. File: public/music/<id>.ogg, dibuat oleh tools/musik/buat.py. Hanya lagu yang sedang dipakai yang disimpan di memori. */
const VOL = 0.3; let want = '', cur: { id: string; src: AudioBufferSourceNode; g: GainNode } | null = null, job = 0;
async function bytes(id: string) {
  const url = `${import.meta.env.BASE_URL}music/${id}`;
  try { const r = await fetch(url + '.ogg'); if (r.ok) { const b = await r.arrayBuffer(); if (new DataView(b).getUint32(0) === 0x4f676753) return b; } } catch { /* coba cadangan */ }
  const r = await fetch(url + '.json'); if (!r.ok) throw new Error('musik ' + id); // salinan untuk preview web
  return Uint8Array.from(atob(((await r.json()) as { ogg: string }[])[0].ogg), (c) => c.charCodeAt(0)).buffer;
}
function stop() { if (!cur) return; const { src, g } = cur, t = g.context.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.7); src.stop(t + 0.75); cur = null; }
/** Sesuaikan lagu dengan layar & pengaturan; aman dipanggil berkali-kali. */
export async function sync() {
  const on = get().music && want, c = on ? audio() : null; if (!on || !c) { job++; stop(); return; }
  if (cur?.id === want) return; const id = want, n = ++job; stop();
  try {
    const b = await c.decodeAudioData(await bytes(id)); if (n !== job) return;
    const src = c.createBufferSource(), g = c.createGain(); src.buffer = b; src.loop = true; g.gain.value = 0; g.gain.linearRampToValueAtTime(VOL, c.currentTime + 1.2); src.connect(g).connect(c.destination); src.start(); cur = { id, src, g };
  } catch { /* tanpa musik pun game tetap jalan */ }
}
export const music = (id: string) => { want = id; void sync(); };
