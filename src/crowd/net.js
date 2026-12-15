// Answer counts for the daily word games, kept in Supabase.
//
// - Reading: only totals per answer (the crowd_counts function); nobody can
//   read anyone's individual answers.
// - Writing: one answer set per prompt per day per browser (anonymous
//   sign-in), and only answers on the prompt's accepted list (the database
//   checks the list too).
// - Offline: answers wait in this browser (`crowd.pending`) and are sent the
//   next time the site can reach the database.
// The Supabase client loads only when a word game first needs it.
import { load, save } from '../storage.js';

let mod = null;
const net = () => (mod ||= import('../online/net.js'));
const timeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

/** { promptId: { total, by: { answer: n } } } for the given prompts, or null when offline. */
export async function fetchCounts(ids, kind) {
  try {
    const n = await net();
    if (!n.configured()) return null;
    const { data, error } = await timeout(n.db().rpc('crowd_counts', { p_prompts: ids, p_kind: kind }), 7000);
    if (error) throw error;
    const out = Object.fromEntries(ids.map((id) => [id, { total: 0, by: {} }]));
    for (const r of data || []) {
      const c = out[r.prompt];
      if (!c) continue;
      if (r.answer === '*') c.total = Number(r.n);
      else c.by[r.answer] = Number(r.n);
    }
    return out;
  } catch {
    return null;
  }
}

// ---- the waiting list ----
const KEY = 'crowd.pending';
const pending = () => {
  const p = load(KEY, []);
  return Array.isArray(p) ? p : [];
};

/** Adds one answer set (rows of { day, prompt, kind, answer }) to the waiting list. */
export function queue(game, rows) {
  if (!rows.length) return;
  const list = pending().filter((s) => !(s.game === game && s.rows[0]?.day === rows[0].day && s.rows[0]?.prompt === rows[0].prompt && s.rows[0]?.kind === rows[0].kind));
  list.push({ game, rows });
  save(KEY, list.slice(-60));
}

export function hasPending(game, day) {
  return pending().some((s) => s.game === game && s.rows.some((r) => r.day === day));
}

async function insert(n, rows) {
  const { error } = await timeout(n.db().from('crowd_answers').insert(rows), 9000);
  if (!error) return 'ok';
  if (error.code === '23505') return 'dup'; // already sent from this browser: fine
  if (error.code === '23503' || error.code === '23514' || error.code === '42501') return 'refused';
  throw new Error(error.message || 'insert failed');
}

/**
 * Sends everything waiting. Returns 'ok' when the list is empty afterwards,
 * 'offline' when the database couldn't be reached (answers stay waiting).
 */
export async function flush(today) {
  let list = pending();
  // the database only takes recent days; older answers are dropped
  list = list.filter((s) => s.rows.every((r) => r.day >= today - 3 && r.day <= today + 1));
  save(KEY, list);
  if (!list.length) return 'ok';
  try {
    const n = await net();
    if (!n.configured()) return 'offline';
    await timeout(n.me(), 12000);
    const left = [];
    for (const set of list) {
      try {
        let r = await insert(n, set.rows.map(({ day, prompt, kind, answer }) => ({ day, prompt, kind, answer })));
        if (r === 'dup' && set.rows.length > 1) {
          for (const row of set.rows) r = await insert(n, [{ day: row.day, prompt: row.prompt, kind: row.kind, answer: row.answer }]);
        }
      } catch {
        left.push(set);
      }
    }
    save(KEY, left);
    return left.length ? 'offline' : 'ok';
  } catch {
    return 'offline';
  }
}
