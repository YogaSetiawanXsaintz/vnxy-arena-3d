// Semua angka & nama yang mudah diubah ada di file ini.
export type PetId = 'frosty' | 'pyro' | 'zappy' | 'shadow' | 'magma' | 'robot'
  | 'aquaris' | 'terron' | 'solaris' | 'ignara' | 'voidra' | 'frostyx' | 'voltrix' | 'celestor'
  | 'sylvara' | 'thunderion' | 'astrion' | 'frostbane' | 'pyrax' | 'nyxar' | 'aurelion' | 'pinkara'
  | 'aquaron' | 'flareon' | 'solvex' | 'zephyra' | 'luxion' | 'terravox' | 'cryon'
  | 'turnaround_fire' | 'elysia' | 'aurora' | 'noctis' | 'thalassian' | 'feniks' | 'stryker' | 'viridis';
export type Rarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY' | 'MYTHIC' | 'LIMITED';
export type SkillKey = 's1' | 's2' | 's3' | 'ulti';
export type RealmId = 'sakura' | 'volcano' | 'frozen' | 'emerald' | 'thunder' | 'astral';
export type Effect = 'burn' | 'slow' | 'stun' | 'freeze' | 'root' | 'charm';

/** Efek perisai S3: block = bagian damage yang ditahan, reflect = dipantulkan, counter = efek ke penyerang (chance = peluang), energy = isi energi, heal = pulih HP. */
export interface Guard { block: number; reflect?: number; counter?: Effect; chance?: number; energy?: number; heal?: number }
/** cd = cooldown dalam detik (Ulti memakai energi 100%), drain = bagian damage yang jadi HP, team = bagian HP seluruh tim yang pulih,
 *  sap = energi musuh yang dicuri, charge = energi tambahan, pierce = bagian perisai yang ditembus, execute = bonus damage bila HP musuh < 35%. */
/** Perisai penyerap damage: self/team = bagian Max HP pemakai/teman, turns = lama (giliran), burn = penyerang pemegang perisai terbakar. Tidak menumpuk. */
export interface Veil { self: number; team: number; turns: number; burn?: boolean; /** seluruh tim langsung pulih sekian × Max HP */ heal?: number }
/** gain = energi yang didapat, aoe = kena semua musuh, burst = musuh terbakar meledak
 *  (tambahan sekian × ATK, lalu apinya hilang; yang belum terbakar memakai effect/chance), veil = perisai penyerap, img = gambar ikon, short = teks singkat. */
export interface SkillX { gain?: number; aoe?: boolean; burst?: number; veil?: Veil; img?: string; short?: string }
export interface Skill extends SkillX { name: string; icon: string; mult: number; cd: number; guard?: Guard; drain?: number; team?: number; sap?: number; charge?: number; pierce?: number; execute?: number; effect?: Effect; chance?: number; desc: string }
export type El = 'air' | 'api' | 'es' | 'alam' | 'petir' | 'cahaya' | 'gelap';
export type Role = 'tank' | 'fighter' | 'mage' | 'assassin' | 'support';
/** Lingkaran elemen: Air > Api > Es > Alam > Petir > Air. Cahaya dan Gelap saling unggul. */
export const ELEMENTS: Record<El, { name: string; icon: string; color: string; beats: El }> = {
  air: { name: 'Air', icon: 'drop', color: '#2f9bff', beats: 'api' },
  api: { name: 'Api', icon: 'flame', color: '#ff6426', beats: 'es' },
  es: { name: 'Es', icon: 'snow', color: '#56c8f5', beats: 'alam' },
  alam: { name: 'Alam', icon: 'leaf', color: '#3fae3a', beats: 'petir' },
  petir: { name: 'Petir', icon: 'bolt', color: '#e8b400', beats: 'air' },
  cahaya: { name: 'Cahaya', icon: 'sun', color: '#e59a1c', beats: 'gelap' },
  gelap: { name: 'Gelap', icon: 'moon', color: '#8a3ff0', beats: 'cahaya' },
};
export const EL_WIN = 1.25, EL_LOSE = 0.8;
/** 1 = penyerang unggul elemen, -1 = kalah elemen, 0 = biasa. */
export const elEdge = (a: El, d: El) => (ELEMENTS[a].beats === d ? 1 : ELEMENTS[d].beats === a ? -1 : 0);
export const ROLES: Record<Role, { name: string; icon: string; desc: string }> = {
  tank: { name: 'Tank', icon: 'shield', desc: 'Damage yang diterima berkurang 10%.' },
  fighter: { name: 'Fighter', icon: 'sword', desc: 'Damage +15% saat HP di bawah 50%.' },
  mage: { name: 'Mage', icon: 'star', desc: 'Damage S2 dan Ulti +12%.' },
  assassin: { name: 'Assassin', icon: 'blade', desc: 'Peluang kritikal 25% (hero lain 12%).' },
  support: { name: 'Support', icon: 'heart', desc: 'Setiap memakai S3, seluruh tim pulih 8% HP.' },
};
export const TEAM_SIZE = 3;
/** Tukar hero tidak memakai giliran; cd dalam detik. */
export const SWAP_CD = 12;
/** Serangan area (aoe): musuh yang maju kena penuh, cadangannya kena sebagian ini. */
export const SPLASH = 0.15;
/** Aturan khusus hero Limited: menggantikan pasif role. el = nama/ikon/warna elemen yang tampil (hitungan unggul-kalah tetap memakai Pet.el). crit = peluang kritikal, burn = Terbakar sekian × ATK pemberi (hero lain 4% Max HP). */
export interface Special { role: string; passive: string; text: string; crit: number; burn?: number; el?: { name: string; icon: string; color: string } }
export interface Pet {
  special?: Special;
  id: PetId; name: string; rarity: Rarity; el: El; role: Role; element: string; color: string; glow: string;
  hp: number; atk: number; spd: number; price: { coin?: number; gem?: number }; skills: Record<SkillKey, Skill>;
}

export const PETS: Record<PetId, Pet> = {
  frosty: {
    id: 'frosty', name: 'Frosty', rarity: 'RARE', el: 'es', role: 'support', element: 'Es', color: '#4fc3f7', glow: '#c4f3ff',
    hp: 138, atk: 20, spd: 17, price: { coin: 3000 },
    skills: {
      s1: { name: 'Ice Shard', icon: 'crystal', mult: 0.62, cd: 3, effect: 'slow', chance: 0.4, desc: 'Melempar tiga pecahan es. Peluang 40% melemahkan musuh.' },
      s2: { name: 'Frost Path', icon: 'snow', mult: 0.95, cd: 13, effect: 'freeze', chance: 0.5, desc: 'Jalur es merambat ke musuh. Peluang 50% membekukan.' },
      s3: { name: 'Ice Wall', icon: 'shield', mult: 0, cd: 15, guard: { block: 0.6, counter: 'slow' }, desc: 'Dinding es menahan 60% damage berikutnya. Penyerang jadi lemah.' },
      ulti: { name: 'Absolute Zero', icon: 'blizzard', mult: 2, cd: 0, effect: 'freeze', chance: 0.75, desc: 'Badai salju. Peluang 75% membekukan. Butuh energi 100%.' },
    },
  },
  zappy: {
    id: 'zappy', name: 'Zappy', rarity: 'EPIC', el: 'petir', role: 'assassin', element: 'Petir', color: '#ffd21f', glow: '#fff3a0',
    hp: 116, atk: 24, spd: 28, price: { coin: 8000 },
    skills: {
      s1: { name: 'Volt Kick', icon: 'dash', mult: 0.64, cd: 3, effect: 'stun', chance: 0.12, desc: 'Tendangan kilat. Peluang 12% membuat musuh pingsan.' },
      s2: { name: 'Thunder Strike', icon: 'storm', mult: 1.05, cd: 12, effect: 'stun', chance: 0.35, desc: 'Memanggil petir dari langit. Peluang 35% musuh pingsan.' },
      s3: { name: 'Static Field', icon: 'shield', mult: 0, cd: 15, guard: { block: 0.4, counter: 'stun', chance: 0.5 }, desc: 'Menahan 40% damage berikutnya. Penyerang 50% pingsan.' },
      ulti: { name: 'Storm Overload', icon: 'bolt', mult: 2.2, cd: 0, effect: 'stun', chance: 0.4, desc: 'Hujan petir beruntun. Butuh energi 100%.' },
    },
  },
  magma: {
    id: 'magma', name: 'Magma', rarity: 'LEGENDARY', el: 'api', role: 'tank', element: 'Lava', color: '#ff4a1c', glow: '#ffa24d',
    hp: 150, atk: 24, spd: 14, price: { gem: 150 },
    skills: {
      s1: { name: 'Lava Hammer', icon: 'hammer', mult: 0.66, cd: 3, effect: 'burn', chance: 0.4, desc: 'Hantaman dua tangan. Peluang 40% membakar musuh.' },
      s2: { name: 'Magma Quake', icon: 'erupt', mult: 1.05, cd: 13, effect: 'burn', chance: 1, desc: 'Hentakan kaki, lava merambat di tanah dan membakar musuh.' },
      s3: { name: 'Molten Armor', icon: 'shield', mult: 0, cd: 16, guard: { block: 0.65, heal: 0.08 }, desc: 'Zirah batu menahan 65% damage berikutnya dan memulihkan 8% HP.' },
      ulti: { name: 'Meteor Rain', icon: 'meteor', mult: 2.2, cd: 0, effect: 'burn', chance: 1, desc: 'Hujan meteor lava membakar musuh. Butuh energi 100%.' },
    },
  },
  pyro: {
    id: 'pyro', name: 'Pyro', rarity: 'EPIC', el: 'api', role: 'fighter', element: 'Api', color: '#ff7a1f', glow: '#ffb13d',
    hp: 136, atk: 26, spd: 21, price: { coin: 6000 },
    skills: {
      s1: { name: 'Blazing Jab', icon: 'fist', mult: 0.62, cd: 3, effect: 'burn', chance: 0.35, desc: 'Pukulan api. Peluang 35% membakar musuh.' },
      s2: { name: 'Eruption Stomp', icon: 'erupt', mult: 1, cd: 12, effect: 'burn', chance: 1, desc: 'Melompat tinggi lalu meninju tanah, lava menyembur dan membakar musuh.' },
      s3: { name: 'Ember Block', icon: 'shield', mult: 0, cd: 15, guard: { block: 0.5, counter: 'burn' }, desc: 'Menahan 50% damage berikutnya. Musuh yang menyerang ikut terbakar.' },
      ulti: { name: 'Solar Detonation', icon: 'sun', mult: 2.1, cd: 0, effect: 'burn', chance: 1, desc: 'Melempar matahari kecil ke musuh. Butuh energi 100%.' },
    },
  },
  shadow: {
    id: 'shadow', name: 'Shadow', rarity: 'LEGENDARY', el: 'gelap', role: 'assassin', element: 'Bayangan', color: '#9a4dff', glow: '#d08bff',
    hp: 125, atk: 24, spd: 24, price: { gem: 120 },
    skills: {
      s1: { name: 'Crystal Jab', icon: 'crystal', mult: 0.62, cd: 3, effect: 'slow', chance: 0.35, desc: 'Tebasan kristal berputar. Peluang 35% melemahkan musuh.' },
      s2: { name: 'Amethyst Eruption', icon: 'crystals', mult: 1, cd: 12, effect: 'slow', chance: 1, desc: 'Menyelam ke bayangan, kristal merambat dan menusuk musuh. Damage musuh turun 30%.' },
      s3: { name: 'Prism Guard', icon: 'shield', mult: 0, cd: 15, guard: { block: 0.5, reflect: 0.5 }, desc: 'Menahan 50% damage berikutnya dan memantulkan 50% ke penyerang.' },
      ulti: { name: 'Void Crystal Nova', icon: 'nova', mult: 2.1, cd: 0, effect: 'slow', chance: 1, desc: 'Ledakan kristal kegelapan. Butuh energi 100%.' },
    },
  },
  robot: {
    id: 'robot', name: 'Robot', rarity: 'MYTHIC', el: 'petir', role: 'mage', element: 'Teknologi', color: '#22c8ff', glow: '#8af0ff',
    hp: 135, atk: 26, spd: 18, price: { gem: 200 },
    skills: {
      s1: { name: 'Thunder Laser', icon: 'laser', mult: 0.62, cd: 3, effect: 'stun', chance: 0.12, desc: 'Tembakan laser. Peluang 12% membuat musuh pingsan.' },
      s2: { name: 'Plasma Shock', icon: 'bolt', mult: 0.95, cd: 14, effect: 'stun', chance: 0.6, desc: 'Melesat dengan bola plasma di tangan. Peluang 60% musuh kehilangan giliran.' },
      s3: { name: 'Energy Shield', icon: 'shield', mult: 0, cd: 15, guard: { block: 0.6, energy: 30 }, desc: 'Menahan 60% damage berikutnya dan langsung mengisi 30% energi.' },
      ulti: { name: 'Overcharge Nova', icon: 'star', mult: 2.1, cd: 0, effect: 'stun', chance: 0.5, desc: 'Laser raksasa. Butuh energi 100%.' },
    },
  },
  aquaris: {
    id: 'aquaris', name: 'Aquaris', rarity: 'MYTHIC', el: 'air', role: 'support', element: 'Air', color: '#22b8f0', glow: '#a9f1ff',
    hp: 150, atk: 25, spd: 22, price: { gem: 220 },
    skills: {
      s1: { name: "Tidal Jet", icon: 'drop', mult: 0.64, cd: 3, effect: 'slow', chance: 0.35, desc: 'Semburan air. Peluang 35% melemahkan musuh.' },
      s2: { name: "Whirlpool", icon: 'swirl', mult: 1.05, cd: 12, effect: 'slow', chance: 1, desc: 'Pusaran air mengurung musuh dan membuatnya lemah.' },
      s3: { name: "Bubble Shield", icon: 'shield', mult: 0, cd: 14, guard: { block: 0.5, heal: 0.12 }, desc: 'Gelembung menahan 50% damage berikutnya dan memulihkan 12% HP.' },
      ulti: { name: "Tsunami", icon: 'wave', mult: 2.2, cd: 0, effect: 'slow', chance: 1, desc: 'Gelombang raksasa menyapu musuh. Butuh energi 100%.' },
    },
  },
  terron: {
    id: 'terron', name: 'Terron', rarity: 'MYTHIC', el: 'alam', role: 'tank', element: 'Alam', color: '#4fbf4a', glow: '#c8ff9a',
    hp: 166, atk: 24, spd: 15, price: { gem: 220 },
    skills: {
      s1: { name: "Vine Whip", icon: 'vine', mult: 0.66, cd: 3, effect: 'slow', chance: 0.35, desc: 'Cambukan sulur. Peluang 35% melemahkan musuh.' },
      s2: { name: "Root Snare", icon: 'leaf', mult: 0.95, cd: 13, effect: 'root', chance: 0.5, desc: 'Akar menjerat dari tanah. Peluang 50% musuh terikat.' },
      s3: { name: "Bark Armor", icon: 'shield', mult: 0, cd: 15, guard: { block: 0.7, counter: 'slow' }, desc: 'Zirah kayu menahan 70% damage berikutnya. Penyerang jadi lemah.' },
      ulti: { name: "Gaia's Wrath", icon: 'mount', mult: 2.2, cd: 0, effect: 'root', chance: 0.5, desc: 'Duri raksasa dan batu menghantam. Peluang 50% musuh terikat. Butuh energi 100%.' },
    },
  },
  solaris: {
    id: 'solaris', name: 'Solaris', rarity: 'MYTHIC', el: 'cahaya', role: 'mage', element: 'Cahaya', color: '#ffb81f', glow: '#fff0b0',
    hp: 140, atk: 27, spd: 23, price: { gem: 240 },
    skills: {
      s1: { name: "Sun Ray", icon: 'laser', mult: 0.66, cd: 3, effect: 'burn', chance: 0.4, desc: 'Sinar matahari. Peluang 40% membakar musuh.' },
      s2: { name: "Solar Flare", icon: 'sun', mult: 1.1, cd: 12, effect: 'burn', chance: 1, desc: 'Pilar cahaya turun dari langit dan membakar musuh.' },
      s3: { name: "Radiant Halo", icon: 'shield', mult: 0, cd: 15, guard: { block: 0.45, heal: 0.08, counter: 'burn' }, desc: 'Menahan 45% damage berikutnya, pulih 8% HP, penyerang terbakar.' },
      ulti: { name: "Supernova", icon: 'star', mult: 2.35, cd: 0, effect: 'burn', chance: 1, desc: 'Ledakan bintang yang membakar musuh. Butuh energi 100%.' },
    },
  },
  ignara: {
    id: 'ignara', name: 'Ignara', rarity: 'MYTHIC', el: 'api', role: 'fighter', element: 'Naga Api', color: '#ff3b1f', glow: '#ffc04a',
    hp: 148, atk: 28, spd: 21, price: { gem: 260 },
    skills: {
      s1: { name: "Dragon Claw", icon: 'claw', mult: 0.68, cd: 3, effect: 'burn', chance: 0.4, desc: 'Cakaran ganda. Peluang 40% membakar musuh.' },
      s2: { name: "Dragon Breath", icon: 'fist', mult: 1.12, cd: 12, effect: 'burn', chance: 1, desc: 'Semburan api naga yang membakar musuh.' },
      s3: { name: "Dragon Scale", icon: 'shield', mult: 0, cd: 15, guard: { block: 0.55, reflect: 0.3 }, desc: 'Sisik naga menahan 55% damage berikutnya dan memantulkan 30%.' },
      ulti: { name: "Inferno Dragon", icon: 'dragon', mult: 2.35, cd: 0, effect: 'burn', chance: 1, desc: 'Naga api melilit dan meledak. Butuh energi 100%.' },
    },
  },
  voidra: {
    id: 'voidra', name: 'Voidra', rarity: 'MYTHIC', el: 'gelap', role: 'fighter', element: 'Void', color: '#8b3dff', glow: '#d9a8ff',
    hp: 140, atk: 27, spd: 26, price: { gem: 260 },
    skills: {
      s1: { name: "Void Blade", icon: 'blade', mult: 0.64, cd: 3, drain: 0.3, desc: 'Tebasan void. Menyerap 30% damage menjadi HP.' },
      s2: { name: "Gravity Crush", icon: 'orbit', mult: 1.05, cd: 13, effect: 'slow', chance: 1, desc: 'Gravitasi meremukkan musuh dan membuatnya lemah.' },
      s3: { name: "Phase Shift", icon: 'shield', mult: 0, cd: 16, guard: { block: 0.75 }, desc: 'Masuk ke dimensi lain, menahan 75% damage berikutnya.' },
      ulti: { name: "Black Hole", icon: 'hole', mult: 2.2, cd: 0, drain: 0.35, desc: 'Lubang hitam menelan musuh. Menyerap 35% damage menjadi HP. Butuh energi 100%.' },
    },
  },
  frostyx: {
    id: 'frostyx', name: 'Frostyx', rarity: 'MYTHIC', el: 'es', role: 'mage', element: 'Es Abadi', color: '#3f9dff', glow: '#d2f1ff',
    hp: 142, atk: 26, spd: 24, price: { gem: 240 },
    skills: {
      s1: { name: "Frost Fang", icon: 'blade', mult: 0.64, cd: 3, effect: 'freeze', chance: 0.12, desc: 'Tebasan es berputar. Peluang 12% membekukan.' },
      s2: { name: "Glacial Spear", icon: 'crystal', mult: 1.05, cd: 13, effect: 'freeze', chance: 0.45, desc: 'Tombak es raksasa jatuh. Peluang 45% membekukan.' },
      s3: { name: "Crystal Mirror", icon: 'shield', mult: 0, cd: 15, guard: { block: 0.5, reflect: 0.4 }, desc: 'Cermin es menahan 50% damage berikutnya dan memantulkan 40%.' },
      ulti: { name: "Eternal Winter", icon: 'blizzard', mult: 2.15, cd: 0, effect: 'freeze', chance: 0.7, desc: 'Musim dingin abadi. Peluang 70% membekukan. Butuh energi 100%.' },
    },
  },
  voltrix: {
    id: 'voltrix', name: 'Voltrix', rarity: 'MYTHIC', el: 'petir', role: 'assassin', element: 'Petir Gelap', color: '#7a3cff', glow: '#ffe93b',
    hp: 136, atk: 28, spd: 29, price: { gem: 260 },
    skills: {
      s1: { name: "Shock Upper", icon: 'fist', mult: 0.66, cd: 3, effect: 'stun', chance: 0.12, desc: 'Pukulan ke atas berlistrik. Peluang 12% musuh pingsan.' },
      s2: { name: "Lightning Cage", icon: 'cage', mult: 1.05, cd: 13, effect: 'stun', chance: 0.45, desc: 'Penjara petir. Peluang 45% musuh pingsan.' },
      s3: { name: "Overdrive", icon: 'shield', mult: 0, cd: 15, guard: { block: 0.4, energy: 40 }, desc: 'Menahan 40% damage berikutnya dan langsung mengisi 40% energi.' },
      ulti: { name: "Thunder God", icon: 'bolt', mult: 2.3, cd: 0, effect: 'stun', chance: 0.4, desc: 'Serangan kilat bertubi-tubi dari segala arah. Butuh energi 100%.' },
    },
  },
  celestor: {
    id: 'celestor', name: 'Celestor', rarity: 'MYTHIC', el: 'cahaya', role: 'support', element: 'Surgawi', color: '#3f7dff', glow: '#ffe6a0',
    hp: 152, atk: 26, spd: 22, price: { gem: 300 },
    skills: {
      s1: { name: "Holy Spear", icon: 'spear', mult: 0.66, cd: 3, effect: 'slow', chance: 0.35, desc: 'Lemparan tombak cahaya. Peluang 35% melemahkan musuh.' },
      s2: { name: "Judgement", icon: 'swords', mult: 1.08, cd: 12, effect: 'slow', chance: 1, desc: 'Hujan pedang cahaya. Musuh jadi lemah.' },
      s3: { name: "Divine Aegis", icon: 'shield', mult: 0, cd: 15, guard: { block: 0.6, heal: 0.1 }, desc: 'Perisai suci menahan 60% damage berikutnya dan memulihkan 10% HP.' },
      ulti: { name: "Heaven's Gate", icon: 'gate', mult: 2.3, cd: 0, effect: 'stun', chance: 0.35, desc: 'Gerbang langit terbuka, cahaya menghukum musuh. Butuh energi 100%.' },
    },
  },
  sylvara: {
    id: 'sylvara', name: 'Sylvara', rarity: 'LEGENDARY', el: 'alam', role: 'support', element: 'Hutan Emerald', color: '#2fbf5a', glow: '#d6ff9a',
    hp: 150, atk: 25, spd: 21, price: { gem: 180 },
    skills: {
      s1: { name: "Leaf Arrow", icon: 'leaf', mult: 0.62, cd: 3, drain: 0.25, desc: 'Memanah daun emerald. Menyerap 25% damage menjadi HP.' },
      s2: { name: "Emerald Bloom", icon: 'vine', mult: 0.95, cd: 13, team: 0.07, desc: 'Bunga raksasa mekar di bawah musuh. Seluruh tim pulih 7% HP.' },
      s3: { name: "Forest Embrace", icon: 'shield', mult: 0, cd: 15, guard: { block: 0.5, heal: 0.15 }, desc: 'Pelukan hutan menahan 50% damage berikutnya dan memulihkan 15% HP.' },
      ulti: { name: "World Tree", icon: 'mount', mult: 2.05, cd: 0, effect: 'root', chance: 0.4, team: 0.12, desc: 'Pohon dunia tumbuh. Peluang 40% musuh terikat, seluruh tim pulih 12% HP. Butuh energi 100%.' },
    },
  },
  thunderion: {
    id: 'thunderion', name: 'Thunderion', rarity: 'LEGENDARY', el: 'petir', role: 'fighter', element: 'Raja Petir', color: '#ffc21a', glow: '#7ff2ff',
    hp: 146, atk: 27, spd: 24, price: { gem: 200 },
    skills: {
      s1: { name: "Twin Volt Fist", icon: 'fist', mult: 0.68, cd: 3, charge: 8, desc: 'Dua pukulan petir beruntun. Mengisi 8% energi tambahan.' },
      s2: { name: "Lightning Leap", icon: 'dash', mult: 1.1, cd: 13, effect: 'stun', chance: 0.4, desc: 'Melompat ke langit lalu jatuh seperti kilat. Peluang 40% musuh pingsan.' },
      s3: { name: "Storm Crown", icon: 'shield', mult: 0, cd: 15, guard: { block: 0.5, reflect: 0.25, energy: 15 }, desc: 'Mahkota badai menahan 50% damage berikutnya, memantulkan 25%, dan mengisi 15% energi.' },
      ulti: { name: "King of Thunder", icon: 'storm', mult: 2.3, cd: 0, effect: 'stun', chance: 0.35, execute: 0.2, desc: 'Tombak petir raksasa dari langit. Damage +20% bila HP musuh di bawah 35%. Butuh energi 100%.' },
    },
  },
  astrion: {
    id: 'astrion', name: 'Astrion', rarity: 'LEGENDARY', el: 'gelap', role: 'mage', element: 'Astral', color: '#4a5cff', glow: '#9fe8ff',
    hp: 138, atk: 25, spd: 23, price: { gem: 200 },
    skills: {
      s1: { name: "Star Shards", icon: 'star', mult: 0.64, cd: 3, sap: 5, desc: 'Tiga pecahan bintang mengejar musuh dan mencuri 5% energinya.' },
      s2: { name: "Constellation", icon: 'orbit', mult: 1.05, cd: 13, effect: 'slow', chance: 0.7, sap: 10, desc: 'Rasi bintang mengunci musuh. Peluang 70% melemahkan dan mencuri 10% energi.' },
      s3: { name: "Astral Veil", icon: 'shield', mult: 0, cd: 15, guard: { block: 0.5, energy: 15 }, desc: 'Selubung bintang menahan 50% damage berikutnya dan mengisi 15% energi.' },
      ulti: { name: "Galaxy Collapse", icon: 'nova', mult: 2.2, cd: 0, sap: 20, desc: 'Galaksi runtuh menimpa musuh dan mencuri 20% energinya. Butuh energi 100%.' },
    },
  },
  frostbane: {
    id: 'frostbane', name: 'Frostbane', rarity: 'LEGENDARY', el: 'es', role: 'tank', element: 'Raja Es', color: '#58b4ff', glow: '#e6f7ff',
    hp: 168, atk: 25, spd: 16, price: { gem: 190 },
    skills: {
      s1: { name: "Crystal Lance", icon: 'spear', mult: 0.66, cd: 3, pierce: 0.6, desc: 'Tombak kristal menembus 60% perisai musuh.' },
      s2: { name: "Avalanche", icon: 'blizzard', mult: 1, cd: 13, effect: 'freeze', chance: 0.4, desc: 'Longsoran es menghantam musuh. Peluang 40% membekukan.' },
      s3: { name: "Frozen Bulwark", icon: 'shield', mult: 0, cd: 16, guard: { block: 0.7, counter: 'freeze', chance: 0.35 }, desc: 'Benteng es menahan 70% damage berikutnya. Penyerang 35% membeku.' },
      ulti: { name: "Crown of Permafrost", icon: 'crown', mult: 2.1, cd: 0, effect: 'freeze', chance: 0.6, desc: 'Mahkota es raksasa mengurung musuh. Peluang 60% membekukan. Butuh energi 100%.' },
    },
  },
  pyrax: {
    id: 'pyrax', name: 'Pyrax', rarity: 'LEGENDARY', el: 'api', role: 'assassin', element: 'Phoenix', color: '#ff3d1f', glow: '#ffd34a',
    hp: 134, atk: 27, spd: 28, price: { gem: 190 },
    skills: {
      s1: { name: "Flame Dash", icon: 'dash', mult: 0.64, cd: 3, effect: 'burn', chance: 0.4, desc: 'Menembus musuh dengan tebasan api. Peluang 40% membakar.' },
      s2: { name: "Phoenix Rise", icon: 'flame', mult: 1.1, cd: 12, effect: 'burn', chance: 1, desc: 'Tendangan berputar dengan sayap phoenix. Membakar musuh.' },
      s3: { name: "Ember Cloak", icon: 'shield', mult: 0, cd: 15, guard: { block: 0.4, counter: 'burn', heal: 0.1 }, desc: 'Jubah bara menahan 40% damage berikutnya, pulih 10% HP, penyerang terbakar.' },
      ulti: { name: "Rebirth Inferno", icon: 'meteor', mult: 2.25, cd: 0, effect: 'burn', chance: 1, drain: 0.25, desc: 'Menjadi phoenix dan menukik. Menyerap 25% damage menjadi HP. Butuh energi 100%.' },
    },
  },
  nyxar: {
    id: 'nyxar', name: 'Nyxar', rarity: 'LEGENDARY', el: 'gelap', role: 'assassin', element: 'Malam', color: '#6a2cff', glow: '#c79bff',
    hp: 138, atk: 29, spd: 29, price: { gem: 200 },
    skills: {
      s1: { name: "Night Fang", icon: 'claw', mult: 0.62, cd: 3, execute: 0.3, desc: 'Muncul di belakang musuh. Damage +30% bila HP musuh di bawah 35%.' },
      s2: { name: "Shadow Chains", icon: 'cage', mult: 1, cd: 13, effect: 'root', chance: 0.45, desc: 'Rantai bayangan menarik musuh. Peluang 45% terikat.' },
      s3: { name: "Umbral Cloak", icon: 'shield', mult: 0, cd: 15, guard: { block: 0.6, counter: 'slow' }, desc: 'Jubah malam menahan 60% damage berikutnya. Penyerang jadi lemah.' },
      ulti: { name: "Total Eclipse", icon: 'moon', mult: 2.15, cd: 0, execute: 0.4, desc: 'Gerhana total dan seribu tebasan. Damage +40% bila HP musuh di bawah 35%. Butuh energi 100%.' },
    },
  },
  aurelion: {
    id: 'aurelion', name: 'Aurelion', rarity: 'LEGENDARY', el: 'cahaya', role: 'fighter', element: 'Raja Emas', color: '#f0b429', glow: '#fff3c4',
    hp: 152, atk: 27, spd: 20, price: { gem: 200 },
    skills: {
      s1: { name: "Golden Cleave", icon: 'sword', mult: 0.68, cd: 3, pierce: 0.4, desc: 'Pedang emas raksasa menebas dan menembus 40% perisai.' },
      s2: { name: "Royal Decree", icon: 'gate', mult: 1.05, cd: 13, effect: 'slow', chance: 1, desc: 'Gelombang titah raja menekan musuh dan membuatnya lemah.' },
      s3: { name: "King Aegis", icon: 'shield', mult: 0, cd: 15, guard: { block: 0.6, reflect: 0.35 }, desc: 'Perisai raja menahan 60% damage berikutnya dan memantulkan 35%.' },
      ulti: { name: "Coronation", icon: 'crown', mult: 2.3, cd: 0, effect: 'stun', chance: 0.35, pierce: 0.5, desc: 'Mahkota emas jatuh dari langit, menembus 50% perisai. Peluang 35% musuh pingsan. Butuh energi 100%.' },
    },
  },
  pinkara: {
    id: 'pinkara', name: 'Pinkara', rarity: 'LEGENDARY', el: 'alam', role: 'support', element: 'Kristal Mawar', color: '#ff5fb0', glow: '#ffd9ee',
    hp: 142, atk: 25, spd: 22, price: { gem: 180 },
    skills: {
      s1: { name: "Heart Shot", icon: 'heart', mult: 0.64, cd: 3, effect: 'slow', chance: 0.4, desc: 'Menembakkan hati kristal. Peluang 40% melemahkan musuh.' },
      s2: { name: "Rose Waltz", icon: 'swirl', mult: 0.95, cd: 13, effect: 'charm', chance: 0.35, desc: 'Tarian kelopak mawar. Peluang 35% musuh terpesona dan kehilangan giliran.' },
      s3: { name: "Crystal Heart", icon: 'shield', mult: 0, cd: 15, guard: { block: 0.5, heal: 0.1, counter: 'charm', chance: 0.25 }, desc: 'Hati kristal menahan 50% damage berikutnya, pulih 10% HP. Penyerang 25% terpesona.' },
      ulti: { name: "Grand Finale", icon: 'star', mult: 2.05, cd: 0, effect: 'charm', chance: 0.4, team: 0.08, desc: 'Hati raksasa meledak jadi hujan mawar. Peluang 40% terpesona, seluruh tim pulih 8% HP. Butuh energi 100%.' },
    },
  },
  aquaron: {
    id: 'aquaron', name: 'Aquaron', rarity: 'EPIC', el: 'air', role: 'fighter', element: 'Kesatria Laut', color: '#1f8fe0', glow: '#9fe9ff',
    hp: 142, atk: 23, spd: 20, price: { coin: 10000 },
    skills: {
      s1: { name: 'Tide Bash', icon: 'shield', mult: 0.66, cd: 3, effect: 'slow', chance: 0.35, desc: 'Menerjang dengan perisai ombak. Peluang 35% melemahkan musuh.' },
      s2: { name: 'Whirlpool', icon: 'swirl', mult: 1.02, cd: 13, effect: 'root', chance: 0.35, desc: 'Pusaran air menyeret musuh. Peluang 35% terikat.' },
      s3: { name: 'Bubble Fortress', icon: 'shield', mult: 0, cd: 15, guard: { block: 0.55, heal: 0.08 }, desc: 'Gelembung laut menahan 55% damage berikutnya dan memulihkan 8% HP.' },
      ulti: { name: 'Leviathan Surge', icon: 'wave', mult: 2.15, cd: 0, effect: 'slow', chance: 1, drain: 0.15, desc: 'Ular laut raksasa menerkam musuh, melemahkannya, dan menyerap 15% damage menjadi HP. Butuh energi 100%.' },
    },
  },
  flareon: {
    id: 'flareon', name: 'Flareon', rarity: 'EPIC', el: 'api', role: 'assassin', element: 'Samurai Api', color: '#e8321c', glow: '#ffc24a',
    hp: 126, atk: 25, spd: 26, price: { coin: 10000 },
    skills: {
      s1: { name: 'Flame Iai', icon: 'sword', mult: 0.66, cd: 3, effect: 'burn', chance: 0.35, desc: 'Cabut pedang secepat kilat. Peluang 35% membakar musuh.' },
      s2: { name: 'Triple Ember', icon: 'swords', mult: 1.05, cd: 12, effect: 'burn', chance: 1, desc: 'Tiga tebasan bara beruntun yang membakar musuh.' },
      s3: { name: 'Samurai Stance', icon: 'shield', mult: 0, cd: 15, guard: { block: 0.45, reflect: 0.35 }, desc: 'Kuda-kuda samurai menahan 45% damage berikutnya dan membalas 35%.' },
      ulti: { name: 'Crimson Dragon', icon: 'flame', mult: 2.2, cd: 0, effect: 'burn', chance: 1, execute: 0.25, desc: 'Tebasan naga merah. Membakar, dan damage +25% bila HP musuh di bawah 35%. Butuh energi 100%.' },
    },
  },
  solvex: {
    id: 'solvex', name: 'Solvex', rarity: 'EPIC', el: 'cahaya', role: 'mage', element: 'Matahari', color: '#ff9d1f', glow: '#ffe08a',
    hp: 138, atk: 28, spd: 19, price: { coin: 10000 },
    skills: {
      s1: { name: 'Solar Disc', icon: 'orbit', mult: 0.64, cd: 3, charge: 6, desc: 'Cakram matahari melesat lalu kembali, menambah 6% energi.' },
      s2: { name: 'Sunflare Ring', icon: 'sun', mult: 1.02, cd: 13, effect: 'stun', chance: 0.25, desc: 'Cincin silau mengurung musuh. Peluang 25% pingsan.' },
      s3: { name: 'Halo Ward', icon: 'shield', mult: 0, cd: 15, guard: { block: 0.5, energy: 12 }, desc: 'Lingkaran cahaya menahan 50% damage berikutnya dan mengisi 12% energi.' },
      ulti: { name: 'Supernova Dawn', icon: 'nova', mult: 2.15, cd: 0, effect: 'slow', chance: 1, team: 0.05, desc: 'Matahari terbit lalu meledak. Musuh lemah, seluruh tim pulih 5% HP. Butuh energi 100%.' },
    },
  },
  zephyra: {
    id: 'zephyra', name: 'Zephyra', rarity: 'EPIC', el: 'alam', role: 'support', element: 'Angin', color: '#3ecf98', glow: '#d6ffe9',
    hp: 132, atk: 23, spd: 24, price: { coin: 10000 },
    skills: {
      s1: { name: 'Gale Feather', icon: 'leaf', mult: 0.62, cd: 3, charge: 5, desc: 'Tiga bulu angin tajam. Menambah 5% energi.' },
      s2: { name: 'Cyclone Dance', icon: 'swirl', mult: 0.95, cd: 13, effect: 'slow', chance: 0.7, team: 0.05, desc: 'Menari di dalam topan. Peluang 70% melemahkan, seluruh tim pulih 5% HP.' },
      s3: { name: 'Wind Veil', icon: 'shield', mult: 0, cd: 15, guard: { block: 0.45, heal: 0.08, energy: 8 }, desc: 'Tirai angin menahan 45% damage berikutnya, pulih 8% HP, dan mengisi 8% energi.' },
      ulti: { name: 'Tempest Wings', icon: 'wing', mult: 2, cd: 0, team: 0.1, effect: 'slow', chance: 0.6, desc: 'Sayap badai menyapu arena. Peluang 60% melemahkan, seluruh tim pulih 10% HP. Butuh energi 100%.' },
    },
  },
  luxion: {
    id: 'luxion', name: 'Luxion', rarity: 'EPIC', el: 'petir', role: 'mage', element: 'Listrik Biru', color: '#1f7bff', glow: '#7ff0ff',
    hp: 130, atk: 27, spd: 23, price: { coin: 10000 },
    skills: {
      s1: { name: 'Arc Javelin', icon: 'spear', mult: 0.64, cd: 3, sap: 4, desc: 'Lembing listrik yang mencuri 4% energi musuh.' },
      s2: { name: 'Magnetic Field', icon: 'orbit', mult: 1.02, cd: 13, effect: 'stun', chance: 0.25, desc: 'Bola magnet menjepit musuh. Peluang 25% pingsan.' },
      s3: { name: 'Capacitor', icon: 'shield', mult: 0, cd: 15, guard: { block: 0.45, energy: 18 }, desc: 'Menahan 45% damage berikutnya dan mengubahnya menjadi 18% energi.' },
      ulti: { name: 'Plasma Railgun', icon: 'laser', mult: 2.2, cd: 0, pierce: 0.6, sap: 10, desc: 'Tembakan rel plasma menembus 60% perisai dan mencuri 10% energi. Butuh energi 100%.' },
    },
  },
  terravox: {
    id: 'terravox', name: 'Terravox', rarity: 'EPIC', el: 'alam', role: 'tank', element: 'Batu', color: '#4f9b3f', glow: '#b6f08a',
    hp: 158, atk: 22, spd: 15, price: { coin: 10000 },
    skills: {
      s1: { name: 'Boulder Throw', icon: 'meteor', mult: 0.66, cd: 3, effect: 'slow', chance: 0.3, desc: 'Mencabut batu besar dan melemparnya. Peluang 30% melemahkan musuh.' },
      s2: { name: 'Titan Fist', icon: 'fist', mult: 1.02, cd: 13, effect: 'stun', chance: 0.25, desc: 'Tinju batu raksasa muncul dari tanah. Peluang 25% pingsan.' },
      s3: { name: 'Emerald Shell', icon: 'shield', mult: 0, cd: 16, guard: { block: 0.65, reflect: 0.2 }, desc: 'Cangkang zamrud menahan 65% damage berikutnya dan memantulkan 20%.' },
      ulti: { name: 'Tectonic Crush', icon: 'mount', mult: 2.1, cd: 0, effect: 'stun', chance: 0.4, desc: 'Dua tebing menjepit musuh. Peluang 40% pingsan. Butuh energi 100%.' },
    },
  },
  cryon: {
    id: 'cryon', name: 'Cryon', rarity: 'EPIC', el: 'es', role: 'fighter', element: 'Kesatria Es', color: '#4aa8ff', glow: '#ecfaff',
    hp: 140, atk: 24, spd: 22, price: { coin: 10000 },
    skills: {
      s1: { name: 'Twin Frost', icon: 'blade', mult: 0.66, cd: 3, effect: 'freeze', chance: 0.1, desc: 'Dua bilah es menyilang. Peluang 10% membekukan musuh.' },
      s2: { name: 'Ice Skate', icon: 'dash', mult: 1.02, cd: 13, effect: 'freeze', chance: 0.3, desc: 'Meluncur mengitari musuh di atas es. Peluang 30% membekukan.' },
      s3: { name: 'Mirror Ice', icon: 'shield', mult: 0, cd: 15, guard: { block: 0.5, reflect: 0.3 }, desc: 'Cermin es menahan 50% damage berikutnya dan memantulkan 30%.' },
      ulti: { name: 'Glacier Break', icon: 'crystal', mult: 2.15, cd: 0, effect: 'freeze', chance: 0.45, pierce: 0.3, desc: 'Gletser raksasa jatuh dan pecah, menembus 30% perisai. Peluang 45% membekukan. Butuh energi 100%.' },
    },
  },
  turnaround_fire: {
    id: 'turnaround_fire', name: 'TURNAROUND (Fire)', rarity: 'LIMITED', el: 'api', role: 'mage', element: 'Fire', color: '#e8283c', glow: '#ffb3b8',
    hp: 142, atk: 24, spd: 21, price: { gem: 1000 },
    special: { role: 'AoE Damage / Support Shield', passive: 'Burn', text: 'damage Fire sebesar 30% ATK pemberi efek di awal giliran, durasi 2 giliran. Tidak bisa ditumpuk, durasi diperbarui kalau kena lagi.', crit: 0.05, burn: 0.3 },
    skills: {
      s1: { name: 'Ruby Shard', icon: 'crystal', img: 'turnaround_fire-s1', mult: 1, cd: 3, gain: 15, effect: 'burn', chance: 0.35, short: 'Serpihan ruby 100% ATK, peluang 35% memberi Burn.',
        desc: 'Tipe: serangan 1 target musuh\nDamage: 100% ATK elemen Fire\nEfek: 35% peluang memberi Burn 2 giliran\nCooldown: 3 detik\nEnergi: +15\nAnimasi: ruby crown di dahi menyala, serpihan ruby tajam meluncur ke target' },
      s2: { name: 'Crimson Veil', icon: 'shield', img: 'turnaround_fire-s2', mult: 0, cd: 13, gain: 10, veil: { self: 0.25, team: 0.15, turns: 2, burn: true }, short: 'Shield untuk seluruh tim, penyerangnya kena Burn.',
        desc: 'Tipe: shield / support\nEfek: shield 25% Max HP untuk TURNAROUND (Fire) dan 15% Max HP untuk semua teman satu tim, durasi 2 giliran\nBonus: musuh yang menyerang pemegang shield kena Burn 2 giliran\nCooldown: 13 detik\nEnergi: +10\nAnimasi: cape berputar membungkus tubuh jadi perisai api' },
      s3: { name: 'Inferno Turn', icon: 'erupt', img: 'turnaround_fire-s3', mult: 1.5, cd: 15, gain: 20, aoe: true, effect: 'burn', chance: 1, short: 'Pusaran api 150% ATK ke semua musuh dan memberi Burn.',
        desc: 'Tipe: serangan semua musuh (AoE)\nDamage: 150% ATK elemen Fire ke musuh yang maju, cadangan kena 15% dari damage itu\nEfek: 100% memberi Burn 2 giliran ke semua yang kena\nCooldown: 15 detik\nEnergi: +20\nAnimasi: TURNAROUND berputar 360 derajat, cape dan serpihan ruby jadi pusaran api' },
      ulti: { name: 'Crown of the Scarlet Sun', icon: 'crown', img: 'turnaround_fire-ulti', mult: 2.5, cd: 0, aoe: true, burst: 0.6, effect: 'burn', chance: 0.5, short: '250% ATK ke semua musuh, yang kena Burn meledak.',
        desc: 'Tipe: serangan semua musuh (AoE)\nDamage: 250% ATK elemen Fire ke musuh yang maju, cadangan kena 15% dari damage itu\nEfek: musuh yang sedang kena Burn meledak, kena damage tambahan 60% ATK dan Burn-nya hilang. Musuh tanpa Burn 50% peluang kena Burn 2 giliran\nSyarat: Energi 100%, setelah dipakai energi jadi 0\nAnimasi: crown ruby membesar dan bercahaya, ledakan api merah ke semua musuh' },
    },
  },
  elysia: {
    id: 'elysia', name: 'ELYSIA', rarity: 'LIMITED', el: 'cahaya', role: 'support', element: 'Crystal', color: '#e65fd0', glow: '#ffd0f6',
    hp: 138, atk: 23, spd: 24, price: { gem: 1000 },
    special: { role: 'Crystal Mage / Support', passive: 'Crystal', text: 'kristal tajam, peluang Kritikal 20%. Unggul dan kalah elemen sama seperti Cahaya.', crit: 0.2, el: { name: 'Crystal', icon: 'crystal', color: '#c23fd6' } },
    skills: {
      s1: { name: 'Panah Kristal', icon: 'crystal', img: 'elysia-s1', mult: 0.95, cd: 3, gain: 20, effect: 'slow', chance: 0.3, short: 'Panah kristal 95% ATK, peluang 30% melemahkan.',
        desc: 'Tipe: serangan 1 target musuh\nDamage: 95% ATK elemen Crystal\nEfek: 30% peluang membuat musuh Lemah 2 giliran (damage musuh -30%)\nCooldown: 3 detik\nEnergi: +20' },
      s2: { name: 'Teratai Pelindung', icon: 'shield', img: 'elysia-s2', mult: 0, cd: 14, gain: 15, veil: { self: 0.2, team: 0.1, turns: 2, heal: 0.05 }, short: 'Teratai kristal: shield dan pulih HP untuk seluruh tim.',
        desc: 'Tipe: shield / support\nEfek: shield 20% Max HP untuk ELYSIA dan 10% Max HP untuk semua teman satu tim, durasi 2 giliran\nBonus: seluruh tim langsung pulih 5% HP\nCooldown: 14 detik\nEnergi: +15' },
      s3: { name: 'Badai Kelopak', icon: 'petal', img: 'elysia-s3', mult: 1.35, cd: 15, gain: 15, aoe: true, effect: 'charm', chance: 0.35, short: 'Badai kelopak 135% ATK ke semua musuh, bisa Terpesona.',
        desc: 'Tipe: serangan semua musuh (AoE)\nDamage: 135% ATK elemen Crystal ke musuh yang maju, cadangan kena 15% dari damage itu\nEfek: 35% peluang membuat musuh Terpesona dan kehilangan 1 giliran\nCooldown: 15 detik\nEnergi: +15' },
      ulti: { name: 'Mahkota Kristal Abadi', icon: 'crown', img: 'elysia-ulti', mult: 2.2, cd: 0, aoe: true, team: 0.05, effect: 'slow', chance: 1, short: '220% ATK ke semua musuh, tim pulih 5% HP.',
        desc: 'Tipe: serangan semua musuh (AoE)\nDamage: 220% ATK elemen Crystal ke musuh yang maju, cadangan kena 15% dari damage itu\nEfek: semua musuh yang kena jadi Lemah 2 giliran, dan seluruh tim pulih 5% HP\nSyarat: Energi 100%, setelah dipakai energi jadi 0' },
    },
  },
  aurora: {
    id: 'aurora', name: 'AURORA', rarity: 'LIMITED', el: 'es', role: 'mage', element: 'Ice', color: '#3fa9ff', glow: '#c9f1ff',
    hp: 140, atk: 23, spd: 22, price: { gem: 1000 },
    special: { role: 'Mage / Support', passive: 'Frost', text: 'sihir es, peluang Kritikal 12%. Musuh yang Beku kehilangan 1 giliran.', crit: 0.12 },
    skills: {
      s1: { name: 'Crystal Lance', icon: 'spear', img: 'aurora-s1', mult: 0.95, cd: 3, gain: 20, effect: 'slow', chance: 0.4, short: 'Tombak kristal es 95% ATK, peluang 40% melemahkan.',
        desc: 'Tipe: serangan 1 target musuh\nDamage: 95% ATK elemen Es\nEfek: 40% peluang membuat musuh Lemah 2 giliran (damage musuh -30%)\nCooldown: 3 detik\nEnergi: +20' },
      s2: { name: 'Frost Guardian', icon: 'shield', img: 'aurora-s2', mult: 0, cd: 13, gain: 15, veil: { self: 0.22, team: 0.12, turns: 2 }, short: 'Perisai es menyerap damage untuk seluruh tim.',
        desc: 'Tipe: shield / support\nEfek: shield 22% Max HP untuk AURORA dan 12% Max HP untuk semua teman satu tim, menyerap damage selama 2 giliran\nCooldown: 13 detik\nEnergi: +15' },
      s3: { name: 'Frozen Tempest', icon: 'blizzard', img: 'aurora-s3', mult: 1.3, cd: 15, gain: 15, aoe: true, effect: 'slow', chance: 1, short: 'Badai es 130% ATK ke semua musuh dan melemahkan.',
        desc: 'Tipe: serangan semua musuh (AoE)\nDamage: 130% ATK elemen Es ke musuh yang maju, cadangan kena 15% dari damage itu\nEfek: semua musuh yang kena jadi Lemah 2 giliran\nCooldown: 15 detik\nEnergi: +15' },
      ulti: { name: 'Absolute Zero', icon: 'crystals', img: 'aurora-ulti', mult: 2.15, cd: 0, aoe: true, effect: 'freeze', chance: 0.7, short: 'Ledakan es 215% ATK ke semua musuh, peluang 70% membekukan.',
        desc: 'Tipe: serangan semua musuh (AoE)\nDamage: 215% ATK elemen Es ke musuh yang maju, cadangan kena 15% dari damage itu\nEfek: 70% peluang membuat musuh Beku dan kehilangan 1 giliran\nSyarat: Energi 100%, setelah dipakai energi jadi 0' },
    },
  },
  noctis: {
    id: 'noctis', name: 'NOCTIS', rarity: 'LIMITED', el: 'gelap', role: 'assassin', element: 'Dark Abyss', color: '#8b3dff', glow: '#dcb8ff',
    hp: 132, atk: 26, spd: 27, price: { gem: 1000 },
    special: { role: 'Assassin / Mage', passive: 'Abyss', text: 'serangan dari bayangan, peluang Kritikal 25%. Unggul dan kalah elemen sama seperti Gelap.', crit: 0.25, el: { name: 'Dark Abyss', icon: 'hole', color: '#7a35e8' } },
    skills: {
      s1: { name: 'Void Bolt', icon: 'crystal', img: 'noctis-s1', mult: 1.05, cd: 3, gain: 20, short: 'Energi kegelapan 105% ATK ke satu musuh.',
        desc: 'Tipe: serangan 1 target musuh\nDamage: 105% ATK elemen Dark Abyss\nCooldown: 3 detik\nEnergi: +20' },
      s2: { name: 'Abyss Barrier', icon: 'shield', img: 'noctis-s2', mult: 0, cd: 13, gain: 15, veil: { self: 0.25, team: 0.12, turns: 2 }, short: 'Perisai kegelapan menyerap damage.',
        desc: 'Tipe: shield\nEfek: shield 25% Max HP untuk NOCTIS dan 12% Max HP untuk semua teman satu tim, menyerap damage selama 2 giliran\nCooldown: 13 detik\nEnergi: +15' },
      s3: { name: 'Shadow Reaper', icon: 'dash', img: 'noctis-s3', mult: 2, cd: 14, gain: 15, execute: 0.25, short: 'Tebasan bayangan 200% ATK, +25% bila HP musuh di bawah 35%.',
        desc: 'Tipe: serangan 1 target musuh (burst)\nDamage: 200% ATK elemen Dark Abyss\nEfek: damage +25% kalau HP musuh di bawah 35%\nCooldown: 14 detik\nEnergi: +15' },
      ulti: { name: 'Eternal Abyss', icon: 'hole', img: 'noctis-ulti', mult: 2.7, cd: 0, aoe: true, short: 'Pusaran kegelapan 270% ATK, menarik dan menghancurkan semua musuh.',
        desc: 'Tipe: serangan semua musuh (AoE)\nDamage: 270% ATK elemen Dark Abyss ke musuh yang maju, cadangan kena 15% dari damage itu\nEfek: musuh yang maju tertarik ke pusaran sebelum meledak\nSyarat: Energi 100%, setelah dipakai energi jadi 0' },
    },
  },
  thalassian: {
    id: 'thalassian', name: 'THALASSIAN', rarity: 'LIMITED', el: 'air', role: 'fighter', element: 'Ocean', color: '#1f9bff', glow: '#b8f3ff',
    hp: 144, atk: 24, spd: 23, price: { gem: 1000 },
    special: { role: 'Fighter / Support', passive: 'Tide', text: 'arus laut, peluang Kritikal 15%. Unggul dan kalah elemen sama seperti Air.', crit: 0.15, el: { name: 'Ocean', icon: 'wave', color: '#1583e0' } },
    skills: {
      s1: { name: 'Pearl Shell', icon: 'wave', img: 'thalassian-s1', mult: 1, cd: 3, gain: 20, effect: 'slow', chance: 0.3, short: 'Kerang menembakkan mutiara 100% ATK, peluang 30% melemahkan.',
        desc: 'Tipe: serangan 1 target musuh\nDamage: 100% ATK elemen Ocean\nEfek: 30% peluang membuat musuh Lemah 2 giliran (damage musuh -30%)\nCooldown: 3 detik\nEnergi: +20' },
      s2: { name: 'Ocean Blessing', icon: 'drop', img: 'thalassian-s2', mult: 0, cd: 14, gain: 15, veil: { self: 0.18, team: 0.1, turns: 2, heal: 0.06 }, short: 'Gelembung air: shield dan pulih HP untuk seluruh tim.',
        desc: 'Tipe: shield / support\nEfek: shield 18% Max HP untuk THALASSIAN dan 10% Max HP untuk semua teman satu tim, durasi 2 giliran\nBonus: seluruh tim langsung pulih 6% HP\nCooldown: 14 detik\nEnergi: +15' },
      s3: { name: 'Tidal Rush', icon: 'dash', img: 'thalassian-s3', mult: 1.8, cd: 15, gain: 15, effect: 'stun', chance: 0.3, short: 'Terjangan trisula 180% ATK, peluang 30% membuat pingsan.',
        desc: 'Tipe: serangan 1 target musuh\nDamage: 180% ATK elemen Ocean\nEfek: 30% peluang membuat musuh Pingsan dan kehilangan 1 giliran\nCooldown: 15 detik\nEnergi: +15' },
      ulti: { name: 'Maelstrom', icon: 'swirl', img: 'thalassian-ulti', mult: 2.3, cd: 0, aoe: true, effect: 'slow', chance: 1, short: 'Pusaran samudra 230% ATK ke semua musuh dan melemahkan.',
        desc: 'Tipe: serangan semua musuh (AoE)\nDamage: 230% ATK elemen Ocean ke musuh yang maju, cadangan kena 15% dari damage itu\nEfek: semua musuh yang kena jadi Lemah 2 giliran\nSyarat: Energi 100%, setelah dipakai energi jadi 0' },
    },
  },
  feniks: {
    id: 'feniks', name: 'FENIKS', rarity: 'LIMITED', el: 'api', role: 'mage', element: 'Phoenix Fire', color: '#ff5a1c', glow: '#ffdf9a',
    hp: 138, atk: 25, spd: 26, price: { gem: 1000 },
    special: { role: 'Mage / Fighter', passive: 'Phoenix', text: 'peluang Kritikal 15%. Burn dari FENIKS memberi damage 25% ATK di awal giliran, durasi 2 giliran, tidak bisa ditumpuk.', crit: 0.15, burn: 0.25 },
    skills: {
      s1: { name: 'Phoenix Strike', icon: 'wing', img: 'feniks-s1', mult: 1, cd: 3, gain: 20, effect: 'burn', chance: 0.3, short: 'Burung api menyambar 100% ATK, peluang 30% memberi Burn.',
        desc: 'Tipe: serangan 1 target musuh\nDamage: 100% ATK elemen Fire\nEfek: 30% peluang memberi Burn 2 giliran\nCooldown: 3 detik\nEnergi: +20' },
      s2: { name: 'Ember Rebirth', icon: 'flame', img: 'feniks-s2', mult: 0, cd: 15, gain: 15, veil: { self: 0.15, team: 0.08, turns: 2, heal: 0.1 }, short: 'Bara kelahiran: tim pulih 10% HP dan mendapat shield.',
        desc: 'Tipe: pemulihan / shield\nEfek: seluruh tim langsung pulih 10% HP\nBonus: shield 15% Max HP untuk FENIKS dan 8% Max HP untuk semua teman satu tim, durasi 2 giliran\nCooldown: 15 detik\nEnergi: +15' },
      s3: { name: 'Blazing Spiral', icon: 'swirl', img: 'feniks-s3', mult: 1.65, cd: 15, gain: 15, drain: 0.25, effect: 'burn', chance: 0.5, short: 'Tarian cincin api 165% ATK, 25% damage jadi HP, 50% Burn.',
        desc: 'Tipe: serangan 1 target musuh\nDamage: 165% ATK elemen Fire\nEfek: 25% dari damage memulihkan HP FENIKS, dan 50% peluang memberi Burn 2 giliran\nCooldown: 15 detik\nEnergi: +15' },
      ulti: { name: 'Supernova', icon: 'sun', img: 'feniks-ulti', mult: 2.35, cd: 0, aoe: true, effect: 'burn', chance: 1, short: 'Matahari jatuh: 235% ATK ke semua musuh dan memberi Burn.',
        desc: 'Tipe: serangan semua musuh (AoE)\nDamage: 235% ATK elemen Fire ke musuh yang maju, cadangan kena 15% dari damage itu\nEfek: 100% memberi Burn 2 giliran ke semua yang kena\nSyarat: Energi 100%, setelah dipakai energi jadi 0' },
    },
  },
  stryker: {
    id: 'stryker', name: 'STRYKER', rarity: 'LIMITED', el: 'petir', role: 'assassin', element: 'Golden Thunder', color: '#f5a90f', glow: '#fff0a8',
    hp: 120, atk: 23, spd: 29, price: { gem: 1000 },
    special: { role: 'Assassin / Control', passive: 'Overvolt', text: 'serangan secepat kilat, peluang Kritikal 25%. Unggul dan kalah elemen sama seperti Petir.', crit: 0.25, el: { name: 'Golden Thunder', icon: 'bolt', color: '#c98500' } },
    skills: {
      s1: { name: 'Thunder Fang', icon: 'bolt', img: 'stryker-s1', mult: 1.05, cd: 3, gain: 20, effect: 'stun', chance: 0.1, short: 'Tusukan belati petir 105% ATK, peluang 10% membuat pingsan.',
        desc: 'Tipe: serangan 1 target musuh\nDamage: 105% ATK elemen Golden Thunder\nEfek: 10% peluang membuat musuh Pingsan dan kehilangan 1 giliran\nCooldown: 3 detik\nEnergi: +20' },
      s2: { name: 'Serpent Bind', icon: 'vine', img: 'stryker-s2', mult: 0.9, cd: 13, gain: 15, sap: 20, effect: 'root', chance: 0.4, short: 'Ular petir melilit 90% ATK, 40% terikat, curi 20% energi.',
        desc: 'Tipe: kontrol 1 target musuh (bukan perisai)\nDamage: 90% ATK elemen Golden Thunder\nEfek: 40% peluang membuat musuh Terikat dan kehilangan 1 giliran, dan mencuri sampai 20% energi musuh\nCooldown: 13 detik\nEnergi: +15' },
      s3: { name: 'Golden Dragon', icon: 'dragon', img: 'stryker-s3', mult: 1.35, cd: 15, gain: 15, aoe: true, effect: 'slow', chance: 1, short: 'Naga emas menyapu semua musuh 135% ATK dan melemahkan.',
        desc: 'Tipe: serangan semua musuh (AoE)\nDamage: 135% ATK elemen Golden Thunder ke musuh yang maju, cadangan kena 15% dari damage itu\nEfek: semua musuh yang kena jadi Lemah 2 giliran (damage musuh -30%)\nCooldown: 15 detik\nEnergi: +15' },
      ulti: { name: 'Thunder Nova', icon: 'nova', img: 'stryker-ulti', mult: 2.5, cd: 0, aoe: true, effect: 'stun', chance: 0.3, short: 'Ledakan petir emas 250% ATK ke semua musuh, 30% pingsan.',
        desc: 'Tipe: serangan semua musuh (AoE)\nDamage: 250% ATK elemen Golden Thunder ke musuh yang maju, cadangan kena 15% dari damage itu\nEfek: 30% peluang membuat musuh Pingsan dan kehilangan 1 giliran\nSyarat: Energi 100%, setelah dipakai energi jadi 0' },
    },
  },
  viridis: {
    id: 'viridis', name: 'VIRIDIS', rarity: 'LIMITED', el: 'alam', role: 'mage', element: 'Nature', color: '#5cc21f', glow: '#e2ffa0',
    hp: 146, atk: 25, spd: 22, price: { gem: 1000 },
    special: { role: 'Healer / Nature Mage', passive: 'Bloom', text: 'penyembuh yang menyerang, peluang Kritikal 12%. Unggul dan kalah elemen sama seperti Alam.', crit: 0.12 },
    skills: {
      s1: { name: 'Leaf Barrage', icon: 'leaf', img: 'viridis-s1', mult: 1, cd: 3, gain: 30, short: 'Hujan daun tajam 100% ATK, mengisi 30% energi.',
        desc: 'Tipe: serangan 1 target musuh\nDamage: 100% ATK elemen Alam\nEfek: mengisi energi lebih banyak dari skill biasa, jadi Ulti lebih cepat siap\nCooldown: 3 detik\nEnergi: +30' },
      s2: { name: 'Lotus Bloom', icon: 'petal', img: 'viridis-s2', mult: 1, cd: 14, gain: 15, aoe: true, team: 0.12, short: 'Teratai mekar di bawah musuh: 100% ATK area, tim pulih 12% HP.',
        desc: 'Tipe: serangan semua musuh + penyembuhan (bukan perisai)\nDamage: 100% ATK elemen Alam ke musuh yang maju, cadangan kena 15% dari damage itu\nEfek: seluruh tim langsung pulih 12% HP\nCooldown: 14 detik\nEnergi: +15' },
      s3: { name: 'Twin Gale', icon: 'swirl', img: 'viridis-s3', mult: 1.8, cd: 15, gain: 15, pierce: 0.5, execute: 0.35, short: 'Angin kembar 180% ATK, tembus 50% perisai tahan, +35% bila HP musuh rendah.',
        desc: 'Tipe: serangan 1 target musuh\nDamage: 180% ATK elemen Alam\nEfek: menembus 50% perisai penahan (S3 hero biasa), dan damage +35% kalau HP musuh di bawah 35%\nCooldown: 15 detik\nEnergi: +15' },
      ulti: { name: 'Tree of Life', icon: 'mount', img: 'viridis-ulti', mult: 2.3, cd: 0, aoe: true, team: 0.18, effect: 'root', chance: 0.45, short: 'Pohon kehidupan 230% ATK area, 45% terikat akar, tim pulih 18% HP.',
        desc: 'Tipe: serangan semua musuh (AoE)\nDamage: 230% ATK elemen Alam ke musuh yang maju, cadangan kena 15% dari damage itu\nEfek: 45% peluang membuat musuh Terikat akar dan kehilangan 1 giliran, dan seluruh tim pulih 18% HP\nSyarat: Energi 100%, setelah dipakai energi jadi 0' },
    },
  },
};
/** Urutan tampil di Collection & Shop (dari rarity terendah). */
export const PET_IDS: PetId[] = ['frosty', 'pyro', 'zappy', 'aquaron', 'flareon', 'solvex', 'zephyra', 'luxion', 'terravox', 'cryon', 'shadow', 'magma',
  'sylvara', 'pinkara', 'frostbane', 'pyrax', 'thunderion', 'astrion', 'nyxar', 'aurelion', 'robot',
  'aquaris', 'terron', 'solaris', 'ignara', 'voidra', 'frostyx', 'voltrix', 'celestor',
  'turnaround_fire', 'elysia', 'aurora', 'noctis', 'thalassian', 'feniks', 'stryker', 'viridis'];
export const SKILL_KEYS: SkillKey[] = ['s1', 's2', 's3', 'ulti'];
export const RARITIES: Rarity[] = ['COMMON', 'RARE', 'EPIC', 'LEGENDARY', 'MYTHIC', 'LIMITED'];
/** Nama rarity yang tampil di layar. */
export const rarityName = (r: Rarity) => (r === 'LIMITED' ? 'LIMITED EDITION' : r);
/** Role & pasif yang tampil; hero Limited memakai miliknya sendiri. */
export const roleOf = (p: Pet) => ({ icon: ROLES[p.role].icon, name: p.special?.role ?? ROLES[p.role].name, passive: p.special?.passive ?? `Pasif ${ROLES[p.role].name}`, desc: p.special?.text ?? ROLES[p.role].desc });
/** Elemen yang tampil di layar. */
export const elOf = (p: Pet) => ({ ...ELEMENTS[p.el], ...p.special?.el });
export const cdText = (s: Skill) => `CD ${s.cd} dtk`;
export const EFFECT_NAME: Record<Effect, string> = { burn: 'Terbakar', slow: 'Lemah', stun: 'Pingsan', freeze: 'Beku', root: 'Terikat', charm: 'Terpesona' };

export const MAX_LEVEL = 40;
export const statsAt = (id: PetId, lv: number) => {
  const p = PETS[id];
  return { hp: p.hp + 10 * (lv - 1), atk: p.atk + 2 * (lv - 1), spd: p.spd + Math.floor((lv - 1) / 2), skill: lv - 1 };
};
export const upgradeCost = (lv: number) => 150 * lv;
export const trainerExpMax = (lv: number) => 100 + 50 * (lv - 1);

/** Satu baris = satu realm. Tambah realm: isi RealmId di atas, tambahkan baris di sini, dan gambar latar battle public/bg/<bg>.webp (16:9).
 *  Terbuka bila Stage 15 realm sebelumnya menang. pos = letak label di peta (%), from = level awal, grow = kenaikan level per stage,
 *  up = tambahan level bos stage 5/10/15, coin & gem = [hadiah stage 1, kenaikan per stage] (bos ×1,3), power = kekuatan lawan,
 *  floor = tinggi garis berdiri hero di gambar latar (0 atas, 1 bawah), dipakai supaya kaki pas di lantai arena. */
export interface Realm {
  id: RealmId; name: string; color: string; pos: [number, number]; bg: string; floor?: number; from: number; grow: number; up: [number, number, number];
  guards: PetId[]; bosses: PetId[]; /** Nama tampil bos Stage 15 (heronya bosses[2]). */ bossName?: string;
  coin?: [number, number]; gem?: [number, number]; power?: number;
}
export const REALMS: Realm[] = [
  { id: 'sakura', name: 'Sakura Realm', color: '#ff5fc1', pos: [8.8, 56], bg: 'sakura', from: 1, grow: 0.6, up: [1, 1, 1], guards: ['frosty', 'zappy', 'shadow', 'pyro'], bosses: ['zappy', 'robot', 'shadow'] },
  { id: 'volcano', name: 'Volcano Land', color: '#ff8a3a', pos: [27, 50], bg: 'volcano', from: 8, grow: 0.6, up: [1, 1, 1], guards: ['pyro', 'magma', 'robot', 'zappy'], bosses: ['robot', 'terron', 'ignara'] },
  { id: 'frozen', name: 'Frozen Realm', color: '#4bb8ff', pos: [43.8, 55], bg: 'frozen', from: 16, grow: 0.6, up: [1, 1, 1], guards: ['frosty', 'aquaris', 'voidra', 'solaris'], bosses: ['voltrix', 'frostyx', 'celestor'] },
  { id: 'emerald', name: 'Emerald Grove', color: '#22c55e', pos: [60, 55], bg: 'emerald', floor: 0.74, from: 18, grow: 1, up: [0, 0, 2], guards: ['aquaris', 'terron', 'frosty', 'solaris'], bosses: ['aquaris', 'pinkara', 'sylvara'], bossName: 'SYLVARA', coin: [2200, 70], gem: [14, 0.5], power: 0.95 },
  { id: 'thunder', name: 'Thunder Peaks', color: '#f2b01e', pos: [75.8, 53], bg: 'thunder', floor: 0.765, from: 26, grow: 1, up: [0, 0, 2], guards: ['zappy', 'magma', 'voltrix', 'robot'], bosses: ['magma', 'pyrax', 'thunderion'], bossName: 'THUNDERION', coin: [2800, 80], gem: [18, 0.5], power: 0.88 },
  { id: 'astral', name: 'Astral Realm', color: '#a259ff', pos: [91.2, 54], bg: 'astral', floor: 0.74, from: 35, grow: 1, up: [0, 0, 2], guards: ['voidra', 'shadow', 'celestor', 'robot'], bosses: ['nyxar', 'aurelion', 'astrion'], bossName: 'ASTRION', coin: [3500, 80], gem: [23, 0.55], power: 0.86 },
];
export const prevRealm = (id: RealmId): Realm | undefined => REALMS[REALMS.findIndex((x) => x.id === id) - 1];
/** Bintang 3: menang paling lama sekian giliranmu untuk tiap lawan (3 lawan = 15 giliran). */
export const STAR_TURNS = 5;
/** Bagian hadiah saat mengulang stage, dan koin hiburan saat kalah. */
export const REPLAY = 0.5, LOSE = 0.15;
/** Bonus diamond sekali per stage saat pertama kali mendapat bintang 3. */
export const STAR3_GEM = 10;
/** Hadiah VS AI per lawan: koin dasar + per level. Diamond tiap menang: `first` untuk `times` kemenangan pertama tiap hari, sesudahnya `gem`. */
export const AI_REWARD = { coin: 300, perLevel: 60, gem: 5, first: 20, times: 5 };
/** Hadiah tiap naik level trainer. Diamond `gem` sampai level `until`, sesudahnya `late`. */
export const LEVEL_UP = { coin: 1000, gem: 20, until: 30, late: 5 };
export const levelReward = (lv: number) => ({ coin: LEVEL_UP.coin, gem: lv <= LEVEL_UP.until ? LEVEL_UP.gem : LEVEL_UP.late });
/** Batas waktu memilih skill (detik); lewat dari ini otomatis S1. */
export const TURN_TIME = 8;
/** Tombol Regen: pulih sebagian HP & memadamkan api, tidak memakai giliran. cd dalam detik. */
export const REGEN = { heal: 0.2, cd: 30 };
export const STAGES = 15;
export const stageInfo = (realm: RealmId, stage: number) => {
  const r = REALMS.find((x) => x.id === realm)!, boss = stage % 5 === 0;
  const size = realm === 'sakura' ? (stage <= 3 ? 1 : stage <= 9 ? 2 : 3) : stage <= 5 ? 2 : 3;
  const lead = boss ? r.bosses[stage / 5 - 1] : r.guards[(stage - 1) % r.guards.length], rest = [1, 2, 3, 4].map((k) => r.guards[(stage - 1 + k) % r.guards.length]).filter((x) => x !== lead);
  const weak = [0.78, 0.84, 0.81][size - 1] * (r.power ?? 1); // makin banyak lawan, tiap lawan makin ringan
  return {
    boss, enemies: [...rest.slice(0, size - 1), lead], // pemimpin/bos maju terakhir
    power: (i: number) => (boss && i === size - 1 ? weak + 0.14 : weak),
    name: boss && stage === STAGES && r.bossName ? r.bossName : PETS[lead].name, legend: stage === STAGES && !!r.bossName,
    level: r.from + Math.floor((stage - 1) * r.grow) + (boss ? r.up[stage / 5 - 1] : 0),
    coin: r.coin ? Math.round(((r.coin[0] + r.coin[1] * (stage - 1)) * (boss ? 1.3 : 1)) / 10) * 10 : Math.round((400 + 100 * stage + (r.from - 1) * 60) * (1 + 0.5 * (size - 1))),
    gem: r.gem ? Math.round((r.gem[0] + r.gem[1] * (stage - 1)) * (boss ? 1.3 : 1)) : boss ? 50 : 10,
  };
};

export const QUESTS = [
  { id: 'win', text: 'Menang 1 battle', reward: { gem: 60 } },
  { id: 'upgrade', text: 'Upgrade karakter', reward: { coin: 2500 } },
  { id: 'explore', text: 'Mainkan 1 stage', reward: { gem: 60 } },
] as const;
export type QuestId = (typeof QUESTS)[number]['id'];
/** Quest mingguan, mulai lagi tiap Senin. */
export const WEEKLY = { win: 15, reward: { coin: 10000, gem: 150 } };
export const DAILY_GIFT = { coin: 3000, gem: 50 };
/** Peti bintang tiap realm. Hadiah realm ke-n (mulai 0) = dasar + n × tambahan. */
export const CHESTS = [{ stars: 15, coin: [2000, 1000], gem: [20, 5] }, { stars: 30, coin: [4000, 1500], gem: [40, 10] }, { stars: 45, coin: [8000, 2500], gem: [100, 20] }];
export const chestReward = (id: RealmId, k: number) => { const n = REALMS.findIndex((r) => r.id === id), c = CHESTS[k]; return { coin: c.coin[0] + n * c.coin[1], gem: c.gem[0] + n * c.gem[1] }; };
/** Login 7 hari. Hari 7 = hero Mythic acak yang belum dimiliki; bila sudah lengkap diganti LOGIN_FULL diamond. Hari yang terlewat tidak mengulang dari awal. */
export const LOGIN: { coin?: number; gem?: number; mythic?: true }[] = [{ coin: 2000 }, { gem: 30 }, { coin: 4000 }, { gem: 50 }, { coin: 6000 }, { gem: 80 }, { mythic: true }];
export const LOGIN_FULL = 300;
export const START = { coins: 3000, gems: 100 };

/** Latar lobby (Home). ar = lebar/tinggi gambar, spot = tempat hero berdiri (% gambar: tengah, telapak kaki). Tanpa price = gratis. */
export interface Lobby { name: string; desc: string; color: string; file: string; ar: number; spot: [number, number]; price?: { gem: number } }
const LB = (id: string, name: string, desc: string, color: string, ar = 1920 / 865, spot: [number, number] = [46.4, 83.5]): Lobby => ({ name, desc, color, file: `lobby/${id}`, ar, spot, price: { gem: 200 } });
export const LOBBIES = {
  biasa: { name: 'Biasa', desc: 'Lobby awal VNXY Arena.', color: '#3d8bff', file: 'bg/home', ar: 2048 / 1152, spot: [46, 83] } as Lobby,
  api: LB('api', 'Api', 'Pulau vulkanik dengan air terjun lava.', '#ff6a2b'),
  es: LB('es', 'Es', 'Kastil kristal es di bawah aurora.', '#5fd0ff'),
  petir: LB('petir', 'Petir', 'Kastil kristal di tengah badai petir ungu.', '#9a6bff'),
  alam: LB('alam', 'Alam', 'Pulau hijau dengan pohon raksasa kuno.', '#3ecf6b'),
  cahaya: LB('cahaya', 'Cahaya', 'Kastil putih emas dan kelopak sakura.', '#ffd76a'),
  gelap: LB('gelap', 'Kegelapan', 'Kastil gelap di bawah bulan ungu.', '#7a3dff'),
  pinkara: LB('pinkara', 'Pinkara', 'Dunia kristal pink milik Pinkara.', '#ff6fb5', 1920 / 819, [49.4, 83.5]),
};
export type LobbyId = keyof typeof LOBBIES;
export const LOBBY_IDS = Object.keys(LOBBIES) as LobbyId[];
/** Pemandangan (latar lobby) yang mewakili tiap elemen; dipakai di layar Memuat Pertandingan. */
export const EL_SCENE: Record<El, LobbyId> = { air: 'es', api: 'api', es: 'es', alam: 'alam', petir: 'petir', cahaya: 'cahaya', gelap: 'gelap' };
/** Angka Power yang tampil ke pemain, dihitung dari HP, ATK, dan SPD. */
export const powerOf = (x: { hp: number; atk: number; spd: number }) => Math.round((x.hp * 8 + x.atk * 100 + x.spd * 30) / 10) * 10;
