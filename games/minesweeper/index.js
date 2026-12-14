// Minesweeper with three sizes, safe first click, chording, flags, long-press.
import './style.css';

const LEVELS = {
  easy: { cols: 9, rows: 9, mines: 10 },
  medium: { cols: 16, rows: 16, mines: 40 },
  hard: { cols: 30, rows: 16, mines: 99 },
};

export default {
  howTo: [
    'Click or tap a square to dig. The first dig is always safe.',
    'A number tells you how many mines touch that square (including diagonals).',
    'Right-click, long-press, or switch to FLAG mode to mark a mine.',
    'Click a number whose mines are all flagged to dig all its other neighbours at once.',
    'Clear every safe square to win. Your best time is saved for each size.',
  ],
  mount(stage, api) {
    let level = api.store.get('level', 'easy');
    if (!LEVELS[level]) level = 'easy';
    stage.innerHTML = `
      <div class="toolbar" role="group" aria-label="Difficulty">
        ${Object.keys(LEVELS).map((k) => `<button type="button" class="px-btn" data-level="${k}" aria-pressed="${k === level}">${k}</button>`).join('')}
        <button type="button" class="px-btn" id="ms-flagmode" aria-pressed="false">&#9873; FLAG MODE: OFF</button>
      </div>
      <div class="ms-info"><span id="ms-mines"></span><span id="ms-time"></span></div>
      <div class="ms-scroll"><div class="ms-board" role="grid" aria-label="Minefield"></div></div>`;
    const boardEl = stage.querySelector('.ms-board');
    const minesEl = stage.querySelector('#ms-mines');
    const timeEl = stage.querySelector('#ms-time');
    const flagBtn = stage.querySelector('#ms-flagmode');

    let cols, rows, mineCount, cells, started, over, flagMode = false, timer, startTime, elapsed, revealedCount;

    function idx(x, y) { return y * cols + x; }
    function neighbors(i) {
      const x = i % cols;
      const y = Math.floor(i / cols);
      const out = [];
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && ny >= 0 && nx < cols && ny < rows) out.push(idx(nx, ny));
      }
      return out;
    }

    function reset() {
      clearInterval(timer);
      const L = LEVELS[level];
      // Hard is tall instead of wide on narrow screens.
      const narrow = stage.clientWidth < 620;
      cols = level === 'hard' && narrow ? L.rows : L.cols;
      rows = level === 'hard' && narrow ? L.cols : L.rows;
      mineCount = L.mines;
      cells = Array.from({ length: cols * rows }, () => ({ mine: false, open: false, flag: false, n: 0 }));
      started = false;
      over = false;
      elapsed = 0;
      revealedCount = 0;
      api.setVariant(level);
      api.setScore(0);
      api.setStatus('');
      boardEl.style.setProperty('--cols', cols);
      boardEl.innerHTML = cells.map((_, i) => `<button type="button" class="ms-cell" data-i="${i}" role="gridcell" aria-label="Hidden"></button>`).join('');
      boardEl.classList.remove('lost', 'won');
      update();
    }

    function placeMines(safe) {
      const banned = new Set([safe, ...neighbors(safe)]);
      const pool = [];
      for (let i = 0; i < cells.length; i++) if (!banned.has(i)) pool.push(i);
      for (let k = 0; k < mineCount; k++) {
        const j = k + Math.floor(Math.random() * (pool.length - k));
        [pool[k], pool[j]] = [pool[j], pool[k]];
        cells[pool[k]].mine = true;
      }
      cells.forEach((c, i) => { c.n = neighbors(i).filter((j) => cells[j].mine).length; });
    }

    function startTimer() {
      startTime = performance.now();
      timer = setInterval(() => {
        elapsed = (performance.now() - startTime) / 1000;
        api.setScore(Math.floor(elapsed));
        timeEl.textContent = `TIME ${Math.floor(elapsed)}`;
      }, 250);
    }

    function open(i) {
      const c = cells[i];
      if (over || c.open || c.flag) return;
      if (!started) {
        started = true;
        placeMines(i);
        startTimer();
      }
      if (c.mine) return lose(i);
      // flood fill
      const stack = [i];
      while (stack.length) {
        const j = stack.pop();
        const cj = cells[j];
        if (cj.open || cj.flag) continue;
        cj.open = true;
        revealedCount++;
        if (cj.n === 0) neighbors(j).forEach((k) => { if (!cells[k].open && !cells[k].mine) stack.push(k); });
      }
      api.sfx('blip');
      if (revealedCount === cells.length - mineCount) return win();
      update();
    }

    function chord(i) {
      const c = cells[i];
      if (!c.open || !c.n) return;
      const ns = neighbors(i);
      if (ns.filter((j) => cells[j].flag).length !== c.n) return;
      ns.forEach((j) => { if (!over) open(j); });
    }

    function toggleFlag(i) {
      const c = cells[i];
      if (over || c.open) return;
      c.flag = !c.flag;
      api.sfx('click');
      update();
    }

    function lose(i) {
      over = true;
      clearInterval(timer);
      cells.forEach((c) => { if (c.mine) c.open = true; });
      cells[i].boom = true;
      boardEl.classList.add('lost');
      update();
      api.sfx('boom');
      api.overlay({ title: 'BOOM!', lines: ['You hit a mine.', `Time: ${Math.floor(elapsed)}s`] });
    }

    function win() {
      over = true;
      clearInterval(timer);
      elapsed = (performance.now() - startTime) / 1000;
      const secs = Math.max(1, Math.floor(elapsed));
      cells.forEach((c) => { if (c.mine) c.flag = true; });
      boardEl.classList.add('won');
      update();
      api.setScore(secs);
      api.sfx('win');
      const { isNew } = api.submitScore(secs);
      api.overlay({
        title: 'FIELD CLEARED!',
        lines: [`${level.toUpperCase()} in ${secs}s`],
        extra: isNew ? '<p class="new-hi">NEW BEST TIME!</p>' : '',
      });
    }

    function update() {
      const flags = cells.filter((c) => c.flag).length;
      minesEl.textContent = `MINES ${mineCount - flags}`;
      timeEl.textContent = `TIME ${Math.floor(elapsed)}`;
      const btns = boardEl.children;
      cells.forEach((c, i) => {
        const b = btns[i];
        let cls = 'ms-cell';
        let txt = '';
        let label = 'Hidden';
        if (c.open) {
          cls += ' open';
          if (c.mine) { cls += c.boom ? ' mine boom' : ' mine'; label = 'Mine'; }
          else if (c.n) { cls += ` n${c.n}`; txt = c.n; label = String(c.n); }
          else label = 'Empty';
        } else if (c.flag) {
          cls += ' flag';
          label = 'Flagged';
          if (over && !c.mine) cls += ' wrong';
        }
        if (b.className !== cls) b.className = cls;
        if (b.textContent !== String(txt)) b.textContent = txt;
        b.setAttribute('aria-label', label);
      });
    }

    // Input: click = dig (or flag in flag mode), right-click = flag,
    // long-press (touch) = flag.
    let pressTimer = null;
    let longPressed = false;
    boardEl.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      const b = e.target.closest('.ms-cell');
      if (b && !longPressed) toggleFlag(+b.dataset.i);
    });
    boardEl.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('.ms-cell');
      longPressed = false;
      if (!b || e.pointerType === 'mouse') return;
      pressTimer = setTimeout(() => {
        longPressed = true;
        toggleFlag(+b.dataset.i);
        if (navigator.vibrate) navigator.vibrate(20);
      }, 420);
    });
    const cancelPress = () => clearTimeout(pressTimer);
    boardEl.addEventListener('pointerup', cancelPress);
    boardEl.addEventListener('pointerleave', cancelPress);
    boardEl.addEventListener('pointercancel', cancelPress);
    boardEl.addEventListener('click', (e) => {
      const b = e.target.closest('.ms-cell');
      if (!b) return;
      if (longPressed) { longPressed = false; return; }
      const i = +b.dataset.i;
      if (cells[i].open) chord(i);
      else if (flagMode) toggleFlag(i);
      else open(i);
    });

    stage.querySelector('.toolbar').addEventListener('click', (e) => {
      const lv = e.target.closest('[data-level]');
      if (lv) {
        level = lv.dataset.level;
        api.store.set('level', level);
        stage.querySelectorAll('[data-level]').forEach((b) => b.setAttribute('aria-pressed', String(b === lv)));
        api.hideOverlay();
        api.sfx('coin');
        reset();
      }
    });
    flagBtn.addEventListener('click', () => {
      flagMode = !flagMode;
      flagBtn.setAttribute('aria-pressed', String(flagMode));
      flagBtn.innerHTML = `&#9873; FLAG MODE: ${flagMode ? 'ON' : 'OFF'}`;
      api.sfx('click');
    });

    reset();
    return {
      restart: reset,
      destroy() { clearInterval(timer); clearTimeout(pressTimer); },
      debug: {
        open, toggleFlag,
        get cells() { return cells; },
        get over() { return over; },
        winNow() { cells.forEach((c, i) => { if (!c.mine && !c.open && !over) open(i); }); },
      },
    };
  },
};
