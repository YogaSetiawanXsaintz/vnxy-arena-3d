import { PETS, REGEN, SKILL_KEYS, statsAt, type Effect, type PetId, type SkillKey } from './data';

export type Side = 'me' | 'ai';
export interface Fighter {
  side: Side; pet: PetId; trainer: string; level: number; maxHp: number; hp: number; atk: number; spd: number; bonus: number;
  energy: number; cd: Record<SkillKey, number>; regen: number; canRegen: boolean; shield: boolean; burn: number; slow: number; stun: boolean; ice: boolean;
}
export function makeFighter(side: Side, pet: PetId, level: number, trainer: string, power = 1): Fighter {
  const s = statsAt(pet, level), hp = Math.round(s.hp * power);
  return { side, pet, trainer, level, maxHp: hp, hp, atk: s.atk * power, spd: s.spd, bonus: 1 + s.skill * 0.01, energy: 0, cd: { s1: 0, s2: 0, s3: 0, ulti: 0 }, regen: 0, canRegen: true, shield: false, burn: 0, slow: 0, stun: false, ice: false };
}
export const canUse = (f: Fighter, k: SkillKey) => (k === 'ulti' ? f.energy >= 100 : f.cd[k] <= 0);

export interface Hit { dmg: number; crit: boolean; blocked: boolean; effect?: Effect; reflect: number; counter?: Effect; energy: number; heal: number; drain: number }
/** Bayar biaya skill (cooldown detik / energi) saat skill dimulai. */
export function pay(f: Fighter, k: SkillKey) {
  if (k === 'ulti') f.energy = 0; else f.energy = Math.min(100, f.energy + (k === 's3' ? 15 : 25));
  f.cd[k] = PETS[f.pet].skills[k].cd;
}
function apply(f: Fighter, e: Effect) {
  if (e === 'burn') { f.burn = 2; if (f.ice) f.ice = f.stun = false; } // api mencairkan es
  else if (e === 'slow') f.slow = 2; else { f.stun = true; f.ice = e === 'freeze'; if (f.ice) f.burn = 0; }
}
/** Terapkan hasil skill saat serangan mengenai lawan. */
export function resolve(a: Fighter, d: Fighter, k: SkillKey, rnd = Math.random): Hit {
  const s = PETS[a.pet].skills[k];
  if (s.guard) {
    const energy = Math.min(100 - a.energy, s.guard.energy ?? 0);
    const heal = Math.min(a.maxHp - a.hp, Math.round(a.maxHp * (s.guard.heal ?? 0)));
    a.energy += energy; a.hp += heal; a.shield = true;
    return { dmg: 0, crit: false, blocked: false, reflect: 0, energy, heal, drain: 0 };
  }
  const crit = rnd() < 0.12, blocked = d.shield;
  let n = a.atk * s.mult * a.bonus * (0.9 + rnd() * 0.2);
  if (crit) n *= 1.5;
  if (a.slow > 0) n *= 0.7;
  let reflect = 0, counter: Effect | undefined;
  if (blocked) {
    const g = PETS[d.pet].skills.s3.guard!;
    reflect = Math.round(n * (g.reflect ?? 0)); if (g.counter && rnd() < (g.chance ?? 1)) counter = g.counter; n *= 1 - g.block; d.shield = false;
    if (reflect) a.hp = Math.max(0, a.hp - reflect);
    if (counter && a.hp > 0) apply(a, counter);
  }
  const dmg = Math.max(1, Math.round(n));
  d.hp = Math.max(0, d.hp - dmg);
  d.energy = Math.min(100, d.energy + 10);
  const drain = a.hp > 0 ? Math.min(a.maxHp - a.hp, Math.round(dmg * (s.drain ?? 0))) : 0; a.hp += drain;
  let effect: Effect | undefined;
  if (s.effect && d.hp > 0 && rnd() < (s.chance ?? 0)) {
    effect = s.effect; apply(d, effect);
  }
  return { dmg, crit, blocked, effect, reflect, counter, energy: 0, heal: 0, drain };
}
/** Awal giliran: damage terbakar. */
export function burnTick(f: Fighter) {
  if (f.burn <= 0) return 0;
  f.burn--; const n = Math.max(1, Math.round(f.maxHp * 0.04)); f.hp = Math.max(0, f.hp - n); return n;
}
/** Cooldown berjalan per detik, juga saat giliran lawan (seperti game MOBA). */
export function tick(f: Fighter, dt: number) { for (const k of SKILL_KEYS) f.cd[k] = Math.max(0, f.cd[k] - dt); f.regen = Math.max(0, f.regen - dt); }
/** Pakai Regen; hasil = HP yang pulih (0 = belum bisa). */
export function useRegen(f: Fighter) {
  if (!f.canRegen || f.regen > 0 || f.hp <= 0 || f.hp >= f.maxHp) return 0;
  const n = Math.min(f.maxHp - f.hp, Math.round(f.maxHp * REGEN.heal)); f.hp += n; f.burn = 0; f.regen = REGEN.cd; return n;
}
/** Akhir giliran sendiri: efek lemah berkurang. */
export function endTurn(f: Fighter) { if (f.slow > 0) f.slow--; }
export function aiPick(f: Fighter, rnd = Math.random): SkillKey {
  if (canUse(f, 'ulti') && rnd() < 0.85) return 'ulti';
  if (canUse(f, 's3') && !f.shield && f.hp < f.maxHp * 0.75 && rnd() < 0.45) return 's3';
  if (canUse(f, 's2') && rnd() < 0.6) return 's2';
  return 's1';
}
export const starsFor = (f: Fighter) => (f.hp >= f.maxHp * 0.45 ? 3 : f.hp >= f.maxHp * 0.2 ? 2 : 1);
