// Checkers: you (pink, bottom) against the computer on Easy or Hard, or two
// players taking turns on one device. Captures are forced and multi-jumps
// must be finished; men are crowned on the far row.
import './style.css';
import { pixelSVG } from '../../src/pixel.js';
import { startBoard, legalMoves, applyMove, chooseMove, sameMove, PINK, CYAN } from './engine.js';
import { onlineMatch } from '../../src/online/match.js';

const MODES = { easy: 'EASY', hard: 'HARD', two: '2 PLAYERS', online: 'ONLINE' };
const DRAW_PLIES = 80; // 40 moves each with no capture or crowning = draw
const NAME = { [PINK]: 'Pink', [CYAN]: 'Cyan' };
const DISC = ['..xxxx..', '.xxxxxx.', 'xxhxxxxx', 'xhxxxxxx', 'xxxxxxxx', 'xxxxxxxx', '.xsxxsx.', '..ssss..'];
const KING = ['..xxxx..', '.xxxxxx.', 'xkxkkxkx', 'xkkkkkkx', 'xkkkkkkx', 'xxxxxxxx', '.xsxxsx.', '..ssss..'];
const art = (rows, base, shade) => pixelSVG(rows, { x: base, h: '#ffffff', s: shade, k: '#ffd23f' }, { className: 'ck-piece' });
const PIECES = {
  1: art(DISC, '#ff4fd8', '#a3178c'), 2: art(KING, '#ff4fd8', '#a3178c'),
  '-1': art(DISC, '#39f3ff', '#13849a'), '-2': art(KING, '#39f3ff', '#13849a'),
};

export default {
  howTo: [
    'Move diagonally forward one square onto an empty dark square. Jump an enemy piece next to you to capture it.',
    'Captures are forced: if you can jump, you must. After a jump, keep jumping with the same piece while you can.',
    'Reach the far row to crown a king. Kings move and jump backwards too.',
    'Tap a piece, then tap where it goes (for a multi-jump, tap each landing square). Take all enemy pieces or leave them no move to win.',
    'EASY and HARD play the computer (you are pink; who starts swaps each game). 2 PLAYERS shares one device.',
    'ONLINE makes a room: send the link to a friend. Whoever moves first is pink; your pieces are always at the bottom.',
  ],
  mount(stage, api) {
    stage.innerHTML = `
      <div class="toolbar" role="group" aria-label="Mode">
        ${Object.entries(MODES).map(([k, v]) => `<button type="button" class="px-btn" data-mode="${k}">${v}</button>`).join('')}
      </div>
      <div class="ck-board" role="group" aria-label="Checkers board"></div>
      <p class="ck-count"></p>`;
    const boardEl = stage.querySelector('.ck-board');
    const countEl = stage.querySelector('.ck-count');
    const cells = [];
    for (let i = 0; i < 64; i++) {
      const dark = ((i >> 3) + (i & 7)) % 2 === 1;
      const el = document.createElement(dark ? 'button' : 'div');
      el.className = `ck-sq ${dark ? 'dark' : 'light'}`;
      if (dark) { el.type = 'button'; el.dataset.i = i; }
      boardEl.appendChild(el);
      cells[i] = el;
    }

    const blank = () => ({ easy: { w: 0, l: 0, d: 0 }, hard: { w: 0, l: 0, d: 0 }, two: { p: 0, c: 0, d: 0 } });
    let records = api.store.get('records', null);
    if (!records || !records.easy || !records.hard || !records.two) records = blank();
    let mode = MODES[api.store.get('mode', 'easy')] && api.store.get('mode', 'easy') !== 'online' ? api.store.get('mode', 'easy') : 'easy';
    let lastLocal = mode;
    let mySide = PINK;
    let replaying = false;
    let humanFirst = api.store.get('humanFirst', true) !== false;
    let board, turn, moves, sel, partial, over, quiet, lastMove, cpuTimer, cpuDelay = 420;

    const vsCpu = () => mode === 'easy' || mode === 'hard';
    const isOnline = () => mode === 'online';
    const humanTurn = () => (isOnline() ? online.started && turn === mySide : !vsCpu() || turn === PINK);

    function showRecord() {
      if (isOnline()) { const o = online.record(); api.setScore(`W${o.w} L${o.l} D${o.d}`); return; }
      const r = records[mode];
      api.setScore(vsCpu() ? `W${r.w} L${r.l} D${r.d}` : `P:${r.p} C:${r.c} D:${r.d}`);
    }

    function newGame() {
      clearTimeout(cpuTimer);
      api.hideOverlay();
      board = startBoard();
      over = false;
      quiet = 0;
      lastMove = null;
      // vs. the computer you are always pink; who moves first alternates
      turn = vsCpu() ? (humanFirst ? PINK : CYAN) : PINK;
      stage.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
      showRecord();
      startTurn();
    }

    function startTurn() {
      moves = legalMoves(board, turn);
      sel = null;
      partial = [];
      if (!moves.length) { end(-turn, 'no moves'); return; }
      if (quiet >= DRAW_PLIES) { end(0, 'draw rule'); return; }
      render();
      const must = moves[0].caps.length ? ' (must jump)' : '';
      if (isOnline()) api.setStatus(turn === mySide ? `Your move${must}` : "Friend's move");
      else if (vsCpu()) {
        if (turn === CYAN) { api.setStatus('Computer is thinking...'); cpuTurn(); } else api.setStatus(`Your move${must}`);
      } else api.setStatus(`${NAME[turn]}'s move${must}`);
    }

    // moves still possible for the selected piece after the hops tapped so far
    const live = () => moves.filter((m) => m.from === sel && partial.every((s, k) => m.path[k] === s));

    function render() {
      const can = new Set(humanTurn() && !over ? moves.map((m) => m.from) : []);
      const targets = new Set(sel != null ? live().map((m) => m.path[partial.length]) : []);
      const at = sel != null && partial.length ? partial[partial.length - 1] : sel;
      const jumped = new Set(sel != null ? live()[0]?.caps.slice(0, partial.length) : []);
      for (let i = 0; i < 64; i++) {
        const el = cells[i];
        if (!el.dataset.i) continue;
        // while a multi-jump is in progress, show the piece where it has got to
        let v = board[i];
        if (sel != null && partial.length) { if (i === sel) v = 0; if (i === at) v = board[sel]; }
        el.innerHTML = v ? PIECES[v] : '';
        el.classList.toggle('can', can.has(i) && sel == null);
        el.classList.toggle('sel', i === at && sel != null);
        el.classList.toggle('target', targets.has(i));
        el.classList.toggle('jumped', jumped.has(i));
        el.classList.toggle('last', !!lastMove && (lastMove.from === i || lastMove.path.includes(i)));
        const who = v > 0 ? 'pink' : 'cyan';
        const kind = Math.abs(v) === 2 ? 'king' : 'piece';
        el.setAttribute('aria-label', `${'ABCDEFGH'[i & 7]}${8 - (i >> 3)}: ${v ? `${who} ${kind}` : 'empty'}${targets.has(i) ? ', move here' : ''}`);
        el.disabled = over || !humanTurn() || !(can.has(i) || targets.has(i) || i === at);
      }
      const n = (s) => board.filter((v) => Math.sign(v) === s).length;
      countEl.textContent = `PINK ${n(PINK)} · CYAN ${n(CYAN)}`;
    }

    function tap(i) {
      if (over || !humanTurn()) return;
      if (sel != null) {
        const next = live().filter((m) => m.path[partial.length] === i);
        if (next.length) {
          partial.push(i);
          const done = next.find((m) => m.path.length === partial.length);
          if (done) { play(done); return; }
          api.sfx('hit');
          render();
          api.setStatus('Keep jumping!');
          return;
        }
        if (partial.length) { api.sfx('error'); return; } // a jump in progress must be finished
        if (i === sel) { sel = null; api.sfx('click'); render(); return; }
      }
      if (moves.some((m) => m.from === i)) { sel = i; partial = []; api.sfx('click'); render(); return; }
      if (Math.sign(board[i]) === turn) {
        api.sfx('error');
        api.setStatus(moves[0].caps.length ? 'You must jump!' : 'That piece is stuck');
      }
    }

    function play(m, remote = false) {
      if (isOnline() && !remote && !replaying) online.send(`${m.from}-${m.path.join('-')}`);
      const r = applyMove(board, m);
      board = r.board;
      lastMove = m;
      quiet = m.caps.length || r.crowned ? 0 : quiet + 1;
      api.sfx(r.crowned ? 'coin' : m.caps.length ? 'brick' : 'move');
      turn = -turn;
      startTurn();
    }

    function cpuTurn() {
      clearTimeout(cpuTimer);
      render();
      cpuTimer = setTimeout(() => {
        if (over || turn !== CYAN || !vsCpu()) return;
        const m = chooseMove(board, CYAN, mode);
        if (m) play(m);
      }, cpuDelay);
    }

    function end(winner, why) {
      over = true;
      sel = null;
      render();
      if (isOnline()) {
        api.setStatus('');
        const result = winner === 0 ? 'draw' : winner === mySide ? 'win' : 'loss';
        const why2 = why === 'draw rule' ? '40 moves each with no capture' : why === 'no moves' && winner ? `${winner === mySide ? 'Your friend has' : 'You have'} no moves left` : '';
        online.finish(result === 'win' ? 'YOU WIN!' : result === 'loss' ? 'FRIEND WINS' : "IT'S A DRAW", result, why2 ? [why2] : []);
        showRecord();
        return;
      }
      const r = records[mode];
      let title;
      if (winner === 0) { r.d++; title = "IT'S A DRAW"; api.sfx('flip'); }
      else if (vsCpu()) {
        if (winner === PINK) { r.w++; title = 'YOU WIN!'; api.sfx('win'); } else { r.l++; title = 'COMPUTER WINS'; api.sfx('lose'); }
      } else { r[winner === PINK ? 'p' : 'c']++; title = `${NAME[winner].toUpperCase()} WINS!`; api.sfx('win'); }
      api.store.set('records', records);
      if (vsCpu()) { humanFirst = !humanFirst; api.store.set('humanFirst', humanFirst); }
      showRecord();
      api.setStatus('');
      const reason = why === 'draw rule' ? '40 moves each with no capture' : why === 'no moves' && winner ? `${NAME[-winner]} has no moves left` : '';
      setTimeout(() => {
        if (!stage.isConnected || !over) return;
        api.overlay({
          title,
          lines: [reason, vsCpu() ? `${MODES[mode]} record: ${r.w} wins, ${r.l} losses, ${r.d} draws` : `Pink ${r.p} · Cyan ${r.c} · draws ${r.d}`].filter(Boolean),
        });
      }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 50 : 500);
    }

    boardEl.addEventListener('click', (e) => {
      const el = e.target.closest('[data-i]');
      if (el && !el.disabled) tap(Number(el.dataset.i));
    });
    stage.querySelector('.toolbar').addEventListener('click', (e) => {
      const b = e.target.closest('[data-mode]');
      if (!b) return;
      b.blur();
      if (b.dataset.mode === 'online') { goOnline(); return; }
      if (isOnline()) online.leave(true);
      mode = b.dataset.mode;
      lastLocal = mode;
      api.store.set('mode', mode);
      api.sfx('coin');
      newGame();
    });

    // ---- online ----
    function pressed(k) { stage.querySelectorAll('[data-mode]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.mode === k))); }
    function flip() { boardEl.classList.toggle('flip', isOnline() && mySide === CYAN); }
    const online = onlineMatch(api, {
      game: 'checkers',
      onStart({ meFirst, moves: list }) {
        clearTimeout(cpuTimer);
        mode = 'online';
        mySide = meFirst ? PINK : CYAN;
        pressed('online');
        flip();
        board = startBoard();
        over = false;
        quiet = 0;
        lastMove = null;
        turn = PINK;
        showRecord();
        replaying = true;
        moves = legalMoves(board, turn);
        for (const m of list) {
          const parts = m.move.split('-').map(Number);
          const mv = moves.find((x) => sameMove(x, { from: parts[0], path: parts.slice(1) }));
          if (!mv) break;
          play(mv, true);
          if (over) break;
        }
        replaying = false;
        if (!over) startTurn();
      },
      onMove(move) {
        if (!/^\d{1,2}(-\d{1,2}){1,12}$/.test(move) || over || turn === mySide) return false;
        const parts = move.split('-').map(Number);
        const mv = moves.find((x) => sameMove(x, { from: parts[0], path: parts.slice(1) }));
        if (!mv) return false; // not legal by our own rules
        play(mv, true);
        return true;
      },
      onExit() { mode = lastLocal; flip(); newGame(); },
    });
    function goOnline() {
      clearTimeout(cpuTimer);
      mode = 'online';
      pressed('online');
      board = startBoard();
      moves = [];
      sel = null;
      partial = [];
      over = true;
      render();
      showRecord();
      api.setStatus('');
      online.open();
    }

    if (api.room) { mode = 'online'; pressed('online'); board = startBoard(); moves = []; sel = null; partial = []; over = true; render(); online.join(api.room); } else newGame();
    return {
      restart() { if (isOnline()) return; newGame(); },
      destroy() { clearTimeout(cpuTimer); over = true; },
      debug: {
        get board() { return board.slice(); }, get turn() { return turn; }, get over() { return over; },
        get moves() { return moves; }, get mode() { return mode; }, get records() { return records; },
        get quiet() { return quiet; },
        newGame, tap, setDelay(ms) { cpuDelay = ms; },
        /** Load a position: 64 values, and whose turn it is. */
        setBoard(b, t = PINK) { clearTimeout(cpuTimer); board = b.slice(); turn = t; over = false; quiet = 0; lastMove = null; api.hideOverlay(); startTurn(); },
        playFirst() { if (moves.length) play(moves[0]); },
        online, get mySide() { return mySide; },
        setQuiet(n) { quiet = n; },
      },
    };
  },
};
