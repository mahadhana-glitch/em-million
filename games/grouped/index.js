// Grouped: sort sixteen words into four hidden groups of four.
import './style.css';
import { PUZZLES } from './puzzles.js';

const EPOCH = new Date(2026, 0, 1);
const MAX_MISTAKES = 4;
const LEVELS = ['yellow', 'green', 'blue', 'purple'];
const EMOJI = ['🟨', '🟩', '🟦', '🟪'];

function dayNumber(d = new Date()) {
  const local = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((local - EPOCH) / 86400000);
}

/** Small seeded random generator, so the daily tile order is the same for everyone. */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(list, rand = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function parsePuzzle(p) {
  return p.map((s, level) => {
    const [label, words] = s.split('|');
    return { label, words: words.split(' '), level };
  });
}

const mod = (n, m) => ((n % m) + m) % m;

export default {
  howTo: [
    'Find four groups of four words that share something. Pick four words, then press SUBMIT.',
    'You can make 4 mistakes. "ONE AWAY" means three of your four words belong together.',
    'Groups go from yellow (easiest) to purple (trickiest). Watch out for words that seem to fit two groups.',
    'DAILY is the same puzzle for everyone each day. PRACTICE deals as many puzzles as you like. Wins in a row build your streak.',
  ],
  mount(stage, api) {
    stage.innerHTML = `
      <div class="toolbar" role="group" aria-label="Mode">
        <button type="button" class="px-btn" data-mode="daily">DAILY #<span class="gr-day"></span></button>
        <button type="button" class="px-btn" data-mode="practice">PRACTICE</button>
      </div>
      <div class="gr-wrap">
        <div class="gr-toast" role="status" aria-live="assertive"></div>
        <div class="gr-solved"></div>
        <div class="gr-grid" role="group" aria-label="Words"></div>
      </div>
      <p class="gr-mistakes" aria-live="polite"></p>
      <div class="gr-actions">
        <button type="button" class="px-btn" data-act="shuffle">SHUFFLE</button>
        <button type="button" class="px-btn" data-act="clear">DESELECT ALL</button>
        <button type="button" class="px-btn gr-submit" data-act="submit">SUBMIT</button>
      </div>`;
    const solvedEl = stage.querySelector('.gr-solved');
    const gridEl = stage.querySelector('.gr-grid');
    const toastEl = stage.querySelector('.gr-toast');
    const mistakesEl = stage.querySelector('.gr-mistakes');
    const submitBtn = stage.querySelector('.gr-submit');
    const clearBtn = stage.querySelector('[data-act="clear"]');
    const today = dayNumber();
    stage.querySelector('.gr-day').textContent = today + 1;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let mode, index, groups, order, selected, solved, guesses, mistakes, done, won, toastTimer, finishTimer;

    function streak() { return api.store.get('streak', 0) || 0; }

    /** Applies one guess to the state. Returns 'solved' | 'oneaway' | 'miss' | 'repeat'. */
    function applyGuess(words) {
      const key = [...words].sort().join();
      if (guesses.some((g) => [...g].sort().join() === key)) return 'repeat';
      guesses.push([...words]);
      const hit = groups.find((g) => !solved.includes(g.level) && words.every((w) => g.words.includes(w)));
      if (hit) {
        solved.push(hit.level);
        order = order.filter((w) => !hit.words.includes(w));
        if (solved.length === 4) { done = true; won = true; }
        return 'solved';
      }
      mistakes++;
      const best = Math.max(...groups.filter((g) => !solved.includes(g.level)).map((g) => words.filter((w) => g.words.includes(w)).length));
      if (mistakes >= MAX_MISTAKES) { done = true; won = false; }
      return best === 3 ? 'oneaway' : 'miss';
    }

    function revealRest() {
      for (const g of groups) if (!solved.includes(g.level)) solved.push(g.level);
      order = [];
    }

    function start(newMode) {
      clearTimeout(finishTimer);
      mode = newMode;
      api.hideOverlay();
      stage.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
      if (mode === 'daily') {
        index = mod(today, PUZZLES.length);
      } else {
        const daily = mod(today, PUZZLES.length);
        let next;
        do { next = Math.floor(Math.random() * PUZZLES.length); } while ((next === index || next === daily) && PUZZLES.length > 2);
        index = next;
      }
      groups = parsePuzzle(PUZZLES[index]);
      const words = groups.flatMap((g) => g.words);
      order = mode === 'daily' ? shuffle(words, seeded(today * 7919 + 17)) : shuffle(words);
      selected = new Set();
      solved = [];
      guesses = [];
      mistakes = 0;
      done = false;
      won = false;
      if (mode === 'daily') {
        const saved = api.store.get('daily', null);
        if (saved && saved.day === today && Array.isArray(saved.guesses)) {
          for (const g of saved.guesses) {
            if (done) break;
            if (Array.isArray(g) && g.length === 4 && g.every((w) => words.includes(w))) applyGuess(g);
          }
          if (done && !won) revealRest();
        }
      }
      api.setScore(streak());
      render();
      if (done && mode === 'daily') {
        api.setStatus(won ? "You've solved today's Grouped. Try PRACTICE for more!" : "Today's Grouped is over. Try PRACTICE for more!");
      } else {
        api.setStatus(mode === 'daily' ? `Daily puzzle #${today + 1}` : 'Practice puzzle: play as many as you like');
      }
    }

    function render() {
      solvedEl.innerHTML = solved.map((lv) => {
        const g = groups[lv];
        return `<div class="gr-group ${LEVELS[lv]}" role="group" aria-label="${g.label}: ${g.words.join(', ')}">
          <p class="gr-label">${g.label}</p><p class="gr-words">${g.words.join(', ')}</p></div>`;
      }).join('');
      gridEl.innerHTML = order.map((w) => `<button type="button" class="gr-tile${w.length > 8 ? ' xl' : w.length > 6 ? ' lg' : ''}" data-w="${w}" aria-pressed="${selected.has(w)}">${w}</button>`).join('');
      gridEl.hidden = order.length === 0;
      const left = MAX_MISTAKES - mistakes;
      mistakesEl.innerHTML = done ? '' : `MISTAKES LEFT <span class="gr-dots" role="img" aria-label="${left} of ${MAX_MISTAKES}">${'<i></i>'.repeat(left)}${'<i class="used"></i>'.repeat(mistakes)}</span>`;
      submitBtn.disabled = done || selected.size !== 4;
      clearBtn.disabled = done || selected.size === 0;
      stage.querySelector('[data-act="shuffle"]').disabled = done;
    }

    function toast(msg, ms = 1500) {
      toastEl.textContent = msg;
      toastEl.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms);
    }

    function saveDaily() {
      if (mode === 'daily') api.store.set('daily', { day: today, guesses });
    }

    function toggle(w) {
      if (done) return;
      if (selected.has(w)) selected.delete(w);
      else if (selected.size < 4) selected.add(w);
      else return;
      api.sfx('click');
      render();
    }

    function submit() {
      if (done || selected.size !== 4) return;
      const words = [...selected];
      const result = applyGuess(words);
      if (result === 'repeat') { toast('ALREADY GUESSED!'); api.sfx('error'); return; }
      saveDaily();
      if (result === 'solved') {
        selected.clear();
        api.sfx('score');
        render();
        const bar = solvedEl.lastElementChild;
        if (bar && !reduced) bar.classList.add('pop');
      } else {
        api.sfx('error');
        if (result === 'oneaway') toast('ONE AWAY...');
        if (done) selected.clear();
        render();
        if (!reduced) gridEl.querySelectorAll('[aria-pressed="true"]').forEach((t) => t.classList.add('shake'));
      }
      if (done) finish();
    }

    function shareText() {
      const rows = guesses.map((g) => g.map((w) => EMOJI[groups.find((x) => x.words.includes(w)).level]).join(''));
      return `em.million. Grouped ${mode === 'daily' ? `#${today + 1}` : 'practice'}\n${rows.join('\n')}`;
    }

    function finish() {
      if (!won) revealRest();
      render();
      let s = streak();
      s = won ? s + 1 : 0;
      api.store.set('streak', s);
      api.setScore(s);
      const { isNew } = api.submitScore(s);
      finishTimer = setTimeout(() => {
        if (!stage.isConnected) return;
        api.sfx(won ? 'win' : 'lose');
        const box = api.overlay({
          title: won ? (mistakes === 0 ? 'PERFECT!' : 'SOLVED!') : 'NEXT TIME!',
          lines: [won ? `Mistakes: ${mistakes} of ${MAX_MISTAKES}` : 'All four groups are shown on the board.', `Streak: ${s}`],
          extra: `${isNew ? '<p class="new-hi">NEW BEST STREAK!</p>' : ''}<pre class="gr-share" aria-hidden="true">${shareText().split('\n').slice(1).join('\n')}</pre><p><button type="button" class="px-btn gr-copy">COPY RESULT</button></p>`,
          button: mode === 'daily' ? 'PLAY PRACTICE' : 'NEXT PUZZLE',
          onButton: () => start('practice'),
        });
        box.querySelector('.gr-copy').addEventListener('click', (e) => {
          const btn = e.currentTarget;
          try {
            navigator.clipboard.writeText(shareText()).then(() => { btn.textContent = 'COPIED!'; }, () => { btn.textContent = 'COPY FAILED'; });
          } catch {
            btn.textContent = 'COPY FAILED';
          }
        });
      }, reduced ? 150 : 1100);
    }

    gridEl.addEventListener('click', (e) => {
      const t = e.target.closest('[data-w]');
      if (t) toggle(t.dataset.w);
    });
    stage.querySelector('.gr-actions').addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (!b || b.disabled) return;
      if (b.dataset.act === 'submit') submit();
      else if (b.dataset.act === 'clear') { selected.clear(); api.sfx('click'); render(); }
      else if (b.dataset.act === 'shuffle') { order = shuffle(order); api.sfx('flip'); render(); }
    });
    stage.querySelector('.toolbar').addEventListener('click', (e) => {
      const b = e.target.closest('[data-mode]');
      if (b) { api.sfx('coin'); start(b.dataset.mode); b.blur(); }
    });

    start('daily');
    return {
      // RESTART never resets the daily puzzle; it deals a new practice one.
      restart() { start('practice'); },
      destroy() { clearTimeout(toastTimer); clearTimeout(finishTimer); },
      debug: {
        get groups() { return groups; }, get done() { return done; }, get mistakes() { return mistakes; },
        get mode() { return mode; }, get solved() { return solved; },
        pick(words) { selected = new Set(words); render(); }, submit,
      },
    };
  },
};
