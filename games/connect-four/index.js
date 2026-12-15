// Connect Four vs. the computer (minimax with alpha-beta pruning).
import './style.css';
import { onlineMatch } from '../../src/online/match.js';

const COLS = 7;
const ROWS = 6;
const ORDER = [3, 2, 4, 1, 5, 0, 6];
const LEVELS = { easy: { depth: 2, random: 0.35 }, normal: { depth: 4, random: 0 }, hard: { depth: 7, random: 0 } };
const YOU = 1;
const CPU = 2;

// Every line of four on the board, precomputed as cell indexes.
const WINDOWS = [];
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
  for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const cells = [];
    for (let k = 0; k < 4; k++) {
      const rr = r + dr * k;
      const cc = c + dc * k;
      if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) break;
      cells.push(rr * COLS + cc);
    }
    if (cells.length === 4) WINDOWS.push(cells);
  }
}

function winnerLine(board) {
  for (const w of WINDOWS) {
    const v = board[w[0]];
    if (v && v === board[w[1]] && v === board[w[2]] && v === board[w[3]]) return w;
  }
  return null;
}

function evaluate(board) {
  let score = 0;
  for (let r = 0; r < ROWS; r++) {
    const v = board[r * COLS + 3];
    if (v === CPU) score += 3; else if (v === YOU) score -= 3;
  }
  for (const w of WINDOWS) {
    let cpu = 0;
    let you = 0;
    for (const i of w) { if (board[i] === CPU) cpu++; else if (board[i] === YOU) you++; }
    if (cpu && you) continue;
    if (cpu === 3) score += 6; else if (cpu === 2) score += 2;
    if (you === 3) score -= 8; else if (you === 2) score -= 2;
  }
  return score;
}

function dropRow(board, c) {
  for (let r = ROWS - 1; r >= 0; r--) if (!board[r * COLS + c]) return r;
  return -1;
}

function minimax(board, depth, alpha, beta, maximizing, ply) {
  const line = winnerLine(board);
  if (line) return board[line[0]] === CPU ? 100000 - ply : -100000 + ply;
  if (board.every(Boolean)) return 0;
  if (depth === 0) return evaluate(board);
  let best = maximizing ? -Infinity : Infinity;
  for (const c of ORDER) {
    const r = dropRow(board, c);
    if (r < 0) continue;
    board[r * COLS + c] = maximizing ? CPU : YOU;
    const v = minimax(board, depth - 1, alpha, beta, !maximizing, ply + 1);
    board[r * COLS + c] = 0;
    if (maximizing) { best = Math.max(best, v); alpha = Math.max(alpha, v); }
    else { best = Math.min(best, v); beta = Math.min(beta, v); }
    if (alpha >= beta) break;
  }
  return best;
}

function cpuMove(board, level) {
  const { depth, random } = LEVELS[level];
  const legal = ORDER.filter((c) => dropRow(board, c) >= 0);
  if (Math.random() < random) return legal[Math.floor(Math.random() * legal.length)];
  let bestScore = -Infinity;
  let best = [];
  for (const c of legal) {
    const r = dropRow(board, c);
    board[r * COLS + c] = CPU;
    const v = minimax(board, depth - 1, -Infinity, Infinity, false, 1);
    board[r * COLS + c] = 0;
    if (v > bestScore) { bestScore = v; best = [c]; }
    else if (v === bestScore) best.push(c);
  }
  return best[Math.floor(Math.random() * Math.min(best.length, 2))];
}

export default {
  howTo: [
    'You play the blue discs, the computer plays yellow. Take turns dropping discs into a column.',
    'Click or tap a column (or use the arrow keys and Enter) to drop a disc.',
    'Line up four of your discs across, up and down, or on a diagonal to win.',
    'Who goes first switches every game. Pick EASY, NORMAL or HARD.',
    'ONLINE makes a room: send the link to a friend. You see your discs in blue, theirs in yellow.',
  ],
  mount(stage, api) {
    let level = api.store.get('level', 'normal');
    if (!LEVELS[level]) level = 'normal';
    let record = api.store.get('record', { w: 0, l: 0, d: 0 });
    if (!record || typeof record !== 'object') record = { w: 0, l: 0, d: 0 };

    stage.innerHTML = `
      <div class="toolbar" role="group" aria-label="Difficulty">
        ${Object.keys(LEVELS).map((k) => `<button type="button" class="px-btn" data-level="${k}" aria-pressed="${k === level}">${k}</button>`).join('')}
        <button type="button" class="px-btn" data-level="online" aria-pressed="false">ONLINE</button>
      </div>
      <div class="c4-wrap">
        <div class="c4-cols" role="group" aria-label="Drop a disc">
          ${Array.from({ length: COLS }, (_, c) => `<button type="button" class="c4-colbtn" data-col="${c}" aria-label="Drop in column ${c + 1}"><i></i></button>`).join('')}
        </div>
        <div class="c4-board" role="group" aria-label="Connect Four board">
          ${Array.from({ length: ROWS * COLS }, (_, i) => `<div class="c4-cell" data-col="${i % COLS}" role="img"></div>`).join('')}
        </div>
      </div>`;
    const cellEls = [...stage.querySelectorAll('.c4-cell')];
    const colBtns = [...stage.querySelectorAll('.c4-colbtn')];

    let board, turn, over, cpuFirst = api.store.get('cpuFirst', false), thinkTimer, lastDrop;

    let onlineMode = false;
    let replaying = false;
    function showRecord() {
      const r = onlineMode ? online.record() : record;
      api.setScore(`W${r.w} L${r.l} D${r.d}`);
    }

    function reset() {
      clearTimeout(thinkTimer);
      board = new Array(ROWS * COLS).fill(0);
      over = false;
      lastDrop = -1;
      turn = cpuFirst ? CPU : YOU;
      render();
      showRecord();
      if (turn === CPU) scheduleCpu();
      else api.setStatus('Your turn. Drop a blue disc');
    }

    function render(winLine = null) {
      cellEls.forEach((el, i) => {
        const v = board[i];
        el.className = `c4-cell${v === YOU ? ' you' : v === CPU ? ' cpu' : ''}${i === lastDrop ? ' drop' : ''}${winLine && winLine.includes(i) ? ' win' : ''}`;
        el.style.setProperty('--fall', Math.floor(i / COLS) + 1);
        el.setAttribute('aria-label', v === YOU ? 'Blue disc' : v === CPU ? 'Yellow disc' : 'Empty');
      });
      colBtns.forEach((b, c) => { b.disabled = over || turn !== YOU || dropRow(board, c) < 0 || (onlineMode && !online.started); });
    }

    function play(c, who) {
      const r = dropRow(board, c);
      if (r < 0) return false;
      if (onlineMode && who === YOU && !replaying) online.send(String(c));
      board[r * COLS + c] = who;
      lastDrop = r * COLS + c;
      api.sfx('drop');
      const line = winnerLine(board);
      if (line) return end(who === YOU ? 'win' : 'loss', line);
      if (board.every(Boolean)) return end('draw');
      turn = who === YOU ? CPU : YOU;
      render();
      if (onlineMode) api.setStatus(turn === YOU ? 'Your turn' : "Friend's turn");
      else if (turn === CPU) scheduleCpu();
      else api.setStatus('Your turn');
      return true;
    }

    function scheduleCpu() {
      api.setStatus('Computer is thinking..');
      render();
      thinkTimer = setTimeout(() => {
        if (over) return;
        play(cpuMove(board.slice(), level), CPU);
      }, 380);
    }

    function end(result, line = null) {
      over = true;
      if (onlineMode) {
        render(line);
        api.setStatus('');
        online.finish(result === 'win' ? 'YOU WIN!' : result === 'loss' ? 'FRIEND WINS' : "IT'S A DRAW", result);
        showRecord();
        return true;
      }
      if (result === 'win') record.w++; else if (result === 'loss') record.l++; else record.d++;
      api.store.set('record', record);
      cpuFirst = !cpuFirst;
      api.store.set('cpuFirst', cpuFirst);
      render(line);
      showRecord();
      api.sfx(result === 'win' ? 'win' : result === 'loss' ? 'lose' : 'blip');
      api.setStatus('');
      const title = result === 'win' ? 'YOU WIN!' : result === 'loss' ? 'COMPUTER WINS' : "IT'S A DRAW";
      setTimeout(() => {
        if (!over || !stage.isConnected) return;
        api.overlay({ title, lines: [`Record: ${record.w} wins, ${record.l} losses, ${record.d} draws`, `Next game: ${cpuFirst ? 'computer' : 'you'} first`] });
      }, line ? 900 : 300);
      return true;
    }

    function humanMove(c) {
      if (over || turn !== YOU) return;
      if (!play(c, YOU)) api.sfx('error');
    }

    stage.querySelector('.c4-wrap').addEventListener('click', (e) => {
      const el = e.target.closest('[data-col]');
      if (el) humanMove(+el.dataset.col);
    });
    // hover highlight for the column under the pointer
    stage.querySelector('.c4-board').addEventListener('pointerover', (e) => {
      const el = e.target.closest('[data-col]');
      colBtns.forEach((b, c) => b.classList.toggle('hover', !!el && c === +el.dataset.col));
    });
    stage.querySelector('.c4-board').addEventListener('pointerleave', () => colBtns.forEach((b) => b.classList.remove('hover')));

    function onKey(e) {
      if (!e.target.closest?.('.c4-cols')) return;
      const i = colBtns.indexOf(document.activeElement);
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
        e.preventDefault();
        const n = (i + (e.code === 'ArrowLeft' ? -1 : 1) + COLS) % COLS;
        colBtns[n].focus();
      } else if (e.code === 'ArrowDown') {
        e.preventDefault();
        if (i >= 0) humanMove(i);
      }
    }
    stage.addEventListener('keydown', onKey);

    stage.querySelector('.toolbar').addEventListener('click', (e) => {
      const b = e.target.closest('[data-level]');
      if (!b) return;
      if (b.dataset.level === 'online') { goOnline(); return; }
      if (onlineMode) { online.leave(true); onlineMode = false; }
      level = b.dataset.level;
      api.store.set('level', level);
      stage.querySelectorAll('[data-level]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      api.sfx('click');
      api.hideOverlay();
      reset();
    });

    // ---- online ----
    const online = onlineMatch(api, {
      game: 'connect-four',
      onStart({ meFirst, moves }) {
        onlineMode = true;
        clearTimeout(thinkTimer);
        pressed('online');
        board = new Array(ROWS * COLS).fill(0);
        over = false;
        lastDrop = -1;
        turn = meFirst ? YOU : CPU;
        replaying = true;
        for (const m of moves) play(Number(m.move), m.mine ? YOU : CPU);
        replaying = false;
        showRecord();
        render();
        if (!over) api.setStatus(turn === YOU ? 'Your turn' : "Friend's turn");
      },
      onMove(move) {
        const c = Number(move);
        if (!/^[0-6]$/.test(move) || over || turn !== CPU || dropRow(board, c) < 0) return false;
        return play(c, CPU);
      },
      onExit() { onlineMode = false; pressed(level); reset(); },
    });
    function pressed(k) { stage.querySelectorAll('[data-level]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.level === k))); }
    function goOnline() {
      clearTimeout(thinkTimer);
      onlineMode = true;
      pressed('online');
      board = new Array(ROWS * COLS).fill(0);
      over = true;
      render();
      showRecord();
      api.setStatus('');
      online.open();
    }

    if (api.room) { onlineMode = true; pressed('online'); board = new Array(ROWS * COLS).fill(0); over = true; render(); online.join(api.room); } else reset();
    return {
      restart() { if (onlineMode) return; reset(); },
      destroy() { over = true; clearTimeout(thinkTimer); },
      debug: {
        get board() { return board; }, get over() { return over; }, get turn() { return turn; },
        humanMove, online, get onlineMode() { return onlineMode; },
      },
    };
  },
};
