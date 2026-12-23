// Semua angka & nama yang mudah diubah ada di file ini.
export type PetId = 'frosty' | 'pyro' | 'zappy' | 'shadow' | 'magma' | 'robot';
export type Rarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' | 'MYTHIC';
export type SkillKey = 's1' | 's2' | 's3' | 'ulti';
export type RealmId = 'sakura' | 'volcano' | 'frozen';
export type Effect = 'burn' | 'slow' | 'stun' | 'freeze';

/** Efek perisai S3: block = bagian damage yang ditahan, reflect = dipantulkan, counter = efek ke penyerang (chance = peluang), energy = isi energi, heal = pulih HP. */
export interface Guard { block: number; reflect?: number; counter?: Effect; chance?: number; energy?: number; heal?: number }
/** cd = cooldown dalam detik (Ulti memakai energi 100%). */
export interface Skill { name: string; icon: string; mult: number; cd: number; guard?: Guard; effect?: Effect; chance?: number; desc: string }
export interface Pet {
  id: PetId; name: string; rarity: Rarity; element: string; color: string; glow: string;
  hp: number; atk: number; spd: number; price: { coin?: number; gem?: number }; skills: Record<SkillKey, Skill>;
}

export const PETS: Record<PetId, Pet> = {
  frosty: {
    id: 'frosty', name: 'Frosty', rarity: 'RARE', element: 'Es', color: '#4fc3f7', glow: '#c4f3ff',
    hp: 138, atk: 20, spd: 17, price: { coin: 3000 },
    skills: {
      s1: { name: 'Ice Shard', icon: 'crystal', mult: 0.62, cd: 3, effect: 'slow', chance: 0.4, desc: 'Melempar tiga pecahan es. Peluang 40% melemahkan musuh.' },
      s2: { name: 'Frost Path', icon: 'snow', mult: 0.95, cd: 13, effect: 'freeze', chance: 0.5, desc: 'Jalur es merambat ke musuh. Peluang 50% membekukan.' },
      s3: { name: 'Ice Wall', icon: 'shield', mult: 0, cd: 15, guard: { block: 0.6, counter: 'slow' }, desc: 'Dinding es menahan 60% damage berikutnya. Penyerang jadi lemah.' },
      ulti: { name: 'Absolute Zero', icon: 'blizzard', mult: 2, cd: 0, effect: 'freeze', chance: 0.75, desc: 'Badai salju. Peluang 75% membekukan. Butuh energi 100%.' },
    },
  },
  zappy: {
    id: 'zappy', name: 'Zappy', rarity: 'EPIC', element: 'Petir', color: '#ffd21f', glow: '#fff3a0',
    hp: 116, atk: 24, spd: 28, price: { coin: 8000 },
    skills: {
      s1: { name: 'Volt Kick', icon: 'dash', mult: 0.64, cd: 3, effect: 'stun', chance: 0.12, desc: 'Tendangan kilat. Peluang 12% membuat musuh pingsan.' },
      s2: { name: 'Thunder Strike', icon: 'storm', mult: 1.05, cd: 12, effect: 'stun', chance: 0.35, desc: 'Memanggil petir dari langit. Peluang 35% musuh pingsan.' },
      s3: { name: 'Static Field', icon: 'shield', mult: 0, cd: 15, guard: { block: 0.4, counter: 'stun', chance: 0.5 }, desc: 'Menahan 40% damage berikutnya. Penyerang 50% pingsan.' },
      ulti: { name: 'Storm Overload', icon: 'bolt', mult: 2.2, cd: 0, effect: 'stun', chance: 0.4, desc: 'Hujan petir beruntun. Butuh energi 100%.' },
    },
  },
  magma: {
    id: 'magma', name: 'Magma', rarity: 'LEGENDARY', element: 'Lava', color: '#ff4a1c', glow: '#ffa24d',
    hp: 150, atk: 24, spd: 14, price: { gem: 150 },
    skills: {
      s1: { name: 'Lava Hammer', icon: 'hammer', mult: 0.66, cd: 3, effect: 'burn', chance: 0.4, desc: 'Hantaman dua tangan. Peluang 40% membakar musuh.' },
      s2: { name: 'Magma Quake', icon: 'erupt', mult: 1.05, cd: 13, effect: 'burn', chance: 1, desc: 'Hentakan kaki, lava merambat di tanah dan membakar musuh.' },
      s3: { name: 'Molten Armor', icon: 'shield', mult: 0, cd: 16, guard: { block: 0.65, heal: 0.08 }, desc: 'Zirah batu menahan 65% damage berikutnya dan memulihkan 8% HP.' },
      ulti: { name: 'Meteor Rain', icon: 'meteor', mult: 2.2, cd: 0, effect: 'burn', chance: 1, desc: 'Hujan meteor lava membakar musuh. Butuh energi 100%.' },
    },
  },
  pyro: {
    id: 'pyro', name: 'Pyro', rarity: 'EPIC', element: 'Api', color: '#ff7a1f', glow: '#ffb13d',
    hp: 136, atk: 26, spd: 21, price: { coin: 6000 },
    skills: {
      s1: { name: 'Blazing Jab', icon: 'fist', mult: 0.62, cd: 3, effect: 'burn', chance: 0.35, desc: 'Pukulan api. Peluang 35% membakar musuh.' },
      s2: { name: 'Eruption Stomp', icon: 'erupt', mult: 1, cd: 12, effect: 'burn', chance: 1, desc: 'Lava menyembur dari tanah dan membakar musuh.' },
      s3: { name: 'Ember Block', icon: 'shield', mult: 0, cd: 15, guard: { block: 0.5, counter: 'burn' }, desc: 'Menahan 50% damage berikutnya. Musuh yang menyerang ikut terbakar.' },
      ulti: { name: 'Solar Detonation', icon: 'sun', mult: 2.1, cd: 0, effect: 'burn', chance: 1, desc: 'Melempar matahari kecil ke musuh. Butuh energi 100%.' },
    },
  },
  shadow: {
    id: 'shadow', name: 'Shadow', rarity: 'LEGENDARY', element: 'Bayangan', color: '#9a4dff', glow: '#d08bff',
    hp: 125, atk: 24, spd: 24, price: { gem: 120 },
    skills: {
      s1: { name: 'Crystal Jab', icon: 'crystal', mult: 0.62, cd: 3, effect: 'slow', chance: 0.35, desc: 'Tebasan kristal berputar. Peluang 35% melemahkan musuh.' },
      s2: { name: 'Amethyst Eruption', icon: 'crystals', mult: 1, cd: 12, effect: 'slow', chance: 1, desc: 'Kristal tumbuh dari tanah. Damage musuh turun 30%.' },
      s3: { name: 'Prism Guard', icon: 'shield', mult: 0, cd: 15, guard: { block: 0.5, reflect: 0.5 }, desc: 'Menahan 50% damage berikutnya dan memantulkan 50% ke penyerang.' },
      ulti: { name: 'Void Crystal Nova', icon: 'nova', mult: 2.1, cd: 0, effect: 'slow', chance: 1, desc: 'Ledakan kristal kegelapan. Butuh energi 100%.' },
    },
  },
  robot: {
    id: 'robot', name: 'Robot', rarity: 'MYTHIC', element: 'Teknologi', color: '#22c8ff', glow: '#8af0ff',
    hp: 135, atk: 26, spd: 18, price: { gem: 200 },
    skills: {
      s1: { name: 'Thunder Laser', icon: 'laser', mult: 0.62, cd: 3, effect: 'stun', chance: 0.12, desc: 'Tembakan laser. Peluang 12% membuat musuh pingsan.' },
      s2: { name: 'Plasma Shock', icon: 'bolt', mult: 0.95, cd: 14, effect: 'stun', chance: 0.6, desc: 'Sengatan plasma. Peluang 60% musuh kehilangan giliran.' },
      s3: { name: 'Energy Shield', icon: 'shield', mult: 0, cd: 15, guard: { block: 0.6, energy: 30 }, desc: 'Menahan 60% damage berikutnya dan langsung mengisi 30% energi.' },
      ulti: { name: 'Overcharge Nova', icon: 'star', mult: 2.1, cd: 0, effect: 'stun', chance: 0.5, desc: 'Laser raksasa. Butuh energi 100%.' },
    },
  },
};
/** Urutan tampil di Collection & Shop (dari rarity terendah). */
export const PET_IDS: PetId[] = ['frosty', 'pyro', 'zappy', 'shadow', 'magma', 'robot'];
export const SKILL_KEYS: SkillKey[] = ['s1', 's2', 's3', 'ulti'];
export const RARITIES: Rarity[] = ['COMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC'];
export const EFFECT_NAME: Record<Effect, string> = { burn: 'Terbakar', slow: 'Lemah', stun: 'Pingsan', freeze: 'Beku' };

export const MAX_LEVEL = 30;
export const statsAt = (id: PetId, lv: number) => {
  const p = PETS[id];
  return { hp: p.hp + 10 * (lv - 1), atk: p.atk + 2 * (lv - 1), spd: p.spd + Math.floor((lv - 1) / 2), skill: lv - 1 };
};
export const upgradeCost = (lv: number) => 400 * lv;
export const trainerExpMax = (lv: number) => 100 + 50 * (lv - 1);

export interface Realm { id: RealmId; name: string; color: string; from: number; need?: { realm: RealmId; stars: number }; guards: PetId[]; bosses: PetId[] }
export const REALMS: Realm[] = [
  { id: 'sakura', name: 'Sakura Realm', color: '#ff5fc1', from: 1, guards: ['frosty', 'zappy', 'shadow', 'pyro'], bosses: ['zappy', 'robot', 'shadow'] },
  { id: 'volcano', name: 'Volcano Land', color: '#ff8a3a', from: 8, need: { realm: 'sakura', stars: 20 }, guards: ['pyro', 'magma', 'robot', 'zappy'], bosses: ['pyro', 'robot', 'magma'] },
  { id: 'frozen', name: 'Frozen Realm', color: '#4bb8ff', from: 16, need: { realm: 'volcano', stars: 20 }, guards: ['frosty', 'robot', 'zappy', 'shadow'], bosses: ['shadow', 'magma', 'frosty'] },
];
/** Batas waktu memilih skill (detik); lewat dari ini otomatis S1. */
export const TURN_TIME = 8;
/** Tombol Regen: pulih sebagian HP & memadamkan api, tidak memakai giliran. cd dalam detik. */
export const REGEN = { heal: 0.2, cd: 30 };
export const STAGES = 15;
export const stageInfo = (realm: RealmId, stage: number) => {
  const r = REALMS.find((x) => x.id === realm)!;
  const boss = stage % 5 === 0;
  return {
    boss,
    enemy: boss ? r.bosses[stage / 5 - 1] : r.guards[(stage - 1) % r.guards.length],
    level: r.from + Math.floor((stage - 1) * 0.6) + (boss ? 1 : 0),
    coin: 400 + 100 * stage + (r.from - 1) * 60,
    gem: boss ? 50 : 10,
  };
};

export const QUESTS = [
  { id: 'win', text: 'Menang 1 battle', reward: { gem: 50 } },
  { id: 'upgrade', text: 'Upgrade karakter', reward: { coin: 1000 } },
  { id: 'explore', text: 'Mainkan 1 stage', reward: { gem: 50 } },
] as const;
export type QuestId = (typeof QUESTS)[number]['id'];
export const DAILY_GIFT = { coin: 1000, gem: 20 };
export const START = { coins: 12450, gems: 280 };
