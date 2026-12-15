// Which prompts each day uses, the same for everyone. One shuffled order of the
// whole bank is cut into days of 22 prompts: Same Brain 10, Oddball 7 and
// Split Mind 5, so the three games never share a prompt on the same day.
// When the order runs out, a new shuffle starts.
import { BANK } from './bank.js';

export const EPOCH = new Date(2026, 0, 1);
export const PER_DAY = { same: 10, odd: 7, split: 5 };
const SLICE = PER_DAY.same + PER_DAY.odd + PER_DAY.split;
const IDS = BANK.map((p) => p.id);
export const DAYS_PER_CYCLE = Math.floor(IDS.length / SLICE);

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

function shuffled(list, seed) {
  const a = list.slice();
  const rnd = seeded(seed);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const cycles = new Map();
/** Today's prompt ids: { same: [10], odd: [7], split: [5] } */
export function dailyIds(day, ids = IDS) {
  const per = Math.floor(ids.length / SLICE);
  const cycle = Math.floor(day / per);
  const slot = day - cycle * per;
  const key = `${ids.length}:${cycle}`;
  if (!cycles.has(key)) cycles.set(key, shuffled(ids, 20261215 + cycle * 7919));
  const s = cycles.get(key).slice(slot * SLICE, slot * SLICE + SLICE);
  return { same: s.slice(0, 10), odd: s.slice(10, 17), split: s.slice(17, 22) };
}

/** Random practice prompts, never one of today's. */
export function practiceIds(count, day, ids = IDS) {
  const today = new Set(Object.values(dailyIds(day, ids)).flat());
  const pool = ids.filter((id) => !today.has(id));
  return shuffled(pool, (Math.random() * 2 ** 31) | 0).slice(0, count);
}
