// Chess vs. the computer. Rules (legal moves, check, mate, castling, en
// passant, promotion, draws) come from chess.js; the AI runs in a Web Worker.
import './style.css';
import { Chess } from 'chess.js';
import { search } from './engine.js';
import { pieceSVG } from './pieces.js';

const FILES = 'abcdefgh';
const LEVEL_NAMES = { easy: 'EASY', medium: 'MEDIUM', hard: 'HARD' };

export default {
  howTo: [
    'You play against the computer. Pick EASY, MEDIUM or HARD, and which colour you play.',
    'Click or tap one of your pieces to see its moves (the glowing dots), then click where it should go.',
    'Every rule is in: check, checkmate, stalemate, castling (move the king two squares), en passant and promotion.',
    'UNDO takes back your last move. Your win / loss / draw record is saved.',
  ],
  mount(stage, api) {
    let level = api.store.get('level', 'medium');
    if (!LEVEL_NAMES[level]) level = 'medium';
    let player = api.store.get('side', 'w') === 'b' ? 'b' : 'w';
    let record = api.store.get('record', { w: 0, l: 0, d: 0 });
    if (!record || typeof record !== 'object') record = { w: 0, l: 0, d: 0 };

    stage.innerHTML = `
      <div class="toolbar" role="group" aria-label="Game options">
        ${Object.keys(LEVEL_NAMES).map((k) => `<button type="button" class="px-btn" data-level="${k}" aria-pressed="${k === level}">${LEVEL_NAMES[k]}</button>`).join('')}
        <button type="button" class="px-btn" id="ch-side"></button>
        <button type="button" class="px-btn" id="ch-undo">UNDO</button>
      </div>
      <div class="ch-layout">
        <div class="ch-board-wrap">
          <div class="ch-board" role="group" aria-label="Chess board">
            ${Array.from({ length: 64 }, (_, i) => `<button type="button" class="ch-sq" data-i="${i}"></button>`).join('')}
          </div>
          <div class="ch-coords" aria-hidden="true"></div>
          <div class="ch-promo" hidden role="dialog" aria-label="Choose a piece for promotion"></div>
        </div>
        <ol class="ch-moves" aria-label="Moves"></ol>
      </div>`;

    const sqEls = [...stage.querySelectorAll('.ch-sq')];
    const sideBtn = stage.querySelector('#ch-side');
    const undoBtn = stage.querySelector('#ch-undo');
    const promoEl = stage.querySelector('.ch-promo');
    const movesEl = stage.querySelector('.ch-moves');

    let chess, selected, targets, over, thinking, reqId = 0;

    // AI worker, with an in-page fallback if workers are unavailable.
    let worker = null;
    try {
      worker = new Worker(new URL('./ai.worker.js', import.meta.url), { type: 'module' });
      worker.onmessage = (e) => onAiMove(e.data.id, e.data.move);
      worker.onerror = (e) => { console.error(e); worker = null; };
    } catch {
      worker = null;
    }

    function squareAt(i) {
      const row = Math.floor(i / 8);
      const col = i % 8;
      return player === 'w' ? FILES[col] + (8 - row) : FILES[7 - col] + (row + 1);
    }

    function showRecord() { api.setScore(`W${record.w} L${record.l} D${record.d}`); }

    function drawCoords() {
      stage.querySelector('.ch-coords').innerHTML = Array.from({ length: 64 }, (_, i) => {
        const sq = squareAt(i);
        return `<span>${i % 8 === 0 ? `<b class="ch-cr">${sq[1]}</b>` : ''}${i >= 56 ? `<b class="ch-cf">${sq[0]}</b>` : ''}</span>`;
      }).join('');
    }

    function reset() {
      reqId++;
      drawCoords();
      thinking = false;
      chess = new Chess();
      selected = null;
      targets = [];
      over = false;
      promoEl.hidden = true;
      sideBtn.textContent = player === 'w' ? 'YOU: WHITE' : 'YOU: BLACK';
      showRecord();
      render();
      if (chess.turn() !== player) askAi();
      else api.setStatus('Your move. You play white');
    }

    function render() {
      const last = chess.history({ verbose: true }).at(-1);
      const checkSq = chess.inCheck() ? findKing(chess.turn()) : null;
      sqEls.forEach((el, i) => {
        const sq = squareAt(i);
        const p = chess.get(sq);
        const file = sq.charCodeAt(0) - 97;
        const rank = +sq[1];
        const dark = (file + rank) % 2 === 1; // a1 is dark
        let cls = `ch-sq ${dark ? 'dark' : 'light'}`;
        if (last && (sq === last.from || sq === last.to)) cls += ' last';
        if (sq === selected) cls += ' sel';
        if (targets.includes(sq)) cls += p ? ' target cap' : ' target';
        if (sq === checkSq) cls += ' check';
        el.className = cls;
        el.innerHTML = p ? pieceSVG(p.type, p.color) : '';
        el.setAttribute('aria-label', `${sq}${p ? `, ${p.color === 'w' ? 'white' : 'black'} ${({ p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' })[p.type]}` : ''}${targets.includes(sq) ? ', can move here' : ''}`);
      });
      const hist = chess.history();
      let html = '';
      for (let i = 0; i < hist.length; i += 2) html += `<li><span>${hist[i]}</span><span>${hist[i + 1] || ''}</span></li>`;
      movesEl.innerHTML = html || '<li class="ch-empty">No moves yet</li>';
      movesEl.scrollTop = movesEl.scrollHeight;
      undoBtn.disabled = over || !chess.history({ verbose: true }).some((m) => m.color === player);
    }

    function findKing(color) {
      for (const row of chess.board()) for (const p of row) if (p && p.type === 'k' && p.color === color) return p.square;
      return null;
    }

    function askAi() {
      thinking = true;
      api.setStatus(`Computer is thinking${level === 'hard' ? ' hard' : ''}..`);
      const id = ++reqId;
      const fen = chess.fen();
      if (worker) worker.postMessage({ id, fen, level });
      else setTimeout(() => onAiMove(id, search(fen, level)), 30);
    }

    function onAiMove(id, move) {
      if (id !== reqId || over) return;
      thinking = false;
      if (!move) return checkEnd();
      // a short pause so the move doesn't feel instant
      setTimeout(() => {
        if (id !== reqId || over) return;
        try {
          const m = chess.move(move);
          api.sfx(m.captured ? 'hit' : 'move');
        } catch (e) {
          // engine and rules disagree (should not happen): fall back to any legal move
          console.error(e);
          const legal = chess.moves({ verbose: true });
          if (legal.length) chess.move(legal[0]);
        }
        afterMove();
      }, 220);
    }

    function afterMove() {
      selected = null;
      targets = [];
      render();
      if (checkEnd()) return;
      if (chess.turn() !== player) askAi();
      else api.setStatus(chess.inCheck() ? 'Check! Your move' : 'Your move');
    }

    function checkEnd() {
      if (!chess.isGameOver()) return false;
      over = true;
      let title;
      let line;
      let result;
      if (chess.isCheckmate()) {
        result = chess.turn() === player ? 'l' : 'w';
        title = result === 'w' ? 'CHECKMATE! YOU WIN' : 'CHECKMATE';
        line = result === 'w' ? `You beat the ${LEVEL_NAMES[level]} computer.` : 'The computer got you this time.';
      } else {
        result = 'd';
        title = 'DRAW';
        line = chess.isStalemate() ? 'Stalemate: no legal moves, but no check.'
          : chess.isInsufficientMaterial() ? 'Not enough pieces left to checkmate.'
          : chess.isThreefoldRepetition() ? 'The same position came up three times.'
          : 'Fifty moves without a capture or pawn move.';
      }
      record[result]++;
      api.store.set('record', record);
      showRecord();
      render();
      api.setStatus('');
      api.sfx(result === 'w' ? 'win' : result === 'l' ? 'lose' : 'blip');
      setTimeout(() => {
        if (over && stage.isConnected) api.overlay({ title, lines: [line, `Record: ${record.w}W ${record.l}L ${record.d}D`] });
      }, 600);
      return true;
    }

    function tryMove(from, to, promotion) {
      try {
        const m = chess.move({ from, to, promotion });
        api.sfx(m.captured ? 'hit' : 'move');
        afterMove();
      } catch {
        api.sfx('error');
      }
    }

    function choosePromotion(from, to) {
      promoEl.innerHTML = `<p>PROMOTE TO</p>${['q', 'r', 'b', 'n'].map((t) => `<button type="button" class="ch-promo-btn" data-t="${t}">${pieceSVG(t, player)}</button>`).join('')}`;
      promoEl.hidden = false;
      promoEl.querySelector('button').focus();
      promoEl.onclick = (e) => {
        const b = e.target.closest('[data-t]');
        if (!b) return;
        promoEl.hidden = true;
        tryMove(from, to, b.dataset.t);
      };
    }

    function onSquare(sq) {
      if (over || thinking || chess.turn() !== player || !promoEl.hidden) return;
      const p = chess.get(sq);
      if (selected && targets.includes(sq)) {
        const from = selected;
        const promo = chess.moves({ square: from, verbose: true }).some((m) => m.to === sq && m.promotion);
        if (promo) { selected = null; targets = []; render(); choosePromotion(from, sq); }
        else tryMove(from, sq);
        return;
      }
      if (p && p.color === player) {
        selected = sq === selected ? null : sq;
        targets = selected ? chess.moves({ square: sq, verbose: true }).map((m) => m.to) : [];
        api.sfx('click');
      } else {
        selected = null;
        targets = [];
      }
      render();
    }

    stage.querySelector('.ch-board').addEventListener('click', (e) => {
      const b = e.target.closest('.ch-sq');
      if (b) onSquare(squareAt(+b.dataset.i));
    });

    stage.querySelector('.toolbar').addEventListener('click', (e) => {
      const lv = e.target.closest('[data-level]');
      if (lv) {
        level = lv.dataset.level;
        api.store.set('level', level);
        stage.querySelectorAll('[data-level]').forEach((b) => b.setAttribute('aria-pressed', String(b === lv)));
        api.sfx('click');
      }
    });
    sideBtn.addEventListener('click', () => {
      player = player === 'w' ? 'b' : 'w';
      api.store.set('side', player);
      api.hideOverlay();
      api.sfx('coin');
      reset();
      if (player === 'b') api.setStatus('Computer is thinking..');
    });
    undoBtn.addEventListener('click', () => {
      if (over) return;
      reqId++; // cancel any pending computer move
      thinking = false;
      if (chess.turn() !== player) chess.undo();
      else { chess.undo(); chess.undo(); }
      selected = null;
      targets = [];
      promoEl.hidden = true;
      api.sfx('click');
      render();
      api.setStatus('Move taken back. Your move');
    });

    reset();
    return {
      restart: reset,
      destroy() { reqId++; worker?.terminate(); },
      debug: {
        get chess() { return chess; },
        get over() { return over; },
        get thinking() { return thinking; },
        onSquare,
        load(fen) { reqId++; chess.load(fen); over = false; thinking = false; render(); if (chess.turn() !== player) askAi(); },
      },
    };
  },
};
