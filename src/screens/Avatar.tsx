import { useId } from 'react';
import { PETS, type PetId } from '../data';
import { type Frame, type Orn } from '../cosmetics';
import { Art } from '../ui';

const SHAPE: Record<Orn, string> = {
  gem: 'M0-9 6 0 0 9-6 0z', flame: 'M0-13C2-7 7-4 6 2 5 7 2 8 0 8-2 8-6 7-6 2-6-1-3-3-3-6-1-5 0-9 0-13z', shard: 'M0-14 3.500-3 0 7-3.500-3zM-8-7-3 1-5 6zM8-7 5 6 3 1z', bolt: 'M3-13-6 1-1 1-3 10 6-3 1-3z',
  leaf: 'M0-12C7-6 7 3 0 8-7 3-7-6 0-12z', ray: 'M0-14 3.500 4-3.500 4z', moon: 'M4-10A9 9 0 1 0 4 8 7 7 0 1 1 4-10z', heart: 'M0 8C-11 0-7-10 0-4 7-10 11 0 0 8z', drop: 'M0-12C4-5 6-1 6 2A6 6 0 0 1-6 2C-6-1-4-5 0-12z', crown: 'M-11 5-11-7-5-1 0-11 5-1 11-7 11 5z',
};
/** Frame digambar dari data: warna lingkaran, bentuk, dan jumlah hiasan. */
export function FrameArt({ f }: { f: Frame }) {
  const id = useId(), step = 360 / (f.n || 1);
  return <svg className="fr" viewBox="-62 -62 124 124" aria-hidden><defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={f.ring[0]} /><stop offset=".5" stopColor={f.ring[1]} /><stop offset=".75" stopColor={f.ring[0]} /><stop offset="1" stopColor={f.ring[1]} /></linearGradient></defs>
    {Array.from({ length: f.n }, (_, i) => <path key={i} d={SHAPE[f.orn]} transform={`rotate(${i * step + (f.top ? step / 2 : 0)}) translate(0 -49)`} fill={f.color} stroke={f.ring[0]} strokeWidth="1.300" />)}
    <circle r="45" fill="none" stroke="#050a24" strokeWidth="8.500" /><circle r="45" fill="none" stroke={`url(#${id})`} strokeWidth="6.500" /><circle r="41" fill="none" stroke={f.ring[0]} strokeWidth="1" opacity=".8" />
    {f.top && <><path d={SHAPE[f.top]} transform="translate(0 -49) scale(1.250)" fill={f.color} stroke={f.ring[0]} strokeWidth="1.600" /><path d={SHAPE.gem} transform="translate(0 47) scale(1.300)" fill={f.color} stroke={f.ring[0]} strokeWidth="1.600" /></>}</svg>;
}
/** Foto profil + frame. s = lebar dalam rem. */
export const Avatar = ({ pet, frame, s }: { pet: PetId; frame: Frame; s: number }) => <span className="avt" style={{ width: s + 'rem', height: s + 'rem' }}><span className="ava" style={{ background: `radial-gradient(circle at 50% 30%, ${PETS[pet].color}, #0a1238 78%)` }}><Art id={pet} /></span><FrameArt f={frame} /></span>;
