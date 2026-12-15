// Shared playing-card logic for the card games (Solitaire now; FreeCell and
// Spider can reuse it). Pure data, no DOM: easy to test and to share.
//
// A card is { id, suit, rank, up }:
//   suit  'S' | 'H' | 'D' | 'C'
//   rank  1 (ace) .. 13 (king)
//   id    unique within a deal, e.g. 'H12' or 'H12b' for a second deck
//   up    true when face up

export const SUITS = ['S', 'H', 'D', 'C'];
export const SUIT_NAMES = { S: 'spades', H: 'hearts', D: 'diamonds', C: 'clubs' };
export const RANK_LABELS = [null, 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const RANK_NAMES = [null, 'ace', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'jack', 'queen', 'king'];

export const isRed = (c) => c.suit === 'H' || c.suit === 'D';
export const sameColor = (a, b) => isRed(a) === isRed(b);
export const cardName = (c) => `${RANK_NAMES[c.rank]} of ${SUIT_NAMES[c.suit]}`;

/** A fresh deck. `decks` full decks, optionally limited to some suits
 *  (Spider's one- and two-suit modes deal 104 cards of fewer suits). */
export function makeDeck({ decks = 1, suits = SUITS } = {}) {
  const out = [];
  const copies = (decks * 4) / suits.length;
  for (let n = 0; n < copies; n++) {
    for (const suit of suits) {
      for (let rank = 1; rank <= 13; rank++) {
        out.push({ id: `${suit}${rank}${n ? String.fromCharCode(97 + n) : ''}`, suit, rank, up: false });
      }
    }
  }
  return out;
}

/** Small fast seeded random generator (mulberry32). Returns floats in [0, 1). */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher-Yates, in place. */
export function shuffle(list, rand = Math.random) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Deep copy of a state made of arrays of piles of cards (for undo). */
export function clonePiles(piles) {
  return piles.map((p) => p.map((c) => ({ ...c })));
}

/** True if cards form a run going down by one with alternating colors
 *  (the Klondike / FreeCell tableau rule). */
export function isAltRun(cards) {
  for (let i = 1; i < cards.length; i++) {
    const a = cards[i - 1];
    const b = cards[i];
    if (!a.up || !b.up || b.rank !== a.rank - 1 || sameColor(a, b)) return false;
  }
  return cards.length > 0 && cards[0].up;
}

/** True if cards go down by one in a single suit (the Spider rule). */
export function isSuitRun(cards) {
  for (let i = 1; i < cards.length; i++) {
    const a = cards[i - 1];
    const b = cards[i];
    if (!a.up || !b.up || b.rank !== a.rank - 1 || a.suit !== b.suit) return false;
  }
  return cards.length > 0 && cards[0].up;
}
