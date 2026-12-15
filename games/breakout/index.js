// Breakout: paddle, ball, bricks. Three lives; clear the wall to level up.
import { readColors, cssVar, glowLevel, tint, onThemeChange } from '../../src/theme.js';
const W = 480;
const H = 400;
const COLS = 10;
const ROWS = 6;
// Brick rows, top to bottom: theme tokens, read from CSS (deeper in light mode).
const ROW_VARS = ['--rose', '--coral', '--yellow', '--green', '--cyan', '--lilac'];
const ROW_POINTS = [60, 50, 40, 30, 20, 10];

export default {
  howTo: [
    'Move the paddle with the mouse, your finger, or the arrow keys / A and D.',
    'Click, tap, or press Space to launch the ball.',
    'Higher bricks score more. Clear the wall to go to the next, faster level.',
    'You have 3 balls. P pauses.',
  ],
  mount(stage, api) {
    stage.innerHTML = `<div style="width:min(100%, 560px)"><canvas class="game-canvas" width="${W}" height="${H}" role="img" aria-label="Breakout playfield"></canvas></div>`;
    const canvas = stage.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const PW = 72;
    const PH = 10;
    const PY = H - 30;
    const R = 5;
    const BW = (W - 20) / COLS;
    const BH = 16;

    let paddle, ball, bricks, score, lives, level, state, keys, raf, last, serveSpeed;

    function buildBricks() {
      bricks = [];
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        bricks.push({ x: 10 + c * BW, y: 50 + r * BH, w: BW - 4, h: BH - 4, row: r, alive: true });
      }
    }

    function resetBall() {
      ball = { x: paddle.x, y: PY - R - 1, vx: 0, vy: 0, stuck: true };
    }

    function reset() {
      cancelAnimationFrame(raf);
      paddle = { x: W / 2 };
      score = 0;
      lives = 3;
      level = 1;
      serveSpeed = 300;
      keys = { left: false, right: false };
      buildBricks();
      resetBall();
      state = 'ready';
      api.setScore(0);
      api.setStatus('Click, tap or press Space to launch');
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }

    function launch() {
      if (state === 'over') return;
      if (state === 'paused') { state = 'running'; api.setStatus(''); return; }
      if (!ball.stuck) return;
      const angle = (-Math.PI / 2) + (Math.random() * 0.6 - 0.3);
      ball.vx = Math.cos(angle) * serveSpeed;
      ball.vy = Math.sin(angle) * serveSpeed;
      ball.stuck = false;
      state = 'running';
      api.setStatus('');
      api.sfx('blip');
    }

    function update(dt) {
      const speed = 420;
      if (keys.left) paddle.x -= speed * dt;
      if (keys.right) paddle.x += speed * dt;
      paddle.x = Math.max(PW / 2, Math.min(W - PW / 2, paddle.x));
      if (ball.stuck) { ball.x = paddle.x; return; }

      // sub-steps so a fast ball never tunnels through a brick
      const steps = Math.ceil((Math.hypot(ball.vx, ball.vy) * dt) / 4);
      const sdt = dt / steps;
      for (let i = 0; i < steps && state === 'running'; i++) {
        ball.x += ball.vx * sdt;
        ball.y += ball.vy * sdt;
        if (ball.x < R) { ball.x = R; ball.vx = Math.abs(ball.vx); api.sfx('hit'); }
        if (ball.x > W - R) { ball.x = W - R; ball.vx = -Math.abs(ball.vx); api.sfx('hit'); }
        if (ball.y < R) { ball.y = R; ball.vy = Math.abs(ball.vy); api.sfx('hit'); }

        // paddle
        if (ball.vy > 0 && ball.y + R >= PY && ball.y + R <= PY + PH + 6 && Math.abs(ball.x - paddle.x) <= PW / 2 + R) {
          const hit = (ball.x - paddle.x) / (PW / 2); // -1..1
          const sp = Math.hypot(ball.vx, ball.vy);
          const ang = -Math.PI / 2 + Math.max(-1, Math.min(1, hit)) * 1.05;
          ball.vx = Math.cos(ang) * sp;
          ball.vy = Math.sin(ang) * sp;
          ball.y = PY - R;
          api.sfx('hit');
        }

        // bricks
        for (const b of bricks) {
          if (!b.alive) continue;
          const nx = Math.max(b.x, Math.min(ball.x, b.x + b.w));
          const ny = Math.max(b.y, Math.min(ball.y, b.y + b.h));
          if ((ball.x - nx) ** 2 + (ball.y - ny) ** 2 > R * R) continue;
          b.alive = false;
          const overlapX = Math.min(ball.x + R - b.x, b.x + b.w - (ball.x - R));
          const overlapY = Math.min(ball.y + R - b.y, b.y + b.h - (ball.y - R));
          if (overlapX < overlapY) ball.vx = -ball.vx; else ball.vy = -ball.vy;
          score += ROW_POINTS[b.row] * level;
          api.setScore(score);
          api.sfx('brick');
          // speed up a little with every brick
          const sp = Math.hypot(ball.vx, ball.vy);
          const target = Math.min(sp + 3, 640);
          ball.vx *= target / sp;
          ball.vy *= target / sp;
          break;
        }

        if (bricks.every((b) => !b.alive)) {
          level++;
          serveSpeed = Math.min(serveSpeed + 40, 460);
          buildBricks();
          resetBall();
          state = 'ready';
          api.sfx('win');
          api.setStatus(`Level ${level}! Launch when ready`);
          return;
        }

        if (ball.y - R > H) {
          lives--;
          api.sfx('lose');
          if (lives <= 0) return gameOver();
          resetBall();
          state = 'ready';
          api.setStatus(`${lives} ball${lives === 1 ? '' : 's'} left. Launch when ready`);
          return;
        }
      }
    }

    function gameOver() {
      state = 'over';
      draw();
      const { isNew } = api.submitScore(score);
      api.setStatus('');
      api.overlay({
        title: 'GAME OVER',
        lines: [`Score: ${score}`, `Reached level ${level}`],
        extra: isNew ? '<p class="new-hi">NEW HI-SCORE!</p>' : '',
      });
    }

    // Colors come from the theme (src/theme.js); a theme change repaints.
    const look = () => ({ ...readColors(['screen', 'muted', 'hi']), rows: ROW_VARS.map(cssVar) });
    api.onCleanup(onThemeChange(() => draw()));

    function draw() {
      const P = look();
      ctx.fillStyle = P.screen;
      ctx.fillRect(0, 0, W, H);
      // HUD inside the field
      ctx.font = '10px "Press Start 2P", monospace';
      ctx.fillStyle = P.muted;
      ctx.textAlign = 'left';
      ctx.fillText(`LVL ${level}`, 10, 24);
      ctx.textAlign = 'right';
      for (let i = 0; i < lives; i++) {
        ctx.fillStyle = api.game.color;
        ctx.fillRect(W - 14 - i * 16, 14, 10, 10);
      }
      for (const b of bricks) {
        if (!b.alive) continue;
        ctx.fillStyle = P.rows[b.row];
        ctx.fillRect(b.x, b.y, b.w, b.h);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(b.x, b.y, b.w, 2);
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(b.x, b.y + b.h - 3, b.w, 3);
      }
      ctx.fillStyle = api.game.color;
      ctx.shadowColor = api.game.color;
      ctx.shadowBlur = 10 * glowLevel();
      ctx.fillRect(paddle.x - PW / 2, PY, PW, PH);
      ctx.shadowBlur = 0;
      ctx.fillStyle = P.hi;
      ctx.fillRect(Math.round(ball.x - R), Math.round(ball.y - R), R * 2, R * 2);
      if (state === 'paused') {
        ctx.fillStyle = tint('--wash', 0.6);
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = P.hi;
        ctx.textAlign = 'center';
        ctx.font = '16px "Press Start 2P", monospace';
        ctx.fillText('PAUSED', W / 2, H / 2 + 40);
      }
    }

    function loop(now) {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      if (state === 'running' || state === 'ready') update(dt);
      draw();
      if (state !== 'over') raf = requestAnimationFrame(loop);
    }

    function pointerX(e) {
      const rect = canvas.getBoundingClientRect();
      return ((e.clientX - rect.left) / rect.width) * W;
    }
    canvas.addEventListener('pointermove', (e) => { if (state !== 'paused') paddle.x = pointerX(e); });
    canvas.addEventListener('pointerdown', (e) => { paddle.x = pointerX(e); launch(); });

    function onKey(e) {
      const down = e.type === 'keydown';
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { keys.left = down; e.preventDefault(); }
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') { keys.right = down; e.preventDefault(); }
      else if (down && e.code === 'Space') {
        if (e.target.closest && e.target.closest('button, a, input')) return;
        e.preventDefault();
        launch();
      } else if (down && e.code === 'KeyP') togglePause();
    }
    function togglePause() {
      if (state === 'running') { state = 'paused'; api.setStatus('Paused. Press P or Space'); }
      else if (state === 'paused') { state = 'running'; api.setStatus(''); }
    }
    function onHide(e) { if (state === 'running' && (e.type === 'blur' || document.hidden)) togglePause(); }
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    window.addEventListener('blur', onHide);
    document.addEventListener('visibilitychange', onHide);

    reset();
    return {
      restart: reset,
      destroy() {
        cancelAnimationFrame(raf);
        state = 'over';
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('keyup', onKey);
        window.removeEventListener('blur', onHide);
        document.removeEventListener('visibilitychange', onHide);
      },
      debug: {
        get state() { return state; },
        get score() { return score; },
        get lives() { return lives; },
        launch,
        hitBrick() { const b = bricks.find((x) => x.alive && x.row === ROWS - 1); ball.stuck = false; state = 'running'; ball.x = b.x + b.w / 2; ball.y = b.y + b.h + R + 2; ball.vx = 0; ball.vy = -300; },
        clearAllButOne() { bricks.forEach((b, i) => { b.alive = i === 0; }); },
        dropBall() { ball.stuck = false; state = 'running'; ball.x = 5; ball.vx = 0; ball.y = H - 2; ball.vy = 500; },
      },
    };
  },
};
