// Checkers (English draughts) rules and computer player.
// Board: 64 squares, index = row * 8 + col, row 0 at the top; only dark
// squares ((row + col) odd) are used. Values: 0 empty, 1 / 2 = pink man / king
// (starts at the bottom, moves up), -1 / -2 = cyan man / king (moves down).
// A move is { from, path: [squares landed on], caps: [squares jumped] }.
// Captures are forced, a jump must continue while it can, and a man that
// reaches the far row is crowned and his move ends.

export const PINK = 1;
export const CYAN = -1;

export function startBoard() {
  const b = Array(64).fill(0);
  for (let i = 0; i < 64; i++) {
    const r = i >> 3;
    const c = i & 7;
    if ((r + c) % 2 === 0) continue;
    if (r < 3) b[i] = CYAN;
    else if (r > 4) b[i] = PINK;
  }
  return b;
}

const DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const onBoard = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
const kingRow = (side) => (side === PINK ? 0 : 7);
const dirsFor = (piece) => (Math.abs(piece) === 2 ? DIRS : DIRS.filter(([dr]) => dr === (piece > 0 ? -1 : 1)));

function jumpsFrom(b, sq, piece, path, caps, out, from) {
  const r = sq >> 3;
  const c = sq & 7;
  let extended = false;
  // a man crowned mid-jump stops there
  const crownedNow = Math.abs(piece) === 1 && caps.length && r === kingRow(Math.sign(piece));
  if (!crownedNow) {
    for (const [dr, dc] of dirsFor(piece)) {
      const mr = r + dr, mc = c + dc, lr = r + 2 * dr, lc = c + 2 * dc;
      if (!onBoard(lr, lc)) continue;
      const mid = mr * 8 + mc;
      const land = lr * 8 + lc;
      if (b[land] !== 0 || Math.sign(b[mid]) !== -Math.sign(piece) || caps.includes(mid)) continue;
      extended = true;
      jumpsFrom(b, land, piece, [...path, land], [...caps, mid], out, from);
    }
  }
  if (!extended && caps.length) out.push({ from, path, caps });
}

export function legalMoves(b, side) {
  const caps = [];
  for (let i = 0; i < 64; i++) {
    if (Math.sign(b[i]) !== side) continue;
    const piece = b[i];
    b[i] = 0; // the moving piece leaves its square (it can pass back over it)
    jumpsFrom(b, i, piece, [], [], caps, i);
    b[i] = piece;
  }
  if (caps.length) return caps;
  const steps = [];
  for (let i = 0; i < 64; i++) {
    if (Math.sign(b[i]) !== side) continue;
    const r = i >> 3;
    const c = i & 7;
    for (const [dr, dc] of dirsFor(b[i])) {
      const nr = r + dr, nc = c + dc;
      if (onBoard(nr, nc) && b[nr * 8 + nc] === 0) steps.push({ from: i, path: [nr * 8 + nc], caps: [] });
    }
  }
  return steps;
}

/** Returns a new board with the move played, plus whether it crowned a man. */
export function applyMove(b, m) {
  const n = b.slice();
  const piece = n[m.from];
  n[m.from] = 0;
  for (const c of m.caps) n[c] = 0;
  const to = m.path[m.path.length - 1];
  const crowned = Math.abs(piece) === 1 && (to >> 3) === kingRow(Math.sign(piece));
  n[to] = crowned ? piece * 2 : piece;
  return { board: n, crowned };
}

export const sameMove = (a, b) => a.from === b.from && a.path.length === b.path.length && a.path.every((s, i) => s === b.path[i]);

export function perft(b, side, depth) {
  if (depth === 0) return 1;
  let n = 0;
  for (const m of legalMoves(b, side)) n += perft(applyMove(b, m).board, -side, depth - 1);
  return n;
}

// ---------- computer player ----------
// Score from pink's point of view: material, advancement, keeping the back
// row, and the center. Kings are worth more than men.
function evaluate(b) {
  let s = 0;
  let pinkCount = 0;
  let cyanCount = 0;
  for (let i = 0; i < 64; i++) {
    const v = b[i];
    if (!v) continue;
    const r = i >> 3;
    const c = i & 7;
    const center = c >= 2 && c <= 5 && r >= 2 && r <= 5 ? 6 : 0;
    if (v === 1) { s += 100 + (7 - r) * 4 + (r === 7 ? 10 : 0) + center; pinkCount++; }
    else if (v === 2) { s += 165 + center; pinkCount++; }
    else if (v === -1) { s -= 100 + r * 4 + (r === 0 ? 10 : 0) + center; cyanCount++; }
    else { s -= 165 + center; cyanCount++; }
  }
  // when ahead, trading down is good
  if (pinkCount !== cyanCount) s += (pinkCount > cyanCount ? 1 : -1) * (24 - pinkCount - cyanCount) * 3;
  return s;
}

const WIN = 100000;

function search(b, side, depth, alpha, beta, ply, clock) {
  if (clock.out()) throw clock;
  const moves = legalMoves(b, side);
  if (!moves.length) return -WIN + ply; // no move = loss
  // keep searching through forced captures so it doesn't stop mid-trade
  if (depth <= 0 && !moves[0].caps.length) return side * evaluate(b);
  moves.sort((x, y) => y.caps.length - x.caps.length);
  let best = -Infinity;
  for (const m of moves) {
    const v = -search(applyMove(b, m).board, -side, depth - 1, -beta, -alpha, ply + 1, clock);
    if (v > best) best = v;
    if (v > alpha) alpha = v;
    if (alpha >= beta) break;
  }
  return best;
}

/** Best move for `side`. level 'easy' looks 2 moves ahead and blunders
 *  sometimes; 'hard' searches deeper and deeper until its time is up. */
export function chooseMove(b, side, level = 'hard', { timeMs = 350, rand = Math.random } = {}) {
  const moves = legalMoves(b, side);
  if (moves.length <= 1) return moves[0] || null;
  if (level === 'easy') {
    if (rand() < 0.35) return moves[Math.floor(rand() * moves.length)];
    return rootSearch(b, side, moves, 2, { out: () => false }, rand).move;
  }
  const t0 = performance.now();
  const clock = { out: () => performance.now() - t0 > timeMs };
  let best = rootSearch(b, side, moves, 1, { out: () => false }, rand);
  for (let d = 2; d <= 30; d++) {
    try {
      const r = rootSearch(b, side, moves, d, clock, rand);
      best = r;
      if (Math.abs(r.score) > WIN - 100) break; // found a forced result
    } catch (e) {
      if (e !== clock) throw e;
      break;
    }
  }
  return best.move;
}

function rootSearch(b, side, moves, depth, clock, rand) {
  let best = -Infinity;
  let picks = [];
  let alpha = -Infinity;
  for (const m of moves) {
    const v = -search(applyMove(b, m).board, -side, depth - 1, -Infinity, -alpha + 1, 1, clock);
    if (v > best) { best = v; picks = [m]; } else if (v === best) picks.push(m);
    if (v > alpha) alpha = v;
  }
  return { move: picks[Math.floor(rand() * picks.length)], score: best };
}
