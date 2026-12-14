import './styles.css';
import { renderPortal } from './portal.js';
import { renderGamePage } from './gamepage.js';
import { getGame } from './registry.js';
import { isMuted, setMuted, onMuteChange, play } from './sound.js';

const app = document.getElementById('app');
let cleanup = null;

function route() {
  if (cleanup) {
    try { cleanup(); } catch (e) { console.error(e); }
    cleanup = null;
  }
  const m = location.hash.match(/^#\/play\/([\w-]+)/);
  const game = m ? getGame(m[1]) : null;
  if (m && !game) {
    history.replaceState(null, '', '#/');
  }
  window.scrollTo(0, 0);
  document.body.classList.toggle('is-portal', !game);
  cleanup = game ? renderGamePage(app, game) : renderPortal(app);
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

window.addEventListener('hashchange', route);
route();
