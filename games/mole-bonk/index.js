// Mole Bonk: 30 seconds, nine holes. Bonk the moles, leave the bombs alone.
import './style.css';
import { pixelSVG } from '../../src/pixel.js';

const ROUND = 30;
const COMBO_WINDOW = 900; // ms between bonks to keep a combo going
const MAX_COMBO = 5;
const BOMB_PENALTY = 30;

const MOLE = pixelSVG([
  '....dddddd....',
  '...dmmmmmmd...',
  '..dmmmmmmmmd..',
  '..dmwkmmwkmd..',
  '.dmmkkmmkkmmd.',
  '.dmmmmnnmmmmd.',
  '.dmmmlnnlmmmd.',
  '.dmmlwwwwlmmd.',
  'ddmmmwwwwmmmdd',
  'dmmmmmmmmmmmmd',
], { d: '#5a3418', m: '#c98a4b', l: '#e8b886', w: '#ffffff', k: '#05040b', n: '#ff4fd8' }, { className: 'mb-sprite' });
const BOMB = pixelSVG([
  '.........ys...',
  '........yf....',
  '.......f......',
  '.....ggg......',
  '...kkkkkkk....',
  '..kkwwkkkkk...',
  '.kkwkkkkkkkk..',
  '.kkkkkkkkkkk..',
  '.kkkkkkkkkkk..',
  '..kkkkkkkkk...',
], { k: '#2a2550', w: '#a9a2d0', g: '#7a73a6', f: '#ece8ff', y: '#ffd23f', s: '#ff4fd8' }, { className: 'mb-sprite' });

export default {
  howTo: [
    'Press START, then bonk every mole that pops up: click or tap it, or press 1-9 (1 is top left, 9 is bottom right; the number pad works too).',
    'Moles pop up faster as the 30 seconds run out. Each bonk is 10 points.',
    `Quick bonks build a COMBO (up to x${MAX_COMBO}): the next bonk is worth 10 x combo. Missing a mole or hitting an empty hole ends it.`,
    `Never bonk a bomb: it costs ${BOMB_PENALTY} points and your combo.`,
  ],
  mount(stage, api) {
    stage.innerHTML = `
      <div class="mb-wrap">
        <div class="mb-bar" aria-hidden="true"><i></i></div>
        <div class="mb-board" role="group" aria-label="Nine holes">
          ${Array.from({ length: 9 }, (_, i) => `<button type="button" class="mb-hole" data-i="${i}" aria-label="Hole ${i + 1}: empty"><span class="mb-num" aria-hidden="true">${i + 1}</span><span class="mb-pop"></span><span class="mb-fx" aria-hidden="true"></span></button>`).join('')}
        </div>
        <div class="mb-start"><button type="button" class="px-btn px-btn-big">START</button></div>
      </div>`;
    const holes = [...stage.querySelectorAll('.mb-hole')];
    const bar = stage.querySelector('.mb-bar i');
    const startBox = stage.querySelector('.mb-start');

    let state, score, combo, bestCombo, bonks, lastBonk, slots, elapsed, nextSpawn, last, raf, shownSec;

    function reset() {
      cancelAnimationFrame(raf);
      state = 'idle';
      score = 0;
      combo = 0;
      bestCombo = 0;
      bonks = 0;
      lastBonk = -1e9;
      elapsed = 0;
      nextSpawn = 0.4;
      shownSec = -1;
      slots = Array.from({ length: 9 }, () => ({ kind: null, until: 0, hit: false }));
      holes.forEach((h, i) => paint(i));
      startBox.hidden = false;
      bar.style.transform = 'scaleX(1)';
      api.setScore(0);
      api.setStatus('Press START (or any number key) to play');
    }

    function begin() {
      if (state !== 'idle' && state !== 'paused') return;
      state = 'running';
      startBox.hidden = true;
      shownSec = Math.ceil(ROUND - elapsed);
      api.setStatus(`TIME ${shownSec}`);
      last = performance.now();
      raf = requestAnimationFrame(loop);
      if (elapsed === 0) api.sfx('coin');
    }

    function pause() {
      if (state !== 'running') return;
      state = 'paused';
      cancelAnimationFrame(raf);
      startBox.hidden = false;
      startBox.querySelector('button').textContent = 'RESUME';
      api.setStatus('Paused');
    }

    function paint(i) {
      const s = slots[i];
      const h = holes[i];
      h.classList.toggle('up', !!s.kind && !s.hit);
      h.classList.toggle('bonked', !!s.kind && s.hit);
      h.querySelector('.mb-pop').innerHTML = s.kind === 'mole' ? MOLE : s.kind === 'bomb' ? BOMB : '';
      h.setAttribute('aria-label', `Hole ${i + 1}: ${s.kind && !s.hit ? (s.kind === 'mole' ? 'mole' : 'bomb, do not hit') : 'empty'}`);
    }

    function flash(i, text, good) {
      const fx = holes[i].querySelector('.mb-fx');
      fx.textContent = text;
      fx.className = `mb-fx show ${good ? 'good' : 'bad'}`;
      clearTimeout(fx._t);
      fx._t = setTimeout(() => { fx.className = 'mb-fx'; }, 600);
    }

    function spawn(i, kind, upFor) {
      slots[i] = { kind, until: elapsed + upFor, hit: false };
      paint(i);
    }

    function bonk(i) {
      if (state === 'idle') { begin(); return; }
      if (state !== 'running') return;
      const s = slots[i];
      const now = performance.now();
      if (!s.kind || s.hit) {
        combo = 0;
        api.sfx('hit');
        return;
      }
      s.hit = true;
      s.until = elapsed + 0.25;
      if (s.kind === 'bomb') {
        score = Math.max(0, score - BOMB_PENALTY);
        combo = 0;
        api.sfx('boom');
        flash(i, `-${BOMB_PENALTY}`, false);
      } else {
        combo = now - lastBonk <= COMBO_WINDOW ? Math.min(MAX_COMBO, combo + 1) : 1;
        lastBonk = now;
        bestCombo = Math.max(bestCombo, combo);
        bonks++;
        score += 10 * combo;
        api.sfx(combo > 1 ? 'eat' : 'brick');
        flash(i, combo > 1 ? `+${10 * combo} x${combo}` : '+10', true);
      }
      api.setScore(score);
      paint(i);
    }

    function finish() {
      state = 'over';
      cancelAnimationFrame(raf);
      slots.forEach((s, i) => { s.kind = null; paint(i); });
      bar.style.transform = 'scaleX(0)';
      api.setStatus('');
      api.sfx('win');
      const { isNew } = api.submitScore(score);
      api.overlay({
        title: "TIME'S UP!",
        lines: [`Score: ${score}`, `Moles bonked: ${bonks}`, `Best combo: x${bestCombo}`],
        extra: isNew ? '<p class="new-hi">NEW HI-SCORE!</p>' : '',
      });
    }

    function loop(now) {
      if (state !== 'running') return;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      elapsed += dt;
      const t = Math.min(elapsed / ROUND, 1);
      // clear moles that are done
      slots.forEach((s, i) => {
        if (s.kind && elapsed >= s.until) {
          if (s.kind === 'mole' && !s.hit) combo = 0;
          slots[i] = { kind: null, until: 0, hit: false };
          paint(i);
        }
      });
      if (elapsed >= ROUND) { finish(); return; }
      nextSpawn -= dt;
      const up = slots.filter((s) => s.kind && !s.hit).length;
      const maxUp = t < 0.3 ? 1 : t < 0.65 ? 2 : 3;
      if (nextSpawn <= 0 && up < maxUp) {
        const empty = slots.map((s, i) => (s.kind ? -1 : i)).filter((i) => i >= 0);
        if (empty.length) {
          const i = empty[Math.floor(Math.random() * empty.length)];
          spawn(i, Math.random() < 0.18 && elapsed > 2 ? 'bomb' : 'mole', 1.15 - 0.55 * t);
        }
        nextSpawn = (0.85 - 0.43 * t) * (0.75 + Math.random() * 0.5);
      }
      bar.style.transform = `scaleX(${1 - t})`;
      const sec = Math.ceil(ROUND - elapsed);
      if (sec !== shownSec) {
        shownSec = sec;
        api.setStatus(`TIME ${sec}`);
        if (sec <= 5) api.sfx('click');
      }
      raf = requestAnimationFrame(loop);
    }

    stage.querySelector('.mb-board').addEventListener('pointerdown', (e) => {
      const h = e.target.closest('.mb-hole');
      if (!h) return;
      e.preventDefault();
      bonk(Number(h.dataset.i));
    });
    // keyboard users: Enter / Space on a focused hole
    stage.querySelector('.mb-board').addEventListener('click', (e) => {
      const h = e.target.closest('.mb-hole');
      if (h && e.detail === 0) bonk(Number(h.dataset.i));
    });
    startBox.addEventListener('click', () => { startBox.querySelector('button').textContent = 'START'; begin(); });

    const NUMPAD = { Numpad7: 0, Numpad8: 1, Numpad9: 2, Numpad4: 3, Numpad5: 4, Numpad6: 5, Numpad1: 6, Numpad2: 7, Numpad3: 8 };
    function onKey(e) {
      if (e.target.closest?.('input, textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
      let i = -1;
      if (/^Digit[1-9]$/.test(e.code)) i = Number(e.code.slice(5)) - 1;
      else if (e.code in NUMPAD) i = NUMPAD[e.code];
      else if (e.code === 'KeyP' && (state === 'running' || state === 'paused')) { if (state === 'running') pause(); else begin(); return; }
      if (i < 0 || state === 'over') return;
      e.preventDefault();
      bonk(i);
    }
    window.addEventListener('keydown', onKey);
    function onHide(e) { if (state === 'running' && (e.type === 'blur' || document.hidden)) pause(); }
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('blur', onHide);

    reset();
    return {
      restart() { reset(); },
      destroy() {
        cancelAnimationFrame(raf);
        state = 'over';
        window.removeEventListener('keydown', onKey);
        document.removeEventListener('visibilitychange', onHide);
        window.removeEventListener('blur', onHide);
      },
      debug: {
        get state() { return state; }, get score() { return score; }, get combo() { return combo; },
        get kinds() { return slots.map((s) => (s.kind && !s.hit ? s.kind : null)); },
        put(i, kind) { spawn(i, kind, 5); }, bonk, endNow() { elapsed = ROUND; },
      },
    };
  },
};
