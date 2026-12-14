// Wordtrail: find the theme words hidden in a 6 x 8 letter board. Words snake
// through neighboring letters (diagonals too), never cross, and use every
// letter once. One long trail word names the theme and runs edge to edge.
import './style.css';
import { PUZZLES } from './puzzles.js';

const COLS = 6;
const ROWS = 8;
const EPOCH = new Date(2026, 0, 1);
const BONUS_PER_HINT = 3;

function dayNumber(d = new Date()) {
  const local = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((local - EPOCH) / 86400000);
}
const mod = (n, m) => ((n % m) + m) % m;
const rc = (i) => [Math.floor(i / COLS), i % COLS];
function adjacent(a, b) {
  const [ar, ac] = rc(a);
  const [br, bc] = rc(b);
  return a !== b && Math.abs(ar - br) <= 1 && Math.abs(ac - bc) <= 1;
}
const samePath = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

// Bonus-word dictionary: loaded after the board is on screen.
let dictPromise = null;
function loadDict() {
  dictPromise ||= Promise.all([import('./dict.js'), import('../fiver/words.js')]).then(([d, f]) => ({ words: d.WORDS, five: f.VALID }));
  return dictPromise;
}
function inDict(dict, w) {
  if (w.length === 5) return dict.five.has(w);
  const s = dict.words[w.length];
  if (!s) return false;
  const n = w.length;
  let lo = 0;
  let hi = s.length / n - 1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    const x = s.substr(m * n, n);
    if (x === w) return true;
    if (x < w) lo = m + 1; else hi = m - 1;
  }
  return false;
}

export default {
  howTo: [
    'Find the theme words. Drag through neighboring letters (diagonals count), or tap letters one by one and tap the last letter again to enter the word.',
    'Theme words never cross and together they use every letter. One long TRAIL word names the theme and runs from one edge of the board to the other.',
    `Other real words (4+ letters) fill the hint meter. Every ${BONUS_PER_HINT} earns a HINT, which outlines the letters of a theme word.`,
    'DAILY is the same board for everyone each day: solve it on consecutive days to grow your streak. PRACTICE has a new board whenever you like.',
  ],
  mount(stage, api) {
    stage.innerHTML = `
      <div class="toolbar" role="group" aria-label="Mode">
        <button type="button" class="px-btn" data-mode="daily">DAILY #<span class="wt-day"></span></button>
        <button type="button" class="px-btn" data-mode="practice">PRACTICE</button>
      </div>
      <div class="wt-clue"><p class="wt-clue-k">THEME</p><p class="wt-clue-t"></p></div>
      <div class="wt-wrap">
        <p class="wt-word" aria-live="polite"></p>
        <div class="wt-toast" role="status" aria-live="assertive"></div>
        <div class="wt-board" role="group" aria-label="Letter board, ${COLS} columns by ${ROWS} rows">
          <svg class="wt-lines" viewBox="0 0 ${COLS} ${ROWS}" aria-hidden="true"></svg>
          <div class="wt-cells"></div>
        </div>
      </div>
      <p class="wt-count"></p>
      <div class="wt-actions">
        <button type="button" class="px-btn wt-hint" data-act="hint">HINT <span class="wt-meter" aria-hidden="true"></span></button>
        <button type="button" class="px-btn" data-act="clear">CLEAR</button>
        <button type="button" class="px-btn wt-enter" data-act="enter">ENTER</button>
      </div>`;
    const $ = (s) => stage.querySelector(s);
    const board = $('.wt-board');
    const cellsEl = $('.wt-cells');
    const lines = $('.wt-lines');
    const wordEl = $('.wt-word');
    const toastEl = $('.wt-toast');
    const hintBtn = $('.wt-hint');
    const today = dayNumber();
    $('.wt-day').textContent = today + 1;
    cellsEl.innerHTML = Array.from({ length: COLS * ROWS }, (_, i) => `<button type="button" class="wt-cell" data-i="${i}"></button>`).join('');
    const cellEls = [...cellsEl.children];

    let mode, index, puzzle, names, found, bonus, events, hintsUsed, hintWord, sel, done, toastTimer, finishTimer;
    let dict = null;

    function streak() {
      const last = api.store.get('lastDaily', null);
      return typeof last === 'number' && last >= today - 1 ? api.store.get('streak', 0) || 0 : 0;
    }
    const owner = (i) => names.find((w) => found.includes(w) && puzzle.words[w].includes(i));
    const hintsEarned = () => Math.floor(bonus.length / BONUS_PER_HINT);

    function start(newMode) {
      clearTimeout(finishTimer);
      mode = newMode;
      api.hideOverlay();
      stage.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
      const daily = mod(today, PUZZLES.length);
      if (mode === 'daily') index = daily;
      else {
        let next;
        do { next = Math.floor(Math.random() * PUZZLES.length); } while ((next === index || next === daily) && PUZZLES.length > 2);
        index = next;
      }
      puzzle = PUZZLES[index];
      names = Object.keys(puzzle.words);
      found = [];
      bonus = [];
      events = [];
      hintsUsed = 0;
      hintWord = null;
      sel = [];
      if (mode === 'daily') {
        const s = api.store.get('daily', null);
        if (s && s.day === today) {
          found = (s.found || []).filter((w) => names.includes(w));
          bonus = Array.isArray(s.bonus) ? s.bonus.filter((w) => typeof w === 'string') : [];
          events = Array.isArray(s.events) ? s.events : [];
          hintsUsed = Number(s.hintsUsed) || 0;
          hintWord = names.includes(s.hintWord) && !found.includes(s.hintWord) ? s.hintWord : null;
        }
      }
      done = found.length === names.length;
      $('.wt-clue-t').textContent = puzzle.clue;
      cellEls.forEach((el, i) => { el.textContent = puzzle.grid[i]; });
      api.setScore(streak());
      render();
      status();
    }

    function status() {
      const h = `Hints used: ${hintsUsed}`;
      if (done && mode === 'daily') api.setStatus(`You've finished today's Wordtrail. ${h}. Try PRACTICE for more!`);
      else api.setStatus(`${mode === 'daily' ? `Daily board #${today + 1}` : 'Practice board'} · ${h}`);
    }

    function save() {
      if (mode === 'daily') api.store.set('daily', { day: today, found, bonus, events, hintsUsed, hintWord });
    }

    const center = (i) => { const [r, c] = rc(i); return `${c + 0.5},${r + 0.5}`; };
    function render() {
      cellEls.forEach((el, i) => {
        const w = owner(i);
        const cls = ['wt-cell'];
        if (w) cls.push(w === puzzle.trail ? 'trail' : 'theme');
        else if (sel.includes(i)) cls.push('sel');
        if (hintWord && puzzle.words[hintWord].includes(i)) cls.push('hint');
        el.className = cls.join(' ');
        el.disabled = !!w || done;
        el.setAttribute('aria-label', `${puzzle.grid[i]}${w ? `, part of ${w}` : sel.includes(i) ? ', selected' : ''}`);
      });
      const poly = (path, cls) => `<polyline class="${cls}" points="${path.map(center).join(' ')}"/>`;
      lines.innerHTML = found.map((w) => poly(puzzle.words[w], w === puzzle.trail ? 'trail' : 'theme')).join('') + (sel.length > 1 ? poly(sel, 'sel') : '');
      wordEl.textContent = sel.map((i) => puzzle.grid[i]).join('') || ' ';
      $('.wt-count').textContent = `${found.length} of ${names.length} theme words found`;
      const charges = hintsEarned() - hintsUsed;
      const fill = bonus.length % BONUS_PER_HINT;
      $('.wt-meter').innerHTML = charges > 0 ? '<i class="on"></i>'.repeat(BONUS_PER_HINT) : '<i class="on"></i>'.repeat(fill) + '<i></i>'.repeat(BONUS_PER_HINT - fill);
      hintBtn.disabled = done || charges <= 0 || !!hintWord;
      hintBtn.classList.toggle('ready', !hintBtn.disabled);
      hintBtn.setAttribute('aria-label', charges > 0 ? `Hint ready (${charges})` : `Hint: ${fill} of ${BONUS_PER_HINT} bonus words`);
      $('.wt-enter').disabled = done || sel.length < 2;
      $('[data-act="clear"]').disabled = done || sel.length === 0;
    }

    function toast(msg, ms = 1400) {
      toastEl.textContent = msg;
      toastEl.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms);
    }

    function shake() {
      board.classList.remove('shake');
      void board.offsetWidth;
      board.classList.add('shake');
    }

    async function submit() {
      if (done || !sel.length) return;
      const path = sel;
      const word = path.map((i) => puzzle.grid[i]).join('');
      sel = [];
      if (word.length < 4) { toast('TOO SHORT'); api.sfx('error'); shake(); render(); return; }
      const hit = names.find((w) => samePath(puzzle.words[w], path));
      if (hit) {
        if (found.includes(hit)) { toast('ALREADY FOUND'); render(); return; }
        found.push(hit);
        events.push(hit === puzzle.trail ? 'trail' : 'theme');
        if (hintWord === hit) hintWord = null;
        api.sfx(hit === puzzle.trail ? 'win' : 'score');
        toast(hit === puzzle.trail ? 'TRAIL WORD!' : 'THEME WORD!');
        done = found.length === names.length;
        save();
        render();
        if (done) finish();
        return;
      }
      const lower = word.toLowerCase();
      if (bonus.includes(lower)) { toast('ALREADY FOUND'); render(); return; }
      render();
      if (!dict) dict = await loadDict().catch(() => null);
      if (!stage.isConnected) return;
      if (dict && inDict(dict, lower)) {
        bonus.push(lower);
        const ready = bonus.length % BONUS_PER_HINT === 0;
        toast(ready ? 'HINT READY!' : 'BONUS WORD');
        api.sfx(ready ? 'coin' : 'blip');
        save();
        render();
      } else {
        toast(names.includes(word) ? 'NOT HERE' : 'NOT A WORD');
        api.sfx('error');
        shake();
      }
    }

    function useHint() {
      if (done || hintWord || hintsEarned() - hintsUsed <= 0) return;
      hintWord = names.find((w) => w !== puzzle.trail && !found.includes(w)) || names.find((w) => !found.includes(w));
      hintsUsed++;
      events.push('hint');
      api.sfx('flip');
      save();
      render();
      status();
    }

    function finish() {
      clearTimeout(finishTimer);
      let s = api.store.get('streak', 0) || 0;
      let isNew = false;
      if (mode === 'daily') {
        const last = api.store.get('lastDaily', null);
        if (last !== today) {
          s = last === today - 1 ? s + 1 : 1;
          api.store.set('streak', s);
          api.store.set('lastDaily', today);
        }
        api.setScore(s);
        isNew = api.submitScore(s).isNew;
      }
      status();
      const icons = events.map((e) => (e === 'trail' ? '🟡' : e === 'hint' ? '💡' : '🔵')).join('');
      const text = `em.million. Wordtrail ${mode === 'daily' ? `#${today + 1}` : 'practice'}\n"${puzzle.clue}"\n${icons}`;
      finishTimer = setTimeout(() => {
        if (!stage.isConnected) return;
        api.sfx('win');
        const box = api.overlay({
          title: 'TRAIL COMPLETE!',
          lines: [`${puzzle.trail} · ${names.length} theme words`, `Hints used: ${hintsUsed}`, mode === 'daily' ? `Daily streak: ${s}` : 'Practice board'],
          extra: `${isNew ? '<p class="new-hi">NEW BEST STREAK!</p>' : ''}<p class="wt-share" aria-hidden="true">${icons}</p><p><button type="button" class="px-btn wt-copy">COPY RESULT</button></p>`,
          button: mode === 'daily' ? 'PLAY PRACTICE' : 'NEXT BOARD',
          onButton: () => start('practice'),
        });
        box.querySelector('.wt-copy').addEventListener('click', (e) => {
          const btn = e.currentTarget;
          try {
            navigator.clipboard.writeText(text).then(() => { btn.textContent = 'COPIED!'; }, () => { btn.textContent = 'COPY FAILED'; });
          } catch {
            btn.textContent = 'COPY FAILED';
          }
        });
      }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 150 : 900);
    }

    // ---- input: drag, tap-by-tap and keyboard ----
    const free = (i) => !owner(i);
    function tap(i) {
      if (done || !free(i)) return;
      const last = sel[sel.length - 1];
      if (sel.length && i === last) { submit(); return; }
      const at = sel.indexOf(i);
      if (at >= 0) sel = sel.slice(0, at + 1);
      else if (sel.length && adjacent(last, i)) sel = [...sel, i];
      else sel = [i];
      api.sfx('click');
      render();
    }

    let drag = null;
    function cellAt(x, y, strict) {
      const r = board.getBoundingClientRect();
      const fx = ((x - r.left) / r.width) * COLS;
      const fy = ((y - r.top) / r.height) * ROWS;
      if (fx < 0 || fy < 0 || fx >= COLS || fy >= ROWS) return -1;
      // while dragging, only the middle of a cell counts, so diagonals are easy
      if (strict && (Math.abs((fx % 1) - 0.5) > 0.36 || Math.abs((fy % 1) - 0.5) > 0.36)) return -1;
      return Math.floor(fy) * COLS + Math.floor(fx);
    }
    board.addEventListener('pointerdown', (e) => {
      if (done || e.button > 0) return;
      const i = cellAt(e.clientX, e.clientY, false);
      if (i < 0 || !free(i)) return;
      e.preventDefault();
      board.setPointerCapture?.(e.pointerId);
      drag = { start: i, path: [i], moved: false };
    });
    board.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const i = cellAt(e.clientX, e.clientY, true);
      const p = drag.path;
      if (i < 0 || i === p[p.length - 1] || !free(i)) return;
      if (p.length > 1 && i === p[p.length - 2]) p.pop();
      else if (!p.includes(i) && adjacent(p[p.length - 1], i)) p.push(i);
      else return;
      drag.moved = true;
      sel = [...p];
      api.sfx('click');
      render();
    });
    function endDrag(e) {
      if (!drag) return;
      const d = drag;
      drag = null;
      if (e.type === 'pointercancel') { sel = []; render(); return; }
      if (d.moved) { if (sel.length > 1) submit(); }
      else tap(d.start);
    }
    board.addEventListener('pointerup', endDrag);
    board.addEventListener('pointercancel', endDrag);
    // keyboard: Enter / Space on a letter works like a tap
    cellsEl.addEventListener('keydown', (e) => {
      const b = e.target.closest('[data-i]');
      if (!b || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      tap(Number(b.dataset.i));
    });
    cellsEl.addEventListener('click', (e) => e.preventDefault());

    stage.querySelector('.wt-actions').addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (!b || b.disabled) return;
      if (b.dataset.act === 'hint') useHint();
      else if (b.dataset.act === 'clear') { sel = []; render(); }
      else if (b.dataset.act === 'enter') submit();
    });
    stage.querySelector('.toolbar').addEventListener('click', (e) => {
      const b = e.target.closest('[data-mode]');
      if (b) { api.sfx('coin'); start(b.dataset.mode); b.blur(); }
    });

    start('daily');
    // fetch the bonus-word list when the player first touches the board (or after a
    // few seconds), so it never competes with the page's first paint
    const preload = () => { clearTimeout(preloadTimer); stage.removeEventListener('pointerdown', preload); loadDict().then((d) => { dict = d; }).catch(() => {}); };
    const preloadTimer = setTimeout(preload, 4000);
    stage.addEventListener('pointerdown', preload);

    return {
      restart() { start('practice'); },
      destroy() { clearTimeout(toastTimer); clearTimeout(finishTimer); clearTimeout(preloadTimer); drag = null; },
      debug: {
        get puzzle() { return puzzle; }, get found() { return found; }, get done() { return done; },
        get hintsUsed() { return hintsUsed; }, get hintWord() { return hintWord; }, get bonus() { return bonus; },
        get mode() { return mode; },
        async trace(path) { sel = [...path]; render(); await submit(); },
        tap,
        // test helpers: paths on the board that spell bonus words / non-words
        async paths(kind, count = 1) {
          const d = dict || (dict = await loadDict());
          const out = [];
          const seen = new Set();
          const walk = (path) => {
            if (out.length >= count) return;
            const w = path.map((i) => puzzle.grid[i]).join('');
            if (path.length === (kind === 'junk' ? 4 : path.length) && path.length >= 4) {
              const real = inDict(d, w.toLowerCase());
              const theme = names.includes(w);
              if (!theme && !seen.has(w) && (kind === 'junk' ? !real : real)) { seen.add(w); out.push([...path]); }
              if (kind === 'junk') return;
            }
            if (path.length >= 6) return;
            for (let j = 0; j < COLS * ROWS; j++) if (free(j) && !path.includes(j) && adjacent(path[path.length - 1], j)) walk([...path, j]);
          };
          for (let i = 0; i < COLS * ROWS && out.length < count; i++) if (free(i)) walk([i]);
          return out;
        },
      },
    };
  },
};
