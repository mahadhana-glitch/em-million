// Finds every game's code and card preview by folder, so a new game only
// needs its folder plus one entry in games.js.
import { games } from '../games.js';
import { pixelSVG } from './pixel.js';

const loaders = import.meta.glob('../games/*/index.js');
const previews = import.meta.glob('../games/*/preview.js', { eager: true, import: 'default' });

export function getGame(id) {
  return games.find((g) => g.id === id) || null;
}

export function loadGame(id) {
  const loader = loaders[`../games/${id}/index.js`];
  if (!loader) return Promise.reject(new Error(`No code found at games/${id}/index.js`));
  return loader().then((m) => m.default);
}

/** Card art: /games/<id>/preview.js exports { pixels: [...rows], palette: {...} }.
 *  The palette key 'c' defaults to the game's color (var(--c), so it follows the theme). */
export function previewSVG(game) {
  const p = previews[`../games/${game.id}/preview.js`];
  if (!p) {
    const rows = ['................', '................', '.....cc....cc...', '.....cc....cc...', '................'];
    return pixelSVG(rows, { c: 'var(--c)' }, { className: 'preview-art' });
  }
  return pixelSVG(p.pixels, { c: 'var(--c)', ...p.palette }, { className: 'preview-art' });
}
