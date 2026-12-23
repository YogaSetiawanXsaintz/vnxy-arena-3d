// Semua angka & nama yang mudah diubah ada di file ini.
export type PetId = 'pyro' | 'shadow' | 'robot';
export type Rarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' | 'MYTHIC';
export type SkillKey = 's1' | 's2' | 's3' | 'ulti';
export type RealmId = 'sakura' | 'volcano' | 'frozen';
export type Effect = 'burn' | 'slow' | 'stun';

/** Efek perisai S3: block = bagian damage yang ditahan, reflect = dipantulkan, burn = penyerang terbakar, energy = isi energi. */
export interface Guard { block: number; reflect?: number; burn?: boolean; energy?: number }
/** cd = cooldown dalam detik (Ulti memakai energi 100%). */
export interface Skill { name: string; icon: string; mult: number; cd: number; guard?: Guard; effect?: Effect; chance?: number; desc: string }
export interface Pet {
  id: PetId; name: string; rarity: Rarity; element: string; color: string; glow: string;
  hp: number; atk: number; spd: number; price: { coin?: number; gem?: number }; skills: Record<SkillKey, Skill>;
}

export const PETS: Record<PetId, Pet> = {
  pyro: {
    id: 'pyro', name: 'Pyro', rarity: 'EPIC', element: 'Api', color: '#ff7a1f', glow: '#ffb13d',
    hp: 130, atk: 23, spd: 20, price: { coin: 6000 },
    skills: {
      s1: { name: 'Blazing Jab', icon: 'fist', mult: 0.62, cd: 3, effect: 'burn', chance: 0.35, desc: 'Pukulan api. Peluang 35% membakar musuh.' },
      s2: { name: 'Eruption Stomp', icon: 'erupt', mult: 1, cd: 12, effect: 'burn', chance: 1, desc: 'Lava menyembur dari tanah dan membakar musuh.' },
      s3: { name: 'Ember Block', icon: 'shield', mult: 0, cd: 15, guard: { block: 0.5, burn: true }, desc: 'Menahan 50% damage berikutnya. Musuh yang menyerang ikut terbakar.' },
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
export const PET_IDS = Object.keys(PETS) as PetId[];
export const SKILL_KEYS: SkillKey[] = ['s1', 's2', 's3', 'ulti'];
export const RARITIES: Rarity[] = ['COMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC'];
export const EFFECT_NAME: Record<Effect, string> = { burn: 'Terbakar', slow: 'Lemah', stun: 'Pingsan' };

export const MAX_LEVEL = 30;
export const statsAt = (id: PetId, lv: number) => {
  const p = PETS[id];
  return { hp: p.hp + 10 * (lv - 1), atk: p.atk + 2 * (lv - 1), spd: p.spd + Math.floor((lv - 1) / 2), skill: lv - 1 };
};
export const upgradeCost = (lv: number) => 400 * lv;
export const trainerExpMax = (lv: number) => 100 + 50 * (lv - 1);

export interface Realm { id: RealmId; name: string; color: string; from: number; need?: { realm: RealmId; stars: number }; guards: PetId[] }
export const REALMS: Realm[] = [
  { id: 'sakura', name: 'Sakura Realm', color: '#ff5fc1', from: 1, guards: ['shadow', 'pyro', 'robot'] },
  { id: 'volcano', name: 'Volcano Land', color: '#ff8a3a', from: 8, need: { realm: 'sakura', stars: 20 }, guards: ['pyro', 'robot', 'shadow'] },
  { id: 'frozen', name: 'Frozen Realm', color: '#4bb8ff', from: 16, need: { realm: 'volcano', stars: 20 }, guards: ['robot', 'shadow', 'pyro'] },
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
    enemy: r.guards[(stage - 1) % 3],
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
