// Klondike rules, kept apart from the page code so they're easy to test.
// State: { stock, waste, found: [4 piles], tab: [7 piles] }, piles bottom-first.
import { makeDeck, shuffle, isAltRun, sameColor } from '../../src/cards/deck.js';

export function deal(rand = Math.random) {
  const deck = shuffle(makeDeck(), rand);
  const tab = [];
  for (let col = 0; col < 7; col++) {
    const pile = deck.splice(0, col + 1);
    pile[pile.length - 1].up = true;
    tab.push(pile);
  }
  return { stock: deck, waste: [], found: [[], [], [], []], tab };
}

/** Pile by id: 'stock' | 'waste' | 'f0'..'f3' | 't0'..'t6'. */
export function pileOf(s, id) {
  if (id === 'stock') return s.stock;
  if (id === 'waste') return s.waste;
  const n = Number(id.slice(1));
  return id[0] === 'f' ? s.found[n] : s.tab[n];
}

/** The cards that would move if you pick up card `i` of pile `id`, or null. */
export function movable(s, id, i) {
  const pile = pileOf(s, id);
  if (!pile || i < 0 || i >= pile.length) return null;
  if (id === 'stock') return null;
  if (id === 'waste' || id[0] === 'f') return i === pile.length - 1 ? [pile[i]] : null;
  const run = pile.slice(i);
  return isAltRun(run) ? run : null;
}

export function canPlace(s, cards, to) {
  if (!cards?.length || to === 'stock' || to === 'waste') return false;
  const pile = pileOf(s, to);
  const top = pile[pile.length - 1];
  const c = cards[0];
  if (to[0] === 'f') {
    if (cards.length !== 1) return false;
    return top ? top.suit === c.suit && c.rank === top.rank + 1 : c.rank === 1;
  }
  return top ? top.up && !sameColor(top, c) && c.rank === top.rank - 1 : c.rank === 13;
}

/** Moves cards from `from` (starting at index i) to `to`. Returns false if illegal. */
export function moveCards(s, from, i, to) {
  if (from === to) return false;
  const cards = movable(s, from, i);
  if (!cards || !canPlace(s, cards, to)) return false;
  const src = pileOf(s, from);
  src.splice(i);
  pileOf(s, to).push(...cards);
  const last = src[src.length - 1];
  if (from[0] === 't' && last && !last.up) last.up = true;
  return true;
}

/** Draws `n` from stock to waste, or recycles the waste when stock is empty.
 *  Returns 'draw', 'recycle' or null when both are empty. */
export function drawStock(s, n) {
  if (s.stock.length) {
    for (let k = 0; k < n && s.stock.length; k++) {
      const c = s.stock.pop();
      c.up = true;
      s.waste.push(c);
    }
    return 'draw';
  }
  if (!s.waste.length) return null;
  s.stock = s.waste.reverse().map((c) => ({ ...c, up: false }));
  s.waste = [];
  return 'recycle';
}

/** A card is safe to send home if nothing could ever need it on the tableau:
 *  aces and twos always, otherwise when both foundations of the other color
 *  have reached rank - 1. */
export function safeHome(s, c) {
  if (c.rank <= 2) return true;
  const red = c.suit === 'H' || c.suit === 'D';
  const other = s.found.filter((f) => f.length && (f[0].suit === 'H' || f[0].suit === 'D') !== red);
  if (other.length < 2) return false;
  return other.every((f) => f.length >= c.rank - 1);
}

/** Where a card's foundation move would go, or null. */
export function foundationFor(s, c) {
  for (let f = 0; f < 4; f++) if (canPlace(s, [c], `f${f}`)) return `f${f}`;
  return null;
}

/** One safe automatic move to a foundation, or null. Returns [from, i, to]. */
export function nextAutoMove(s, all = false) {
  const sources = ['waste', 't0', 't1', 't2', 't3', 't4', 't5', 't6'];
  for (const id of sources) {
    const pile = pileOf(s, id);
    const c = pile[pile.length - 1];
    if (!c || !c.up) continue;
    const to = foundationFor(s, c);
    if (to && (all || safeHome(s, c))) return [id, pile.length - 1, to];
  }
  return null;
}

export const won = (s) => s.found.every((f) => f.length === 13);

/** Every card is face up and nothing is left to draw: the rest plays itself. */
export const canFinish = (s) => !s.stock.length && !s.waste.length && s.tab.every((p) => p.every((c) => c.up));

export function snapshot(s) {
  const cp = (p) => p.map((c) => ({ ...c }));
  return { stock: cp(s.stock), waste: cp(s.waste), found: s.found.map(cp), tab: s.tab.map(cp) };
}
