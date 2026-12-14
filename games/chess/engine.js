// The computer player's brain. chess.js runs the actual game rules; this file
// has its own fast 0x88 move generator so the search can look deeper.
// Negamax + alpha-beta + quiescence, iterative deepening with a time budget.

const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
const VAL = [0, 100, 320, 330, 500, 900, 0];
const TYPE = { p: P, n: N, b: B, r: R, q: Q, k: K };
const LETTER = ['', 'p', 'n', 'b', 'r', 'q', 'k'];
const N_OFF = [33, 31, 18, 14, -33, -31, -18, -14];
const B_OFF = [17, 15, -17, -15];
const R_OFF = [16, -16, 1, -1];
const K_OFF = [...B_OFF, ...R_OFF];
const MATE = 100000;

// Piece-square tables from White's side; row 0 is rank 8.
const PST_BY_LETTER = {
  p: [
    0, 0, 0, 0, 0, 0, 0, 0,
    50, 50, 50, 50, 50, 50, 50, 50,
    10, 10, 20, 30, 30, 20, 10, 10,
    5, 5, 10, 25, 25, 10, 5, 5,
    0, 0, 0, 20, 20, 0, 0, 0,
    5, -5, -10, 0, 0, -10, -5, 5,
    5, 10, 10, -20, -20, 10, 10, 5,
    0, 0, 0, 0, 0, 0, 0, 0,
  ],
  n: [
    -50, -40, -30, -30, -30, -30, -40, -50,
    -40, -20, 0, 0, 0, 0, -20, -40,
    -30, 0, 10, 15, 15, 10, 0, -30,
    -30, 5, 15, 20, 20, 15, 5, -30,
    -30, 0, 15, 20, 20, 15, 0, -30,
    -30, 5, 10, 15, 15, 10, 5, -30,
    -40, -20, 0, 5, 5, 0, -20, -40,
    -50, -40, -30, -30, -30, -30, -40, -50,
  ],
  b: [
    -20, -10, -10, -10, -10, -10, -10, -20,
    -10, 0, 0, 0, 0, 0, 0, -10,
    -10, 0, 5, 10, 10, 5, 0, -10,
    -10, 5, 5, 10, 10, 5, 5, -10,
    -10, 0, 10, 10, 10, 10, 0, -10,
    -10, 10, 10, 10, 10, 10, 10, -10,
    -10, 5, 0, 0, 0, 0, 5, -10,
    -20, -10, -10, -10, -10, -10, -10, -20,
  ],
  r: [
    0, 0, 0, 0, 0, 0, 0, 0,
    5, 10, 10, 10, 10, 10, 10, 5,
    -5, 0, 0, 0, 0, 0, 0, -5,
    -5, 0, 0, 0, 0, 0, 0, -5,
    -5, 0, 0, 0, 0, 0, 0, -5,
    -5, 0, 0, 0, 0, 0, 0, -5,
    -5, 0, 0, 0, 0, 0, 0, -5,
    0, 0, 0, 5, 5, 0, 0, 0,
  ],
  q: [
    -20, -10, -10, -5, -5, -10, -10, -20,
    -10, 0, 0, 0, 0, 0, 0, -10,
    -10, 0, 5, 5, 5, 5, 0, -10,
    -5, 0, 5, 5, 5, 5, 0, -5,
    0, 0, 5, 5, 5, 5, 0, -5,
    -10, 5, 5, 5, 5, 5, 0, -10,
    -10, 0, 5, 0, 0, 0, 0, -10,
    -20, -10, -10, -5, -5, -10, -10, -20,
  ],
  k: [
    -30, -40, -40, -50, -50, -40, -40, -30,
    -30, -40, -40, -50, -50, -40, -40, -30,
    -30, -40, -40, -50, -50, -40, -40, -30,
    -30, -40, -40, -50, -50, -40, -40, -30,
    -20, -30, -30, -40, -40, -30, -30, -20,
    -10, -20, -20, -20, -20, -20, -20, -10,
    20, 20, 0, 0, 0, 0, 20, 20,
    20, 30, 10, 0, 0, 10, 30, 20,
  ],
};

const PST = [null, PST_BY_LETTER.p, PST_BY_LETTER.n, PST_BY_LETTER.b, PST_BY_LETTER.r, PST_BY_LETTER.q, PST_BY_LETTER.k];

// castling-rights mask per square: moving from/to these squares drops rights
const CASTLE_MASK = new Uint8Array(128).fill(15);
CASTLE_MASK[4] = 15 & ~3; CASTLE_MASK[0] = 15 & ~2; CASTLE_MASK[7] = 15 & ~1;
CASTLE_MASK[116] = 15 & ~12; CASTLE_MASK[112] = 15 & ~8; CASTLE_MASK[119] = 15 & ~4;

const onBoard = (sq) => !(sq & 0x88);
export const sqName = (sq) => 'abcdefgh'[sq & 7] + ((sq >> 4) + 1);

export class Position {
  constructor(fen) {
    const [placement, side, castling, ep] = fen.split(' ');
    this.b = new Int8Array(128);
    this.ksq = { 1: -1, '-1': -1 };
    placement.split('/').forEach((row, i) => {
      let file = 0;
      const rank = 7 - i;
      for (const ch of row) {
        if (/\d/.test(ch)) { file += +ch; continue; }
        const t = TYPE[ch.toLowerCase()];
        const color = ch === ch.toUpperCase() ? 1 : -1;
        const sq = rank * 16 + file;
        this.b[sq] = t * color;
        if (t === K) this.ksq[color] = sq;
        file++;
      }
    });
    this.side = side === 'b' ? -1 : 1;
    this.castle = (castling.includes('K') ? 1 : 0) | (castling.includes('Q') ? 2 : 0) | (castling.includes('k') ? 4 : 0) | (castling.includes('q') ? 8 : 0);
    this.ep = ep && ep !== '-' ? (+ep[1] - 1) * 16 + 'abcdefgh'.indexOf(ep[0]) : -1;
    this.stack = [];
  }

  attacked(sq, by) {
    const b = this.b;
    if (by === 1) {
      if (onBoard(sq - 15) && b[sq - 15] === P) return true;
      if (onBoard(sq - 17) && b[sq - 17] === P) return true;
    } else {
      if (onBoard(sq + 15) && b[sq + 15] === -P) return true;
      if (onBoard(sq + 17) && b[sq + 17] === -P) return true;
    }
    for (const o of N_OFF) { const t = sq + o; if (onBoard(t) && b[t] === by * N) return true; }
    for (const o of K_OFF) { const t = sq + o; if (onBoard(t) && b[t] === by * K) return true; }
    for (const o of B_OFF) {
      for (let t = sq + o; onBoard(t); t += o) {
        const p = b[t];
        if (p) { if (p === by * B || p === by * Q) return true; break; }
      }
    }
    for (const o of R_OFF) {
      for (let t = sq + o; onBoard(t); t += o) {
        const p = b[t];
        if (p) { if (p === by * R || p === by * Q) return true; break; }
      }
    }
    return false;
  }

  inCheck() { return this.attacked(this.ksq[this.side], -this.side); }

  /** Pseudo-legal moves (may leave own king in check; make() filters). */
  moves(capturesOnly = false) {
    const out = [];
    const b = this.b;
    const s = this.side;
    const add = (from, to, piece, captured, flag = 0) => {
      const promoRank = s === 1 ? 7 : 0;
      if (Math.abs(piece) === P && to >> 4 === promoRank) {
        out.push({ from, to, piece, captured, promo: Q, flag });
        if (!capturesOnly) for (const pr of [N, R, B]) out.push({ from, to, piece, captured, promo: pr, flag });
      } else out.push({ from, to, piece, captured, promo: 0, flag });
    };
    for (let sq = 0; sq < 128; sq++) {
      if (sq & 0x88) { sq += 7; continue; }
      const p = b[sq];
      if (p * s <= 0) continue;
      const t = Math.abs(p);
      if (t === P) {
        const dir = 16 * s;
        const one = sq + dir;
        if (onBoard(one) && !b[one]) {
          const promoting = one >> 4 === (s === 1 ? 7 : 0);
          if (!capturesOnly || promoting) add(sq, one, p, 0);
          const startRank = s === 1 ? 1 : 6;
          if (!capturesOnly && sq >> 4 === startRank && !b[one + dir]) add(sq, one + dir, p, 0, 3);
        }
        for (const d of [dir - 1, dir + 1]) {
          const to = sq + d;
          if (!onBoard(to)) continue;
          if (b[to] * s < 0) add(sq, to, p, b[to]);
          else if (to === this.ep) add(sq, to, p, -s * P, 1);
        }
      } else if (t === N || t === K) {
        for (const o of t === N ? N_OFF : K_OFF) {
          const to = sq + o;
          if (!onBoard(to) || b[to] * s > 0) continue;
          if (b[to] || !capturesOnly) add(sq, to, p, b[to]);
        }
        if (t === K && !capturesOnly) this.castles(sq, out);
      } else {
        const dirs = t === B ? B_OFF : t === R ? R_OFF : K_OFF;
        for (const o of dirs) {
          for (let to = sq + o; onBoard(to); to += o) {
            if (b[to] * s > 0) break;
            if (b[to] || !capturesOnly) add(sq, to, p, b[to]);
            if (b[to]) break;
          }
        }
      }
    }
    return out;
  }

  castles(sq, out) {
    const b = this.b;
    const s = this.side;
    const e = s === 1 ? 4 : 116;
    if (sq !== e) return;
    const k = s * K;
    const enemy = -s;
    const kingSide = s === 1 ? 1 : 4;
    const queenSide = s === 1 ? 2 : 8;
    if (this.castle & kingSide && !b[e + 1] && !b[e + 2] && b[e + 3] === s * R &&
      !this.attacked(e, enemy) && !this.attacked(e + 1, enemy) && !this.attacked(e + 2, enemy)) {
      out.push({ from: e, to: e + 2, piece: k, captured: 0, promo: 0, flag: 2 });
    }
    if (this.castle & queenSide && !b[e - 1] && !b[e - 2] && !b[e - 3] && b[e - 4] === s * R &&
      !this.attacked(e, enemy) && !this.attacked(e - 1, enemy) && !this.attacked(e - 2, enemy)) {
      out.push({ from: e, to: e - 2, piece: k, captured: 0, promo: 0, flag: 2 });
    }
  }

  /** Plays a move; returns false (and undoes it) if it leaves the king in check. */
  make(m) {
    const b = this.b;
    const s = this.side;
    this.stack.push({ castle: this.castle, ep: this.ep, kw: this.ksq[1], kb: this.ksq[-1] });
    b[m.to] = m.promo ? s * m.promo : m.piece;
    b[m.from] = 0;
    if (m.flag === 1) b[m.to - 16 * s] = 0;
    else if (m.flag === 2) {
      if (m.to > m.from) { b[m.from + 1] = b[m.from + 3]; b[m.from + 3] = 0; }
      else { b[m.from - 1] = b[m.from - 4]; b[m.from - 4] = 0; }
    }
    if (Math.abs(m.piece) === K) this.ksq[s] = m.to;
    this.castle &= CASTLE_MASK[m.from] & CASTLE_MASK[m.to];
    this.ep = m.flag === 3 ? m.from + 16 * s : -1;
    this.side = -s;
    if (this.attacked(this.ksq[s], -s)) { this.unmake(m); return false; }
    return true;
  }

  unmake(m) {
    const b = this.b;
    this.side = -this.side;
    const s = this.side;
    const st = this.stack.pop();
    b[m.from] = m.piece;
    if (m.flag === 1) { b[m.to] = 0; b[m.to - 16 * s] = -s * P; }
    else b[m.to] = m.captured;
    if (m.flag === 2) {
      if (m.to > m.from) { b[m.from + 3] = b[m.from + 1]; b[m.from + 1] = 0; }
      else { b[m.from - 4] = b[m.from - 1]; b[m.from - 1] = 0; }
    }
    this.castle = st.castle;
    this.ep = st.ep;
    this.ksq[1] = st.kw;
    this.ksq[-1] = st.kb;
  }

  /** Static evaluation from the side to move's point of view. */
  evaluate() {
    const b = this.b;
    let score = 0;
    for (let sq = 0; sq < 128; sq++) {
      if (sq & 0x88) { sq += 7; continue; }
      const p = b[sq];
      if (!p) continue;
      const t = p > 0 ? p : -p;
      const rank = sq >> 4;
      const file = sq & 7;
      const v = VAL[t] + PST[t][p > 0 ? (7 - rank) * 8 + file : rank * 8 + file];
      score += p > 0 ? v : -v;
    }
    return score * this.side;
  }
}

export function perft(pos, depth) {
  if (depth === 0) return 1;
  let n = 0;
  for (const m of pos.moves()) {
    if (!pos.make(m)) continue;
    n += perft(pos, depth - 1);
    pos.unmake(m);
  }
  return n;
}

export const LEVELS = {
  easy: { depth: 1, noise: 120, ms: 500 },
  medium: { depth: 3, noise: 20, ms: 1500 },
  hard: { depth: 6, noise: 0, ms: 2500 },
};

function orderScore(m) {
  let s = 0;
  if (m.captured) s += 10 * VAL[Math.abs(m.captured)] - VAL[Math.abs(m.piece)] + 10000;
  if (m.promo) s += VAL[m.promo] + 5000;
  return s;
}

class TimeUp extends Error {}

/** Picks a move for the side to move in `fen`. Returns { from, to, promotion } in algebraic squares. */
export function search(fen, level = 'medium', rng = Math.random) {
  const cfg = LEVELS[level] || LEVELS.medium;
  const pos = new Position(fen);
  const deadline = Date.now() + cfg.ms;
  let nodes = 0;
  let killers = [];

  function quiesce(alpha, beta) {
    if ((++nodes & 2047) === 0 && Date.now() > deadline) throw new TimeUp();
    const stand = pos.evaluate();
    if (stand >= beta) return beta;
    if (stand > alpha) alpha = stand;
    const caps = pos.moves(true);
    caps.sort((a, b) => orderScore(b) - orderScore(a));
    for (const m of caps) {
      if (!pos.make(m)) continue;
      const v = -quiesce(-beta, -alpha);
      pos.unmake(m);
      if (v >= beta) return beta;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }

  function negamax(depth, alpha, beta, ply) {
    if ((++nodes & 2047) === 0 && Date.now() > deadline) throw new TimeUp();
    const check = pos.inCheck();
    if (check) depth++; // look one move further when in check
    if (depth <= 0) return quiesce(alpha, beta);
    const moves = pos.moves();
    const killer = killers[ply];
    moves.sort((a, b) => (orderScore(b) + (killer && b.from === killer.from && b.to === killer.to ? 900 : 0)) -
      (orderScore(a) + (killer && a.from === killer.from && a.to === killer.to ? 900 : 0)));
    let legal = 0;
    let best = -Infinity;
    for (const m of moves) {
      if (!pos.make(m)) continue;
      legal++;
      const v = -negamax(depth - 1, -beta, -alpha, ply + 1);
      pos.unmake(m);
      if (v > best) best = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta) { if (!m.captured) killers[ply] = m; break; }
    }
    if (!legal) return check ? -MATE + ply : 0;
    return best;
  }

  let rootMoves = pos.moves().filter((m) => { if (!pos.make(m)) return false; pos.unmake(m); return true; });
  if (!rootMoves.length) return null;
  rootMoves.sort((a, b) => orderScore(b) - orderScore(a));
  let bestMove = rootMoves[0];
  let reached = 0;

  for (let depth = 1; depth <= cfg.depth; depth++) {
    try {
      let alpha = -Infinity;
      const scored = [];
      for (const m of rootMoves) {
        pos.make(m);
        const v = -negamax(depth - 1, -Infinity, -(alpha - cfg.noise), 1);
        pos.unmake(m);
        const noisy = v + (cfg.noise ? (rng() * 2 - 1) * cfg.noise : 0);
        scored.push({ m, v: noisy });
        if (noisy > alpha) alpha = noisy;
      }
      scored.sort((a, b) => b.v - a.v);
      bestMove = scored[0].m;
      rootMoves = scored.map((x) => x.m);
      reached = depth;
      if (Math.abs(scored[0].v) > MATE - 100) break;
    } catch (e) {
      if (!(e instanceof TimeUp)) throw e;
      break; // keep the best move from the last finished depth
    }
  }
  return {
    from: sqName(bestMove.from),
    to: sqName(bestMove.to),
    promotion: bestMove.promo ? LETTER[bestMove.promo] : undefined,
    nodes,
    depth: reached,
  };
}
