// The Supabase connection for online play. Loaded only when someone starts or
// joins an online game, so the rest of the site never downloads it.
//
// Only PUBLIC values are used here (the project URL and the publishable key,
// from VITE_SUPABASE_URL / VITE_SUPABASE_KEY at build time). Every visitor
// signs in anonymously; the database lets them read only their own room and
// change things only through the room functions (supabase/migrations).
import { createClient } from '@supabase/supabase-js';
import { load, save } from '../storage.js';

const URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_KEY;

let client = null;
let signedIn = null;

// keep the anonymous sign-in in our own storage wrapper (works with storage blocked)
const authStorage = {
  getItem: (k) => load(`auth.${k}`, null),
  setItem: (k, v) => save(`auth.${k}`, v),
  removeItem: (k) => save(`auth.${k}`, null),
};

export const configured = () => !!(URL && KEY);

export function db() {
  if (!configured()) throw new Error('offline');
  if (!client) {
    client = createClient(URL, KEY, {
      auth: { storage: authStorage, storageKey: 'session', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
      realtime: { params: { eventsPerSecond: 40 } },
    });
  }
  return client;
}

function withTimeout(p, ms, what) {
  return Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(`${what} timed out`)), ms))]);
}

/** Is the service up? (cheap: the public ping function) */
export async function reachable() {
  if (!configured()) return false;
  try {
    const { data, error } = await withTimeout(db().rpc('ping'), 6000, 'ping');
    return !error && data === 'ok';
  } catch {
    return false;
  }
}

/** Signs this device in anonymously (once) and returns its user id. */
export function me() {
  if (!signedIn) {
    signedIn = (async () => {
      const sb = db();
      const { data } = await sb.auth.getSession();
      if (data.session?.user) return data.session.user.id;
      const { data: d, error } = await withTimeout(sb.auth.signInAnonymously(), 10000, 'sign-in');
      if (error) throw error;
      return d.user.id;
    })().catch((e) => { signedIn = null; throw e; });
  }
  return signedIn;
}

const rpc = async (fn, args) => {
  const { data, error } = await withTimeout(db().rpc(fn, args), 10000, fn);
  if (error) throw new Error(error.message || String(error));
  return data;
};

export const createRoom = (game, tag) => rpc('create_room', { p_game: game, p_tag: tag || null });
export const joinRoom = (code, tag) => rpc('join_room', { p_code: code, p_tag: tag || null });
export const makeMove = (code, round, seq, move) => rpc('make_move', { p_code: code, p_round: round, p_seq: seq, p_move: move });
export const endRound = (code, round) => rpc('end_round', { p_code: code, p_round: round });
export const rematch = (code) => rpc('rematch', { p_code: code });
export const leaveRoom = (code) => rpc('leave_room', { p_code: code });

/** The room, if this device is one of its players (otherwise null). */
export async function myRoom(code) {
  const { data, error } = await db().from('rooms').select('*').eq('code', code).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function movesOf(code, round) {
  const { data, error } = await db().from('moves').select('seq, player, move').eq('room', code).eq('round', round).order('seq');
  if (error) throw new Error(error.message);
  return data;
}

/**
 * The room's private live channel: row changes for the room and its moves,
 * presence (who is connected) and broadcast messages (Volley).
 * handlers: { room(row), move(row), presence(ids), message(event, payload), status(s) }
 */
export async function openChannel(code, uid, handlers) {
  const sb = db();
  await sb.realtime.setAuth();
  const ch = sb.channel(`room:${code}`, { config: { private: true, presence: { key: uid }, broadcast: { self: false, ack: false } } });
  ch.on('postgres_changes', { event: '*', schema: 'public', table: 'rooms', filter: `code=eq.${code}` }, (p) => { if (p.new && p.new.code) handlers.room?.(p.new); });
  ch.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'moves', filter: `room=eq.${code}` }, (p) => handlers.move?.(p.new));
  ch.on('presence', { event: 'sync' }, () => handlers.presence?.(Object.keys(ch.presenceState())));
  ch.on('broadcast', { event: '*' }, (m) => handlers.message?.(m.event, m.payload));
  await new Promise((resolve, reject) => {
    let done = false;
    ch.subscribe(async (s, err) => {
      handlers.status?.(s, err);
      if (s === 'SUBSCRIBED') {
        await ch.track({ at: Date.now() });
        if (!done) { done = true; resolve(); }
      } else if (!done && (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT')) {
        done = true;
        reject(err || new Error(s));
      }
    });
  });
  return {
    send(event, payload) { ch.send({ type: 'broadcast', event, payload }); },
    close() { sb.removeChannel(ch); },
  };
}
