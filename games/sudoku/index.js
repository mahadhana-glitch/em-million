// Sudoku: a daily Easy, Medium and Hard puzzle (the same for everyone each
// day) plus endless practice. Pencil marks, undo, optional mistake
// highlighting. Every puzzle has exactly one solution (npm run check:sudoku).
import './style.css';
import { PUZZLES } from './puzzles.js';
import { parse, countSolutions, PEERS, ROW, COL, BOX } from './solver.js';

const EPOCH = new Date(2026, 0, 1);
const LEVELS = { easy: 'EASY', medium: 'MEDIUM', hard: 'HARD' };
const OFFSET = { easy: 0, medium: 121, hard: 242 }; // so the three dailies don't share a bank position
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const mod = (a, n) => ((a % n) + n) % n;

function dayNumber(now = new Date()) {
  const local = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((local - EPOCH) / 86400000);
}

export default {
  howTo: [
    'Fill the grid so every row, column and 3×3 box holds the digits 1 to 9 exactly once.',
    'Pick a square, then tap a number (or type 1-9). Arrow keys move. 0, Delete or Backspace clears.',
    'PENCIL (or N, or hold Shift while typing) jots small candidate marks instead. Placing a digit clears it from the marks around it.',
    'DAILY gives one Easy, Medium and Hard puzzle a day, the same for everyone. PRACTICE deals as many as you like.',
    'MISTAKES ON shows wrong digits in red. Each level keeps its best time as the hi-score. U or Ctrl+Z undoes.',
  ],
  mount(stage, api) {
    stage.innerHTML = `
      <div class="toolbar" role="group" aria-label="Mode">
        <button type="button" class="px-btn" data-mode="daily">DAILY</button>
        <button type="button" class="px-btn" data-mode="practice">PRACTICE</button>
      </div>
      <div class="toolbar" role="group" aria-label="Difficulty">
        ${Object.entries(LEVELS).map(([k, v]) => `<button type="button" class="px-btn" data-level="${k}">${v}<span class="su-tick" aria-hidden="true"></span></button>`).join('')}
      </div>
      <div class="su-grid" role="grid" aria-label="Sudoku grid"></div>
      <div class="su-pad" role="group" aria-label="Number pad">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button type="button" class="px-btn su-num" data-d="${d}">${d}<span class="su-left"></span></button>`).join('')}
      </div>
      <div class="toolbar su-tools" role="group" aria-label="Tools">
        <button type="button" class="px-btn" data-tool="pencil" aria-pressed="false">PENCIL</button>
        <button type="button" class="px-btn" data-tool="erase">ERASE</button>
        <button type="button" class="px-btn" data-tool="undo">UNDO</button>
        <button type="button" class="px-btn" data-tool="mistakes" aria-pressed="false">MISTAKES OFF</button>
      </div>`;
    const gridEl = stage.querySelector('.su-grid');
    const cells = [];
    for (let r = 0; r < 9; r++) {
      const row = document.createElement('div');
      row.className = 'su-row';
      row.setAttribute('role', 'row');
      for (let c = 0; c < 9; c++) {
        const el = document.createElement('div');
        el.className = 'su-cell';
        el.setAttribute('role', 'gridcell');
        el.dataset.i = r * 9 + c;
        el.tabIndex = -1;
        row.appendChild(el);
        cells.push(el);
      }
      gridEl.appendChild(row);
    }
    const today = dayNumber();
    let mode = api.store.get('mode', 'daily') === 'practice' ? 'practice' : 'daily';
    let level = LEVELS[api.store.get('level', 'easy')] ? api.store.get('level', 'easy') : 'easy';
    let showMistakes = api.store.get('mistakes', false) === true;
    let pencil = false;
    let givens, solution, values, notes, cur, history, seconds, timer, started, done, puzzleIndex;

    const dailyKey = () => `daily.${level}`;
    const dailyIndex = () => mod(today + OFFSET[level], PUZZLES[level].length);

    function load() {
      clearInterval(timer);
      api.hideOverlay();
      api.setVariant(level);
      const list = PUZZLES[level];
      if (mode === 'daily') puzzleIndex = dailyIndex();
      else {
        do { puzzleIndex = Math.floor(Math.random() * list.length); } while (list.length > 1 && puzzleIndex === dailyIndex());
      }
      givens = parse(list[puzzleIndex]);
      solution = countSolutions(givens, 1).solution;
      values = givens.slice();
      notes = Array(81).fill(0);
      history = [];
      seconds = 0;
      started = false;
      done = false;
      cur = givens.findIndex((v) => !v);
      if (mode === 'daily') {
        const saved = api.store.get(dailyKey(), null);
        if (saved && saved.day === today && Array.isArray(saved.values) && saved.values.length === 81) {
          values = saved.values.map((v, i) => (givens[i] ? givens[i] : Number(v) || 0));
          notes = Array.isArray(saved.notes) && saved.notes.length === 81 ? saved.notes.map((n) => Number(n) || 0) : notes;
          seconds = Number(saved.seconds) || 0;
          done = !!saved.done;
        }
      }
      stage.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
      stage.querySelectorAll('[data-level]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.level === level)));
      ticks();
      api.setScore(seconds);
      render();
      if (done) {
        api.setStatus(`Solved today's ${LEVELS[level].toLowerCase()} in ${fmt(seconds)}!`);
      } else {
        api.setStatus(mode === 'daily' ? `Daily #${today + 1} · ${LEVELS[level].toLowerCase()}` : `Practice · ${LEVELS[level].toLowerCase()}`);
        if (seconds > 0) startClock();
      }
    }

    // a check mark on each level you've solved today
    function ticks() {
      stage.querySelectorAll('[data-level]').forEach((b) => {
        const saved = api.store.get(`daily.${b.dataset.level}`, null);
        const solved = mode === 'daily' && saved && saved.day === today && saved.done;
        b.querySelector('.su-tick').textContent = solved ? ' ✓' : '';
        b.setAttribute('aria-label', `${LEVELS[b.dataset.level]}${solved ? ', solved today' : ''}`);
      });
    }

    function save() {
      if (mode !== 'daily') return;
      api.store.set(dailyKey(), { day: today, values, notes, seconds, done });
    }

    function startClock() {
      if (started || done) return;
      started = true;
      timer = setInterval(() => {
        seconds++;
        api.setScore(seconds);
        if (seconds % 5 === 0) save();
      }, 1000);
    }

    function render() {
      const v = cur >= 0 ? values[cur] : 0;
      const counts = Array(10).fill(0);
      values.forEach((x) => { if (x) counts[x]++; });
      for (let i = 0; i < 81; i++) {
        const el = cells[i];
        const given = !!givens[i];
        const wrong = !given && values[i] && values[i] !== solution[i];
        el.classList.toggle('given', given);
        el.classList.toggle('cur', i === cur);
        el.classList.toggle('peer', cur >= 0 && i !== cur && (ROW(i) === ROW(cur) || COL(i) === COL(cur) || BOX(i) === BOX(cur)));
        el.classList.toggle('same', !!v && values[i] === v && i !== cur);
        el.classList.toggle('wrong', !!(showMistakes && wrong));
        el.classList.toggle('clash', !!values[i] && !given && PEERS[i].some((j) => values[j] === values[i]) && showMistakes);
        el.classList.toggle('bt', ROW(i) % 3 === 0);
        el.classList.toggle('bl', COL(i) % 3 === 0);
        if (values[i]) el.innerHTML = `<span class="su-v">${values[i]}</span>`;
        else if (notes[i]) {
          let h = '<span class="su-notes">';
          for (let d = 1; d <= 9; d++) h += `<i>${notes[i] & (1 << d) ? d : ''}</i>`;
          el.innerHTML = h + '</span>';
        } else el.innerHTML = '';
        const nlist = [];
        for (let d = 1; d <= 9; d++) if (notes[i] & (1 << d)) nlist.push(d);
        el.setAttribute('aria-label', `Row ${ROW(i) + 1}, column ${COL(i) + 1}: ${values[i] ? `${values[i]}${given ? ' (given)' : ''}${showMistakes && wrong ? ', wrong' : ''}` : nlist.length ? `empty, marks ${nlist.join(' ')}` : 'empty'}`);
        el.setAttribute('aria-selected', String(i === cur));
      }
      stage.querySelectorAll('.su-num').forEach((b) => {
        const d = Number(b.dataset.d);
        const left = 9 - counts[d];
        b.querySelector('.su-left').textContent = left > 0 ? left : '';
        b.classList.toggle('used', left <= 0);
        b.disabled = done;
      });
      stage.querySelector('[data-tool="pencil"]').setAttribute('aria-pressed', String(pencil));
      const mb = stage.querySelector('[data-tool="mistakes"]');
      mb.setAttribute('aria-pressed', String(showMistakes));
      mb.textContent = showMistakes ? 'MISTAKES ON' : 'MISTAKES OFF';
      stage.querySelector('[data-tool="undo"]').disabled = done || !history.length;
      stage.querySelector('[data-tool="erase"]').disabled = done;
    }

    function remember() {
      history.push({ values: values.slice(), notes: notes.slice() });
      if (history.length > 300) history.shift();
    }

    function enter(d, asNote = pencil) {
      if (done || cur < 0 || givens[cur]) { if (!done) api.sfx('error'); return; }
      if (asNote) {
        if (values[cur]) return;
        remember();
        notes[cur] ^= 1 << d;
        api.sfx('click');
      } else {
        if (values[cur] === d) return;
        remember();
        values[cur] = d;
        notes[cur] = 0;
        for (const j of PEERS[cur]) notes[j] &= ~(1 << d);
        api.sfx(showMistakes && d !== solution[cur] ? 'error' : 'move');
      }
      startClock();
      afterChange();
    }

    function erase() {
      if (done || cur < 0 || givens[cur] || (!values[cur] && !notes[cur])) return;
      remember();
      values[cur] = 0;
      notes[cur] = 0;
      api.sfx('flip');
      afterChange();
    }

    function undo() {
      if (done || !history.length) return;
      const h = history.pop();
      values = h.values;
      notes = h.notes;
      api.sfx('click');
      afterChange();
    }

    function afterChange() {
      render();
      save();
      if (values.every((v, i) => v === solution[i])) win();
    }

    function win() {
      done = true;
      clearInterval(timer);
      api.setScore(seconds);
      const { isNew } = api.submitScore(seconds);
      if (mode === 'daily') {
        save();
        const streak = api.store.get('streak', { last: null, n: 0 });
        if (streak.last !== today) {
          api.store.set('streak', { last: today, n: streak.last === today - 1 ? streak.n + 1 : 1 });
        }
      }
      ticks();
      render();
      api.sfx('win');
      api.setStatus('Solved!');
      const st = api.store.get('streak', { n: 0 });
      api.overlay({
        title: 'SOLVED!',
        lines: [
          `${LEVELS[level]} in ${fmt(seconds)}`,
          mode === 'daily' ? `Daily streak: ${st.n} day${st.n === 1 ? '' : 's'}` : 'Practice puzzle',
        ],
        extra: isNew ? '<p class="new-hi">NEW BEST TIME!</p>' : '',
        button: mode === 'daily' ? 'PRACTICE MORE' : 'NEXT PUZZLE',
        onButton() {
          mode = 'practice';
          api.store.set('mode', mode);
          load();
        },
      });
    }

    function select(i) {
      if (i < 0 || i > 80) return;
      cur = i;
      render();
    }

    gridEl.addEventListener('pointerdown', (e) => {
      const el = e.target.closest('[data-i]');
      if (!el) return;
      select(Number(el.dataset.i));
      api.sfx('click');
    });
    stage.querySelector('.su-pad').addEventListener('click', (e) => {
      const b = e.target.closest('[data-d]');
      if (b) enter(Number(b.dataset.d));
    });
    stage.querySelector('.su-tools').addEventListener('click', (e) => {
      const b = e.target.closest('[data-tool]');
      if (!b) return;
      const t = b.dataset.tool;
      if (t === 'pencil') { pencil = !pencil; api.sfx('click'); render(); }
      else if (t === 'erase') erase();
      else if (t === 'undo') undo();
      else if (t === 'mistakes') { showMistakes = !showMistakes; api.store.set('mistakes', showMistakes); api.sfx('click'); render(); }
    });
    stage.addEventListener('click', (e) => {
      const m = e.target.closest('[data-mode]');
      const l = e.target.closest('[data-level]');
      if (!m && !l) return;
      if (m) { mode = m.dataset.mode; api.store.set('mode', mode); }
      if (l) { level = l.dataset.level; api.store.set('level', level); }
      save();
      api.sfx('coin');
      load();
    });

    function onKey(e) {
      if (e.target.closest?.('input, textarea') || !document.querySelector('.overlay[hidden]')) return;
      const m = e.code.match(/^(?:Digit|Numpad)([0-9])$/);
      if (m) {
        e.preventDefault();
        const d = Number(m[1]);
        if (d === 0) erase(); else enter(d, pencil !== e.shiftKey);
        return;
      }
      const moves = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 };
      if (moves[e.code] !== undefined) {
        e.preventDefault();
        const c = cur < 0 ? 0 : cur;
        let n = c + moves[e.code];
        if (e.code === 'ArrowLeft' && COL(c) === 0) n = c + 8;
        if (e.code === 'ArrowRight' && COL(c) === 8) n = c - 8;
        select(mod(n, 81));
      } else if (e.code === 'Backspace' || e.code === 'Delete') { e.preventDefault(); erase(); }
      else if (e.code === 'KeyN' || e.code === 'KeyP') { pencil = !pencil; render(); }
      else if (e.code === 'KeyU' || (e.code === 'KeyZ' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); undo(); }
    }
    window.addEventListener('keydown', onKey);
    function onHide() { if (document.hidden) save(); }
    document.addEventListener('visibilitychange', onHide);

    load();
    return {
      restart() {
        // a fresh start on the same puzzle (dailies keep their place in the bank)
        if (mode === 'daily' && !done) api.store.set(dailyKey(), null);
        load();
      },
      destroy() {
        save();
        clearInterval(timer);
        window.removeEventListener('keydown', onKey);
        document.removeEventListener('visibilitychange', onHide);
      },
      debug: {
        get values() { return values.slice(); }, get givens() { return givens.slice(); }, get solution() { return solution.slice(); },
        get notes() { return notes.slice(); }, get cur() { return cur; }, get done() { return done; }, get mode() { return mode; },
        get level() { return level; }, get seconds() { return seconds; }, get puzzleIndex() { return puzzleIndex; },
        get history() { return history.length; }, today,
        select, enter, erase, undo,
        /** Fill every empty square but one with the right answer. Returns the one left. */
        nearlySolve() {
          const empty = values.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
          const last = empty.pop();
          empty.forEach((i) => { values[i] = solution[i]; });
          render();
          return last;
        },
      },
    };
  },
};
