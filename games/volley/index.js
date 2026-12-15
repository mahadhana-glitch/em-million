// Volley: a two-paddle ball duel against the computer. First to 7 wins.
// The ball speeds up with every return, and where it hits the paddle sets
// the angle. Three computer levels; your win / loss record is kept per level.
import './style.css';

const W = 480;
const H = 320;
const PW = 8;
const PH = 54;
const BALL = 8;
const TO_WIN = 7;
const START_SPEED = 250;
const MAX_SPEED = 640;
const LEVELS = {
  easy: { name: 'EASY', speed: 175, error: 42, react: 0.26 },
  medium: { name: 'MEDIUM', speed: 265, error: 22, react: 0.13 },
  hard: { name: 'HARD', speed: 390, error: 7, react: 0.05 },
};

export default {
  howTo: [
    'Keep the ball out of your goal (left) and get it past the computer (right). First to 7 points wins.',
    'Move your paddle with the mouse or a finger on the court, or with Up / Down (W / S).',
    'Where the ball hits your paddle sets its angle: the edges send it off steeply. It gets faster with every return.',
    'Press Space, click or tap to serve. P pauses. EASY, MEDIUM and HARD keep separate win / loss records.',
  ],
  mount(stage, api) {
    stage.innerHTML = `
      <div class="toolbar" role="group" aria-label="Computer level">
        ${Object.entries(LEVELS).map(([k, v]) => `<button type="button" class="px-btn" data-level="${k}">${v.name}</button>`).join('')}
      </div>
      <div class="vo-wrap"><canvas class="game-canvas" width="${W * 2}" height="${H * 2}" role="img" aria-label="Volley court"></canvas></div>
      <p class="vo-record"></p>`;
    const canvas = stage.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    const recordEl = stage.querySelector('.vo-record');
    const color = api.game.color;

    const blank = () => Object.fromEntries(Object.keys(LEVELS).map((k) => [k, { w: 0, l: 0 }]));
    let records = api.store.get('records', null);
    if (!records || Object.keys(LEVELS).some((k) => !records[k])) records = blank();
    let level = LEVELS[api.store.get('level', 'medium')] ? api.store.get('level', 'medium') : 'medium';
    let you, cpu, ball, score, state, raf, last, serveTo, wait, rally, best, aim, aimT, pointerY;
    const keys = { up: false, down: false };

    function showRecord() {
      const r = records[level];
      recordEl.textContent = `${LEVELS[level].name} RECORD: ${r.w} WON · ${r.l} LOST · LONGEST RALLY ${api.store.get('rally', 0)}`;
    }

    function newMatch() {
      cancelAnimationFrame(raf);
      api.hideOverlay();
      you = { y: H / 2 - PH / 2 };
      cpu = { y: H / 2 - PH / 2 };
      score = { you: 0, cpu: 0 };
      serveTo = Math.random() < 0.5 ? -1 : 1;
      pointerY = null;
      aim = H / 2;
      aimT = 0;
      best = api.store.get('rally', 0);
      stage.querySelectorAll('[data-level]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.level === level)));
      resetBall();
      state = 'ready';
      api.setScore('0 - 0');
      api.setStatus('Space, click or tap to serve');
      showRecord();
      draw();
    }

    function resetBall() {
      ball = { x: W / 2 - BALL / 2, y: H / 2 - BALL / 2, vx: 0, vy: 0, speed: START_SPEED, trail: [] };
      rally = 0;
      wait = 0;
    }

    function serve() {
      const a = (Math.random() * 0.8 - 0.4);
      ball.vx = Math.cos(a) * ball.speed * serveTo;
      ball.vy = Math.sin(a) * ball.speed;
    }

    function go() {
      if (state === 'ready' || state === 'paused') {
        if (state === 'ready') { serve(); api.sfx('coin'); }
        state = 'running';
        api.setStatus(`${LEVELS[level].name} · first to ${TO_WIN}`);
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

    /** Where the ball will cross x, bouncing off the top and bottom walls. */
    function predictY(x) {
      if (!ball.vx) return H / 2;
      const t = (x - ball.x) / ball.vx;
      if (t < 0) return H / 2;
      let y = ball.y + ball.vy * t;
      const span = H - BALL;
      y = ((y % (2 * span)) + 2 * span) % (2 * span);
      if (y > span) y = 2 * span - y;
      return y + BALL / 2;
    }

    function hitPaddle(p, dir) {
      // where on the paddle it hit: -1 (top edge) .. 1 (bottom edge)
      const off = Math.max(-1, Math.min(1, (ball.y + BALL / 2 - (p.y + PH / 2)) / (PH / 2 + BALL / 2)));
      const angle = off * 1.0;
      ball.speed = Math.min(MAX_SPEED, ball.speed * 1.06);
      ball.vx = Math.cos(angle) * ball.speed * dir;
      ball.vy = Math.sin(angle) * ball.speed;
      rally++;
      api.sfx('blip');
    }

    function point(winner) {
      score[winner]++;
      api.setScore(`${score.you} - ${score.cpu}`);
      if (rally > best) { best = rally; api.store.set('rally', best); }
      api.sfx(winner === 'you' ? 'score' : 'hit');
      serveTo = winner === 'you' ? 1 : -1;
      if (score[winner] >= TO_WIN) { endMatch(winner); return; }
      resetBall();
      wait = 0.8;
    }

    function endMatch(winner) {
      state = 'over';
      cancelAnimationFrame(raf);
      const r = records[level];
      if (winner === 'you') r.w++; else r.l++;
      api.store.set('records', records);
      showRecord();
      draw();
      api.sfx(winner === 'you' ? 'win' : 'lose');
      api.setStatus('');
      api.overlay({
        title: winner === 'you' ? 'YOU WIN!' : 'COMPUTER WINS',
        lines: [`${score.you} - ${score.cpu} vs. ${LEVELS[level].name}`, `Record: ${r.w} won, ${r.l} lost`],
        button: 'REMATCH',
      });
    }

    function movePaddle(p, target, maxSpeed, dt) {
      const cy = p.y + PH / 2;
      const d = target - cy;
      const step = Math.sign(d) * Math.min(Math.abs(d), maxSpeed * dt);
      p.y = Math.max(0, Math.min(H - PH, p.y + step));
    }

    function update(dt) {
      // you
      if (keys.up || keys.down) { pointerY = null; you.y = Math.max(0, Math.min(H - PH, you.y + (keys.down - keys.up) * 380 * dt)); }
      else if (pointerY != null) movePaddle(you, pointerY, 1400, dt);
      // computer: re-aims every `react` seconds, with some error
      const L = LEVELS[level];
      aimT -= dt;
      if (aimT <= 0) {
        aimT = L.react;
        aim = ball.vx > 0 ? predictY(W - 16 - PW) + (Math.random() * 2 - 1) * L.error : H / 2 + (ball.y - H / 2) * 0.3;
      }
      movePaddle(cpu, aim, L.speed, dt);

      if (wait > 0) {
        wait -= dt;
        if (wait <= 0) serve();
        return;
      }
      ball.trail.push({ x: ball.x, y: ball.y });
      if (ball.trail.length > 6) ball.trail.shift();
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      if (ball.y < 0) { ball.y = -ball.y; ball.vy = Math.abs(ball.vy); api.sfx('click'); }
      if (ball.y > H - BALL) { ball.y = 2 * (H - BALL) - ball.y; ball.vy = -Math.abs(ball.vy); api.sfx('click'); }
      const youX = 16;
      const cpuX = W - 16 - PW;
      if (ball.vx < 0 && ball.x <= youX + PW && ball.x >= youX - BALL && ball.y + BALL >= you.y && ball.y <= you.y + PH) {
        ball.x = youX + PW;
        hitPaddle(you, 1);
      } else if (ball.vx > 0 && ball.x + BALL >= cpuX && ball.x <= cpuX + PW && ball.y + BALL >= cpu.y && ball.y <= cpu.y + PH) {
        ball.x = cpuX - BALL;
        hitPaddle(cpu, -1);
      }
      if (ball.x < -BALL * 2) point('cpu');
      else if (ball.x > W + BALL) point('you');
    }

    function loop(now) {
      if (state !== 'running') return;
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      // small steps so a fast ball can't skip through a paddle
      const n = Math.ceil(dt / 0.008);
      for (let i = 0; i < n && state === 'running'; i++) update(dt / n);
      if (state === 'running') {
        draw();
        raf = requestAnimationFrame(loop);
      }
    }

    // big blocky score digits
    const DIGITS = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111'];
    function digit(n, x, y, s, col) {
      ctx.fillStyle = col;
      [...DIGITS[n]].forEach((b, i) => { if (b === '1') ctx.fillRect(x + (i % 3) * s, y + Math.floor(i / 3) * s, s, s); });
    }

    function draw() {
      ctx.fillStyle = '#05040b';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#2a2550';
      for (let y = 4; y < H; y += 16) ctx.fillRect(W / 2 - 2, y, 4, 8);
      digit(Math.min(score.you, 9), W / 2 - 48, 16, 6, '#ff4fd8');
      digit(Math.min(score.cpu, 9), W / 2 + 30, 16, 6, '#39f3ff');
      // paddles: you (pink, left) and the computer (cyan, right)
      ctx.fillStyle = '#ff4fd8';
      ctx.fillRect(16, Math.round(you.y), PW, PH);
      ctx.fillStyle = '#39f3ff';
      ctx.fillRect(W - 16 - PW, Math.round(cpu.y), PW, PH);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(16, Math.round(you.y), 2, PH);
      ctx.fillRect(W - 16 - PW, Math.round(cpu.y), 2, PH);
      // ball and its trail
      ball.trail.forEach((t, i) => {
        ctx.globalAlpha = (i + 1) / (ball.trail.length + 1) * 0.35;
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(t.x), Math.round(t.y), BALL, BALL);
      });
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(ball.x), Math.round(ball.y), BALL, BALL);
      if (state === 'ready' || state === 'paused') {
        ctx.fillStyle = 'rgba(5,4,11,0.6)';
        ctx.fillRect(0, H / 2 + 24, W, 44);
        ctx.fillStyle = '#ffffff';
        ctx.font = '12px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(state === 'ready' ? 'SERVE!' : 'PAUSED', W / 2, H / 2 + 52);
      }
    }

    // ---- input ----
    function toCourtY(e) {
      const r = canvas.getBoundingClientRect();
      return ((e.clientY - r.top) / r.height) * H;
    }
    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture?.(e.pointerId);
      pointerY = toCourtY(e);
      if (state === 'ready' || state === 'paused') go();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse' || e.buttons || e.pressure > 0) pointerY = toCourtY(e);
    });
    const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down' };
    function onKey(e) {
      if (e.target.closest?.('input, textarea') || !document.querySelector('.overlay[hidden]')) return;
      if (e.type === 'keydown' && e.code === 'KeyP') { pause(); return; }
      if (e.code === 'Space') {
        if (e.target.closest?.('button')) return;
        e.preventDefault();
        if (e.type === 'keydown' && state !== 'running') go();
        return;
      }
      const k = KEYS[e.code];
      if (!k) return;
      e.preventDefault();
      keys[k] = e.type === 'keydown';
      if (e.type === 'keydown' && state !== 'running' && state !== 'over') { if (state === 'paused') go(); draw(); }
    }
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    stage.querySelector('.toolbar').addEventListener('click', (e) => {
      const b = e.target.closest('[data-level]');
      if (!b) return;
      level = b.dataset.level;
      api.store.set('level', level);
      api.sfx('coin');
      b.blur();
      newMatch();
    });
    function onHide(e) {
      if (state === 'running' && (e.type === 'blur' || document.hidden)) { keys.up = keys.down = false; pause(); }
    }
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('blur', onHide);

    newMatch();
    return {
      restart() { newMatch(); },
      destroy() {
        cancelAnimationFrame(raf);
        state = 'over';
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('keyup', onKey);
        document.removeEventListener('visibilitychange', onHide);
        window.removeEventListener('blur', onHide);
      },
      debug: {
        get state() { return state; }, get score() { return { ...score }; }, get ball() { return { ...ball }; },
        get you() { return you.y; }, get cpu() { return cpu.y; }, get level() { return level; }, get records() { return records; },
        get rally() { return rally; },
        go, point,
        /** Send the ball straight at the computer's goal, away from its paddle. */
        aimPastCpu() { cpu.y = 0; ball.x = W - 60; ball.y = H - 20; ball.vx = 600; ball.vy = 0; wait = 0; },
        /** Send the ball at your paddle's middle. */
        aimAtYou() { ball.x = 120; ball.y = you.y + PH / 2 - BALL / 2; ball.vx = -300; ball.vy = 0; wait = 0; },
        setScore(a, b) { score.you = a; score.cpu = b; api.setScore(`${a} - ${b}`); },
      },
    };
  },
};
