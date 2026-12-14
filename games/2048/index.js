// 2048: slide tiles, merge equal numbers, reach 2048.
import './style.css';

const N = 4;

export default {
  howTo: [
    'Use the arrow keys or WASD, or swipe on the board, to slide every tile.',
    'Two tiles with the same number merge into one. Each merge adds its value to your score.',
    'A new 2 (sometimes a 4) appears after every move.',
    'Reach the 2048 tile to win, then keep going if you like. The game ends when no move is left.',
  ],
  mount(stage, api) {
    stage.innerHTML = `<div class="t48-board" role="grid" aria-label="2048 board" tabindex="0"></div>`;
    const board = stage.querySelector('.t48-board');
    let grid, score, won, over, keepGoing, fresh, merged;

    function empty() {
      const cells = [];
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!grid[r][c]) cells.push([r, c]);
      return cells;
    }

    function addTile() {
      const cells = empty();
      if (!cells.length) return;
      const [r, c] = cells[Math.floor(Math.random() * cells.length)];
      grid[r][c] = Math.random() < 0.9 ? 2 : 4;
      fresh.add(`${r},${c}`);
    }

    function reset() {
      grid = Array.from({ length: N }, () => Array(N).fill(0));
      score = 0;
      won = false;
      over = false;
      keepGoing = false;
      fresh = new Set();
      merged = new Set();
      addTile();
      addTile();
      api.setScore(0);
      api.setStatus('');
      render();
    }

    // Slide one row to the left; returns [newRow, gained, mergedIndexes]
    function slideRow(row) {
      const vals = row.filter(Boolean);
      const out = [];
      const mergedAt = [];
      let gained = 0;
      for (let i = 0; i < vals.length; i++) {
        if (vals[i] === vals[i + 1]) {
          out.push(vals[i] * 2);
          gained += vals[i] * 2;
          mergedAt.push(out.length - 1);
          i++;
        } else out.push(vals[i]);
      }
      while (out.length < N) out.push(0);
      return [out, gained, mergedAt];
    }

    // read/write a line in the direction of travel
    function line(dir, i) {
      const cells = [];
      for (let j = 0; j < N; j++) {
        if (dir === 'left') cells.push([i, j]);
        if (dir === 'right') cells.push([i, N - 1 - j]);
        if (dir === 'up') cells.push([j, i]);
        if (dir === 'down') cells.push([N - 1 - j, i]);
      }
      return cells;
    }

    function move(dir) {
      if (over) return;
      fresh = new Set();
      merged = new Set();
      let moved = false;
      let gained = 0;
      for (let i = 0; i < N; i++) {
        const cells = line(dir, i);
        const row = cells.map(([r, c]) => grid[r][c]);
        const [out, g, mergedAt] = slideRow(row);
        gained += g;
        cells.forEach(([r, c], k) => {
          if (grid[r][c] !== out[k]) moved = true;
          grid[r][c] = out[k];
        });
        mergedAt.forEach((k) => merged.add(cells[k].join(',')));
      }
      if (!moved) return;
      score += gained;
      api.setScore(score);
      api.sfx(gained ? 'eat' : 'move');
      addTile();
      render();
      if (!won && grid.some((r) => r.includes(2048))) {
        won = true;
        api.sfx('win');
        api.submitScore(score);
        api.overlay({
          title: 'YOU MADE 2048!',
          lines: [`Score: ${score}`],
          button: 'KEEP GOING',
          onButton: () => { keepGoing = true; board.focus(); },
        });
        return;
      }
      if (!canMove()) {
        over = true;
        api.sfx('lose');
        const { isNew } = api.submitScore(score);
        const best = Math.max(...grid.flat());
        api.overlay({
          title: 'NO MOVES LEFT',
          lines: [`Score: ${score}`, `Biggest tile: ${best}`],
          extra: isNew ? '<p class="new-hi">NEW HI-SCORE!</p>' : '',
        });
      }
    }

    function canMove() {
      if (empty().length) return true;
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        if (grid[r][c] === grid[r][c + 1] || (grid[r + 1] && grid[r][c] === grid[r + 1][c])) return true;
      }
      return false;
    }

    function render() {
      board.innerHTML = grid.map((row, r) => row.map((v, c) => {
        const key = `${r},${c}`;
        const cls = v ? `t48-tile v${v > 2048 ? 'big' : v}${fresh.has(key) ? ' new' : ''}${merged.has(key) ? ' merged' : ''}` : 't48-tile';
        return `<div class="${cls}" role="gridcell" aria-label="${v || 'empty'}">${v || ''}</div>`;
      }).join('')).join('');
    }

    const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
    function onKey(e) {
      if (!KEYS[e.code] || e.target.closest?.('input, textarea')) return;
      if (!stage.isConnected) return;
      e.preventDefault();
      if (!document.querySelector('.overlay:not([hidden])')) move(KEYS[e.code]);
    }
    window.addEventListener('keydown', onKey);

    let start = null;
    board.addEventListener('pointerdown', (e) => { start = { x: e.clientX, y: e.clientY }; });
    board.addEventListener('pointerup', (e) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      start = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    });

    reset();
    return {
      restart: reset,
      destroy() { window.removeEventListener('keydown', onKey); },
      debug: {
        move,
        get score() { return score; },
        get over() { return over; },
        setGrid(g) { grid = g; render(); },
      },
    };
  },
};
