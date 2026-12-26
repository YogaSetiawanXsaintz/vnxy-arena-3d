import { EL_LOSE, EL_WIN, elEdge, PETS, REGEN, SKILL_KEYS, SPLASH, STAR_TURNS, statsAt, SWAP_CD, type Effect, type PetId, type SkillKey } from './data';

export type Side = 'me' | 'ai';
export interface Fighter {
  side: Side; pet: PetId; trainer: string; level: number; maxHp: number; hp: number; atk: number; spd: number; bonus: number;
  energy: number; cd: Record<SkillKey, number>; regen: number; canRegen: boolean; shield: boolean; veil: { hp: number; turns: number; burn: number } | null; burn: number; /** damage api per giliran; 0 = 4% Max HP */ burnDmg: number; slow: number; stun: boolean; ice: boolean; held?: Effect; name?: string; // name = nama khusus bos
}
export function makeFighter(side: Side, pet: PetId, level: number, trainer: string, power = 1): Fighter {
  const s = statsAt(pet, level), hp = Math.round(s.hp * power);
  return { side, pet, trainer, level, maxHp: hp, hp, atk: s.atk * power, spd: s.spd, bonus: 1 + s.skill * 0.01, energy: 0, cd: { s1: 0, s2: 0, s3: 0, ulti: 0 }, regen: 0, canRegen: true, shield: false, veil: null, burn: 0, burnDmg: 0, slow: 0, stun: false, ice: false };
}
/** Serangan area ke cadangan lawan yang masih berdiri. */
export const splash = (a: Fighter, t: Team, k: SkillKey) => t.list.filter((x) => x !== active(t) && x.hp > 0).map((x) => ({ x, h: resolve(a, x, k, Math.random, SPLASH) }));
export const canUse = (f: Fighter, k: SkillKey) => (k === 'ulti' ? f.energy >= 100 : f.cd[k] <= 0);

export interface Hit { dmg: number; crit: boolean; blocked: boolean; effect?: Effect; reflect: number; counter?: Effect; energy: number; heal: number; drain: number; edge: number; absorbed: number; burst: number; /** penyerang terbakar karena perisai Veil */ veil: boolean }
/** Bayar biaya skill (cooldown detik / energi) saat skill dimulai. */
export function pay(f: Fighter, k: SkillKey) {
  if (k === 'ulti') f.energy = 0; else f.energy = Math.min(100, f.energy + (PETS[f.pet].skills[k].gain ?? (k === 's3' ? 15 : 25)));
  f.cd[k] = PETS[f.pet].skills[k].cd;
}
/** dmg = damage api per giliran dari hero Limited; 0 = api biasa. Tidak menumpuk: durasi diperbarui. */
function apply(f: Fighter, e: Effect, dmg = 0) {
  if (e === 'burn') { f.burnDmg = dmg || (f.burn > 0 ? f.burnDmg : 0); f.burn = 2; if (f.ice) f.ice = f.stun = false; } // api mencairkan es
  else if (e === 'slow') f.slow = 2; else { f.stun = true; f.held = e; f.ice = e === 'freeze'; if (f.ice) f.burn = 0; }
}
/** Damage Terbakar per giliran yang diberikan hero ini (0 = api biasa). */
const burnOf = (f: Fighter) => Math.round(f.atk * (PETS[f.pet].special?.burn ?? 0));
/** Kurangi HP; perisai Veil menyerap dulu. Hasil = damage yang diserap. */
function hurt(f: Fighter, n: number) {
  const s = f.veil ? Math.min(f.veil.hp, n) : 0; if (f.veil && (f.veil.hp -= s) <= 0) f.veil = null;
  f.hp = Math.max(0, f.hp - (n - s)); return s;
}
/** Terapkan hasil skill saat serangan mengenai lawan. part = bagian damage (cadangan yang kena serangan area: SPLASH). */
export function resolve(a: Fighter, d: Fighter, k: SkillKey, rnd = Math.random, part = 1): Hit {
  const s = PETS[a.pet].skills[k];
  if (s.guard) {
    const energy = Math.min(100 - a.energy, s.guard.energy ?? 0);
    const heal = Math.min(a.maxHp - a.hp, Math.round(a.maxHp * (s.guard.heal ?? 0)));
    a.energy += energy; a.hp += heal; a.shield = true;
    return { dmg: 0, crit: false, blocked: false, reflect: 0, energy, heal, drain: 0, edge: 0, absorbed: 0, burst: 0, veil: false };
  }
  const A = PETS[a.pet], D = PETS[d.pet], edge = elEdge(A.el, D.el), crit = rnd() < (A.special?.crit ?? (A.role === 'assassin' ? 0.25 : 0.12)), blocked = d.shield, lit = d.burn > 0, veilBurn = d.veil?.burn ?? 0; // lit dicatat sebelum damage supaya ledakan Burn tetap berlaku
  let n = part * a.atk * s.mult * a.bonus * (0.9 + rnd() * 0.2);
  if (edge) n *= edge > 0 ? EL_WIN : EL_LOSE;
  if (!A.special && A.role === 'fighter' && a.hp < a.maxHp * 0.5) n *= 1.15;
  if (!A.special && A.role === 'mage' && k !== 's1') n *= 1.12;
  if (!D.special && D.role === 'tank') n *= 0.9;
  let boom = s.burst && lit ? part * a.atk * s.burst * a.bonus * (edge > 0 ? EL_WIN : edge < 0 ? EL_LOSE : 1) : 0;
  if (crit) n *= 1.5;
  if (a.slow > 0) n *= 0.7;
  if (s.execute && d.hp < d.maxHp * 0.35) n *= 1 + s.execute;
  let reflect = 0, counter: Effect | undefined;
  if (blocked) {
    const g = PETS[d.pet].skills.s3.guard!;
    reflect = Math.round(n * (g.reflect ?? 0)); if (g.counter && rnd() < (g.chance ?? 1)) counter = g.counter; const cut = 1 - g.block * (1 - (s.pierce ?? 0)); n *= cut; boom *= cut; d.shield = false;
    if (reflect) a.hp = Math.max(0, a.hp - reflect);
    if (counter && a.hp > 0) apply(a, counter);
  }
  const dmg = Math.max(1, Math.round(n)), burst = Math.round(boom), absorbed = hurt(d, dmg + burst); if (s.burst && lit) d.burn = d.burnDmg = 0;
  if (veilBurn && a.hp > 0) apply(a, 'burn', veilBurn);
  d.energy = Math.min(100, d.energy + 10);
  const e0 = a.energy; if (s.sap) { const e = Math.min(d.energy, s.sap); d.energy -= e; a.energy = Math.min(100, a.energy + e); }
  if (s.charge) a.energy = Math.min(100, a.energy + s.charge);
  const drain = a.hp > 0 ? Math.min(a.maxHp - a.hp, Math.round(dmg * (s.drain ?? 0))) : 0; a.hp += drain;
  let effect: Effect | undefined;
  if (s.effect && !(s.burst && lit) && d.hp > 0 && rnd() < (s.chance ?? 0)) {
    effect = s.effect; apply(d, effect, burnOf(a));
  }
  return { dmg, crit, blocked, effect, reflect, counter, energy: a.energy - e0, heal: 0, drain, edge, absorbed, burst, veil: veilBurn > 0 && a.hp > 0 };
}
/** Perisai Veil untuk seluruh tim. Tidak menumpuk: nilai yang lebih besar dipakai, durasi diperbarui. */
export function giveVeil(t: Team) {
  const a = active(t), v = PETS[a.pet].skills.s2.veil!;
  for (const f of t.list) if (f.hp > 0) f.veil = { hp: Math.max(f.veil?.hp ?? 0, Math.round(f.maxHp * (f === a ? v.self : v.team))), turns: v.turns, burn: v.burn ? burnOf(a) : 0 };
  return a.veil!.hp;
}
/** Awal giliran satu sisi: durasi perisai Veil tim berkurang. */
export function beginTurn(t: Team) {
  for (const f of t.list) if (f.veil && --f.veil.turns <= 0) f.veil = null;
}
/** Awal giliran: damage terbakar. */
export function burnTick(f: Fighter) {
  if (f.burn <= 0) return 0;
  f.burn--; const n = f.burnDmg || Math.max(1, Math.round(f.maxHp * 0.04)); f.hp = Math.max(0, f.hp - n); return n;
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
  if (PETS[f.pet].skills.s2.veil) return canUse(f, 's3') && rnd() < 0.85 ? 's3' : canUse(f, 's2') && !f.veil && rnd() < 0.6 ? 's2' : 's1';
  if (PETS[f.pet].special && !PETS[f.pet].skills.s3.guard) return canUse(f, 's3') && rnd() < 0.85 ? 's3' : canUse(f, 's2') && rnd() < 0.8 ? 's2' : 's1'; // Limited tanpa perisai: S2 dan S3 sama-sama serangan
  if (canUse(f, 's3') && !f.shield && f.hp < f.maxHp * 0.75 && rnd() < 0.45) return 's3';
  if (canUse(f, 's2') && rnd() < 0.6) return 's2';
  return 's1';
}

// ---- tim ----
export interface Team { list: Fighter[]; i: number; swap: number }
export const active = (t: Team) => t.list[t.i];
export const makeTeam = (list: Fighter[]): Team => ({ list, i: 0, swap: 0 });
export const reserves = (t: Team) => t.list.map((_, i) => i).filter((i) => i !== t.i && t.list[i].hp > 0);
export function tickTeam(t: Team, dt: number) { t.list.forEach((f) => tick(f, dt)); t.swap = Math.max(0, t.swap - dt); }
/** Ganti hero yang maju. Regen dipakai bersama satu tim. */
export function swapTo(t: Team, i: number, free = false) {
  const a = active(t), b = t.list[i]; b.regen = a.regen; b.canRegen = a.canRegen; t.i = i; if (!free) t.swap = SWAP_CD; return b;
}
const score = (f: Fighter, foe: Fighter) => elEdge(PETS[f.pet].el, PETS[foe.pet].el) + f.hp / f.maxHp;
/** Cadangan terbaik melawan musuh ini; -1 bila habis. */
export function bestReserve(t: Team, foe: Fighter) { const r = reserves(t); return r.length ? r.reduce((x, y) => (score(t.list[y], foe) > score(t.list[x], foe) ? y : x)) : -1; }
export function aiSwap(t: Team, foe: Fighter, rnd = Math.random) {
  const i = bestReserve(t, foe); if (i < 0 || t.swap > 0) return -1;
  const now = score(active(t), foe), next = score(t.list[i], foe); return next - now > 0.9 && rnd() < 0.55 ? i : -1;
}
/** Pasif Support: memakai S3 memulihkan seluruh tim. Hasil = HP yang pulih di hero aktif. */
export function supportHeal(t: Team) { return PETS[active(t).pet].role === 'support' ? teamHeal(t, 0.08) : 0; }
/** Pulihkan seluruh tim yang masih berdiri. Hasil = HP yang pulih di hero aktif. */
export function teamHeal(t: Team, k: number) {
  const a = active(t); let mine = 0;
  for (const f of t.list) if (f.hp > 0) { const n = Math.min(f.maxHp - f.hp, Math.round(f.maxHp * k)); f.hp += n; if (f === a) mine = n; } return mine;
}
export const nameOf = (f: Fighter) => f.name ?? PETS[f.pet].name;
/** Bintang Adventure: menang 1, tanpa hero tumbang 2, menang cepat 3. */
export const stageStars = (me: Team, foes: number, turns: number) => (turns <= STAR_TURNS * foes ? 3 : me.list.every((f) => f.hp > 0) ? 2 : 1);
export function starsFor(t: Team) {
  if (t.list.length === 1) { const f = t.list[0]; return f.hp >= f.maxHp * 0.45 ? 3 : f.hp >= f.maxHp * 0.2 ? 2 : 1; }
  return Math.max(1, 3 - t.list.filter((f) => f.hp <= 0).length);
}
