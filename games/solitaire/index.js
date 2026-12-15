// Solitaire (Klondike): build four foundations from ace to king. Draw 1 or
// draw 3, drag or tap to move, safe cards go home by themselves, unlimited undo.
// The card look, deck and drag code live in src/cards/ for other card games.
import './style.css';
import { cardFace, cardLabel } from '../../src/cards/render.js';
import { cardDrag, dropTargetAt } from '../../src/cards/drag.js';
import { seededRandom } from '../../src/cards/deck.js';
import {
  deal, pileOf, movable, canPlace, moveCards, drawStock, nextAutoMove,
  foundationFor, won, canFinish, snapshot,
} from './rules.js';

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const DOWN = 0.12; // tableau offset under a face-down card, in card heights
const UP = 0.27;   // ... under a face-up card
const TAB_IDS = ['t0', 't1', 't2', 't3', 't4', 't5', 't6'];

export default {
  howTo: [
    'Build each foundation (top right) up by suit from ace to king. Win by moving all 52 cards home.',
    'On the tableau, stack cards down in alternating colors: a red 6 on a black 7. Only a king can fill an empty column.',
    'Drag a card (and the cards on it) to move it, or tap it to send it to the best place. Tap the deck to draw.',
    'DRAW 1 or DRAW 3 sets how many cards you turn over. Safe cards jump to the foundations on their own.',
    'U or Ctrl+Z undoes, D or Space draws. Each mode keeps a best time (hi-score) and fewest moves.',
  ],
  mount(stage, api) {
    stage.innerHTML = `
      <div class="toolbar" role="group" aria-label="Options">
        <button type="button" class="px-btn" data-draw="1">DRAW 1</button>
        <button type="button" class="px-btn" data-draw="3">DRAW 3</button>
        <button type="button" class="px-btn so-undo">UNDO</button>
      </div>
      <div class="so-wrap"><div class="so-board" aria-label="Solitaire table" role="group">
        <button type="button" class="so-stock" aria-label="Draw from the deck"></button>
      </div></div>
      <p class="so-best"></p>`;
    const board = stage.querySelector('.so-board');
    const stockBtn = stage.querySelector('.so-stock');
    const undoBtn = stage.querySelector('.so-undo');
    const bestEl = stage.querySelector('.so-best');

    let draw = api.store.get('draw', 1) === 3 ? 3 : 1;
    let s, moves, seconds, started, finished, timer, history, autoTimer;
    const els = new Map(); // card id -> element

    // empty pile outlines (drop targets for empty columns / foundations)
    const slots = {};
    for (const id of ['waste', 'f0', 'f1', 'f2', 'f3', ...TAB_IDS]) {
      const el = document.createElement('div');
      el.className = 'cd-slot';
      el.dataset.drop = id;
      if (id[0] === 'f') el.classList.add('so-found');
      board.appendChild(el);
      slots[id] = el;
    }
    const COL = { stock: 0, waste: 1, f0: 3, f1: 4, f2: 5, f3: 6 };
    TAB_IDS.forEach((id, n) => { COL[id] = n; });
    for (const [id, el] of Object.entries(slots)) place(el, COL[id], id[0] === 't' ? 1 : 0, 0, 0);
    place(stockBtn, 0, 0, 0, 0);

    function place(el, col, row, dx, dy) {
      el.style.setProperty('--col', col);
      el.style.setProperty('--row', row);
      el.style.setProperty('--dx', dx);
      el.style.setProperty('--dy', dy);
    }

    function showBest() {
      const t = api.getBest();
      const m = api.store.get(`bestMoves${draw}`, null);
      bestEl.textContent = `DRAW ${draw} · BEST TIME ${t == null ? '--' : fmt(t)} · FEWEST MOVES ${m ?? '--'}`;
    }

    function newGame(seed) {
      clearInterval(timer);
      clearTimeout(autoTimer);
      api.hideOverlay();
      s = deal(seed == null ? Math.random : seededRandom(seed));
      moves = 0;
      seconds = 0;
      started = false;
      finished = false;
      history = [];
      api.setVariant(String(draw));
      api.setScore(0);
      stage.querySelectorAll('[data-draw]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.draw) === draw)));
      els.forEach((el) => el.remove());
      els.clear();
      showBest();
      render(true);
      status();
    }

    function status(msg) {
      api.setStatus(msg || `Moves: ${moves}`);
    }

    function startClock() {
      if (started) return;
      started = true;
      timer = setInterval(() => { seconds++; api.setScore(seconds); }, 1000);
    }

    function render(instant = false) {
      const order = [];
      const at = (c, col, row, dx, dy, pile, i) => order.push({ c, col, row, dx, dy, pile, i });
      // stock: one back if anything is left
      s.stock.forEach((c, i) => at(c, 0, 0, 0, 0, 'stock', i));
      // waste: draw 3 fans out the top three
      const fan = draw === 3 ? 3 : 1;
      s.waste.forEach((c, i) => {
        const fromTop = s.waste.length - 1 - i;
        const slot = Math.max(0, Math.min(fan, s.waste.length) - 1 - fromTop);
        at(c, 1, 0, fromTop < fan ? slot * 0.24 : 0, 0, 'waste', i);
      });
      s.found.forEach((p, f) => p.forEach((c, i) => at(c, 3 + f, 0, 0, 0, `f${f}`, i)));
      let deepest = 0;
      s.tab.forEach((p, n) => {
        let dy = 0;
        p.forEach((c, i) => {
          at(c, n, 1, 0, dy, `t${n}`, i);
          if (i < p.length - 1) dy += c.up ? UP : DOWN;
        });
        deepest = Math.max(deepest, dy);
      });
      board.style.setProperty('--deep', deepest);

      order.forEach(({ c, col, row, dx, dy, pile, i }, z) => {
        let el = els.get(c.id);
        if (!el) {
          el = document.createElement('div');
          el.className = 'cd';
          el.setAttribute('role', 'img');
          board.appendChild(el);
          els.set(c.id, el);
          el.classList.add('no-anim');
        }
        if (el.dataset.up !== String(c.up)) {
          el.innerHTML = cardFace(c);
          el.dataset.up = String(c.up);
          el.setAttribute('aria-label', cardLabel(c));
        }
        el.dataset.pile = pile;
        el.dataset.i = i;
        el.dataset.drop = pile;
        el.style.zIndex = String(10 + z);
        if (instant) el.classList.add('no-anim');
        place(el, col, row, dx, dy);
        el.style.transform = '';
      });
      // let the browser lay out the new positions before turning motion back on
      requestAnimationFrame(() => els.forEach((el) => el.classList.remove('no-anim')));
      stockBtn.classList.toggle('empty', !s.stock.length);
      stockBtn.setAttribute('aria-label', s.stock.length ? `Draw from the deck (${s.stock.length} left)` : 'Turn the pile back over');
      stockBtn.style.zIndex = String(20 + order.length);
      undoBtn.disabled = !history.length || finished;
    }

    function act(fn) {
      if (finished) return false;
      const before = { s: snapshot(s), moves };
      if (!fn()) return false;
      history.push(before);
      if (history.length > 500) history.shift();
      moves++;
      startClock();
      autoHome();
      render();
      status();
      checkEnd();
      return true;
    }

    // send safe cards home after every move (part of the same undo step)
    function autoHome() {
      let m;
      while ((m = nextAutoMove(s))) moveCards(s, ...m);
    }

    function tryMove(from, i, to) {
      const ok = act(() => moveCards(s, from, i, to));
      api.sfx(ok ? (to[0] === 'f' ? 'score' : 'move') : 'error');
      return ok;
    }

    function smartMove(from, i) {
      const cards = movable(s, from, i);
      if (!cards) return false;
      const pile = pileOf(s, from);
      // a single top card goes home first
      if (cards.length === 1) {
        const f = foundationFor(s, cards[0]);
        if (f && f !== from) return tryMove(from, i, f);
      }
      // otherwise the first column that takes it; skip pointless king shuffles
      const kingAtBottom = cards[0].rank === 13 && from[0] === 't' && i === 0;
      const targets = TAB_IDS.filter((t) => t !== from && canPlace(s, cards, t));
      const nonEmpty = targets.filter((t) => pileOf(s, t).length);
      const to = nonEmpty[0] || (!kingAtBottom && targets[0]);
      if (to) return tryMove(from, i, to);
      api.sfx('error');
      const el = els.get(pile[i].id);
      el?.classList.remove('shake'); void el?.offsetWidth; el?.classList.add('shake');
      return false;
    }

    function drawCard() {
      if (finished) return;
      const r = act(() => drawStock(s, draw));
      api.sfx(r ? 'flip' : 'error');
    }

    function undo() {
      if (!history.length || finished) return;
      const prev = history.pop();
      s = prev.s;
      moves = prev.moves;
      api.sfx('click');
      render();
      status();
    }

    function checkEnd() {
      if (won(s)) { finish(); return; }
      if (canFinish(s)) {
        status('Auto-finishing...');
        const step = () => {
          const m = nextAutoMove(s, true);
          if (!m) { render(); finish(); return; }
          moveCards(s, ...m);
          api.sfx('blip');
          render();
          autoTimer = setTimeout(step, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 45);
        };
        finished = true; // block input while it plays out
        autoTimer = setTimeout(step, 120);
      }
    }

    function finish() {
      finished = true;
      clearInterval(timer);
      api.setScore(seconds);
      const { isNew } = api.submitScore(seconds);
      const key = `bestMoves${draw}`;
      const prevMoves = api.store.get(key, null);
      const newMoves = prevMoves == null || moves < prevMoves;
      if (newMoves) api.store.set(key, moves);
      showBest();
      undoBtn.disabled = true;
      api.sfx('win');
      status('Solved!');
      api.overlay({
        title: 'YOU WIN!',
        lines: [`Time ${fmt(seconds)} · ${moves} moves`, `Draw ${draw}`],
        extra: [isNew && '<p class="new-hi">NEW BEST TIME!</p>', newMoves && '<p class="new-hi">FEWEST MOVES!</p>'].filter(Boolean).join(''),
        button: 'NEW DEAL',
      });
    }

    // ---- input ----
    const offDrag = cardDrag(board, {
      pick(el) {
        if (finished) return null;
        const cards = movable(s, el.dataset.pile, Number(el.dataset.i));
        return cards ? cards.map((c) => els.get(c.id)) : null;
      },
      targetAt: (x, y, carried) => dropTargetAt(x, y, carried),
      drop(el, to) {
        return tryMove(el.dataset.pile, Number(el.dataset.i), to);
      },
      tap(el) {
        if (finished) return;
        if (el.dataset.pile === 'stock') { drawCard(); return; }
        smartMove(el.dataset.pile, Number(el.dataset.i));
      },
      onHover(to) {
        board.querySelectorAll('.drop-ok').forEach((e) => e.classList.remove('drop-ok'));
        if (!to) return;
        const pile = pileOf(s, to);
        const top = pile?.[pile.length - 1];
        (top ? els.get(top.id) : slots[to])?.classList.add('drop-ok');
      },
    });
    // cards glide between piles, but not when the window resizes
    const ro = new ResizeObserver(() => {
      board.classList.add('resizing');
      requestAnimationFrame(() => requestAnimationFrame(() => board.classList.remove('resizing')));
    });
    ro.observe(stage.querySelector('.so-wrap'));
    stockBtn.addEventListener('click', drawCard);
    undoBtn.addEventListener('click', () => { undo(); undoBtn.blur(); });
    stage.querySelector('.toolbar').addEventListener('click', (e) => {
      const b = e.target.closest('[data-draw]');
      if (!b) return;
      draw = Number(b.dataset.draw);
      api.store.set('draw', draw);
      api.sfx('coin');
      newGame();
    });
    function onKey(e) {
      if (e.target.closest?.('input, textarea') || !document.querySelector('.overlay[hidden]')) return;
      if (e.code === 'KeyU' || (e.code === 'KeyZ' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); undo(); }
      else if (e.code === 'KeyD' || (e.code === 'Space' && !e.target.closest?.('button'))) { e.preventDefault(); drawCard(); }
    }
    window.addEventListener('keydown', onKey);

    newGame();
    return {
      restart() { newGame(); },
      destroy() {
        clearInterval(timer);
        clearTimeout(autoTimer);
        finished = true;
        offDrag();
        ro.disconnect();
        window.removeEventListener('keydown', onKey);
      },
      debug: {
        get state() { return s; }, get moves() { return moves; }, get seconds() { return seconds; },
        get finished() { return finished; }, get draw() { return draw; }, get history() { return history.length; },
        newGame, drawCard, undo, smartMove, tryMove,
        /** Everything home except the four kings, which wait in the waste:
         *  one more move wins. */
        nearlyWin() {
          const all = [...s.stock, ...s.waste, ...s.found.flat(), ...s.tab.flat()].map((c) => ({ ...c, up: true }));
          const bySuit = { S: [], H: [], D: [], C: [] };
          all.forEach((c) => bySuit[c.suit].push(c));
          Object.values(bySuit).forEach((p) => p.sort((a, b) => a.rank - b.rank));
          s = {
            stock: [], waste: Object.values(bySuit).map((p) => p[12]),
            found: Object.values(bySuit).map((p) => p.slice(0, 12)), tab: [[], [], [], [], [], [], []],
          };
          els.forEach((el) => el.remove()); els.clear();
          render(true);
        },
        setTime(n) { seconds = n; },
      },
    };
  },
};
