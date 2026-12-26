// Data kosmetik profil: achievement, avatar, frame, banner, gelar. Tambah baris di sini saja, layar Profil dan Shop ikut sendiri.
import { ELEMENTS, LOBBIES, LOBBY_IDS, MAX_LEVEL, PETS, PET_IDS, RARITIES, REALMS, STAGES, type El, type LobbyId, type PetId, type Rarity } from './data';
import type { Save } from './store';

const owned = (s: Save) => PET_IDS.filter((x) => s.owned[x]), stars = (s: Save) => REALMS.reduce((a, r) => a + s.stars[r.id].reduce((x, y) => x + (y || 0), 0), 0);

/** get = kemajuan pemain sekarang; tercapai bila sudah sama dengan goal. */
export interface Achievement { id: string; name: string; desc: string; icon: string; goal: number; get: (s: Save) => number }
const many = (key: string, icon: string, desc: (n: number) => string, get: (s: Save) => number, list: [number, string][]): Achievement[] => list.map(([goal, name]) => ({ id: `${key}-${goal}`, name, desc: desc(goal), icon, goal, get }));
export const EL_WINS = 10;
export const ACHIEVEMENTS: Achievement[] = [
  ...many('win', 'trophy', (n) => `Menang ${n} battle`, (s) => s.stat.win, [[1, 'Kemenangan Pertama'], [10, 'Mulai Panas'], [50, 'Petarung Tangguh'], [100, 'Legenda Arena']]),
  ...many('battle', 'battle', (n) => `Selesaikan ${n} battle`, (s) => s.stat.battle, [[25, 'Rajin Bertarung'], [150, 'Tak Kenal Lelah']]),
  ...many('level', 'up', (n) => `Capai Trainer Lv.${n}`, (s) => s.level, [[5, 'Trainer Muda'], [10, 'Trainer Ahli'], [20, 'Trainer Elite']]),
  ...many('hero', 'cards', (n) => `Miliki ${n} hero`, (s) => owned(s).length, [[5, 'Kolektor Pemula'], [12, 'Kolektor Hero'], [20, 'Kolektor Sejati']]),
  ...many('herolv', 'fist', (n) => `Naikkan satu hero ke Lv.${n}`, (s) => Math.max(0, ...owned(s).map((x) => s.owned[x]!)), [[10, 'Hero Terlatih'], [20, 'Hero Hebat'], [MAX_LEVEL, 'Hero Sempurna']]),
  ...many('star', 'star', (n) => `Kumpulkan ${n} bintang Adventure`, stars, [[45, 'Pemburu Bintang'], [150, 'Penakluk Bintang'], [REALMS.length * STAGES * 3, 'Semua Bintang']]),
  ...RARITIES.filter((r) => PET_IDS.some((x) => PETS[x].rarity === r)).map((r) => ({ id: `rarity-${r}`, name: `Hero ${r[0] + r.slice(1).toLowerCase()}`, desc: `Miliki 1 hero ${r}`, icon: 'crown', goal: 1, get: (s: Save) => owned(s).filter((x) => PETS[x].rarity === r).length })),
  ...REALMS.map((r) => ({ id: `realm-${r.id}`, name: `Penakluk ${r.name}`, desc: `Menangkan Stage ${STAGES} ${r.name}`, icon: 'map', goal: 1, get: (s: Save) => (s.stars[r.id][STAGES - 1] ? 1 : 0) })),
  ...(Object.keys(ELEMENTS) as El[]).map((e) => ({ id: `el-${e}`, name: `Ahli ${ELEMENTS[e].name}`, desc: `Menang ${EL_WINS} battle dengan hero elemen ${ELEMENTS[e].name} di tim`, icon: ELEMENTS[e].icon, goal: EL_WINS, get: (s: Save) => s.stat.el[e] ?? 0 })),
];
export const achDone = (s: Save, a: Achievement) => a.get(s) >= a.goal;
const ach = (id: string) => ACHIEVEMENTS.find((a) => a.id === id);

/** Cara mendapatkan: tanpa syarat, achievement, memiliki hero, atau dibeli. */
export type Unlock = { free: true } | { ach: string } | { hero: PetId } | { coin: number } | { gem: number };
export type Kind = 'avatar' | 'frame' | 'banner' | 'title' | 'fav';
export interface Item { id: string; name: string; color: string; unlock: Unlock }

export type Orn = 'gem' | 'flame' | 'shard' | 'bolt' | 'leaf' | 'ray' | 'moon' | 'heart' | 'drop' | 'crown';
/** ring = warna lingkaran, orn = bentuk hiasan, n = jumlah hiasan di sekeliling (0 = tanpa), top = hiasan besar di atas & bawah. */
export interface Frame extends Item { ring: [string, string]; orn: Orn; n: number; top?: Orn }
const EL_ORN: Record<El, Orn> = { air: 'drop', api: 'flame', es: 'shard', alam: 'leaf', petir: 'bolt', cahaya: 'ray', gelap: 'moon' };
const EL_RING: Record<El, [string, string]> = { air: ['#bfe9ff', '#1673e0'], api: ['#ffd36b', '#d8340c'], es: ['#ffffff', '#4aa9ea'], alam: ['#d6f58a', '#23842f'], petir: ['#fff6b0', '#d99a00'], cahaya: ['#ffffff', '#e8b04a'], gelap: ['#c99bff', '#4a1aa8'] };
const RARE_RING: Partial<Record<Rarity, [string, string, string]>> = { RARE: ['#c9f7dc', '#128a4d', '#2fd07a'], EPIC: ['#e7c4ff', '#6b1cc9', '#b04dff'], LEGENDARY: ['#ffe9a8', '#cf5d05', '#ffa51f'], MYTHIC: ['#ffd0e6', '#c01a62', '#ff5aa8'], LIMITED: ['#ffffff', '#c4142c', '#ff3b52'] };
export const FRAMES: Frame[] = [
  { id: 'polos', name: 'Polos', color: '#6fd2ff', unlock: { free: true }, ring: ['#a9e6ff', '#2f7fe0'], orn: 'gem', n: 0 },
  { id: 'emas', name: 'Emas', color: '#ffcf4a', unlock: { coin: 8000 }, ring: ['#fff0b0', '#b8730a'], orn: 'gem', n: 4 },
  ...(Object.keys(ELEMENTS) as El[]).map((e): Frame => ({ id: e, name: ELEMENTS[e].name, color: ELEMENTS[e].color, unlock: { coin: 15000 }, ring: EL_RING[e], orn: EL_ORN[e], n: 8, top: 'gem' })),
  ...(Object.keys(RARE_RING) as Rarity[]).map((r): Frame => { const [a, b, c] = RARE_RING[r]!; return { id: r.toLowerCase(), name: r[0] + r.slice(1).toLowerCase(), color: c, unlock: { ach: `rarity-${r}` }, ring: [a, b], orn: 'gem', n: { RARE: 4, EPIC: 6, LEGENDARY: 8, MYTHIC: 12, LIMITED: 14, COMMON: 0 }[r], top: r === 'LEGENDARY' || r === 'MYTHIC' || r === 'LIMITED' ? 'crown' : 'gem' }; }),
  { id: 'pinkara', name: 'Pinkara Spesial', color: '#ff6fb5', unlock: { hero: 'pinkara' }, ring: ['#ffe3f1', '#f0479b'], orn: 'heart', n: 10, top: 'heart' },
];

export interface Title extends Item { icon: string }
const T = (id: string, name: string, color: string, icon: string, unlock: Unlock): Title => ({ id, name, color, icon, unlock });
export const TITLES: Title[] = [
  T('baru', 'Trainer Baru', '#5b8fe0', 'star', { free: true }),
  T('api', 'Pejuang Api', ELEMENTS.api.color, 'flame', { ach: 'el-api' }),
  T('petir', 'Raja Petir', ELEMENTS.petir.color, 'bolt', { ach: 'realm-thunder' }),
  T('es', 'Ratu Es', ELEMENTS.es.color, 'snow', { ach: 'realm-frozen' }),
  T('alam', 'Penjaga Alam', ELEMENTS.alam.color, 'leaf', { ach: 'realm-emerald' }),
  T('gelap', 'Pemburu Kegelapan', ELEMENTS.gelap.color, 'moon', { ach: 'el-gelap' }),
  T('cahaya', 'Bintang Cahaya', ELEMENTS.cahaya.color, 'sun', { ach: 'el-cahaya' }),
  T('air', 'Penguasa Ombak', ELEMENTS.air.color, 'drop', { ach: 'el-air' }),
  T('lava', 'Penakluk Volcano', '#ff4a1c', 'erupt', { ach: 'realm-volcano' }),
  T('astral', 'Penjelajah Astral', '#a259ff', 'orbit', { ach: 'realm-astral' }),
  T('kolektor', 'Kolektor Hero', '#19b8a6', 'cards', { ach: 'hero-12' }),
  T('bintang', 'Penakluk Bintang', '#ffb52e', 'star', { ach: 'star-150' }),
  T('mythic', 'Tuan Mythic', '#ff5aa8', 'crown', { ach: 'rarity-MYTHIC' }),
  T('legenda', 'Legenda Arena', '#ff3f5e', 'trophy', { ach: 'win-100' }),
  T('pinkara', 'Sahabat Pinkara', '#ff6fb5', 'heart', { hero: 'pinkara' }),
];

const HEROES: Item[] = PET_IDS.map((id) => ({ id, name: PETS[id].name, color: PETS[id].color, unlock: { hero: id } }));
/** Banner memakai latar lobby yang sama: beli sekali, dipakai di dua tempat. */
const BANNERS: Item[] = LOBBY_IDS.map((id) => ({ id, name: LOBBIES[id].name, color: LOBBIES[id].color, unlock: LOBBIES[id].price ?? { free: true } }));
export const KINDS: Record<Kind, { label: string; icon: string; items: Item[] }> = {
  avatar: { label: 'Avatar', icon: 'user', items: HEROES },
  frame: { label: 'Frame', icon: 'frame', items: FRAMES },
  banner: { label: 'Banner', icon: 'image', items: BANNERS },
  title: { label: 'Gelar', icon: 'medal', items: TITLES },
  fav: { label: 'Karakter Favorit', icon: 'star', items: HEROES },
};
export const KIND_IDS = Object.keys(KINDS) as Kind[];
export const itemOf = (k: Kind, id: string) => KINDS[k].items.find((x) => x.id === id);
export const frameOf = (id: string) => FRAMES.find((x) => x.id === id) ?? FRAMES[0];
export const titleOf = (id: string) => TITLES.find((x) => x.id === id) ?? TITLES[0];
export const cosOwned = (s: Save, k: Kind, x: Item): boolean => {
  const u = x.unlock; if ('free' in u) return true; if ('hero' in u) return !!s.owned[u.hero]; if ('ach' in u) { const a = ach(u.ach); return !!a && achDone(s, a); }
  return k === 'banner' ? s.lobbies.includes(x.id as LobbyId) : s.cos.includes(`${k}:${x.id}`);
};
/** Syarat dalam kata-kata, dan kemajuannya bila ada. */
export const howTo = (s: Save, x: Item): { text: string; at?: number; goal?: number } => {
  const u = x.unlock; if ('hero' in u) return { text: `Miliki hero ${PETS[u.hero].name}. Bisa dibeli di Shop.` };
  if ('ach' in u) { const a = ach(u.ach)!; return { text: a.desc + '.', at: Math.min(a.get(s), a.goal), goal: a.goal }; }
  return { text: 'Dijual di Shop.' };
};

/** Aturan nama & bio. */
export const NAME_MIN = 3, NAME_MAX = 12, BIO_MAX = 60;
export const nameError = (n: string) => (n.length < NAME_MIN ? `Minimal ${NAME_MIN} karakter.` : n.length > NAME_MAX ? `Maksimal ${NAME_MAX} karakter.` : !/^[\p{L}\p{N} _.-]+$/u.test(n) ? 'Hanya huruf, angka, spasi, titik, garis, dan garis bawah.' : !/[\p{L}\p{N}]/u.test(n) ? 'Harus ada huruf atau angka.' : '');
export const tidy = (t: string) => t.replace(/\s+/g, ' ').trim();
