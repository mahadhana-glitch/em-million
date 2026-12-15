// Card faces and backs, drawn in code: crisp pixel suit symbols plus the
// rank in the pixel font. Shared by every card game.
import { pixelSVG } from '../pixel.js';
import { RANK_LABELS, isRed, cardName } from './deck.js';
import './cards.css';

const SUIT_ROWS = {
  H: ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'],
  D: ['...x...', '..xxx..', '.xxxxx.', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'],
  S: ['...x...', '..xxx..', '.xxxxx.', 'xxxxxxx', 'xxxxxxx', '.x.x.x.', '...x...', '..xxx..'],
  C: ['..xxx..', '..xxx..', 'xx.x.xx', 'xxxxxxx', 'xx.x.xx', '...x...', '..xxx..'],
};
const RED = '#d81b3c';
const DARK = '#1a1630';
const suitCache = {};
export function suitSVG(suit, className = 'cd-suit') {
  const key = suit + className;
  if (!suitCache[key]) suitCache[key] = pixelSVG(SUIT_ROWS[suit], { x: suit === 'H' || suit === 'D' ? RED : DARK }, { className });
  return suitCache[key];
}

// A small pixel crown on jacks, queens and kings (one, two or three points).
const CROWNS = {
  11: ['x.....x', 'xx...xx', 'xxxxxxx', 'xxxxxxx'],
  12: ['x..x..x', 'xx.x.xx', 'xxxxxxx', 'xxxxxxx'],
  13: ['x.x.x.x', 'xxxxxxx', 'xxxxxxx', 'x.x.x.x'],
};
const crownCache = {};
function crownSVG(rank) {
  if (!crownCache[rank]) crownCache[rank] = pixelSVG(CROWNS[rank], { x: '#ffd23f' }, { className: 'cd-crown' });
  return crownCache[rank];
}

/** Inner HTML for one card (face up or down). Wrap it in your own element. */
export function cardFace(card) {
  if (!card.up) return '<span class="cd-back" aria-hidden="true"></span>';
  const label = RANK_LABELS[card.rank];
  const center = card.rank > 10 ? crownSVG(card.rank) : suitSVG(card.suit, 'cd-big');
  return `<span class="cd-face ${isRed(card) ? 'red' : 'black'}" aria-hidden="true">
    <span class="cd-corner"><b>${label}</b>${suitSVG(card.suit)}</span>
    <span class="cd-center">${center}</span>
  </span>`;
}

/** Accessible name for a card element. */
export function cardLabel(card) {
  return card.up ? cardName(card) : 'face-down card';
}
