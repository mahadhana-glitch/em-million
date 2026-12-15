// Checks the online-play rules on the real Supabase project, as players would
// meet them: two players in a room, and a third person who is not in it.
//
//   npm run check:online
//
// Uses only the public values from .env (project URL + publishable key). Each
// test player's anonymous session is saved in node_modules/.cache so reruns
// don't use up new sign-ins (Supabase allows 30 an hour per network).
import { createClient } from '@supabase/supabase-js';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const env = Object.fromEntries(
  readFileSync(new URL('../.env', import.meta.url), 'utf8')
    .split('\n')
    .filter((l) => /^\w+=/.test(l))
    .map((l) => l.split(/=(.*)/s).slice(0, 2)),
);
const URL_ = env.VITE_SUPABASE_URL;
const KEY = env.VITE_SUPABASE_KEY;
if (!URL_ || !KEY) { console.error('No VITE_SUPABASE_URL / VITE_SUPABASE_KEY in .env'); process.exit(1); }

const cacheDir = new URL('../node_modules/.cache/check-online/', import.meta.url);
mkdirSync(cacheDir, { recursive: true });
function fileStorage(name) {
  const f = new URL(`${name}.json`, cacheDir);
  let data = {};
  try { data = JSON.parse(readFileSync(f, 'utf8')); } catch { /* first run */ }
  const save = () => writeFileSync(f, JSON.stringify(data), { mode: 0o600 });
  return {
    getItem: (k) => data[k] ?? null,
    setItem: (k, v) => { data[k] = v; save(); },
    removeItem: (k) => { delete data[k]; save(); },
  };
}

async function player(name) {
  const sb = createClient(URL_, KEY, { auth: { storage: fileStorage(name), persistSession: true, autoRefreshToken: false } });
  const { data } = await sb.auth.getSession();
  let uid = data.session?.user?.id;
  if (!uid) {
    const { data: d, error } = await sb.auth.signInAnonymously();
    if (error) throw new Error(`${name} sign-in: ${error.message}`);
    uid = d.user.id;
  }
  return { sb, uid, name };
}

let pass = 0, fail = 0;
function check(label, ok, extra = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${extra ? `  — ${extra}` : ''}`);
  ok ? pass++ : fail++;
}
const rpc = async (p, fn, args) => { const { data, error } = await p.sb.rpc(fn, args); return { data, error: error?.message || null }; };

const [A, B, C] = await Promise.all([player('alice'), player('bob'), player('eve')]);
const anon = createClient(URL_, KEY, { auth: { persistSession: false } });

// A makes a room, B joins it
const made = await rpc(A, 'create_room', { p_game: 'tic-tac-toe', p_tag: null });
const code = made.data;
check('player A can make a room', !!code && /^[A-HJ-NP-Z2-9]{8}$/.test(code), made.error || code);
const joined = await rpc(B, 'join_room', { p_code: code, p_tag: null });
check('player B can join it', !joined.error && joined.data?.guest === B.uid, joined.error || '');
const round = joined.data?.round ?? 1;
const first = joined.data?.host_first === false ? B : A;

// the room's own players
const seeA = await A.sb.from('rooms').select('code').eq('code', code);
check('players can read their own room', seeA.data?.length === 1, seeA.error?.message || '');
const mv = await rpc(first, 'make_move', { p_code: code, p_round: round, p_seq: 0, p_move: '4' });
check('the player whose turn it is can move', !mv.error, mv.error || '');
const twice = await rpc(first, 'make_move', { p_code: code, p_round: round, p_seq: 1, p_move: '0' });
check('…but not twice in a row', !!twice.error, twice.error || 'accepted!');
const bad = await rpc(first === A ? B : A, 'make_move', { p_code: code, p_round: round, p_seq: 1, p_move: '9' });
check('a badly formed move is refused', !!bad.error, bad.error || 'accepted!');

// the outsider (signed in, not in the room)
const cRoom = await C.sb.from('rooms').select('*').eq('code', code);
check('outsider cannot read the room', !cRoom.error && cRoom.data.length === 0, cRoom.error?.message || `${cRoom.data?.length} rows`);
const cAll = await C.sb.from('rooms').select('code');
check('outsider cannot list other rooms', !cAll.error && cAll.data.every((r) => r.code !== code), `${cAll.data?.length ?? '?'} visible`);
const cMoves = await C.sb.from('moves').select('*').eq('room', code);
check('outsider cannot read the moves', !cMoves.error && cMoves.data.length === 0, cMoves.error?.message || `${cMoves.data?.length} rows`);
const cMove = await rpc(C, 'make_move', { p_code: code, p_round: round, p_seq: 1, p_move: '0' });
check('outsider cannot make a move', !!cMove.error, cMove.error || 'accepted!');
const cJoin = await rpc(C, 'join_room', { p_code: code, p_tag: null });
check('outsider cannot join a full room', !!cJoin.error, cJoin.error || 'joined!');
const cEnd = await rpc(C, 'end_round', { p_code: code, p_round: round });
const cRe = await rpc(C, 'rematch', { p_code: code });
check('outsider cannot end the round or ask for a rematch', !!cEnd.error && !!cRe.error, `${cEnd.error} / ${cRe.error}`);
const cIns = await C.sb.from('moves').insert({ room: code, round, seq: 1, player: C.uid, move: '0' });
check('outsider cannot write moves directly', !!cIns.error, cIns.error?.message || 'inserted!');
const cUpd = await C.sb.from('rooms').update({ guest: C.uid }).eq('code', code).select();
check('outsider cannot change the room', !!cUpd.error || cUpd.data.length === 0, cUpd.error?.message || `${cUpd.data.length} changed`);
const aUpd = await A.sb.from('rooms').update({ round: 99 }).eq('code', code).select();
check('even players cannot write the room directly', !!aUpd.error || aUpd.data.length === 0, aUpd.error?.message || `${aUpd.data.length} changed`);
const cClean = await rpc(C, 'cleanup', {});
check('nobody but the database can run the cleanup', !!cClean.error, cClean.error || 'ran!');

// not signed in at all
const nRoom = await anon.from('rooms').select('code');
check('signed-out visitor sees no rooms', !!nRoom.error || nRoom.data.length === 0, nRoom.error?.message || `${nRoom.data.length} rows`);
const nMake = await anon.rpc('create_room', { p_game: 'chess', p_tag: null });
check('signed-out visitor cannot make rooms', !!nMake.error, nMake.error?.message || 'made!');
const nPing = await anon.rpc('ping');
check('signed-out visitor can only ping', nPing.data === 'ok', nPing.error?.message || '');

// the live channel: players get in, the outsider is refused
async function listen(p) {
  await p.sb.realtime.setAuth();
  return new Promise((resolve) => {
    const ch = p.sb.channel(`room:${code}`, { config: { private: true } });
    const t = setTimeout(() => { resolve({ ch, status: 'TIMEOUT' }); }, 10000);
    ch.subscribe((status, err) => {
      if (status === 'SUBSCRIBED' || status === 'CHANNEL_ERROR') { clearTimeout(t); resolve({ ch, status, err: err?.message }); }
    });
  });
}
const chA = await listen(A);
check('player joins the room channel', chA.status === 'SUBSCRIBED', chA.status);
const chC = await listen(C);
check('outsider is refused the room channel', chC.status !== 'SUBSCRIBED', `${chC.status} ${chC.err || ''}`);
for (const x of [chA, chC]) await x.ch.unsubscribe().catch(() => {});

// tidy up: both leave, which closes the room
await rpc(A, 'leave_room', { p_code: code });
await rpc(B, 'leave_room', { p_code: code });
const gone = await A.sb.from('rooms').select('status').eq('code', code);
check('leaving closes the room (the hourly cleanup then deletes it)', gone.data?.[0]?.status === 'closed', gone.error?.message || gone.data?.[0]?.status);


// ---------- daily word games: answer counts ----------
// A brand-new browser each run (one fresh anonymous sign-in), answering only
// the test-only prompts, so real counts are never touched.
{
  const D = await (async () => {
    const sb = createClient(URL_, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await sb.auth.signInAnonymously();
    if (error) throw new Error(`fresh sign-in: ${error.message}`);
    return { sb, uid: data.user.id };
  })();
  const today = Math.round((new Date(new Date().toISOString().slice(0, 10)) - new Date('2026-01-01')) / 86400000);
  const counts = async (who, ids, kind) => {
    const { data, error } = await who.rpc('crowd_counts', { p_prompts: ids, p_kind: kind });
    if (error) return { error: error.message };
    const by = {};
    for (const r of data) by[`${r.prompt}:${r.answer}`] = Number(r.n);
    return { by };
  };
  const before = await counts(anon, ['test-01'], 'common');
  check('anyone can read answer totals', !before.error, before.error || '');
  const ins = await D.sb.from('crowd_answers').insert([{ day: today, prompt: 'test-01', kind: 'common', answer: 'alpha' }]);
  check('a visitor can add an answer on the list', !ins.error, ins.error?.message || '');
  const after = await counts(anon, ['test-01'], 'common');
  check('the totals go up by one', (after.by['test-01:alpha'] || 0) === (before.by['test-01:alpha'] || 0) + 1 && (after.by['test-01:*'] || 0) === (before.by['test-01:*'] || 0) + 1,
    `${before.by['test-01:alpha'] || 0} -> ${after.by['test-01:alpha'] || 0}`);
  const again = await D.sb.from('crowd_answers').insert([{ day: today, prompt: 'test-01', kind: 'common', answer: 'bravo' }]);
  check('only one answer set per prompt per day', again.error?.code === '23505', again.error?.message || 'accepted twice!');
  const quiet = await D.sb.rpc('crowd_submit', { p_rows: [{ day: today, prompt: 'test-01', kind: 'common', answer: 'bravo' }] });
  check('the site\'s send skips a repeat quietly (0 stored, no error)', !quiet.error && quiet.data === 0, quiet.error?.message || String(quiet.data));
  const anonSend = await anon.rpc('crowd_submit', { p_rows: [{ day: today, prompt: 'test-04', kind: 'common', answer: 'alpha' }] });
  check('signed-out visitors cannot use the send function', !!anonSend.error, anonSend.error?.message || 'sent!');
  const sendOff = await D.sb.rpc('crowd_submit', { p_rows: [{ day: today, prompt: 'test-04', kind: 'common', answer: 'free text' }] });
  check('the send function refuses answers not on the list', sendOff.error?.code === '23503', sendOff.error?.message || 'sent!');
  const other = await D.sb.from('crowd_answers').insert([{ day: today, prompt: 'test-01', kind: 'rare', answer: 'zulu' }]);
  check('…but the rare answer of Split Mind is its own set', !other.error, other.error?.message || '');
  const free = await D.sb.from('crowd_answers').insert([{ day: today, prompt: 'test-02', kind: 'common', answer: 'hello world' }]);
  check('free text that is not on the list is refused', !!free.error, free.error?.message || 'stored!');
  const wrongPrompt = await D.sb.from('crowd_answers').insert([{ day: today, prompt: 'nope', kind: 'common', answer: 'alpha' }]);
  check('answers to unknown prompts are refused', !!wrongPrompt.error, wrongPrompt.error?.message || 'stored!');
  const oldDay = await D.sb.from('crowd_answers').insert([{ day: today - 30, prompt: 'test-02', kind: 'common', answer: 'alpha' }]);
  check('answers for old days are refused', !!oldDay.error, oldDay.error?.message || 'stored!');
  const spoof = await D.sb.from('crowd_answers').insert([{ day: today, prompt: 'test-03', kind: 'common', answer: 'alpha', player: A.uid }]);
  check('nobody can answer as someone else', !!spoof.error, spoof.error?.message || 'stored!');
  const read = await D.sb.from('crowd_answers').select('*');
  check('nobody can read individual answers', !!read.error || read.data.length === 0, read.error?.message || `${read.data.length} rows!`);
  const readList = await anon.from('crowd_prompts').select('*').limit(1);
  check('the answer list table is not open either', !!readList.error || readList.data.length === 0, readList.error?.message || 'readable');
  const upd = await D.sb.from('crowd_answers').update({ answer: 'bravo' }).eq('prompt', 'test-01').select();
  const del = await D.sb.from('crowd_answers').delete().eq('prompt', 'test-01').select();
  check('nobody can change or delete answers', (!!upd.error || !upd.data?.length) && (!!del.error || !del.data?.length), `${upd.error?.message} / ${del.error?.message}`);
  const noAuth = await anon.from('crowd_answers').insert([{ day: today, prompt: 'test-04', kind: 'common', answer: 'alpha' }]);
  check('signed-out visitors cannot add answers', !!noAuth.error, noAuth.error?.message || 'stored!');
  // rate limit: 60 an hour. 2 stored so far (alpha, zulu); one big insert of 70 more must fail as a whole
  const many = [];
  for (let d = today - 1; d <= today + 1 && many.length < 70; d++) {
    for (let i = 5; i <= 22 && many.length < 70; i++) {
      for (const kind of ['common', 'rare']) if (many.length < 70) many.push({ day: d, prompt: `test-${String(i).padStart(2, '0')}`, kind, answer: 'alpha' });
    }
  }
  const flood = await D.sb.from('crowd_answers').insert(many);
  check('one big insert cannot get past the hourly limit', /too many/.test(flood.error?.message || ''), flood.error?.message || 'accepted!');
  const fill = await D.sb.from('crowd_answers').insert(many.slice(0, 58));
  const over = await D.sb.from('crowd_answers').insert([many[60]]);
  check('the 61st answer in an hour is refused', !fill.error && /too many/.test(over.error?.message || ''), `${fill.error?.message || 'filled to 60'} / ${over.error?.message || 'accepted!'}`);
  D.sb.realtime.disconnect();
}

for (const p of [A, B, C]) p.sb.realtime.disconnect();
anon.realtime.disconnect();
console.log(`\n${pass}/${pass + fail} checks passed`);
process.exit(fail ? 1 : 0);
