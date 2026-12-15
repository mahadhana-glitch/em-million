// Which prompts each day uses, the same for everyone.
//
// From START, a fixed rotation (rotation.js) is cut into days of 14 prompts:
// Same Brain 6, Oddball 5 and Split Mind 3, so the three never share a prompt
// on the same day. The rotation is long enough that no prompt comes back
// within 60 days (npm run check:crowd proves it for years ahead).
//
// Before START (the first days after launch) the original schedule ran:
// 22 prompts a day from a shuffle of the first 161 prompts. It's kept so
// those days stay exactly as they were.
//
// Practice only uses prompts that aren't due in the next 60 days, so it can
// never spoil an upcoming daily.
import { ROTATION, LEGACY, START } from './rotation.js';

export const EPOCH = new Date(2026, 0, 1);
export const PER_DAY = { same: 6, odd: 5, split: 3 };
export const SLICE = PER_DAY.same + PER_DAY.odd + PER_DAY.split;
export const NO_REPEAT_DAYS = 60;
export { START };

/** Local calendar day number since 2026-01-01 (like Fiver and Sudoku). */
export function dayNumber(now = new Date()) {
  const local = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((local - EPOCH) / 86400000);
}

export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled(list, seed) {
  const a = list.slice();
  const rnd = seeded(seed);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---- the original schedule (days before START) ----
const legacyCycles = new Map();
function legacyIds(day) {
  const per = Math.floor(LEGACY.length / 22);
  const cycle = Math.floor(day / per);
  const slot = day - cycle * per;
  if (!legacyCycles.has(cycle)) legacyCycles.set(cycle, shuffled(LEGACY, 20261215 + cycle * 7919));
  const s = legacyCycles.get(cycle).slice(slot * 22, slot * 22 + 22);
  return { same: s.slice(0, 10), odd: s.slice(10, 17), split: s.slice(17, 22) };
}

// ---- the rotation ----
function rotate(order, i) {
  const n = order.length;
  const s = [];
  for (let k = 0; k < SLICE; k++) s.push(order[(((i * SLICE + k) % n) + n) % n]);
  return { same: s.slice(0, PER_DAY.same), odd: s.slice(PER_DAY.same, PER_DAY.same + PER_DAY.odd), split: s.slice(PER_DAY.same + PER_DAY.odd) };
}

/**
 * The day's prompt ids: { same, odd, split }. Pass `ids` to rotate through
 * another list instead (the play-test's test-only prompts).
 */
export function dailyIds(day, ids) {
  if (ids) return rotate(ids, day);
  if (day < START) return legacyIds(day);
  return rotate(ROTATION, day - START);
}

/** Prompts practice may use on `day`: none that's a daily today or in the next 60 days. */
export function practicePool(day, ids) {
  const all = ids || ROTATION;
  const soon = new Set();
  for (let d = day; d < day + NO_REPEAT_DAYS; d++) for (const id of Object.values(dailyIds(d, ids)).flat()) soon.add(id);
  const pool = all.filter((id) => !soon.has(id));
  if (pool.length >= 10 || !ids) return pool;
  // a tiny test list can't avoid every upcoming daily: just avoid today's
  const today = new Set(Object.values(dailyIds(day, ids)).flat());
  return all.filter((id) => !today.has(id));
}

/** Random practice prompts from the pool. */
export function practiceIds(count, day, ids) {
  return shuffled(practicePool(day, ids), (Math.random() * 2 ** 31) | 0).slice(0, count);
}
