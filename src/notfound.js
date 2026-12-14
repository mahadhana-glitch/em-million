// Retro "404 / GAME OVER" screen for unknown #/ routes.
import { dots } from './pixel.js';

export function renderNotFound(app) {
  app.innerHTML = `
  <section class="not-found" aria-labelledby="nf-title">
    <p class="nf-code" aria-hidden="true">404</p>
    <h1 id="nf-title" class="nf-title">GAME OVER</h1>
    <p class="nf-text">This screen doesn't exist. Maybe it was a bonus level that never shipped.</p>
    <a class="px-btn px-btn-big" href="#/">&#9664; BACK TO THE PORTAL</a>
    <p class="insert-coin">CONTINUE? ${dots()}</p>
  </section>`;
  return () => {};
}
