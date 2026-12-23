import { PETS, SKILL_KEYS, statsAt, type Effect, type PetId, type SkillKey } from './data';

export type Side = 'me' | 'ai';
export interface Fighter {
  side: Side; pet: PetId; trainer: string; level: number; maxHp: number; hp: number; atk: number; spd: number; bonus: number;
  energy: number; cd: Record<SkillKey, number>; shield: boolean; burn: number; slow: number; stun: boolean;
}
export function makeFighter(side: Side, pet: PetId, level: number, trainer: string, power = 1): Fighter {
  const s = statsAt(pet, level), hp = Math.round(s.hp * power);
  return { side, pet, trainer, level, maxHp: hp, hp, atk: s.atk * power, spd: s.spd, bonus: 1 + s.skill * 0.01, energy: 0, cd: { s1: 0, s2: 0, s3: 0, ulti: 0 }, shield: false, burn: 0, slow: 0, stun: false };
}
export const canUse = (f: Fighter, k: SkillKey) => (k === 'ulti' ? f.energy >= 100 : f.cd[k] === 0);

export interface Hit { dmg: number; heal: number; crit: boolean; blocked: boolean; effect?: Effect }
/** Bayar biaya skill (cooldown / energi) saat skill dimulai. */
export function pay(f: Fighter, k: SkillKey) {
  if (k === 'ulti') f.energy = 0; else f.energy = Math.min(100, f.energy + (k === 's3' ? 15 : 25));
  f.cd[k] = PETS[f.pet].skills[k].cd;
}
/** Terapkan hasil skill saat serangan mengenai lawan. */
export function resolve(a: Fighter, d: Fighter, k: SkillKey, rnd = Math.random): Hit {
  const s = PETS[a.pet].skills[k];
  if (k === 's3') {
    const heal = Math.min(a.maxHp - a.hp, Math.round(a.maxHp * 0.08));
    a.hp += heal; a.shield = true;
    return { dmg: 0, heal, crit: false, blocked: false };
  }
  const crit = rnd() < 0.12, blocked = d.shield;
  let n = a.atk * s.mult * a.bonus * (0.9 + rnd() * 0.2);
  if (crit) n *= 1.5;
  if (a.slow > 0) n *= 0.7;
  if (blocked) { n *= 0.4; d.shield = false; }
  const dmg = Math.max(1, Math.round(n));
  d.hp = Math.max(0, d.hp - dmg);
  d.energy = Math.min(100, d.energy + 10);
  let effect: Effect | undefined;
  if (s.effect && d.hp > 0 && rnd() < (s.chance ?? 0)) {
    effect = s.effect;
    if (effect === 'burn') d.burn = 2; else if (effect === 'slow') d.slow = 2; else d.stun = true;
  }
  return { dmg, heal: 0, crit, blocked, effect };
}
/** Awal giliran: damage terbakar. */
export function burnTick(f: Fighter) {
  if (f.burn <= 0) return 0;
  f.burn--; const n = Math.max(1, Math.round(f.maxHp * 0.04)); f.hp = Math.max(0, f.hp - n); return n;
}
/** Akhir giliran sendiri: cooldown & efek berkurang. */
export function endTurn(f: Fighter, used?: SkillKey) {
  for (const k of SKILL_KEYS) if (k !== used && f.cd[k] > 0) f.cd[k]--;
  if (f.slow > 0) f.slow--;
}
export function aiPick(f: Fighter, rnd = Math.random): SkillKey {
  if (canUse(f, 'ulti') && rnd() < 0.85) return 'ulti';
  if (canUse(f, 's3') && !f.shield && f.hp < f.maxHp * 0.55 && rnd() < 0.5) return 's3';
  if (canUse(f, 's2') && rnd() < 0.6) return 's2';
  return 's1';
}
export const starsFor = (f: Fighter) => (f.hp >= f.maxHp * 0.45 ? 3 : f.hp >= f.maxHp * 0.2 ? 2 : 1);
