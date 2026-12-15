// Stackfall: an original falling-block stacker. Fill whole rows to clear them;
// the stack mustn't reach the top. Hold, next preview, ghost, lock delay,
// levels that speed up every 10 rows, keyboard and touch controls.
import './style.css';
import {
  COLS, ROWS, HIDDEN, TYPES, CELLS, LINE_POINTS, gravity, makeBag, emptyWell, cellsOf, fits,
  spawnPiece, rotated, dropDistance, lock, clearRows, lockedOut,
} from './engine.js';
import { readColors, cssVar, tint, onThemeChange } from '../../src/theme.js';

const CELL = 16;
const SIDE = 72;
const W = SIDE * 2 + COLS * CELL;      // 304
const H = (ROWS - HIDDEN) * CELL + 16; // 336
const OX = SIDE;
const OY = 8;
const SCALE = 2;                        // draw at 2x for crisp pixel text
// Our own palette (site neons), not any other game's colors.
// Piece colors are theme tokens, read from CSS (deeper in light mode).
const COLOR_VARS = { I: '--pink', O: '--cyan', T: '--yellow', S: '--orange', Z: '--green', J: '--purple', L: '--blue' };
const LOCK_DELAY = 0.5;
const MAX_RESETS = 15;
const DAS = 0.17;
const ARR = 0.05;
const SOFT = 0.03;

export default {
  howTo: [
    'Blocks fall into the well. Move and turn them so they fill whole rows: a full row clears and scores.',
    'Left / Right move, Down drops faster, Up or X turns clockwise, Z turns the other way, Space drops instantly.',
    'C or Shift puts the piece on HOLD (once per piece). NEXT shows what is coming. P pauses.',
    'On a phone use the buttons, or tap the well to turn, drag sideways to move and flick down to drop.',
    'Rows score 100 / 300 / 500 / 800 times the level (1 to 4 at once). Every 10 rows the level goes up and blocks fall faster.',
  ],
  mount(stage, api) {
    stage.innerHTML = `
      <div class="sf-wrap"><canvas class="game-canvas" width="${W * SCALE}" height="${H * SCALE}" role="img" aria-label="Stackfall well"></canvas></div>
      <div class="sf-touch" aria-label="Controls">
        <button type="button" class="px-btn" data-k="hold">HOLD</button>
        <button type="button" class="px-btn" data-k="ccw" aria-label="Turn left">&#10226;</button>
        <button type="button" class="px-btn" data-k="cw" aria-label="Turn right">&#10227;</button>
        <button type="button" class="px-btn sf-drop" data-k="hard">DROP</button>
        <button type="button" class="px-btn" data-k="left" aria-label="Move left">&#9664;</button>
        <button type="button" class="px-btn" data-k="down" aria-label="Move down">&#9660;</button>
        <button type="button" class="px-btn" data-k="right" aria-label="Move right">&#9654;</button>
      </div>`;
    const canvas = stage.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    ctx.scale(SCALE, SCALE);
    ctx.imageSmoothingEnabled = false;

    let well, piece, bag, queue, held, canHold, score, lines, level, state, raf, last;
    let fall, lockTimer, resets, lowestY, flash, flashRows;
    const keys = { left: false, right: false, down: false };
    let dasDir = 0, dasT = 0, arrT = 0, softT = 0;

    function nextType() {
      while (queue.length < 4) { if (!bag.length) bag = makeBag(); queue.push(bag.shift()); }
      return queue.shift();
    }

    function reset() {
      cancelAnimationFrame(raf);
      well = emptyWell();
      bag = makeBag();
      queue = [];
      held = null;
      canHold = true;
      score = 0;
      lines = 0;
      level = 1;
      flash = 0;
      flashRows = [];
      state = 'ready';
      spawn(nextType());
      api.setScore(0);
      api.setStatus('Press a key or tap to start');
      draw();
    }

    function spawn(type) {
      piece = spawnPiece(type);
      fall = 0;
      lockTimer = 0;
      resets = 0;
      lowestY = piece.y;
      if (!fits(well, piece)) { gameOver(); return false; }
      // drop straight into view if there is room (as in most stackers)
      if (fits(well, { ...piece, y: piece.y + 1 })) piece.y++;
      return true;
    }

    function go() {
      if (state === 'ready' || state === 'paused') {
        state = 'running';
        api.setStatus(statusText());
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    }
    function pause() {
      if (state === 'running') {
        state = 'paused';
        cancelAnimationFrame(raf);
        api.setStatus('Paused: P or tap');
        draw();
      } else if (state === 'paused') go();
    }
    const statusText = () => `Level ${level} · ${lines} rows`;

    const grounded = () => !fits(well, { ...piece, y: piece.y + 1 });

    function tryMove(dx, dy) {
      const q = { ...piece, x: piece.x + dx, y: piece.y + dy };
      if (!fits(well, q)) return false;
      piece = q;
      afterShift();
      return true;
    }
    function afterShift() {
      if (piece.y > lowestY) { lowestY = piece.y; resets = 0; }
      if (lockTimer > 0 && resets < MAX_RESETS) { lockTimer = 0; resets++; }
    }
    function turn(dir) {
      const q = rotated(well, piece, dir);
      if (!q) return false;
      piece = q;
      afterShift();
      api.sfx('click');
      return true;
    }
    function hardDrop() {
      const d = dropDistance(well, piece);
      piece = { ...piece, y: piece.y + d };
      addScore(d * 2);
      api.sfx('drop');
      settle();
    }
    function hold() {
      if (!canHold) { api.sfx('error'); return; }
      const t = piece.type;
      canHold = false;
      api.sfx('flip');
      if (held) { const h = held; held = t; spawn(h); } else { held = t; spawn(nextType()); }
      canHold = false;
    }

    function addScore(n) {
      if (!n) return;
      score += n;
      api.setScore(score);
    }

    function settle() {
      if (state === 'over') return;
      const full = lock(well, piece);
      if (lockedOut(piece) && !full.length) { gameOver(); return; }
      if (full.length) {
        clearRows(well, full);
        lines += full.length;
        addScore(LINE_POINTS[full.length] * level);
        const lv = Math.floor(lines / 10) + 1;
        if (lv > level) { level = lv; api.sfx('coin'); } else api.sfx(full.length === 4 ? 'win' : 'score');
        flash = 0.18;
        flashRows = full;
        api.setStatus(statusText());
      } else api.sfx('move');
      canHold = true;
      spawn(nextType());
    }

    function update(dt) {
      if (flash > 0) flash = Math.max(0, flash - dt);
      // sideways auto-repeat
      const dir = keys.left && !keys.right ? -1 : keys.right && !keys.left ? 1 : 0;
      if (dir !== dasDir) { dasDir = dir; dasT = 0; arrT = 0; if (dir) tryMove(dir, 0); }
      else if (dir) {
        dasT += dt;
        if (dasT >= DAS) { arrT += dt; while (arrT >= ARR) { arrT -= ARR; if (!tryMove(dir, 0)) break; } }
      }
      // gravity (soft drop is faster and scores 1 per row)
      const g = keys.down ? Math.min(SOFT, gravity(level)) : gravity(level);
      fall += dt;
      while (fall >= g) {
        fall -= g;
        if (!grounded()) { piece.y++; if (keys.down) addScore(1); afterShift(); } else break;
      }
      if (grounded()) {
        lockTimer += dt;
        if (lockTimer >= LOCK_DELAY || resets >= MAX_RESETS) settle();
      } else lockTimer = 0;
    }

    function loop(now) {
      if (state !== 'running') return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      update(dt);
      if (state === 'running') {
        draw();
        raf = requestAnimationFrame(loop);
      }
    }

    function gameOver() {
      state = 'over';
      cancelAnimationFrame(raf);
      draw();
      api.sfx('lose');
      const { isNew } = api.submitScore(score);
      api.setStatus('');
      api.overlay({
        title: 'GAME OVER',
        lines: [`Score: ${score}`, `Level ${level} · ${lines} rows`],
        extra: isNew ? '<p class="new-hi">NEW HI-SCORE!</p>' : '',
      });
    }

    // ---- drawing ----
    // Colors come from the theme (src/theme.js); a theme change repaints.
    const look = () => ({
      ...readColors({ screen: '--screen', well: '--screen-2', grid: '--screen-line', frame: '--tile-2', muted: '--muted', hi: '--hi' }),
      pieces: Object.fromEntries(Object.entries(COLOR_VARS).map(([k, v]) => [k, cssVar(v)])),
    });
    let P = look();
    api.onCleanup(onThemeChange(() => draw()));
    function block(x, y, color, alpha = 1) {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillRect(x + 1, y + 1, CELL - 2, CELL - 2);
      ctx.fillStyle = P.screen;
      ctx.fillRect(x + 4, y + 4, CELL - 8, CELL - 8);
      ctx.fillStyle = color;
      ctx.fillRect(x + 6, y + 6, CELL - 12, CELL - 12);
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fillRect(x + 1, y + 1, 3, 1);
      ctx.globalAlpha = 1;
    }
    function ghost(x, y, color) {
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 1.5, y + 1.5, CELL - 3, CELL - 3);
      ctx.globalAlpha = 1;
    }
    function mini(type, cx, cy, alpha = 1) {
      if (!type) return;
      const cells = CELLS[type][0];
      const s = 11;
      const xs = cells.map((c) => c[0]);
      const ys = cells.map((c) => c[1]);
      const w = (Math.max(...xs) - Math.min(...xs) + 1) * s;
      const h = (Math.max(...ys) - Math.min(...ys) + 1) * s;
      ctx.globalAlpha = alpha;
      for (const [x, y] of cells) {
        const px = cx - w / 2 + (x - Math.min(...xs)) * s;
        const py = cy - h / 2 + (y - Math.min(...ys)) * s;
        ctx.fillStyle = P.pieces[type];
        ctx.fillRect(px + 1, py + 1, s - 2, s - 2);
        ctx.fillStyle = P.screen;
        ctx.fillRect(px + 3, py + 3, s - 6, s - 6);
      }
      ctx.globalAlpha = 1;
    }
    function label(t, x, y, color = P.muted, align = 'center', size = 7) {
      ctx.fillStyle = color;
      ctx.font = `${size}px "Press Start 2P", monospace`;
      ctx.textAlign = align;
      ctx.fillText(t, x, y);
    }

    function draw() {
      P = look();
      ctx.fillStyle = P.screen;
      ctx.fillRect(0, 0, W, H);
      // well
      ctx.fillStyle = P.well;
      ctx.fillRect(OX, OY, COLS * CELL, (ROWS - HIDDEN) * CELL);
      ctx.fillStyle = P.grid;
      for (let x = 1; x < COLS; x++) ctx.fillRect(OX + x * CELL, OY, 1, (ROWS - HIDDEN) * CELL);
      for (let y = 1; y < ROWS - HIDDEN; y++) ctx.fillRect(OX, OY + y * CELL, COLS * CELL, 1);
      ctx.strokeStyle = api.game.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(OX - 1, OY - 1, COLS * CELL + 2, (ROWS - HIDDEN) * CELL + 2);
      for (let y = HIDDEN; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
          if (well[y][x]) block(OX + x * CELL, OY + (y - HIDDEN) * CELL, P.pieces[well[y][x]]);
        }
      }
      if (flash > 0) {
        ctx.fillStyle = tint('--flash', flash * 3);
        ctx.fillRect(OX, OY, COLS * CELL, (ROWS - HIDDEN) * CELL);
      }
      if (piece && state !== 'over') {
        const d = dropDistance(well, piece);
        for (const [x, y] of cellsOf({ ...piece, y: piece.y + d })) if (y >= HIDDEN) ghost(OX + x * CELL, OY + (y - HIDDEN) * CELL, P.pieces[piece.type]);
        for (const [x, y] of cellsOf(piece)) if (y >= HIDDEN) block(OX + x * CELL, OY + (y - HIDDEN) * CELL, P.pieces[piece.type]);
      }
      // side panels
      label('HOLD', SIDE / 2, 24);
      ctx.strokeStyle = P.frame;
      ctx.lineWidth = 2;
      ctx.strokeRect(8, 32, SIDE - 16, 44);
      mini(held, SIDE / 2, 54, canHold ? 1 : 0.35);
      label('LEVEL', SIDE / 2, 108);
      label(String(level), SIDE / 2, 124, P.hi, 'center', 10);
      label('ROWS', SIDE / 2, 152);
      label(String(lines), SIDE / 2, 168, P.hi, 'center', 10);
      const rx = OX + COLS * CELL + SIDE / 2;
      label('NEXT', rx, 24);
      ctx.strokeRect(OX + COLS * CELL + 8, 32, SIDE - 16, 140);
      queue.slice(0, 3).forEach((t, i) => mini(t, rx, 54 + i * 44, i ? 0.7 : 1));
      if (state === 'ready' || state === 'paused') {
        ctx.fillStyle = tint('--wash', 0.7);
        ctx.fillRect(OX, H / 2 - 24, COLS * CELL, 44);
        label(state === 'ready' ? 'READY?' : 'PAUSED', W / 2, H / 2 + 4, P.hi, 'center', 10);
      }
    }

    // ---- input ----
    function act(k) {
      if (state === 'over') return;
      if (state !== 'running') { go(); if (k !== 'left' && k !== 'right' && k !== 'down') return; }
      if (k === 'cw') turn(1);
      else if (k === 'ccw') turn(-1);
      else if (k === 'hard') hardDrop();
      else if (k === 'hold') hold();
      if (state === 'running') draw();
    }
    const KEYS = {
      ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowDown: 'down', KeyS: 'down',
      ArrowUp: 'cw', KeyX: 'cw', KeyW: 'cw', KeyZ: 'ccw', ControlLeft: 'ccw', ControlRight: 'ccw',
      Space: 'hard', KeyC: 'hold', ShiftLeft: 'hold', ShiftRight: 'hold',
    };
    function onKey(e) {
      if (e.target.closest?.('input, textarea')) return;
      if (!document.querySelector('.overlay[hidden]')) return;
      if (e.type === 'keydown' && e.code === 'KeyP') { pause(); return; }
      const k = KEYS[e.code];
      if (!k) return;
      if (k === 'hard' && e.target.closest?.('button') && !stage.contains(e.target)) return;
      e.preventDefault();
      if (k in keys) {
        keys[k] = e.type === 'keydown';
        if (e.type === 'keydown' && state !== 'running') go();
      } else if (e.type === 'keydown' && !e.repeat) act(k);
    }
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);

    // on-screen buttons: move/down repeat while held, the rest fire once
    const pad = stage.querySelector('.sf-touch');
    pad.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('[data-k]');
      if (!b) return;
      e.preventDefault();
      b.setPointerCapture?.(e.pointerId);
      b.classList.add('down');
      const k = b.dataset.k;
      if (k in keys) { keys[k] = true; if (state !== 'running') go(); } else act(k);
    });
    const release = (e) => {
      const b = e.target.closest('[data-k]');
      if (!b) return;
      b.classList.remove('down');
      if (b.dataset.k in keys) keys[b.dataset.k] = false;
    };
    pad.addEventListener('pointerup', release);
    pad.addEventListener('pointercancel', release);
    pad.addEventListener('contextmenu', (e) => e.preventDefault());

    // gestures on the well: tap turns, drag sideways moves a cell at a time,
    // a quick flick down drops
    let g = null;
    canvas.addEventListener('pointerdown', (e) => {
      if (state === 'ready' || state === 'paused') { go(); return; }
      if (state !== 'running') return;
      g = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false, id: e.pointerId, stepX: canvas.getBoundingClientRect().width / W * CELL };
      canvas.setPointerCapture?.(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!g || e.pointerId !== g.id || state !== 'running') return;
      const dx = e.clientX - g.x;
      if (Math.abs(dx) >= g.stepX) {
        const n = Math.trunc(dx / g.stepX);
        for (let i = 0; i < Math.abs(n); i++) tryMove(Math.sign(n), 0);
        g.x += n * g.stepX;
        g.moved = true;
        draw();
      }
      if (e.clientY - g.y > g.stepX * 1.2 && !g.moved) { g.soft = true; keys.down = true; }
    });
    const end = (e) => {
      if (!g || e.pointerId !== g.id) return;
      const dy = e.clientY - g.y;
      const dt = performance.now() - g.t;
      keys.down = false;
      if (state === 'running') {
        if (dy > 40 && dt < 250 && !g.moved) hardDrop();
        else if (!g.moved && !g.soft && Math.abs(dy) < 10) turn(1);
        draw();
      }
      g = null;
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', () => { g = null; keys.down = false; });

    function onHide(e) {
      if (state === 'running' && (e.type === 'blur' || document.hidden)) {
        Object.keys(keys).forEach((k) => { keys[k] = false; });
        pause();
      }
    }
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('blur', onHide);

    reset();
    return {
      restart() { reset(); },
      destroy() {
        cancelAnimationFrame(raf);
        state = 'over';
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('keyup', onKey);
        document.removeEventListener('visibilitychange', onHide);
        window.removeEventListener('blur', onHide);
      },
      debug: {
        get state() { return state; }, get score() { return score; }, get lines() { return lines; }, get level() { return level; },
        get piece() { return { ...piece }; }, get held() { return held; }, get next() { return queue.slice(0, 3); },
        get well() { return well.map((r) => r.map((c) => (c ? 1 : 0)).join('')); },
        go, act, hardDrop, hold, turn, tryMove,
        /** Next pieces will be these types, in order. */
        setQueue(types) { queue = [...types]; },
        /** Fill the bottom `n` rows except column `gap` (so an upright I clears them). */
        fillRows(n, gap = 0) {
          for (let y = ROWS - n; y < ROWS; y++) well[y] = well[y].map((_, x) => (x === gap ? null : 'O'));
          draw();
        },
        setPiece(type, rot = 0, x, y) { piece = { ...spawnPiece(type), rot }; if (x != null) piece.x = x; if (y != null) piece.y = y; draw(); },
        setLines(n) { lines = n; level = Math.floor(n / 10) + 1; },
        /** Stack the well to the top so the next piece cannot appear. */
        topOut() { for (let y = 0; y < ROWS; y++) well[y] = well[y].map((_, x) => (x % 2 ? 'O' : null)); },
        gravity,
        types: TYPES,
      },
    };
  },
};
