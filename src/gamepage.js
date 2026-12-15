// The shared game page: title, HUD (score / hi-score), restart, how-to-play,
// back button, and an overlay for game-over screens. Each game module gets an
// `api` object and draws itself inside `stage`.
import { loadGame } from './registry.js';
import { getBest, submitScore, formatScore, load, save, isFavorite, toggleFavorite } from './storage.js';
import { play } from './sound.js';
import { escapeHTML, dots } from './pixel.js';
import { colorAttrs, gameColor } from './theme.js';

export function renderGamePage(app, game, room = null) {
  let cancelled = false;
  let instance = null;
  let variant = null;
  const extraCleanups = [];

  app.innerHTML = `
  <div class="game-page is-loading" ${colorAttrs(game)}>
    <div class="game-top">
      <a class="px-btn back-btn" href="#/">&#9664; PORTAL</a>
      <button type="button" class="px-btn fav-toggle" aria-pressed="${isFavorite(game.id)}">${isFavorite(game.id) ? '&#9733; PINNED' : '&#9734; PIN'}</button>
    </div>
    <header class="game-head">
      <p class="card-cat">${escapeHTML(game.category)}</p>
      <h1 class="game-title">${escapeHTML(game.title)}</h1>
    </header>
    <div class="hud" role="group" aria-label="Score">
      <div class="hud-box"><span class="hud-label" id="hud-label">${escapeHTML(game.scoreLabel || 'SCORE')}</span><span class="hud-val" id="hud-score" aria-live="polite">${game.highScore ? formatScore(game, game.scoreOrder === 'asc' ? null : 0) : '--'}</span></div>
      ${game.highScore ? `<div class="hud-box hud-hi"><span class="hud-label" id="hud-hi-label">HI-SCORE</span><span class="hud-val" id="hud-hi">--</span></div>` : ''}
      <button type="button" class="px-btn restart-btn" id="restart">RESTART</button>
    </div>
    <p class="game-status" id="game-status" aria-live="polite"></p>
    <div class="stage-wrap">
      <div class="stage" id="stage"><p class="loading">LOADING ${dots()}</p></div>
      <div class="overlay" id="overlay" hidden></div>
    </div>
    <details class="howto" open>
      <summary>HOW TO PLAY</summary>
      <div id="howto-body"></div>
    </details>
  </div>`;

  const $ = (s) => app.querySelector(s);
  const stage = $('#stage');
  const overlay = $('#overlay');
  const statusEl = $('#game-status');
  const scoreEl = $('#hud-score');
  const hiEl = $('#hud-hi');
  const hiLabel = $('#hud-hi-label');

  // On small screens start with how-to-play collapsed so the game is visible.
  if (window.matchMedia('(max-width: 700px)').matches) $('.howto').open = false;

  function showBest() {
    if (!hiEl) return;
    hiEl.textContent = formatScore(game, getBest(game, variant));
    if (hiLabel && game.variants) {
      const v = game.variants.find(([k]) => k === variant);
      hiLabel.textContent = v ? `HI ${v[1]}` : 'HI-SCORE';
    }
  }
  showBest();

  function hideOverlay() {
    overlay.hidden = true;
    overlay.innerHTML = '';
  }

  // game.color is read live, so a game always gets the color for the current theme.
  const themedGame = Object.create(game, { color: { get: () => gameColor(game), enumerable: true } });

  const api = {
    game: themedGame,
    stage,
    /** room code when opened from an online room link, else null */
    room,
    sfx: play,
    setScore(v) { scoreEl.textContent = formatScore(game, v); },
    setVariant(v) { variant = v; showBest(); },
    getBest: (v = variant) => getBest(game, v),
    submitScore(v, vr = variant) {
      const r = submitScore(game, v, vr);
      showBest();
      return r;
    },
    setStatus(text) { statusEl.textContent = text || ''; },
    store: {
      get: (k, d) => load(`${game.id}.${k}`, d),
      set: (k, v) => save(`${game.id}.${k}`, v),
    },
    /** overlay({ title, lines: [], button: 'PLAY AGAIN', onButton, extra: html }) */
    overlay({ title, lines = [], button = 'PLAY AGAIN', onButton, extra = '' }) {
      overlay.innerHTML = `<div class="overlay-box" role="dialog" aria-label="${escapeHTML(title)}">
        <p class="overlay-title">${escapeHTML(title)}</p>
        ${lines.map((l) => `<p class="overlay-line">${escapeHTML(l)}</p>`).join('')}
        ${extra}
        ${button ? `<button type="button" class="px-btn px-btn-big overlay-btn">${escapeHTML(button)}</button>` : ''}
      </div>`;
      overlay.hidden = false;
      const btn = overlay.querySelector('.overlay-btn');
      if (btn) {
        btn.addEventListener('click', () => {
          hideOverlay();
          if (onButton) onButton(); else restart();
        });
        btn.focus({ preventScroll: true });
      }
      return overlay;
    },
    hideOverlay,
    /** Register extra cleanup (e.g. window listeners). */
    onCleanup(fn) { extraCleanups.push(fn); },
  };

  function restart() {
    hideOverlay();
    play('coin');
    instance?.restart?.();
  }

  $('#restart').addEventListener('click', restart);
  $('.fav-toggle').addEventListener('click', (e) => {
    const on = toggleFavorite(game.id);
    e.currentTarget.innerHTML = on ? '&#9733; PINNED' : '&#9734; PIN';
    e.currentTarget.setAttribute('aria-pressed', String(on));
    play(on ? 'coin' : 'click');
  });

  // Paint the page (in its pixel font) first, then fetch the game's code:
  // the title and frame show at once and never wait on the download.
  const fontsReady = document.fonts?.ready || Promise.resolve();
  const firstPaint = Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1500))])
    .then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0)))));
  firstPaint.then(() => (cancelled ? new Promise(() => {}) : loadGame(game.id)))
    .then((def) => {
      if (cancelled) return;
      $('#howto-body').innerHTML = `<ul>${(def.howTo || []).map((l) => `<li>${escapeHTML(l)}</li>`).join('')}</ul>`;
      stage.innerHTML = '';
      instance = def.mount(stage, api) || {};
      $('.game-page').classList.remove('is-loading');
      if (import.meta.env.DEV) window.__emGame = instance;
    })
    .catch((err) => {
      console.error(err);
      if (!cancelled) {
        stage.innerHTML = `<p class="loading">COULD NOT LOAD THIS GAME. <a href="#/">BACK TO PORTAL</a></p>`;
        $('.game-page').classList.remove('is-loading');
      }
    });

  return () => {
    cancelled = true;
    try { instance?.destroy?.(); } catch (e) { console.error(e); }
    extraCleanups.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
    if (import.meta.env.DEV) delete window.__emGame;
  };
}
