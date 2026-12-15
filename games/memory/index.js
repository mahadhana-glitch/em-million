// Memory Match: flip two cards, find the 8 pairs. Fewer moves = better score.
import './style.css';
import { pixelSVG } from '../../src/pixel.js';

// Original 10x10 pixel icons.
const ICONS = [
  { name: 'Heart', color: 'var(--rose)', px: ['..........', '.xx...xx..', 'xxxx.xxxx.', 'xwxxxxxxx.', 'xxxxxxxxx.', '.xxxxxxx..', '..xxxxx...', '...xxx....', '....x.....', '..........'] },
  { name: 'Star', color: 'var(--yellow)', px: ['....xx....', '....xx....', '...xxxx...', 'xxxxxxxxxx', '.xxxxxxxx.', '..xxxxxx..', '..xxxxxx..', '.xxx..xxx.', '.xx....xx.', '..........'] },
  { name: 'Key', color: 'var(--orange)', px: ['...xxxx...', '..xx..xx..', '..x....x..', '..xx..xx..', '...xxxx...', '....xx....', '....xxx...', '....xx....', '....xxxx..', '....xx....'] },
  { name: 'Gem', color: 'var(--cyan)', px: ['..........', '..xxxxxx..', '.xwwxxxxx.', 'xxxxxxxxxx', '.xxxxxxxx.', '..xxxxxx..', '...xxxx...', '....xx....', '..........', '..........'] },
  { name: 'Moon', color: 'var(--text)', px: ['...xxxx...', '..xxx.....', '.xxx......', '.xxx......', '.xxx......', '.xxx......', '.xxxx.....', '..xxxxx.x.', '...xxxxx..', '..........'] },
  { name: 'Bolt', color: 'var(--lime)', px: ['.....xxx..', '....xxx...', '...xxx....', '..xxxxxx..', '....xxx...', '...xxx....', '..xxx.....', '.xx.......', 'x.........', '..........'] },
  { name: 'Crown', color: 'var(--purple)', px: ['..........', 'x...xx...x', 'xx..xx..xx', 'xxx.xx.xxx', 'xxxxxxxxxx', 'xwxxwxxwxx', 'xxxxxxxxxx', 'xxxxxxxxxx', '..........', '..........'] },
  { name: 'Rocket', color: 'var(--green)', px: ['....xx....', '...xxxx...', '...xwwx...', '...xwwx...', '...xxxx...', '..xxxxxx..', '.xx.xx.xx.', '.x..rr..x.', '....rr....', '.....r....'] },
];

export default {
  howTo: [
    'Click or tap a card to flip it, then flip a second one.',
    'If the two match they stay face up. If not, they flip back. Try to remember them!',
    'Each pair of flips is one move. Find all 8 pairs in as few moves as you can.',
    'Your fewest moves is your hi-score. Your best time is saved as well.',
  ],
  mount(stage, api) {
    stage.innerHTML = `<div class="mm-info"><span id="mm-pairs"></span><span id="mm-time"></span></div><div class="mm-board"></div>`;
    const boardEl = stage.querySelector('.mm-board');
    const pairsEl = stage.querySelector('#mm-pairs');
    const timeEl = stage.querySelector('#mm-time');
    const art = ICONS.map((ic) => pixelSVG(ic.px, { x: ic.color, w: 'var(--mm-shine)', r: 'var(--rose)' }, { title: ic.name }));

    let deck, firstPick, lock, moves, found, timer, startTime, seconds, flipBack;

    function reset() {
      clearInterval(timer);
      clearTimeout(flipBack);
      deck = [...ICONS.keys(), ...ICONS.keys()].map((icon) => ({ icon, up: false, done: false }));
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      firstPick = null;
      lock = false;
      moves = 0;
      found = 0;
      seconds = 0;
      timer = null;
      api.setScore(0);
      api.setStatus('Flip a card to start the clock');
      boardEl.innerHTML = deck.map((c, i) => `
        <button type="button" class="mm-card" data-i="${i}" aria-label="Hidden card">
          <span class="mm-inner"><span class="mm-back"><i></i><i></i></span><span class="mm-front">${art[c.icon]}</span></span>
        </button>`).join('');
      update();
    }

    function update() {
      pairsEl.textContent = `PAIRS ${found}/${ICONS.length}`;
      timeEl.textContent = `TIME ${seconds}s`;
      [...boardEl.children].forEach((b, i) => {
        const c = deck[i];
        b.classList.toggle('up', c.up || c.done);
        b.classList.toggle('done', c.done);
        b.setAttribute('aria-label', c.up || c.done ? `${ICONS[c.icon].name}${c.done ? ', matched' : ''}` : 'Hidden card');
        b.disabled = c.done;
      });
    }

    function flip(i) {
      const c = deck[i];
      if (lock || c.up || c.done) return;
      if (!timer) {
        startTime = performance.now();
        api.setStatus('');
        timer = setInterval(() => { seconds = Math.floor((performance.now() - startTime) / 1000); timeEl.textContent = `TIME ${seconds}s`; }, 250);
      }
      c.up = true;
      api.sfx('flip');
      if (firstPick === null) {
        firstPick = i;
        update();
        return;
      }
      moves++;
      api.setScore(moves);
      const a = deck[firstPick];
      if (a.icon === c.icon) {
        a.done = c.done = true;
        a.up = c.up = false;
        found++;
        firstPick = null;
        api.sfx('eat');
        update();
        if (found === ICONS.length) finish();
      } else {
        lock = true;
        update();
        const prev = firstPick;
        firstPick = null;
        flipBack = setTimeout(() => {
          deck[prev].up = false;
          c.up = false;
          lock = false;
          update();
        }, 800);
      }
    }

    function finish() {
      clearInterval(timer);
      seconds = Math.max(1, Math.round((performance.now() - startTime) / 1000));
      update();
      api.sfx('win');
      const { isNew } = api.submitScore(moves);
      const bestTime = api.store.get('bestTime', null);
      const newTime = bestTime === null || seconds < bestTime;
      if (newTime) api.store.set('bestTime', seconds);
      api.overlay({
        title: 'ALL PAIRS FOUND!',
        lines: [`Moves: ${moves}`, `Time: ${seconds}s (best ${newTime ? seconds : bestTime}s)`],
        extra: isNew ? '<p class="new-hi">NEW HI-SCORE!</p>' : newTime ? '<p class="new-hi">NEW BEST TIME!</p>' : '',
      });
    }

    boardEl.addEventListener('click', (e) => {
      const b = e.target.closest('.mm-card');
      if (b) flip(+b.dataset.i);
    });

    reset();
    return {
      restart: reset,
      destroy() { clearInterval(timer); clearTimeout(flipBack); },
      debug: {
        get deck() { return deck; },
        get moves() { return moves; },
        flip,
        solve() {
          for (let k = 0; k < ICONS.length; k++) {
            const pair = deck.map((c, i) => (c.icon === k ? i : -1)).filter((i) => i >= 0);
            flip(pair[0]);
            flip(pair[1]);
          }
        },
      },
    };
  },
};
