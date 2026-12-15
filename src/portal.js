import { games, categories } from '../games.js';
import { previewSVG } from './registry.js';
import { getFavorites, toggleFavorite, getBest, formatScore } from './storage.js';
import { escapeHTML, dots, pixelSVG } from './pixel.js';
import { play } from './sound.js';
import { mountTextFlower } from './text-flower.js';
import { colorAttrs, currentTheme, currentCrt, onThemeChange } from './theme.js';

// The animated text-flower behind the hero. Tweak it here.
const FLOWER = {
  word: 'em.million.',
  petalColor: '#ff4fd8',   // site pink
  leafColor: '#3dff8b',    // neon green (same as Snake)
  background: 'transparent',
  backgroundText: 'rgba(169, 162, 208, 0.08)',
  mobileBreakpoint: 760,   // matches the CSS breakpoint below which the hero stacks
  centerX: 0.68,
  centerY: 0.46,
  mobileCenterY: 0.72,
  mobileFlowerScale: 0.44,
};
// Light theme: lit letters in dark ink on the page, no glow, unlit letters faint.
const FLOWER_LIGHT = {
  petalColor: '#c0168e',   // pink ink
  leafColor: '#13914c',    // green ink
  paper: '#f3ead8',        // --bg in the light theme: shades run from paper to ink
  glow: 0,
  backgroundText: 'rgba(34, 26, 46, 0.07)',
};
let bloomedThisVisit = false; // bloom once per visit; afterwards start open

// Remembered while the tab is open, so going back to the portal keeps filters.
const state = { query: '', tab: 'All' };

const STAR = pixelSVG(
  ['....x....', '....x....', '...xxx...', 'xxxxxxxxx', '.xxxxxxx.', '..xxxxx..', '..xxxxx..', '.xx...xx.', '.x.....x.'],
  { x: 'currentColor' },
  { className: 'star' },
);

function featuredGame() {
  // A different game in the spotlight each day.
  const day = Math.floor(Date.now() / 86400000);
  return games[day % games.length];
}

function hiScoreLine(game) {
  if (!game.highScore) return '';
  if (game.variants) {
    const parts = game.variants.map(([key, label]) => `${label} ${formatScore(game, getBest(game, key))}`);
    return `<p class="card-hi"><span>HI</span> ${parts.join(' &middot; ')}</p>`;
  }
  return `<p class="card-hi"><span>HI-SCORE</span> ${formatScore(game, getBest(game))}</p>`;
}

function card(game, favs) {
  const fav = favs.includes(game.id);
  return `
  <li class="card${fav ? ' is-fav' : ''}" ${colorAttrs(game)}>
    <div class="card-screen">${previewSVG(game)}
      ${fav ? '<span class="fav-mark" title="Favorite"><i></i><i></i></span>' : ''}
    </div>
    <div class="card-body">
      <p class="card-cat">${escapeHTML(game.category)}</p>
      <h3 class="card-title"><a href="#/play/${game.id}" class="card-link">${escapeHTML(game.title)}</a></h3>
      <p class="card-desc">${escapeHTML(game.description)}</p>
      ${hiScoreLine(game)}
    </div>
    <button type="button" class="fav-btn" data-fav="${game.id}" aria-pressed="${fav}"
      aria-label="${fav ? 'Unpin' : 'Pin'} ${escapeHTML(game.title)} ${fav ? 'from' : 'to'} favorites">${STAR}</button>
  </li>`;
}

export function renderPortal(app) {
  const feat = featuredGame();
  app.innerHTML = `
  <section class="hero" ${colorAttrs(feat)} aria-labelledby="hero-title">
    <div class="hero-scrim" aria-hidden="true"></div>
    <div class="hero-content">
      <h1 id="hero-title" class="hero-logo">em<span class="logo-dot d1">.</span>million<span class="logo-dot d2">.</span></h1>
      <p class="hero-tagline">A pocket arcade of little browser games. Pick one, press play.</p>
      <div class="hero-feature">
        <div class="hero-feature-screen card-screen">${previewSVG(feat)}</div>
        <div>
          <p class="hero-kicker">Featured today &middot; ${escapeHTML(feat.category)}</p>
          <p class="hero-game">${escapeHTML(feat.title)}</p>
        </div>
      </div>
      <a class="px-btn px-btn-big hero-play" href="#/play/${feat.id}">PLAY ${escapeHTML(feat.title.toUpperCase())}</a>
      <p class="insert-coin">INSERT COIN ${dots()}</p>
    </div>
  </section>

  <section class="library" aria-labelledby="lib-title">
    <div class="library-head">
      <h2 id="lib-title" class="section-title">All games</h2>
      <label class="search">
        <span class="sr-only">Search games</span>
        <input type="search" id="search" placeholder="SEARCH GAMES..." autocomplete="off" value="${escapeHTML(state.query)}" />
      </label>
    </div>
    <div class="tabs" role="tablist" aria-label="Categories">
      ${['All', ...categories].map((c) => `<button type="button" role="tab" class="tab" data-tab="${c}" aria-selected="${state.tab === c}">${c}</button>`).join('')}
    </div>
    <ul class="grid" id="grid"></ul>
    <p class="empty" id="empty" hidden>NO GAMES FOUND ${dots()}</p>
  </section>`;

  const grid = app.querySelector('#grid');
  const empty = app.querySelector('#empty');
  const search = app.querySelector('#search');

  function draw() {
    const favs = getFavorites();
    const q = state.query.trim().toLowerCase();
    const list = games
      .filter((g) => state.tab === 'All' || g.category === state.tab)
      .filter((g) => !q || `${g.title} ${g.category} ${g.description}`.toLowerCase().includes(q))
      .sort((a, b) => (favs.includes(b.id) ? 1 : 0) - (favs.includes(a.id) ? 1 : 0));
    grid.innerHTML = list.map((g) => card(g, favs)).join('');
    empty.hidden = list.length > 0;
  }

  search.addEventListener('input', () => { state.query = search.value; draw(); });
  app.querySelector('.tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tab]');
    if (!btn) return;
    state.tab = btn.dataset.tab;
    app.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', String(t === btn)));
    play('click');
    draw();
  });
  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-fav]');
    if (!btn) return;
    const on = toggleFavorite(btn.dataset.fav);
    play(on ? 'coin' : 'click');
    draw();
    grid.querySelector(`[data-fav="${btn.dataset.fav}"]`)?.focus();
  });

  draw();

  const heroEl = app.querySelector('.hero');
  let flower = null;
  function mountFlower() {
    flower?.destroy();
    flower = null;
    try {
      // CRT effects scale the dark theme's glow: full, half, none.
      const look = currentTheme() === 'light' ? FLOWER_LIGHT : { glow: { on: 1, soft: 0.5, off: 0 }[currentCrt()] };
      flower = mountTextFlower(heroEl, { ...FLOWER, ...look, startOpen: bloomedThisVisit });
      bloomedThisVisit = true;
    } catch (e) {
      console.error(e); // purely decorative: the page works without it
    }
  }
  mountFlower();
  // A theme or CRT change redraws it in the new look, already open (no second bloom).
  const offTheme = onThemeChange(mountFlower);
  return () => { offTheme(); flower?.destroy(); };
}
