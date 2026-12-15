// Tic-Tac-Toe vs. the computer (Easy makes mistakes, Hard never loses) or
// two players sharing one device.
import './style.css';
import { pixelSVG } from '../../src/pixel.js';
import { onlineMatch } from '../../src/online/match.js';

const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const MODES = { easy: 'EASY', hard: 'HARD', two: '2 PLAYERS', online: 'ONLINE' };
const MARK = {
  X: pixelSVG(['x....x', '.x..x.', '..xx..', '..xx..', '.x..x.', 'x....x'], { x: 'var(--pink)' }, { className: 'tt-mark' }),
  O: pixelSVG(['.oooo.', 'o....o', 'o....o', 'o....o', 'o....o', '.oooo.'], { o: 'var(--cyan)' }, { className: 'tt-mark' }),
};

export function winner(b) {
  for (const l of LINES) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return { who: b[l[0]], line: l };
  return b.every(Boolean) ? { who: 'draw', line: [] } : null;
}

/** Perfect play: +10 - depth for a win, so it wins fast and loses slow. */
function minimax(b, me, turn, depth) {
  const w = winner(b);
  if (w) return w.who === 'draw' ? 0 : w.who === me ? 10 - depth : depth - 10;
  const scores = [];
  for (let i = 0; i < 9; i++) {
    if (b[i]) continue;
    b[i] = turn;
    scores.push(minimax(b, me, turn === 'X' ? 'O' : 'X', depth + 1));
    b[i] = null;
  }
  return turn === me ? Math.max(...scores) : Math.min(...scores);
}

export function bestMoves(b, me) {
  let best = -Infinity;
  let moves = [];
  for (let i = 0; i < 9; i++) {
    if (b[i]) continue;
    b[i] = me;
    const s = minimax(b, me, me === 'X' ? 'O' : 'X', 1);
    b[i] = null;
    if (s > best) { best = s; moves = [i]; } else if (s === best) moves.push(i);
  }
  return moves;
}

export default {
  howTo: [
    'Get three in a row (across, down or diagonally) before the other side does.',
    'EASY: the computer makes mistakes. HARD: it never loses. 2 PLAYERS: take turns on one device.',
    'Click or tap a square, or press 1-9 (1 is top left). Who goes first swaps every game.',
    'Your win / loss / draw record vs. the computer is saved for each level.',
    'ONLINE makes a room: send the link to a friend and play on two devices. Who goes first swaps each rematch.',
  ],
  mount(stage, api) {
    stage.innerHTML = `
      <div class="toolbar" role="group" aria-label="Mode">
        ${Object.entries(MODES).map(([k, v]) => `<button type="button" class="px-btn" data-mode="${k}">${v}</button>`).join('')}
      </div>
      <div class="tt-board" role="group" aria-label="Board">
        ${Array.from({ length: 9 }, (_, i) => `<button type="button" class="tt-cell" data-i="${i}"></button>`).join('')}
      </div>`;
    const cells = [...stage.querySelectorAll('.tt-cell')];
    const blank = () => ({ easy: { w: 0, l: 0, d: 0 }, hard: { w: 0, l: 0, d: 0 }, two: { x: 0, o: 0, d: 0 } });
    let records = api.store.get('records', null);
    if (!records || typeof records !== 'object' || !records.easy || !records.hard || !records.two) records = blank();
    let mode = MODES[api.store.get('mode', 'hard')] && api.store.get('mode', 'hard') !== 'online' ? api.store.get('mode', 'hard') : 'hard';
    let lastLocal = mode;
    let mine = 'X'; // online: which mark is mine
    let humanFirst = api.store.get('humanFirst', true) !== false;
    let board, turn, over, cpuTimer, cpuDelay = 380;

    const vsCpu = () => mode === 'easy' || mode === 'hard';
    const isOnline = () => mode === 'online';
    function showRecord() {
      if (isOnline()) { const o = online.record(); api.setScore(`W${o.w} L${o.l} D${o.d}`); return; }
      const r = records[mode];
      api.setScore(vsCpu() ? `W${r.w} L${r.l} D${r.d}` : `X:${r.x} O:${r.o} D:${r.d}`);
    }

    function newGame() {
      clearTimeout(cpuTimer);
      api.hideOverlay();
      board = Array(9).fill(null);
      over = false;
      // X always moves first; vs. the computer, you are X when it's your turn to start
      turn = 'X';
      stage.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
      showRecord();
      render();
      if (vsCpu()) {
        api.setStatus(humanFirst ? 'You are X. Your move!' : 'You are O. The computer starts.');
        if (!humanFirst) cpuTurn();
      } else {
        api.setStatus("X's turn");
      }
    }

    const human = () => (humanFirst ? 'X' : 'O');
    const cpu = () => (humanFirst ? 'O' : 'X');

    function render(line = []) {
      cells.forEach((c, i) => {
        c.innerHTML = board[i] ? MARK[board[i]] : '';
        c.classList.toggle('win', line.includes(i));
        c.disabled = over || !!board[i] || (vsCpu() && turn !== human()) || (isOnline() && (!online.started || turn !== mine));
        c.setAttribute('aria-label', `Square ${i + 1}: ${board[i] || 'empty'}`);
      });
    }

    function play(i, remote = false) {
      if (over || board[i]) return false;
      if (isOnline() && !remote && !replaying) online.send(String(i));
      board[i] = turn;
      api.sfx(turn === 'X' ? 'move' : 'blip');
      const w = winner(board);
      if (w) { end(w); return true; }
      turn = turn === 'X' ? 'O' : 'X';
      render();
      if (vsCpu()) {
        if (turn === cpu()) { api.setStatus('Computer is thinking...'); cpuTurn(); } else api.setStatus('Your move!');
      } else if (isOnline()) onlineStatus();
      else api.setStatus(`${turn}'s turn`);
      return true;
    }

    function cpuTurn() {
      clearTimeout(cpuTimer);
      render();
      cpuTimer = setTimeout(() => {
        if (over) return;
        const free = board.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
        let i;
        if (mode === 'easy' && Math.random() < 0.5) i = free[Math.floor(Math.random() * free.length)];
        else { const m = bestMoves(board, cpu()); i = m[Math.floor(Math.random() * m.length)]; }
        play(i);
      }, cpuDelay);
    }

    function onlineStatus() {
      api.setStatus(turn === mine ? `Your move (${mine})` : `Friend's move (${turn})`);
    }

    function end(w) {
      over = true;
      if (isOnline()) {
        render(w.line);
        api.setStatus('');
        const result = w.who === 'draw' ? 'draw' : w.who === mine ? 'win' : 'loss';
        online.finish(result === 'win' ? 'YOU WIN!' : result === 'loss' ? 'FRIEND WINS' : "IT'S A DRAW", result, [`You played ${mine}`]);
        showRecord();
        return;
      }
      const r = records[mode];
      let title;
      if (vsCpu()) {
        if (w.who === 'draw') { r.d++; title = "IT'S A DRAW"; api.sfx('flip'); }
        else if (w.who === human()) { r.w++; title = 'YOU WIN!'; api.sfx('win'); }
        else { r.l++; title = 'COMPUTER WINS'; api.sfx('lose'); }
      } else if (w.who === 'draw') { r.d++; title = "IT'S A DRAW"; api.sfx('flip'); }
      else { r[w.who.toLowerCase()]++; title = `${w.who} WINS!`; api.sfx('win'); }
      api.store.set('records', records);
      humanFirst = !humanFirst;
      api.store.set('humanFirst', humanFirst);
      showRecord();
      render(w.line);
      api.setStatus('');
      setTimeout(() => {
        if (!stage.isConnected || !over) return;
        api.overlay({
          title,
          lines: vsCpu() ? [`${MODES[mode]} record: ${r.w} wins, ${r.l} losses, ${r.d} draws`, `Next game: ${humanFirst ? 'you' : 'computer'} first`]
            : [`X ${r.x} · O ${r.o} · draws ${r.d}`],
        });
      }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 50 : 600);
    }

    stage.querySelector('.tt-board').addEventListener('click', (e) => {
      const c = e.target.closest('[data-i]');
      if (c && !c.disabled) play(Number(c.dataset.i));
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
    let replaying = false;
    const online = onlineMatch(api, {
      game: 'tic-tac-toe',
      onStart({ meFirst, moves }) {
        mode = 'online';
        clearTimeout(cpuTimer);
        board = Array(9).fill(null);
        over = false;
        turn = 'X';
        mine = meFirst ? 'X' : 'O';
        stage.querySelectorAll('[data-mode]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.mode === 'online')));
        showRecord();
        replaying = true;
        for (const m of moves) play(Number(m.move), true);
        replaying = false;
        render();
        if (!over) onlineStatus();
      },
      onMove(move) {
        const i = Number(move);
        if (!/^[0-8]$/.test(move) || over || board[i] || turn === mine) return false;
        return play(i, true);
      },
      onExit() { mode = lastLocal; newGame(); },
    });
    function goOnline() {
      clearTimeout(cpuTimer);
      mode = 'online';
      stage.querySelectorAll('[data-mode]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.mode === 'online')));
      board = Array(9).fill(null);
      over = false;
      showRecord();
      render();
      api.setStatus('');
      online.open();
    }
    function onKey(e) {
      if (!/^Digit[1-9]$/.test(e.code) || e.target.closest?.('input, textarea')) return;
      if (!document.querySelector('.overlay[hidden]')) return;
      const i = Number(e.code.slice(5)) - 1;
      if (over || (vsCpu() && turn !== human()) || (isOnline() && (!online.started || turn !== mine))) return;
      e.preventDefault();
      play(i);
    }
    window.addEventListener('keydown', onKey);

    if (api.room) { goOnlineJoin(); } else newGame();
    function goOnlineJoin() {
      mode = 'online';
      board = Array(9).fill(null);
      over = true;
      render();
      online.join(api.room);
    }
    return {
      restart() { if (isOnline()) { api.setStatus(online.started ? 'Online: finish, then REMATCH' : ''); return; } newGame(); },
      destroy() { clearTimeout(cpuTimer); over = true; window.removeEventListener('keydown', onKey); },
      debug: {
        get board() { return board; }, get over() { return over; }, get turn() { return turn; },
        get human() { return human(); }, get mode() { return mode; }, get records() { return records; },
        play, newGame, setDelay(ms) { cpuDelay = ms; }, online, get mine() { return mine; },
      },
    };
  },
};
