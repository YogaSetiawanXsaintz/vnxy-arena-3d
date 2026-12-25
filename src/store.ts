import { useSyncExternalStore } from 'react';
import { AI_REWARD, levelReward, STAR3_GEM, WEEKLY, LOBBIES, type LobbyId, CHESTS, chestReward, LOGIN, LOGIN_FULL, PETS, PET_IDS, prevRealm, QUESTS, STAGES, TEAM_SIZE, START, trainerExpMax, upgradeCost, MAX_LEVEL, DAILY_GIFT, REALMS, type PetId, type QuestId, type RealmId, type El } from './data';
import { cosOwned, itemOf, type Kind } from './cosmetics';

/** Mode uji (npm run build:uji): koin & diamond tidak berkurang. Versi rilis selalu mati. */
export const UNLIMITED = import.meta.env.VITE_UNLIMITED === '1';
export interface Save {
  name: string; level: number; exp: number; coins: number; gems: number;
  pet: PetId; team: PetId[]; owned: Partial<Record<PetId, number>>; // nilai = level karakter
  stars: Record<RealmId, number[]>; open: RealmId[]; // open = realm yang sudah terbuka dengan aturan lama (20 bintang)
  day: string; quest: Record<QuestId, 0 | 1 | 2>; gift: boolean; // 0 belum, 1 selesai, 2 sudah diambil
  sound: boolean; music: boolean; hd: boolean;
  chest: Partial<Record<RealmId, number[]>>; // peti bintang (urutan di CHESTS) yang sudah diambil
  lobby: LobbyId; lobbies: LobbyId[]; // latar Home yang dipakai dan yang sudah dibeli
  dock: boolean; // panel kanan lobby terbuka
  uid: string; bio: string; title: string; frame: string; banner: LobbyId; // profil; title & frame = id di cosmetics.ts
  avatar: PetId | null; fav: PetId | null; // null = ikut ketua tim (fav) / ikut karakter favorit (avatar)
  cos: string[]; // kosmetik yang dibeli, "jenis:id"
  stat: { battle: number; win: number; el: Partial<Record<El, number>> }; // el = kemenangan dengan elemen itu di tim
  ai: number; // kemenangan VS AI hari ini
  week: { id: number; win: number; got: boolean }; // quest mingguan; id = tanggal Senin (YYYYMMDD)
  eco: number; // 1 = bonus bintang 3 & level trainer untuk progres lama sudah diberikan
  login: { n: number; last: number }; // n = hadiah login yang sudah diambil di putaran ini, last = tanggal ambil terakhir (YYYYMMDD)
}
const KEY = 'vnxy-arena-3d';
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const ymd = (d: Date) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
const weekId = () => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); };
/** ID pemain: dibuat sekali, tetap sama walau progres diulang. */
const newId = () => 'VX-' + Array.from(crypto.getRandomValues(new Uint8Array(8)), (x) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 32]).join('');
const fresh = (): Save => ({
  name: UNLIMITED ? 'YOGA' : 'TRAINER', level: 1, exp: 0, coins: START.coins, gems: START.gems, pet: 'pyro', team: ['pyro', 'frosty'], owned: { pyro: 1, frosty: 1 },
  stars: Object.fromEntries(REALMS.map((r) => [r.id, []])) as unknown as Save['stars'], open: [], day: today(), quest: { win: 0, upgrade: 0, explore: 0 }, gift: false, sound: true, music: true, hd: true, chest: {}, lobby: 'biasa', lobbies: [], dock: true, uid: newId(), bio: '', title: 'baru', frame: 'polos', banner: 'biasa', avatar: null, fav: null, cos: [], stat: { battle: 0, win: 0, el: {} }, login: { n: 0, last: 0 }, ai: 0, week: { id: weekId(), win: 0, got: false }, eco: 1,
});
const load = (): Save => {
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) { const o = { ...fresh(), ...s, stars: { ...fresh().stars, ...s.stars } } as Save; o.owned = { ...s.owned }; if (!s.open) o.open = (['volcano', 'frozen'] as RealmId[]).filter((r) => starTotal(o, prevRealm(r)!.id) >= 20 || starTotal(o, r) > 0); if (!s.team) o.team = [o.pet, ...PET_IDS.filter((x) => x !== o.pet && o.owned[x]).sort((a, b) => o.owned[b]! - o.owned[a]!)].slice(0, TEAM_SIZE); o.team = o.team.filter((x) => o.owned[x]); if (!o.team.length) o.team = [o.pet]; o.pet = o.team[0]; if (!LOBBIES[o.lobby]) o.lobby = 'biasa'; if (!LOBBIES[o.banner]) o.banner = 'biasa'; if (!s.stat) { const n = REALMS.reduce((a, r) => a + o.stars[r.id].filter(Boolean).length, 0); o.stat = { battle: n, win: n, el: {} }; } /* save lama: minimal sebanyak stage yang sudah menang */ if (!s.eco) { /* sekali saja: bonus yang baru ada sekarang, untuk progres yang sudah dicapai */ o.gems += STAR3_GEM * REALMS.reduce((a, r) => a + o.stars[r.id].filter((x) => x >= 3).length, 0); for (let l = 2; l <= o.level; l++) { const w = levelReward(l); o.coins += w.coin; o.gems += w.gem; } } return o; } } catch { /* penyimpanan tidak tersedia */ }
  return fresh();
};
export const starTotal = (s: Save, r: RealmId) => s.stars[r].reduce((a, b) => a + (b || 0), 0);
let state = load();
const subs = new Set<() => void>();
export const get = () => state;
export function set(p: Partial<Save>) {
  state = { ...state, ...p };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* abaikan */ }
  subs.forEach((f) => f());
}
export function rollDay() { if (state.day !== today()) set({ day: today(), quest: { win: 0, upgrade: 0, explore: 0 }, gift: false, ai: 0 }); if (state.week.id !== weekId()) set({ week: { id: weekId(), win: 0, got: false } }); }
rollDay();
set({}); // simpan ID pemain dan data baru dari versi lama
export const useSave = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, get);

export const resetSave = () => set({ ...fresh(), uid: state.uid });
/** Hero di podium lobby, dan hero di foto profil. */
export const favOf = (s: Save): PetId => (s.fav && s.owned[s.fav] ? s.fav : s.pet);
export const avatarOf = (s: Save): PetId => (s.avatar && s.owned[s.avatar] ? s.avatar : favOf(s));
/** Catat battle yang selesai. */
export function record(win: boolean, els: El[]) {
  const t = state.stat, el = { ...t.el }; if (win) for (const e of new Set(els)) el[e] = (el[e] ?? 0) + 1;
  rollDay(); if (win) set({ week: { ...state.week, win: state.week.win + 1 } });
  set({ stat: { battle: t.battle + 1, win: t.win + (win ? 1 : 0), el } });
}
/** Beli kosmetik profil. Banner = latar lobby yang sama. */
export function buyCos(k: Kind, id: string): 'ok' | 'coin' | 'gem' {
  const x = itemOf(k, id)!, u = x.unlock, coin = 'coin' in u ? u.coin : 0, gem = 'gem' in u ? u.gem : 0; if (cosOwned(state, k, x)) return 'ok';
  if (!UNLIMITED && state.coins < coin) return 'coin'; if (!UNLIMITED && state.gems < gem) return 'gem';
  set({ ...(UNLIMITED ? {} : { coins: state.coins - coin, gems: state.gems - gem }), ...(k === 'banner' ? { lobbies: [...state.lobbies, id as LobbyId] } : { cos: [...state.cos, `${k}:${id}`] }) }); return 'ok';
}
export const questDone = (id: QuestId) => { rollDay(); if (state.quest[id] === 0) set({ quest: { ...state.quest, [id]: 1 } }); };
export function claimQuest(id: QuestId) {
  if (state.quest[id] !== 1) return false;
  const r = QUESTS.find((q) => q.id === id)!.reward as { coin?: number; gem?: number };
  set({ quest: { ...state.quest, [id]: 2 }, coins: state.coins + (r.coin || 0), gems: state.gems + (r.gem || 0) });
  return true;
}
export const weekReady = (s: Save) => s.week.win >= WEEKLY.win && !s.week.got;
export function claimWeek() {
  rollDay(); if (!weekReady(state)) return false;
  set({ week: { ...state.week, got: true }, coins: state.coins + WEEKLY.reward.coin, gems: state.gems + WEEKLY.reward.gem }); return true;
}
/** Sisa kemenangan VS AI hari ini yang masih memberi diamond bonus. */
export const aiLeft = (s: Save) => Math.max(0, AI_REWARD.times - s.ai);
/** Diamond untuk satu kemenangan VS AI, sekaligus menghitungnya. */
export function aiGem() { rollDay(); const g = aiLeft(state) ? AI_REWARD.first : AI_REWARD.gem; set({ ai: state.ai + 1 }); return g; }
export function claimGift() {
  if (state.gift) return false;
  set({ gift: true, coins: state.coins + DAILY_GIFT.coin, gems: state.gems + DAILY_GIFT.gem });
  return true;
}
export const chestReady = (s: Save, r: RealmId, k: number) => starTotal(s, r) >= CHESTS[k].stars && !s.chest[r]?.includes(k);
export function claimChest(r: RealmId, k: number) {
  if (!chestReady(state, r, k)) return null; const w = chestReward(r, k);
  set({ chest: { ...state.chest, [r]: [...(state.chest[r] ?? []), k] }, coins: state.coins + w.coin, gems: state.gems + w.gem }); return w;
}
const dateNum = () => ymd(new Date());
export const loginReady = (s: Save) => dateNum() > s.login.last;
/** Ambil hadiah login hari ini. hero = Mythic yang didapat di hari ke-7. */
export function claimLogin(): { coin: number; gem: number; hero?: PetId } | null {
  if (!loginReady(state)) return null; const w = LOGIN[state.login.n], left = PET_IDS.filter((x) => PETS[x].rarity === 'MYTHIC' && !state.owned[x]), hero = w.mythic && left.length ? left[Math.floor(Math.random() * left.length)] : undefined, gem = w.mythic && !hero ? LOGIN_FULL : w.gem ?? 0, coin = w.coin ?? 0;
  set({ login: { n: (state.login.n + 1) % LOGIN.length, last: dateNum() }, coins: state.coins + coin, gems: state.gems + gem, ...(hero && { owned: { ...state.owned, [hero]: 1 }, team: state.team.length < TEAM_SIZE ? [...state.team, hero] : state.team }) });
  return { coin, gem, hero };
}
/** Alat uji (hanya build:uji): anggap sudah ganti hari. */
export const testNextDay = () => set({ login: { ...state.login, last: 0 } });
export function buy(id: PetId): 'ok' | 'coin' | 'gem' {
  const { coin = 0, gem = 0 } = PETS[id].price;
  if (!UNLIMITED && state.coins < coin) return 'coin';
  if (!UNLIMITED && state.gems < gem) return 'gem';
  set({ coins: state.coins - (UNLIMITED ? 0 : coin), gems: state.gems - (UNLIMITED ? 0 : gem), owned: { ...state.owned, [id]: 1 }, team: state.team.length < TEAM_SIZE ? [...state.team, id] : state.team });
  return 'ok';
}
export const lobbyOwned = (s: Save, id: LobbyId) => !LOBBIES[id].price || s.lobbies.includes(id);
/** Beli latar lobby; langsung dipakai. */
export function buyLobby(id: LobbyId) {
  const gem = LOBBIES[id].price?.gem ?? 0; if (lobbyOwned(state, id)) { set({ lobby: id }); return true; }
  if (!UNLIMITED && state.gems < gem) return false;
  set({ gems: state.gems - (UNLIMITED ? 0 : gem), lobbies: [...state.lobbies, id], lobby: id }); return true;
}
/** Tim tidak boleh kosong; urutan pertama = ketua (tampil di Home, maju duluan). */
export const setTeam = (team: PetId[]) => { if (team.length) set({ team: team.slice(0, TEAM_SIZE), pet: team[0] }); };
export function upgrade(id: PetId) {
  const lv = state.owned[id] || 0, cost = upgradeCost(lv);
  if (!lv || lv >= MAX_LEVEL || (!UNLIMITED && state.coins < cost)) return false;
  set({ coins: state.coins - (UNLIMITED ? 0 : cost), owned: { ...state.owned, [id]: lv + 1 } });
  questDone('upgrade');
  return true;
}
/** Tambah hadiah battle. Hasil = hadiah naik level trainer (sudah termasuk ditambahkan), atau null. */
export function addReward(coins: number, gems: number, exp: number): { level: number; coin: number; gem: number } | null {
  let { level, exp: e } = state, coin = 0, gem = 0; const from = level; e += exp;
  while (e >= trainerExpMax(level)) { e -= trainerExpMax(level); level++; const w = levelReward(level); coin += w.coin; gem += w.gem; }
  set({ coins: state.coins + coins + coin, gems: state.gems + gems + gem, level, exp: e }); return level > from ? { level, coin, gem } : null;
}
export function setStars(realm: RealmId, stage: number, n: number) {
  const a = [...state.stars[realm]]; for (let i = 0; i < stage; i++) a[i] ??= 0;
  a[stage - 1] = Math.max(a[stage - 1], n); set({ stars: { ...state.stars, [realm]: a } });
}
export const realmOpen = (s: Save, r: RealmId) => { const p = prevRealm(r); return !p || !!s.stars[p.id][STAGES - 1] || s.open.includes(r); };
/** Alat uji (hanya build:uji): anggap realm berikutnya yang belum tamat sudah menang semua, 1 bintang. */
export function testClearRealm() { const r = REALMS.find((x) => !state.stars[x.id][STAGES - 1]); if (!r) return null; for (let i = 1; i <= STAGES; i++) setStars(r.id, i, 1); return r.name; }
export const nextStage = (s: Save, r: RealmId) => { const a = s.stars[r]; const i = a.findIndex((x) => !x); return Math.min(15, (i < 0 ? a.length : i) + 1); };
