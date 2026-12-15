import './styles.css';
import { renderPortal } from './portal.js';
import { renderGamePage } from './gamepage.js';
import { getGame } from './registry.js';
import { renderNotFound } from './notfound.js';
import { isMuted, setMuted, onMuteChange, play } from './sound.js';

const app = document.getElementById('app');
let cleanup = null;

const SITE_TITLE = 'em.million. · tiny retro browser games';
const SITE_DESC = document.querySelector('meta[name="description"]')?.content || '';

function setMeta(title, description) {
  document.title = title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', description);
}

/** Routes: '' or '#/' = portal, '#/play/<id>' = game, any other '#/...' = 404.
 *  Plain anchors like '#app' (the skip link) are not routes. */
function isRoute(hash) {
  return !hash || hash === '#' || hash.startsWith('#/');
}

function route() {
  if (cleanup) {
    try { cleanup(); } catch (e) { console.error(e); }
    cleanup = null;
  }
  const hash = isRoute(location.hash) ? location.hash : '';
  // '#/play/<id>' or a room link '#/play/<id>/<ROOMCODE>'
  const m = hash.match(/^#\/play\/([\w-]+)(?:\/([A-HJ-NP-Z2-9]{8}))?\/?$/);
  const game = m ? getGame(m[1]) : null;
  const isPortal = !hash || hash === '#' || hash === '#/';
  window.scrollTo(0, 0);
  document.body.classList.toggle('is-portal', isPortal);
  if (game) {
    setMeta(`${game.title} · em.million.`, `${game.description} Play ${game.title} free in your browser on em.million.`);
    cleanup = renderGamePage(app, game, m[2] || null);
  } else if (isPortal) {
    setMeta(SITE_TITLE, SITE_DESC);
    cleanup = renderPortal(app);
  } else {
    setMeta('Page not found · em.million.', 'That page does not exist. Head back to the em.million. portal for games.');
    cleanup = renderNotFound(app);
  }
}

// Sound toggle (remembered in storage)
const soundBtn = document.getElementById('sound-toggle');
function syncSound(m) {
  soundBtn.textContent = m ? 'SOUND: OFF' : 'SOUND: ON';
  soundBtn.setAttribute('aria-pressed', String(!m));
}
soundBtn.addEventListener('click', () => {
  setMuted(!isMuted());
  play('coin');
});
onMuteChange(syncSound);
syncSound(isMuted());

window.addEventListener('hashchange', () => { if (isRoute(location.hash)) route(); });
route();
