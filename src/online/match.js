// Online 2-player rooms, shared by every game that plays online.
//
//   const online = onlineMatch(api, {
//     game: 'checkers',                 // the id in games.js
//     onStart({ round, meFirst, amHost, me, friend, moves }),
//                                       // a round begins (or is rebuilt after a
//                                       // refresh / reconnect): reset the board,
//                                       // then replay `moves` ({ move, mine }) in order
//     onMove(move) -> boolean,          // the friend's move: check it with the game's
//                                       // own rules, apply it, return false if illegal
//     onExit(),                         // back to playing on this device
//     onMessage(event, payload),        // optional: live messages (Volley)
//     onPeer(here),                     // optional: friend connected / disconnected
//   });
//   online.open()          ONLINE button: make a room and show the share link
//   online.join(code)      opened from a room link (#/play/<game>/<CODE>)
//   online.send(move)      after a local move
//   online.finish(title, result, lines)   the round is over ('win' | 'loss' | 'draw')
//   online.broadcast(event, payload)       live message to the friend (Volley)
//   online.leave()         leave the room (friend sees "left")
//
// Rooms are link-only, there is no chat, and players are "You" and "Friend" or
// optional 3-letter initials. The database checks membership, turn order and
// move shape; each device also checks every move with the game's rules.
import { escapeHTML, dots } from '../pixel.js';
import './online.css';

const CODE_RE = /^[A-HJ-NP-Z2-9]{8}$/;
let netModule = null;
const net = () => (netModule ||= import('./net.js'));

export const isRoomCode = (c) => CODE_RE.test(c || '');
export function roomLink(game, code) {
  return `${location.href.split('#')[0]}#/play/${game}/${code}`;
}
function setUrl(game, code) {
  // only while this game's page is still the one showing: when leaving for
  // another page the router has already moved the address on
  if (!location.hash.startsWith(`#/play/${game}`)) return;
  const url = `${location.href.split('#')[0]}#/play/${game}${code ? `/${code}` : ''}`;
  try { history.replaceState(null, '', url); } catch { /* sandboxed: fine */ }
}
const prettyCode = (c) => `${c.slice(0, 4)}-${c.slice(4)}`;

export function onlineMatch(api, opts) {
  const game = opts.game;
  let n = null;           // net module
  let uid = null;
  let code = null;
  let room = null;
  let round = 0;
  let seq = 0;            // moves in this round that we know about
  // room writes go out one at a time, in order: a winning move must reach the
  // database before the 'round over' that follows it
  let queue = Promise.resolve();
  const inOrder = (fn) => (queue = queue.then(fn, fn));
  let channel = null;
  let active = false;     // in a room
  let started = false;    // a round is being played
  let peerHere = false;
  let peerSeen = false;
  let leftTimer = null;
  let busy = false;
  let endShown = false;
  let gone = false;

  const bar = document.createElement('div');
  bar.className = 'on-bar';
  bar.hidden = true;
  api.stage.prepend(bar);

  const tagOf = (host) => (host ? room?.host_tag : room?.guest_tag);
  const myName = () => tagOf(room?.host === uid) || 'YOU';
  const friendName = () => tagOf(room?.host !== uid) || 'FRIEND';

  function drawBar() {
    if (!active || !code) { bar.hidden = true; return; }
    bar.hidden = false;
    const friend = room?.guest ? friendName() : null;
    bar.innerHTML = `<span class="on-tag">ONLINE</span>
      <span>ROOM ${prettyCode(code)}</span>
      <span>${escapeHTML(myName())} vs ${friend ? escapeHTML(friend) : '...'}</span>
      <span class="on-dot ${friend ? (peerHere ? 'here' : 'away') : ''}">${friend ? (peerHere ? 'CONNECTED' : 'AWAY') : 'WAITING'}</span>`;
  }

  function bump(result) {
    const r = api.store.get('online', null) || { w: 0, l: 0, d: 0 };
    r[result === 'win' ? 'w' : result === 'loss' ? 'l' : 'd']++;
    api.store.set('online', r);
    return r;
  }
  const onlineRecord = () => api.store.get('online', null) || { w: 0, l: 0, d: 0 };

  // ---------- screens ----------
  function screen(title, lines, buttons, extra = '') {
    const box = api.overlay({
      title,
      lines,
      button: null,
      extra: `${extra}<div class="on-btns">${buttons.map((b, i) => `<button type="button" class="px-btn ${i === 0 ? 'px-btn-big' : ''}" data-on="${i}">${escapeHTML(b.label)}</button>`).join('')}</div>`,
    });
    box.querySelectorAll('[data-on]').forEach((el) => {
      el.addEventListener('click', () => buttons[Number(el.dataset.on)].run(el));
    });
    (box.querySelector('input') || box.querySelector('[data-on]'))?.focus({ preventScroll: true });
    return box;
  }
  const tagInput = () => `<label class="on-tagin">INITIALS (OPTIONAL)
      <input type="text" maxlength="3" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC" inputmode="text" /></label>`;
  function readTag(box) {
    const v = (box.querySelector('input')?.value || '').toUpperCase().replace(/[^A-Z]/g, '');
    if (v && v.length !== 3) throw new Error('Initials are 3 letters, or leave it empty');
    return v || null;
  }
  const friendly = (e) => {
    const m = String(e?.message || e);
    if (/pick other initials/.test(m)) return 'Please pick other initials.';
    if (/room is full/.test(m)) return 'That room already has two players.';
    if (/room not found/.test(m)) return 'That room is gone (rooms close after a day without moves).';
    if (/too many rooms/.test(m)) return 'Too many rooms made just now. Try again later.';
    if (/Initials/.test(m)) return m;
    if (/rate limit|too many requests|429/i.test(m) || e?.status === 429) return 'Lots of new players on this network just now. Try again in an hour.';
    return 'Online play is offline right now.';
  };

  function offline(msg = 'Online play is offline right now.') {
    active = false;
    drawBar();
    setUrl(game, null);
    screen('OFFLINE', [msg, 'Try again in a bit, or play on this device.'], [
      { label: 'PLAY ON THIS DEVICE', run: () => exit() },
    ]);
    api.sfx('error');
  }

  async function ready() {
    n = await net();
    if (!n.configured() || !(await n.reachable())) return false;
    uid = await n.me();
    return true;
  }

  async function open() {
    if (busy) return;
    if (active) await leave(true);
    screen('PLAY ONLINE', ['Make a room, then send the link to a friend.', 'No chat, no accounts.'], [
      {
        label: 'MAKE A ROOM',
        run: async (el) => {
          const box = el.closest('.overlay-box');
          let tag;
          try { tag = readTag(box); } catch (e) { hint(box, e.message); return; }
          el.disabled = true;
          hint(box, `Connecting ${dots()}`, true);
          try {
            if (!(await ready())) { offline(); return; }
            code = await n.createRoom(game, tag);
            setUrl(game, code);
            await connect();
          } catch (e) {
            console.info('online:', e);
            if (/initials|too many/i.test(e.message)) { hint(box, friendly(e)); el.disabled = false; } else offline(friendly(e));
          }
        },
      },
      { label: 'CANCEL', run: () => exit() },
    ], tagInput());
  }

  function hint(box, text, html = false) {
    let p = box.querySelector('.on-hint');
    if (!p) { p = document.createElement('p'); p.className = 'on-hint'; box.querySelector('.on-btns').before(p); }
    if (html) p.innerHTML = text; else p.textContent = text;
  }

  async function join(c) {
    code = String(c).toUpperCase();
    api.overlay({ title: 'CONNECTING', lines: ['Finding the room...'], button: null, extra: `<p class="overlay-line">${dots()}</p>` });
    try {
      if (!(await ready())) { offline(); return; }
      const mine = await n.myRoom(code);
      if (mine) { await connect(); return; } // already in it: reconnect
    } catch (e) {
      offline(friendly(e));
      return;
    }
    screen('JOIN ROOM', ['Your friend invited you to play.', `Room ${prettyCode(code)}`], [
      {
        label: 'JOIN',
        run: async (el) => {
          const box = el.closest('.overlay-box');
          let tag;
          try { tag = readTag(box); } catch (e) { hint(box, e.message); return; }
          el.disabled = true;
          try {
            await n.joinRoom(code, tag);
            await connect();
          } catch (e) {
            if (/initials/i.test(e.message)) { hint(box, friendly(e)); el.disabled = false; return; }
            setUrl(game, null);
            screen('CAN’T JOIN', [friendly(e)], [{ label: 'PLAY ON THIS DEVICE', run: () => exit() }]);
          }
        },
      },
      { label: 'NO THANKS', run: () => exit() },
    ], tagInput());
  }

  async function connect() {
    active = true;
    gone = false;
    channel?.close();
    channel = await n.openChannel(code, uid, {
      room: (r) => applyRoom(r),
      move: (m) => onMoveRow(m),
      presence: (ids) => onPresence(ids),
      message: (ev, p) => opts.onMessage?.(ev, p),
      status: (s) => {
        if (s === 'SUBSCRIBED' && started) resync(); // came back after a drop
        if ((s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') && active) bar.classList.add('lost');
        else bar.classList.remove('lost');
      },
    });
    const r = await n.myRoom(code);
    if (!r) { offline('That room is gone.'); return; }
    round = 0;
    await applyRoom(r);
  }

  async function applyRoom(r) {
    if (!active || r.code !== code) return;
    const prev = room;
    room = r;
    drawBar();
    if (r.status === 'closed') {
      if (gone) return;
      gone = true;
      started = false;
      // (our own leave() stops listening first, so this is always the friend)
      channel?.close();
      channel = null;
      api.sfx('lose');
      screen('FRIEND LEFT', [`${friendName()} left the room.`], [
        { label: 'NEW ROOM', run: () => { active = false; open(); } },
        { label: 'PLAY ON THIS DEVICE', run: () => exit() },
      ]);
      return;
    }
    if (r.status === 'waiting') {
      if (r.host === uid) waiting();
      return;
    }
    if (r.round !== round) { await startRound(); return; }
    // same round: rematch requests
    if (r.status === 'over' && endShown) {
      const friendAsked = r.host === uid ? r.rematch_guest : r.rematch_host;
      const meAsked = r.host === uid ? r.rematch_host : r.rematch_guest;
      const p = document.querySelector('.overlay .on-rematch');
      if (p) p.textContent = meAsked ? `Waiting for ${friendName()}...` : friendAsked ? `${friendName()} wants a rematch!` : '';
    }
    if (!prev?.guest && r.guest) api.sfx('coin');
  }

  function waiting() {
    const link = roomLink(game, code);
    const box = screen('ROOM READY', ['Send this link to your friend:'], [
      { label: 'COPY LINK', run: (el) => copy(link, el) },
      { label: 'CANCEL', run: () => leave() },
    ], `<input class="on-link" type="text" readonly value="${escapeHTML(link)}" aria-label="Room link" />
        <p class="overlay-line on-wait">Waiting for your friend ${dots()}</p>`);
    const input = box.querySelector('.on-link');
    input.addEventListener('focus', () => input.select());
    if (navigator.share) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'px-btn';
      b.textContent = 'SHARE';
      b.addEventListener('click', () => navigator.share({ title: 'em.million.', text: 'Play me online!', url: link }).catch(() => {}));
      box.querySelector('.on-btns').prepend(b);
    }
  }

  async function copy(text, el) {
    try { await navigator.clipboard.writeText(text); el.textContent = 'COPIED!'; } catch {
      const i = document.querySelector('.on-link');
      i?.select();
      el.textContent = 'PRESS CTRL+C';
    }
    api.sfx('coin');
  }

  async function startRound() {
    const r = room;
    round = r.round;
    let moves;
    try { moves = await n.movesOf(code, round); } catch { bar.classList.add('lost'); return; }
    if (round !== r.round) return;
    seq = moves.length;
    started = true;
    endShown = false;
    api.hideOverlay();
    const amHost = r.host === uid;
    opts.onStart({
      round,
      amHost,
      meFirst: r.host_first === amHost,
      me: myName(),
      friend: friendName(),
      moves: moves.map((m) => ({ move: m.move, mine: m.player === uid })),
      over: r.status === 'over',
    });
  }

  let resyncing = false;
  async function resync() {
    if (resyncing || !active) return;
    resyncing = true;
    try {
      const r = await n.myRoom(code);
      if (r) { room = r; round = 0; await applyRoom(r); }
    } finally { resyncing = false; }
  }

  function onMoveRow(m) {
    if (!started || m.round !== round) return;
    if (m.seq < seq) return;                 // ours, or already applied
    if (m.seq > seq) { resync(); return; }   // missed one: rebuild from the database
    seq++;
    if (m.player === uid) return;
    const ok = opts.onMove(m.move);
    if (ok === false) {
      api.setStatus('Bad move received');
      n.endRound(code, round).catch(() => {});
      screen('GAME STOPPED', ['A move came in that breaks the rules,', 'so this game was stopped.'], [
        { label: 'REMATCH', run: () => askRematch() },
        { label: 'PLAY ON THIS DEVICE', run: () => leave() },
      ]);
    }
  }

  function onPresence(ids) {
    const here = ids.some((id) => id !== uid);
    if (here) peerSeen = true;
    if (here === peerHere) { drawBar(); return; }
    peerHere = here;
    drawBar();
    opts.onPeer?.(here);
    clearTimeout(leftTimer);
    if (!here && peerSeen && started) {
      // give a refreshing friend a moment before calling it
      leftTimer = setTimeout(() => {
        if (peerHere || !active || gone) return;
        screen('FRIEND LEFT?', [`${friendName()} lost connection.`, 'They can come back with the same link.'], [
          { label: 'KEEP WAITING', run: () => api.hideOverlay() },
          { label: 'PLAY ON THIS DEVICE', run: () => leave() },
        ]);
      }, 12000);
    } else if (here) {
      const t = document.querySelector('.overlay-title')?.textContent;
      if (t === 'FRIEND LEFT?') api.hideOverlay();
    }
  }

  async function send(move) {
    if (!active || !started) return;
    const s = seq++;
    const r = round;
    try {
      await inOrder(() => n.makeMove(code, r, s, move));
    } catch (e) {
      // rejected or lost: rebuild from what the database has
      console.warn('move not saved:', e.message);
      resync();
    }
  }

  function broadcast(event, payload) { channel?.send(event, payload); }

  function finish(title, result, lines = []) {
    if (!active || endShown) return;
    endShown = true;
    const r = bump(result);
    const r0 = round;
    inOrder(() => n.endRound(code, r0)).catch(() => {});
    api.sfx(result === 'win' ? 'win' : result === 'loss' ? 'lose' : 'flip');
    setTimeout(() => {
      if (!active || gone || !endShown) return;
      screen(title, [...lines, `Online record: ${r.w} won, ${r.l} lost, ${r.d} drawn`], [
        { label: 'REMATCH', run: (el) => { el.disabled = true; askRematch(); } },
        { label: 'LEAVE ROOM', run: () => leave() },
      ], '<p class="overlay-line on-rematch"></p>');
      applyRoom(room);
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 50 : 600);
  }

  async function askRematch() {
    try {
      const r = await inOrder(() => n.rematch(code));
      const p = document.querySelector('.overlay .on-rematch');
      if (p && r.round === round) p.textContent = `Waiting for ${friendName()}...`;
      await applyRoom(r);
    } catch (e) {
      offline(friendly(e));
    }
  }

  async function leave(quiet = false) {
    const c = code;
    active = false;
    started = false;
    clearTimeout(leftTimer);
    channel?.close();
    channel = null;
    drawBar();
    setUrl(game, null);
    if (c && n) n.leaveRoom(c).catch(() => {});
    code = null;
    room = null;
    if (!quiet) exit();
  }

  function exit() {
    active = false;
    started = false;
    drawBar();
    setUrl(game, null);
    api.hideOverlay();
    opts.onExit?.();
  }

  // leaving the page (back to the portal) leaves the room; a refresh doesn't
  // run this, so the room survives it and the link reconnects
  api.onCleanup(() => { if (active) leave(true); });

  return {
    open, join, send, finish, broadcast, leave,
    get active() { return active; },
    get started() { return started; },
    get code() { return code; },
    get amHost() { return room?.host === uid; },
    get peerHere() { return peerHere; },
    get round() { return round; },
    get seq() { return seq; },
    record: onlineRecord,
  };
}
