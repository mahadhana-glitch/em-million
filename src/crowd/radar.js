// The rarity radar: six square rings, Basic in the middle out to Unheard of.
// Rings light one by one up to the answer's level, then the blip appears.
import { LEVELS } from './score.js';
import { escapeHTML } from '../pixel.js';

export function radarHTML(index, { small = false } = {}) {
  const S = 120;
  const rings = LEVELS.map((_, i) => {
    const r = 8 + i * 10;
    const lit = i <= index;
    return `<rect class="ring${lit ? ' lit' : ''}" style="--n:${i}" x="${S / 2 - r}" y="${S / 2 - r}" width="${r * 2}" height="${r * 2}"/>`;
  }).join('');
  const r = 8 + Math.max(0, index) * 10;
  const blip = index >= 0 ? `<rect class="blip" style="--n:${index + 1}" x="${S / 2 + r - 5}" y="${S / 2 - r - 5}" width="10" height="10"/>` : '';
  const ladder = LEVELS.map((l, i) => ({ l, i })).reverse()
    .map(({ l, i }) => `<li class="${i <= index ? 'lit' : ''}${i === index ? ' at' : ''}" style="--n:${i}">${escapeHTML(l.label)}</li>`).join('');
  return `<div class="ob-wrap">
    <svg class="ob-radar${small ? ' small' : ''}" viewBox="0 0 ${S} ${S}" role="img" aria-label="Rarity: ${index >= 0 ? escapeHTML(LEVELS[index].label) : 'no answer'}">
      <line x1="${S / 2}" y1="0" x2="${S / 2}" y2="${S}" style="stroke:var(--tile)" stroke-width="2"/>
      <line x1="0" y1="${S / 2}" x2="${S}" y2="${S / 2}" style="stroke:var(--tile)" stroke-width="2"/>
      ${rings}${blip}
    </svg>
    <ol class="ob-ladder" aria-hidden="true">${ladder}</ol>
  </div>`;
}

/** "about 1 in 40 players" from a share. */
export function oneIn(share) {
  if (share >= 0.5) return 'about half of players';
  const n = Math.round(1 / Math.max(share, 0.0005));
  return n >= 1000 ? 'fewer than 1 in 1,000 players' : `about 1 in ${n.toLocaleString('en-US')} players`;
}
