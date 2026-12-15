// Snake: eat the glowing dots, grow, avoid walls and your own tail.
import { readColors, glowLevel, tint, onThemeChange } from '../../src/theme.js';
const COLS = 20;
const ROWS = 20;
const CELL = 20;

export default {
  howTo: [
    'Arrow keys or WASD to steer. On a phone, swipe on the board or use the arrow pad.',
    'Eat the glowing dot to grow. Each dot is worth 10 points and the snake speeds up as you go.',
    'Hitting a wall or your own tail ends the run.',
    'Space or P pauses.',
  ],
  mount(stage, api) {
    stage.innerHTML = `
      <div style="width:min(100%, 480px)"><canvas class="game-canvas" width="${COLS * CELL}" height="${ROWS * CELL}" aria-label="Snake board" role="img"></canvas></div>
      <div class="dpad" aria-label="Direction pad">
        <button class="px-btn up" data-dir="up" aria-label="Up">&#9650;</button>
        <button class="px-btn left" data-dir="left" aria-label="Left">&#9664;</button>
        <button class="px-btn down" data-dir="down" aria-label="Down">&#9660;</button>
        <button class="px-btn right" data-dir="right" aria-label="Right">&#9654;</button>
      </div>`;
    const canvas = stage.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

    let snake, dir, queue, food, score, state, stepMs, acc, last, raf, tick;

    function reset() {
      snake = [{ x: 9, y: 10 }, { x: 8, y: 10 }, { x: 7, y: 10 }];
      dir = 'right';
      queue = [];
      score = 0;
      stepMs = 140;
      acc = 0;
      tick = 0;
      state = 'ready'; // ready | running | paused | over
      placeFood();
      api.setScore(0);
      api.setStatus('Press an arrow key or swipe to start');
      draw();
    }

    function placeFood() {
      const free = [];
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
        if (!snake.some((s) => s.x === x && s.y === y)) free.push({ x, y });
      }
      food = free[Math.floor(Math.random() * free.length)] || null;
    }

    function turn(d) {
      if (state === 'over') return;
      if (state === 'ready' || state === 'paused') {
        state = 'running';
        api.setStatus('');
        last = performance.now();
        loop(last);
      }
      const lastDir = queue.length ? queue[queue.length - 1] : dir;
      const [ax, ay] = DIRS[lastDir];
      const [bx, by] = DIRS[d];
      if (d === lastDir || (ax + bx === 0 && ay + by === 0)) return; // no reversing
      if (queue.length < 3) queue.push(d);
    }

    function pause() {
      if (state === 'running') {
        state = 'paused';
        cancelAnimationFrame(raf);
        api.setStatus('Paused. Press an arrow key or Space to continue');
        draw();
      } else if (state === 'paused') {
        turn(dir);
      }
    }

    function step() {
      if (queue.length) dir = queue.shift();
      const [dx, dy] = DIRS[dir];
      const head = { x: snake[0].x + dx, y: snake[0].y + dy };
      const eating = food && head.x === food.x && head.y === food.y;
      const body = eating ? snake : snake.slice(0, -1);
      if (head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS || body.some((s) => s.x === head.x && s.y === head.y)) {
        return gameOver();
      }
      snake.unshift(head);
      if (eating) {
        score += 10;
        stepMs = Math.max(60, stepMs - 3);
        api.setScore(score);
        api.sfx('eat');
        placeFood();
        if (!food) return gameOver(true);
      } else {
        snake.pop();
      }
    }

    function gameOver(won = false) {
      state = 'over';
      cancelAnimationFrame(raf);
      draw();
      api.sfx(won ? 'win' : 'lose');
      const { isNew } = api.submitScore(score);
      api.setStatus('');
      api.overlay({
        title: won ? 'BOARD CLEARED!' : 'GAME OVER',
        lines: [`Score: ${score}`, `Length: ${snake.length}`],
        extra: isNew ? '<p class="new-hi">NEW HI-SCORE!</p>' : '',
      });
    }

    function loop(now) {
      if (state !== 'running') return;
      acc += Math.min(now - last, 250);
      last = now;
      while (acc >= stepMs && state === 'running') {
        acc -= stepMs;
        tick++;
        step();
      }
      if (state === 'running') {
        draw();
        raf = requestAnimationFrame(loop);
      }
    }

    // Colors come from the theme (src/theme.js); a theme change repaints.
    const look = () => readColors({ screen: '--screen', check: '--screen-check', food: '--pink', head: '--snake-head', hi: '--hi' });
    api.onCleanup(onThemeChange(() => draw()));

    function draw() {
      const P = look();
      const color = api.game.color;
      ctx.fillStyle = P.screen;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = P.check;
      for (let y = 0; y < ROWS; y++) for (let x = (y % 2); x < COLS; x += 2) ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
      if (food) {
        // the food is the em.million. dot
        const pulse = (tick % 6) < 3 ? 0 : 2;
        ctx.fillStyle = P.food;
        ctx.shadowColor = P.food;
        ctx.shadowBlur = 12 * glowLevel();
        ctx.fillRect(food.x * CELL + 4 + pulse / 2, food.y * CELL + 4 + pulse / 2, CELL - 8 - pulse, CELL - 8 - pulse);
        ctx.shadowBlur = 0;
      }
      snake.forEach((s, i) => {
        ctx.fillStyle = i === 0 ? P.head : color;
        ctx.fillRect(s.x * CELL + 1, s.y * CELL + 1, CELL - 2, CELL - 2);
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.fillRect(s.x * CELL + 1, s.y * CELL + CELL - 5, CELL - 2, 4);
      });
      // eyes
      const h = snake[0];
      const [dx, dy] = DIRS[dir];
      ctx.fillStyle = P.screen;
      const ex = h.x * CELL + 8 + dx * 4;
      const ey = h.y * CELL + 8 + dy * 4;
      ctx.fillRect(ex - (dy ? 4 : 0), ey - (dx ? 4 : 0), 4, 4);
      ctx.fillRect(ex + (dy ? 4 : 0), ey + (dx ? 4 : 0), 4, 4);
      if (state === 'paused') {
        ctx.fillStyle = tint('--wash', 0.6);
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = P.hi;
        ctx.font = '16px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2);
      }
    }

    const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
    function onKey(e) {
      if (e.target.closest && e.target.closest('input, textarea')) return;
      if (KEYS[e.code]) { e.preventDefault(); turn(KEYS[e.code]); }
      else if (e.code === 'Space' || e.code === 'KeyP') {
        if (e.target.closest && e.target.closest('button')) return;
        e.preventDefault();
        pause();
      }
    }
    window.addEventListener('keydown', onKey);

    stage.querySelector('.dpad').addEventListener('pointerdown', (e) => {
      const b = e.target.closest('[data-dir]');
      if (b) { e.preventDefault(); turn(b.dataset.dir); }
    });

    let touchStart = null;
    canvas.addEventListener('pointerdown', (e) => { touchStart = { x: e.clientX, y: e.clientY }; });
    canvas.addEventListener('pointerup', (e) => {
      if (!touchStart) return;
      const dx = e.clientX - touchStart.x;
      const dy = e.clientY - touchStart.y;
      touchStart = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) {
        if (state === 'ready') turn(dir);
        return;
      }
      turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    });

    function onHide(e) { if (state === 'running' && (e.type === 'blur' || document.hidden)) pause(); }
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('blur', onHide);

    reset();

    return {
      restart() { cancelAnimationFrame(raf); reset(); },
      destroy() {
        cancelAnimationFrame(raf);
        state = 'over';
        window.removeEventListener('keydown', onKey);
        document.removeEventListener('visibilitychange', onHide);
        window.removeEventListener('blur', onHide);
      },
      debug: {
        get state() { return state; }, get score() { return score; }, turn,
        feed() { const [dx, dy] = DIRS[queue[0] || dir]; food = { x: snake[0].x + dx, y: snake[0].y + dy }; },
      },
    };
  },
};
