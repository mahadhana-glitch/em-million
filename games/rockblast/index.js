// Rockblast: steer a little ship through a field of drifting space rocks.
// Rocks split large -> medium -> small; a saucer drops by now and then.
import './style.css';
import { readColors, tint, onThemeChange } from '../../src/theme.js';

const W = 480;
const H = 360;
const TAU = Math.PI * 2;
const ROCK = { 3: { r: 30, pts: 20, speed: 38 }, 2: { r: 16, pts: 50, speed: 60 }, 1: { r: 8, pts: 100, speed: 85 } };
const EXTRA_LIFE = 10000;
const UFO_POINTS = 500;

export default {
  howTo: [
    'Left / Right (or A / D) turn the ship, Up (or W) thrusts, Space fires. On a phone, use the buttons under the screen.',
    'The ship drifts and wraps around the screen edges. Big rocks split into two medium ones, medium into two small ones.',
    'Large 20, medium 50, small 100, saucer 500. Clear every rock for the next, faster wave. Extra ship every 10,000 points.',
    'P pauses. You get a moment of safety after each new ship appears.',
  ],
  mount(stage, api) {
    stage.innerHTML = `
      <div class="rb-wrap" style="width:min(100%, 640px)"><canvas class="game-canvas" width="${W}" height="${H}" role="img" aria-label="Rockblast playfield"></canvas></div>
      <div class="rb-touch" aria-label="Ship controls">
        <button type="button" class="px-btn" data-k="left" aria-label="Turn left">&#9664;</button>
        <button type="button" class="px-btn" data-k="right" aria-label="Turn right">&#9654;</button>
        <button type="button" class="px-btn rb-thrust" data-k="up">THRUST</button>
        <button type="button" class="px-btn rb-fire" data-k="fire">FIRE</button>
      </div>`;
    const canvas = stage.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const keys = { left: false, right: false, up: false, fire: false };

    let ship, rocks, bullets, ufo, ufoShots, sparks, score, lives, wave, state, last, raf, ufoTimer, nextLife, fireCool, respawnWait, clearWait;

    const rand = (a, b) => a + Math.random() * (b - a);
    const wrap = (o) => {
      if (o.x < -20) o.x += W + 40; else if (o.x > W + 20) o.x -= W + 40;
      if (o.y < -20) o.y += H + 40; else if (o.y > H + 20) o.y -= H + 40;
    };
    const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

    function makeRock(size, x, y) {
      const speed = ROCK[size].speed * (1 + (wave - 1) * 0.08) * rand(0.7, 1.3);
      const a = rand(0, TAU);
      const n = 9 + size;
      return {
        size, x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, rot: rand(-1, 1), angle: rand(0, TAU),
        shape: Array.from({ length: n }, (_, i) => ({ a: (i / n) * TAU, d: rand(0.72, 1.1) })),
      };
    }

    function newShip() {
      return { x: W / 2, y: H / 2, vx: 0, vy: 0, a: -Math.PI / 2, safe: 2.2, alive: true };
    }

    function startWave() {
      rocks = [];
      const count = Math.min(3 + wave, 11);
      for (let i = 0; i < count; i++) {
        let x, y;
        do { x = rand(0, W); y = rand(0, H); } while ((x - ship.x) ** 2 + (y - ship.y) ** 2 < 120 ** 2);
        rocks.push(makeRock(3, x, y));
      }
      ufoTimer = rand(14, 22);
      api.setStatus(`WAVE ${wave}`);
    }

    function reset() {
      cancelAnimationFrame(raf);
      score = 0;
      lives = 3;
      wave = 1;
      nextLife = EXTRA_LIFE;
      ship = newShip();
      bullets = [];
      ufo = null;
      ufoShots = [];
      sparks = [];
      fireCool = 0;
      respawnWait = 0;
      clearWait = 0;
      startWave();
      state = 'ready';
      api.setScore(0);
      api.setStatus('Arrow key or FIRE to launch');
      draw();
    }

    function go() {
      if (state === 'ready' || state === 'paused') {
        state = 'running';
        api.setStatus(`WAVE ${wave}`);
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    }

    function pause() {
      if (state === 'running') {
        state = 'paused';
        cancelAnimationFrame(raf);
        api.setStatus('Paused: P or any control');
        draw();
      } else if (state === 'paused') go();
    }

    function addScore(n) {
      score += n;
      api.setScore(score);
      while (score >= nextLife) {
        lives++;
        nextLife += EXTRA_LIFE;
        api.sfx('coin');
      }
    }

    function burst(x, y, n, col) {
      for (let i = 0; i < n; i++) {
        const a = rand(0, TAU);
        const s = rand(30, 140);
        sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.3, 0.8), col });
      }
    }

    function breakRock(i) {
      const r = rocks[i];
      rocks.splice(i, 1);
      addScore(ROCK[r.size].pts);
      burst(r.x, r.y, 6 + r.size * 3, api.game.color);
      api.sfx(r.size === 3 ? 'boom' : 'brick');
      if (r.size > 1) rocks.push(makeRock(r.size - 1, r.x, r.y), makeRock(r.size - 1, r.x, r.y));
    }

    function shipHit() {
      if (!ship.alive || ship.safe > 0) return;
      ship.alive = false;
      burst(ship.x, ship.y, 26, P.hi);
      api.sfx('boom');
      lives--;
      if (lives <= 0) {
        gameOver();
        return;
      }
      respawnWait = 1.4;
    }

    function gameOver() {
      state = 'over';
      cancelAnimationFrame(raf);
      draw();
      api.sfx('lose');
      const { isNew } = api.submitScore(score);
      api.setStatus('');
      api.overlay({ title: 'GAME OVER', lines: [`Score: ${score}`, `Reached wave ${wave}`], extra: isNew ? '<p class="new-hi">NEW HI-SCORE!</p>' : '' });
    }

    function fire() {
      if (!ship.alive || fireCool > 0 || bullets.length >= 5) return;
      fireCool = 0.18;
      bullets.push({ x: ship.x + Math.cos(ship.a) * 10, y: ship.y + Math.sin(ship.a) * 10, vx: ship.vx + Math.cos(ship.a) * 420, vy: ship.vy + Math.sin(ship.a) * 420, life: 0.85 });
      api.sfx('blip');
    }

    function spawnUfo() {
      const fromLeft = Math.random() < 0.5;
      ufo = { x: fromLeft ? -16 : W + 16, y: rand(40, H - 40), vx: (fromLeft ? 1 : -1) * rand(55, 80), vy: 0, turn: 1.2, shoot: 1.2 };
    }

    function update(dt) {
      fireCool = Math.max(0, fireCool - dt);
      if (ship.alive) {
        if (keys.left) ship.a -= 4.4 * dt;
        if (keys.right) ship.a += 4.4 * dt;
        if (keys.up) { ship.vx += Math.cos(ship.a) * 240 * dt; ship.vy += Math.sin(ship.a) * 240 * dt; }
        const damp = Math.exp(-0.55 * dt);
        ship.vx *= damp; ship.vy *= damp;
        const sp = Math.hypot(ship.vx, ship.vy);
        if (sp > 290) { ship.vx *= 290 / sp; ship.vy *= 290 / sp; }
        ship.x += ship.vx * dt; ship.y += ship.vy * dt;
        wrap(ship);
        ship.safe = Math.max(0, ship.safe - dt);
        if (keys.fire) fire();
      } else if (respawnWait > 0) {
        respawnWait -= dt;
        if (respawnWait <= 0) {
          const fresh = newShip();
          if (rocks.every((r) => dist2(r, fresh) > 70 ** 2)) ship = fresh; else respawnWait = 0.2;
        }
      }
      for (const r of rocks) { r.x += r.vx * dt; r.y += r.vy * dt; r.angle += r.rot * dt; wrap(r); }
      for (const b of bullets) { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; wrap(b); }
      for (const s of ufoShots) { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; wrap(s); }
      for (const s of sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; }
      sparks = sparks.filter((s) => s.life > 0);

      // saucer
      if (!ufo) {
        ufoTimer -= dt;
        if (ufoTimer <= 0 && rocks.length) spawnUfo();
      } else {
        ufo.x += ufo.vx * dt; ufo.y += ufo.vy * dt;
        ufo.turn -= dt;
        if (ufo.turn <= 0) { ufo.turn = rand(0.8, 1.6); ufo.vy = rand(-50, 50); }
        if (ufo.y < 20 || ufo.y > H - 20) ufo.vy *= -1;
        ufo.shoot -= dt;
        if (ufo.shoot <= 0 && ship.alive) {
          ufo.shoot = 1.3;
          const a = Math.atan2(ship.y - ufo.y, ship.x - ufo.x) + rand(-0.35, 0.35);
          ufoShots.push({ x: ufo.x, y: ufo.y, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190, life: 1.6 });
          api.sfx('hit');
        }
        if (ufo.x < -30 || ufo.x > W + 30) { ufo = null; ufoTimer = rand(16, 26); }
      }

      // bullets vs rocks and saucer
      for (let bi = bullets.length - 1; bi >= 0; bi--) {
        const b = bullets[bi];
        let hit = false;
        for (let ri = rocks.length - 1; ri >= 0; ri--) {
          if (dist2(b, rocks[ri]) < ROCK[rocks[ri].size].r ** 2) { breakRock(ri); hit = true; break; }
        }
        if (!hit && ufo && dist2(b, ufo) < 13 ** 2) {
          addScore(UFO_POINTS);
          burst(ufo.x, ufo.y, 20, P.pink);
          api.sfx('boom');
          ufo = null;
          ufoTimer = rand(16, 26);
          hit = true;
        }
        if (hit) bullets.splice(bi, 1);
      }
      bullets = bullets.filter((b) => b.life > 0);
      ufoShots = ufoShots.filter((s) => s.life > 0);

      // ship vs rocks, saucer and saucer shots
      if (ship.alive && ship.safe <= 0) {
        if (rocks.some((r) => dist2(r, ship) < (ROCK[r.size].r * 0.85 + 7) ** 2)) shipHit();
        else if (ufo && dist2(ufo, ship) < 18 ** 2) shipHit();
        else {
          const shot = ufoShots.findIndex((s) => dist2(s, ship) < 9 ** 2);
          if (shot >= 0) { ufoShots.splice(shot, 1); shipHit(); }
        }
      }

      if (state === 'running' && !rocks.length) {
        clearWait += dt;
        if (clearWait > 1.2) {
          clearWait = 0;
          wave++;
          ufo = null;
          ufoShots = [];
          api.sfx('score');
          startWave();
        }
      }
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

    // Colors come from the theme (src/theme.js); a theme change repaints.
    const look = () => readColors(['screen', 'hi', 'text', 'muted', 'pink', 'cyan', 'tile-2']);
    let P = look();
    P.stars = P['tile-2'];
    api.onCleanup(onThemeChange(() => draw()));

    function drawShip(x, y, a, flame, blink) {
      if (blink) return;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.lineWidth = 2;
      ctx.strokeStyle = P.hi;
      ctx.beginPath();
      ctx.moveTo(11, 0);
      ctx.lineTo(-8, -7);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-8, 7);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = P.cyan;
      ctx.fillRect(1, -1, 3, 3);
      if (flame) {
        ctx.strokeStyle = P.pink;
        ctx.beginPath();
        ctx.moveTo(-6, -3);
        ctx.lineTo(-13 - Math.random() * 5, 0);
        ctx.lineTo(-6, 3);
        ctx.stroke();
      }
      ctx.restore();
    }

    function draw() {
      P = look();
      P.stars = P['tile-2'];
      ctx.fillStyle = P.screen;
      ctx.fillRect(0, 0, W, H);
      // a few fixed stars
      ctx.fillStyle = P.stars;
      for (let i = 0; i < 40; i++) ctx.fillRect((i * 97) % W, (i * 53 + (i % 7) * 31) % H, 2, 2);

      ctx.lineWidth = 2;
      ctx.strokeStyle = api.game.color;
      for (const r of rocks) {
        const R = ROCK[r.size].r;
        ctx.beginPath();
        r.shape.forEach((p, i) => {
          const x = r.x + Math.cos(p.a + r.angle) * R * p.d;
          const y = r.y + Math.sin(p.a + r.angle) * R * p.d;
          if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        });
        ctx.closePath();
        ctx.stroke();
      }
      if (ufo) {
        ctx.save();
        ctx.translate(Math.round(ufo.x), Math.round(ufo.y));
        ctx.strokeStyle = P.text;
        ctx.beginPath();
        ctx.moveTo(-14, 2); ctx.lineTo(14, 2); ctx.lineTo(8, 7); ctx.lineTo(-8, 7); ctx.closePath();
        ctx.moveTo(-8, 2); ctx.lineTo(-5, -4); ctx.lineTo(5, -4); ctx.lineTo(8, 2);
        ctx.stroke();
        ctx.fillStyle = P.pink; ctx.fillRect(-5, 3, 3, 3);
        ctx.fillStyle = P.cyan; ctx.fillRect(2, 3, 3, 3);
        ctx.restore();
      }
      ctx.fillStyle = P.hi;
      for (const b of bullets) ctx.fillRect(Math.round(b.x) - 1, Math.round(b.y) - 1, 3, 3);
      ctx.fillStyle = P.pink;
      for (const s of ufoShots) ctx.fillRect(Math.round(s.x) - 2, Math.round(s.y) - 2, 4, 4);
      for (const s of sparks) { ctx.fillStyle = s.col; ctx.fillRect(Math.round(s.x), Math.round(s.y), 2, 2); }
      if (ship.alive) drawShip(ship.x, ship.y, ship.a, keys.up && state === 'running', ship.safe > 0 && Math.floor(ship.safe * 8) % 2 === 0);

      // lives + wave
      for (let i = 0; i < Math.min(lives, 8); i++) drawShip(16 + i * 16, 18, -Math.PI / 2, false, false);
      ctx.fillStyle = P.muted;
      ctx.font = '10px "Press Start 2P", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`WAVE ${wave}`, W - 10, 22);
      ctx.textAlign = 'center';
      if (state === 'ready' || state === 'paused') {
        ctx.fillStyle = tint('--wash', 0.55);
        ctx.fillRect(0, H / 2 - 30, W, 60);
        ctx.fillStyle = P.hi;
        ctx.font = '14px "Press Start 2P", monospace';
        ctx.fillText(state === 'ready' ? 'READY?' : 'PAUSED', W / 2, H / 2 + 6);
      }
    }

    const KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', Space: 'fire' };
    function onKey(e) {
      if (e.target.closest?.('input, textarea')) return;
      const k = KEYMAP[e.code];
      if (e.type === 'keydown' && e.code === 'KeyP') { pause(); return; }
      if (!k) return;
      if (k === 'fire' && e.target.closest?.('button') && !stage.contains(e.target)) return;
      e.preventDefault();
      keys[k] = e.type === 'keydown';
      if (e.type === 'keydown' && state !== 'over') go();
    }
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);

    // touch / mouse buttons: hold to act
    const pad = stage.querySelector('.rb-touch');
    pad.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('[data-k]');
      if (!b) return;
      e.preventDefault();
      b.setPointerCapture?.(e.pointerId);
      keys[b.dataset.k] = true;
      b.classList.add('down');
      if (state !== 'over') go();
    });
    const release = (e) => {
      const b = e.target.closest('[data-k]');
      if (!b) return;
      keys[b.dataset.k] = false;
      b.classList.remove('down');
    };
    pad.addEventListener('pointerup', release);
    pad.addEventListener('pointercancel', release);
    pad.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener('pointerdown', () => { if (state === 'ready' || state === 'paused') go(); });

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
        get state() { return state; }, get score() { return score; }, get lives() { return lives; },
        get wave() { return wave; }, get rocks() { return rocks.length; }, get ufo() { return !!ufo; }, get alive() { return ship.alive; },
        breakRock(i = 0) { if (rocks[i]) breakRock(i); }, clearRocks() { rocks = []; }, spawnUfo,
        killShip() { ship.safe = 0; shipHit(); }, addScore,
      },
    };
  },
};
