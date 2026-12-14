// Fiver: guess the hidden five-letter word in six tries.
import './style.css';
import { ANSWERS, VALID } from './words.js';

const ROWS = 6;
const LEN = 5;
const EPOCH = new Date(2026, 0, 1);
const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', '>zxcvbnm<'];
const RANK = { absent: 1, present: 2, correct: 3 };

function dayNumber(d = new Date()) {
  const local = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((local - EPOCH) / 86400000);
}

export function scoreGuess(guess, answer) {
  const res = Array(LEN).fill('absent');
  const left = {};
  for (let i = 0; i < LEN; i++) {
    if (guess[i] === answer[i]) res[i] = 'correct';
    else left[answer[i]] = (left[answer[i]] || 0) + 1;
  }
  for (let i = 0; i < LEN; i++) {
    if (res[i] !== 'correct' && left[guess[i]] > 0) {
      res[i] = 'present';
      left[guess[i]]--;
    }
  }
  return res;
}

export default {
  howTo: [
    'Guess the hidden five-letter word in six tries. Type, or use the on-screen keyboard, then press ENTER.',
    'Green: right letter, right spot. Yellow: the letter is in the word but somewhere else. Grey: not in the word.',
    'DAILY gives everyone the same word each day. PRACTICE gives you a fresh word as often as you like.',
    'Win in a row to build your streak. Your best streak is your hi-score.',
  ],
  mount(stage, api) {
    stage.innerHTML = `
      <div class="toolbar" role="group" aria-label="Mode">
        <button type="button" class="px-btn" data-mode="daily">DAILY #<span id="fv-day"></span></button>
        <button type="button" class="px-btn" data-mode="practice">PRACTICE</button>
      </div>
      <div class="fv-toast" role="status" aria-live="assertive"></div>
      <div class="fv-board" role="grid" aria-label="Guesses"></div>
      <div class="fv-keys" aria-label="Keyboard">
        ${KEY_ROWS.map((row) => `<div class="fv-krow">${[...row].map((k) => {
          if (k === '>') return '<button type="button" class="fv-key wide" data-k="enter">ENTER</button>';
          if (k === '<') return '<button type="button" class="fv-key wide" data-k="back" aria-label="DEL (delete letter)">DEL</button>';
          return `<button type="button" class="fv-key" data-k="${k}">${k}</button>`;
        }).join('')}</div>`).join('')}
      </div>`;
    const boardEl = stage.querySelector('.fv-board');
    const toastEl = stage.querySelector('.fv-toast');
    const keyEls = Object.fromEntries([...stage.querySelectorAll('[data-k]')].map((b) => [b.dataset.k, b]));
    const today = dayNumber();
    stage.querySelector('#fv-day').textContent = today + 1;

    let mode, answer, guesses, current, done, won, toastTimer, revealRow = -1;

    boardEl.innerHTML = Array.from({ length: ROWS }, () => `<div class="fv-row" role="row">${'<div class="fv-tile" role="gridcell"></div>'.repeat(LEN)}</div>`).join('');
    const rowEls = [...boardEl.children];

    function streak() { return api.store.get('streak', 0) || 0; }

    function start(newMode) {
      mode = newMode;
      api.hideOverlay();
      stage.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
      current = '';
      revealRow = -1;
      if (mode === 'daily') {
        answer = ANSWERS[((today % ANSWERS.length) + ANSWERS.length) % ANSWERS.length];
        const saved = api.store.get('daily', null);
        const ok = saved && saved.day === today && Array.isArray(saved.guesses);
        guesses = ok ? saved.guesses.filter((g) => typeof g === 'string' && g.length === LEN) : [];
      } else {
        let next;
        do { next = ANSWERS[Math.floor(Math.random() * ANSWERS.length)]; } while (next === answer && ANSWERS.length > 1);
        answer = next;
        guesses = [];
      }
      won = guesses.includes(answer);
      done = won || guesses.length >= ROWS;
      api.setScore(streak());
      render();
      if (done && mode === 'daily') {
        api.setStatus(won ? "You've solved today's Fiver. Try PRACTICE for more!" : "Today's Fiver is over. Try PRACTICE for more!");
      } else {
        api.setStatus(mode === 'daily' ? `Daily puzzle #${today + 1}` : 'Practice word: play as many as you like');
      }
    }

    function saveDaily() {
      if (mode === 'daily') api.store.set('daily', { day: today, guesses });
    }

    function toast(msg, ms = 1400) {
      toastEl.textContent = msg;
      toastEl.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms);
    }

    function render() {
      const keyState = {};
      rowEls.forEach((rowEl, r) => {
        const g = guesses[r];
        const res = g ? scoreGuess(g, answer) : null;
        const tiles = rowEl.children;
        for (let i = 0; i < LEN; i++) {
          const t = tiles[i];
          let letter = '';
          let cls = 'fv-tile';
          if (g) {
            letter = g[i];
            cls += ` ${res[i]}`;
            if (r === revealRow) { cls += ' reveal'; t.style.animationDelay = `${i * 0.18}s`; }
            if (!keyState[letter] || RANK[res[i]] > RANK[keyState[letter]]) keyState[letter] = res[i];
          } else if (r === guesses.length && !done) {
            letter = current[i] || '';
            if (letter) cls += ' filled';
          }
          t.className = cls;
          t.textContent = letter;
          t.setAttribute('aria-label', letter ? `${letter}${g ? ` ${res[i]}` : ''}` : 'empty');
        }
      });
      for (const [k, el] of Object.entries(keyEls)) {
        if (k.length === 1) el.className = `fv-key${keyState[k] ? ` ${keyState[k]}` : ''}`;
      }
    }

    function shake() {
      const row = rowEls[guesses.length];
      row.classList.remove('shake');
      void row.offsetWidth;
      row.classList.add('shake');
      api.sfx('error');
    }

    function submit() {
      if (done) return;
      if (current.length < LEN) { toast('NOT ENOUGH LETTERS'); return shake(); }
      if (!VALID.has(current)) { toast('NOT IN WORD LIST'); return shake(); }
      guesses.push(current);
      revealRow = guesses.length - 1;
      current = '';
      won = guesses.at(-1) === answer;
      done = won || guesses.length >= ROWS;
      saveDaily();
      render();
      api.sfx(won ? 'score' : 'flip');
      if (done) finish();
    }

    function finish() {
      let s = streak();
      s = won ? s + 1 : 0;
      api.store.set('streak', s);
      api.setScore(s);
      const { isNew } = api.submitScore(s);
      const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 1300;
      setTimeout(() => {
        if (!stage.isConnected) return;
        api.sfx(won ? 'win' : 'lose');
        const praise = ['GENIUS!', 'BRILLIANT!', 'SUPERB!', 'NICE ONE!', 'GOOD!', 'PHEW!'][guesses.length - 1];
        const box = api.overlay({
          title: won ? praise : 'OUT OF TRIES',
          lines: [won ? `Solved in ${guesses.length}/6` : `The word was ${answer.toUpperCase()}`, `Streak: ${s}`],
          extra: `${isNew ? '<p class="new-hi">NEW BEST STREAK!</p>' : ''}<p><button type="button" class="px-btn fv-share">COPY RESULT</button></p>`,
          button: mode === 'daily' ? 'PLAY PRACTICE' : 'NEXT WORD',
          onButton: () => start('practice'),
        });
        box.querySelector('.fv-share').addEventListener('click', (e) => {
          const grid = guesses.map((g) => scoreGuess(g, answer).map((r) => (r === 'correct' ? '🟩' : r === 'present' ? '🟨' : '⬛')).join('')).join('\n');
          const text = `em.million. Fiver ${mode === 'daily' ? `#${today + 1}` : 'practice'} ${won ? guesses.length : 'X'}/6\n${grid}`;
          const btn = e.currentTarget;
          const ok = () => { btn.textContent = 'COPIED!'; };
          try {
            navigator.clipboard.writeText(text).then(ok, () => { btn.textContent = 'COPY FAILED'; });
          } catch {
            btn.textContent = 'COPY FAILED';
          }
        });
      }, delay);
    }

    function press(k) {
      if (done) return;
      if (k === 'enter') return submit();
      if (k === 'back') { current = current.slice(0, -1); render(); return; }
      if (/^[a-z]$/.test(k) && current.length < LEN) {
        current += k;
        api.sfx('click');
        render();
      }
    }

    stage.querySelector('.fv-keys').addEventListener('click', (e) => {
      const b = e.target.closest('[data-k]');
      if (b) { press(b.dataset.k); b.blur(); }
    });
    stage.querySelector('.toolbar').addEventListener('click', (e) => {
      const b = e.target.closest('[data-mode]');
      if (b) { api.sfx('coin'); start(b.dataset.mode); b.blur(); }
    });
    function onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest?.('input, textarea')) return;
      if (!document.querySelector('.overlay[hidden]')) return; // an end screen is open
      if (e.key === 'Enter') {
        // Enter on a button outside the game (e.g. the header) keeps its normal job
        if (e.target.closest?.('button') && !stage.contains(e.target)) return;
        e.preventDefault();
        press('enter');
      } else if (e.key === 'Backspace') { e.preventDefault(); press('back'); }
      else if (/^[a-zA-Z]$/.test(e.key)) press(e.key.toLowerCase());
    }
    window.addEventListener('keydown', onKey);

    start('daily');
    return {
      // RESTART never resets the daily puzzle; it deals a new practice word.
      restart() { start('practice'); },
      destroy() { window.removeEventListener('keydown', onKey); clearTimeout(toastTimer); },
      debug: { get answer() { return answer; }, get done() { return done; }, press, type(w) { [...w].forEach(press); } },
    };
  },
};
