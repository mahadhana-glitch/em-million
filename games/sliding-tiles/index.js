// Sliding Tiles: put the numbers back in order. 3x3, 4x4 and 5x5 boards,
// shuffled with real moves from the solved board, so every one is solvable.
import './style.css';

const SIZES = [3, 4, 5];
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export default {
  howTo: [
    'Slide the tiles until they read 1, 2, 3... in order with the gap in the bottom-right corner.',
    'Click or tap a tile in the same row or column as the gap to slide it (and any tiles between) into the gap.',
    'Arrow keys slide a tile into the gap from that side; on a phone you can also swipe the board.',
    'Each size keeps its own best move count (your hi-score) and best time. The clock starts on your first move.',
  ],
  mount(stage, api) {
    stage.innerHTML = `
      <div class="toolbar" role="group" aria-label="Board size">
        ${SIZES.map((n) => `<button type="button" class="px-btn" data-size="${n}">${n}×${n}</button>`).join('')}
      </div>
      <div class="st-board" role="group" aria-label="Sliding tiles"></div>
      <p class="st-best"></p>`;
    const boardEl = stage.querySelector('.st-board');
    const bestEl = stage.querySelector('.st-best');
    let size = SIZES.includes(api.store.get('size', 3)) ? api.store.get('size', 3) : 3;
    let tiles, moves, seconds, running, solved, timer, els = [];

    const blank = () => tiles.indexOf(0);
    const isSolved = () => tiles.every((v, i) => v === (i === tiles.length - 1 ? 0 : i + 1));
    const bestTime = () => api.store.get(`bestTime${size}`, null);

    function neighborsOf(b) {
      const r = Math.floor(b / size);
      const c = b % size;
      const out = [];
      if (r > 0) out.push(b - size);
      if (r < size - 1) out.push(b + size);
      if (c > 0) out.push(b - 1);
      if (c < size - 1) out.push(b + 1);
      return out;
    }

    function shuffle() {
      tiles = Array.from({ length: size * size }, (_, i) => (i + 1) % (size * size));
      let prev = -1;
      for (let k = 0; k < size * size * 30 || isSolved(); k++) {
        const b = blank();
        const opts = neighborsOf(b).filter((j) => j !== prev);
        const j = opts[Math.floor(Math.random() * opts.length)];
        [tiles[b], tiles[j]] = [tiles[j], tiles[b]];
        prev = b;
      }
    }

    function newGame(n = size) {
      size = n;
      api.store.set('size', size);
      api.setVariant(String(size));
      clearInterval(timer);
      api.hideOverlay();
      moves = 0;
      seconds = 0;
      running = false;
      solved = false;
      shuffle();
      stage.querySelectorAll('[data-size]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.size) === size)));
      boardEl.style.setProperty('--n', size);
      boardEl.innerHTML = tiles.filter(Boolean).map((v) => `<button type="button" class="st-tile" data-v="${v}">${v}</button>`).join('');
      els = [];
      boardEl.querySelectorAll('.st-tile').forEach((el) => { els[Number(el.dataset.v)] = el; });
      api.setScore(0);
      api.setStatus('Time 0:00');
      const bt = bestTime();
      bestEl.textContent = `BEST TIME ${size}×${size}: ${bt === null ? '--' : fmt(bt)}`;
      render();
    }

    function render() {
      tiles.forEach((v, i) => {
        if (!v) return;
        const el = els[v];
        el.style.setProperty('--x', i % size);
        el.style.setProperty('--y', Math.floor(i / size));
        el.classList.toggle('home', v === i + 1);
        el.setAttribute('aria-label', `Tile ${v}, row ${Math.floor(i / size) + 1}, column ${(i % size) + 1}`);
        el.disabled = solved;
      });
    }

    function tick() {
      if (document.hidden) return;
      seconds++;
      api.setStatus(`Time ${fmt(seconds)}`);
    }

    /** Slide the tile at index i (and any between it and the gap) into the gap. */
    function slideFrom(i) {
      if (solved || i < 0 || i >= tiles.length || !tiles[i]) return false;
      const b = blank();
      const sameRow = Math.floor(i / size) === Math.floor(b / size);
      const sameCol = i % size === b % size;
      if (!sameRow && !sameCol) { api.sfx('error'); return false; }
      const step = sameRow ? (i > b ? 1 : -1) : (i > b ? size : -size);
      let at = b;
      let n = 0;
      while (at !== i) {
        tiles[at] = tiles[at + step];
        at += step;
        n++;
      }
      tiles[i] = 0;
      moves += n;
      if (!running) { running = true; timer = setInterval(tick, 1000); }
      api.setScore(moves);
      api.sfx('move');
      render();
      if (isSolved()) win();
      return true;
    }

    // dir = the way the tile moves
    function slide(dir) {
      const b = blank();
      const r = Math.floor(b / size);
      const c = b % size;
      const from = { left: c < size - 1 ? b + 1 : -1, right: c > 0 ? b - 1 : -1, up: r < size - 1 ? b + size : -1, down: r > 0 ? b - size : -1 }[dir];
      return slideFrom(from);
    }

    function win() {
      solved = true;
      running = false;
      clearInterval(timer);
      render();
      const { isNew } = api.submitScore(moves);
      const bt = bestTime();
      const newTime = bt === null || seconds < bt;
      if (newTime) api.store.set(`bestTime${size}`, seconds);
      bestEl.textContent = `BEST TIME ${size}×${size}: ${fmt(newTime ? seconds : bt)}`;
      api.sfx('win');
      setTimeout(() => {
        if (!stage.isConnected || !solved) return;
        api.overlay({
          title: 'SOLVED!',
          lines: [`${size}×${size} in ${moves} moves`, `Time: ${fmt(seconds)}`],
          extra: `${isNew ? '<p class="new-hi">NEW BEST MOVES!</p>' : ''}${newTime ? '<p class="new-hi">NEW BEST TIME!</p>' : ''}`,
        });
      }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 50 : 350);
    }

    boardEl.addEventListener('click', (e) => {
      const t = e.target.closest('.st-tile');
      if (t && e.detail === 0) slideFrom(tiles.indexOf(Number(t.dataset.v))); // keyboard activation
    });
    let down = null;
    boardEl.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, v: e.target.closest('.st-tile')?.dataset.v }; });
    boardEl.addEventListener('pointerup', (e) => {
      if (!down) return;
      const dx = e.clientX - down.x;
      const dy = e.clientY - down.y;
      const d = down;
      down = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) >= 24) slide(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
      else if (d.v) slideFrom(tiles.indexOf(Number(d.v)));
    });
    stage.querySelector('.toolbar').addEventListener('click', (e) => {
      const b = e.target.closest('[data-size]');
      if (!b) return;
      api.sfx('coin');
      b.blur();
      newGame(Number(b.dataset.size));
    });
    const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
    function onKey(e) {
      if (!KEYS[e.key] || e.target.closest?.('input, textarea')) return;
      if (!document.querySelector('.overlay[hidden]')) return;
      e.preventDefault();
      slide(KEYS[e.key]);
    }
    window.addEventListener('keydown', onKey);

    newGame(size);
    return {
      restart() { newGame(); },
      destroy() { clearInterval(timer); window.removeEventListener('keydown', onKey); },
      debug: {
        get tiles() { return tiles; }, get moves() { return moves; }, get size() { return size; }, get solved() { return solved; },
        slide, slideFrom,
        // solved board with the last tile moved one step left of the corner
        nearlySolve() {
          tiles = Array.from({ length: size * size }, (_, i) => (i + 1) % (size * size));
          const n = tiles.length;
          [tiles[n - 1], tiles[n - 2]] = [tiles[n - 2], tiles[n - 1]];
          render();
        },
      },
    };
  },
};
