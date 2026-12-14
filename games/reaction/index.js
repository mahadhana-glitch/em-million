// Reaction Test: wait for the panel to turn green, then hit it as fast as you can.
// Five tries; your average in milliseconds is the score (lower is better).
import './style.css';

const TRIES = 5;

export default {
  howTo: [
    'Press START. The panel turns red: wait...',
    'When it flashes GREEN, click/tap it or press Space as fast as you can.',
    'Going before it turns green is a FOUL: that try is redone.',
    `After ${TRIES} good tries you get your average in milliseconds. Lower is better; your best average is the hi-score.`,
  ],
  mount(stage, api) {
    stage.innerHTML = `
      <button type="button" class="rx-pad" aria-live="polite"><span class="rx-big"></span><span class="rx-small"></span></button>
      <ol class="rx-times" aria-label="Your times"></ol>`;
    const pad = stage.querySelector('.rx-pad');
    const big = stage.querySelector('.rx-big');
    const small = stage.querySelector('.rx-small');
    const list = stage.querySelector('.rx-times');
    let state, times, fouls, goAt, waitTimer;

    function show(cls, b, s) {
      pad.className = `rx-pad ${cls}`;
      big.textContent = b;
      small.textContent = s;
    }

    function renderTimes() {
      list.innerHTML = Array.from({ length: TRIES }, (_, i) => `<li>${times[i] !== undefined ? `${times[i]} ms` : '---'}</li>`).join('');
    }

    function reset() {
      clearTimeout(waitTimer);
      api.hideOverlay();
      state = 'idle';
      times = [];
      fouls = 0;
      renderTimes();
      api.setScore(null);
      api.setStatus(`Try 1 of ${TRIES}`);
      show('idle', 'START', 'Click, tap or press Space');
    }

    function arm() {
      state = 'waiting';
      api.setStatus(`Try ${times.length + 1} of ${TRIES}`);
      show('wait', 'WAIT...', 'for green');
      waitTimer = setTimeout(() => {
        state = 'go';
        goAt = performance.now();
        show('go', 'GO!', '');
      }, 1200 + Math.random() * 2600);
    }

    function hit() {
      if (state === 'idle' || state === 'result') { arm(); return; }
      if (state === 'waiting') {
        clearTimeout(waitTimer);
        fouls++;
        state = 'result';
        api.sfx('error');
        show('foul', 'FOUL!', 'Too soon. Tap to try again');
        return;
      }
      if (state !== 'go') return;
      const ms = Math.round(performance.now() - goAt);
      times.push(ms);
      renderTimes();
      api.sfx('blip');
      if (times.length >= TRIES) { finish(); return; }
      state = 'result';
      show('result', `${ms} ms`, 'Tap for the next try');
      api.setScore(Math.round(times.reduce((a, b) => a + b, 0) / times.length));
    }

    function finish() {
      state = 'over';
      const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
      api.setScore(avg);
      api.setStatus('');
      show('result', `${avg} ms`, 'average');
      const { isNew } = api.submitScore(avg);
      api.sfx(isNew ? 'win' : 'score');
      api.overlay({
        title: 'RESULTS',
        lines: [`Average: ${avg} ms`, `Best try: ${Math.min(...times)} ms`, `Fouls: ${fouls}`],
        extra: isNew ? '<p class="new-hi">NEW BEST AVERAGE!</p>' : '',
      });
    }

    pad.addEventListener('pointerdown', (e) => { e.preventDefault(); hit(); });
    pad.addEventListener('click', (e) => { if (e.detail === 0) hit(); }); // Enter on the focused pad
    function onKey(e) {
      if (e.code !== 'Space' || e.repeat || e.target.closest?.('input, textarea')) return;
      if (!document.querySelector('.overlay[hidden]')) return;
      e.preventDefault();
      hit();
    }
    window.addEventListener('keydown', onKey);
    // a hidden tab would wreck the timing: cancel the try in progress
    function onHide() {
      if (document.hidden && (state === 'waiting' || state === 'go')) {
        clearTimeout(waitTimer);
        state = 'result';
        show('result', 'PAUSED', 'Tap to redo this try');
      }
    }
    document.addEventListener('visibilitychange', onHide);

    reset();
    return {
      restart() { reset(); },
      destroy() {
        clearTimeout(waitTimer);
        window.removeEventListener('keydown', onKey);
        document.removeEventListener('visibilitychange', onHide);
      },
      debug: {
        get state() { return state; }, get times() { return times; }, get fouls() { return fouls; },
        goNow() { if (state === 'waiting') { clearTimeout(waitTimer); state = 'go'; goAt = performance.now(); show('go', 'GO!', ''); } },
        // pretend the GO came `ms` milliseconds ago, for exact test timings
        backdate(ms) { goAt = performance.now() - ms; },
      },
    };
  },
};
