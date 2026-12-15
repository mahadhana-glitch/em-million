// The shared engine for the daily word games (Same Brain, Oddball).
//
// A run is a list of prompts, each with a timer and one or two answer boxes.
// An answer locks in only if it's on the prompt's accepted list; anything
// else gets "not on the list" and is never kept. At the end, daily answers
// are sent (or queued while offline), the crowd's counts are fetched, and
// the game's own `score`/`detail` turn them into points and a reveal.
import './crowd.css';
import { display } from './text.js';
import { fetchCounts, queue, flush } from './net.js';
import { withoutMine } from './score.js';
import { escapeHTML } from '../pixel.js';
import * as schedule from './schedule.js';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * cfg: {
 *   id, name, howTo,
 *   modes: [{ key, label, daily, slice: 'same'|'odd'|'split', count, seconds,
 *             fields: [{ key, label, kind: 'common'|'rare' }] }],
 *   score(prompt, answers, counts, i) -> { points, ... }   (counts: { common, rare } for this prompt)
 *   detail(el, prompt, answers, result, ctx)               (draws one prompt's reveal)
 *   bars(result, field) -> 0..6 (share grid column height)
 *   holdWhenOffline: true if scores can't be shown without live counts (Oddball)
 * }
 */
export function crowdGame(cfg) {
  return {
    howTo: cfg.howTo,
    mount(stage, api) {
      // The prompt bank (the biggest part) loads after the game frame is on
      // screen, so it never holds up the page's first paint.
      let lib = null; // { BY_ID, parseBank, match, dailyIds, practiceIds, dayNumber }
      let day = 0;
      let byId = null;
      let ids = null; // null = the real bank
      let keyPrefix = '';
      let mode = cfg.modes.find((m) => m.key === api.store.get('mode', cfg.modes[0].key)) || cfg.modes[0];
      let run = null; // { prompts, answers[], i, phase, sent, results }
      let timer = 0;
      let left = 0;
      let view = 0; // results: which prompt is shown
      let busy = false;

      stage.innerHTML = `
        <div class="toolbar" role="group" aria-label="Mode">
          ${cfg.modes.map((m) => `<button type="button" class="px-btn" data-mode="${m.key}">${m.label}<span class="cw-tick" aria-hidden="true"></span></button>`).join('')}
        </div>
        <div class="cw-panel"></div>`;
      const panel = stage.querySelector('.cw-panel');
      const storeKey = (m = mode) => `${keyPrefix}daily.${m.key}`;

      function idsFor(m) {
        if (m.daily) return lib.dailyIds(day, ids || undefined)[m.slice];
        return lib.practiceIds(m.count, day, ids || undefined).slice(0, m.count);
      }

      function load() {
        clearInterval(timer);
        api.hideOverlay();
        api.setVariant(mode.key);
        api.setScore(0);
        stage.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode.key)));
        ticks();
        if (mode.daily) {
          const saved = api.store.get(storeKey(), null);
          const want = idsFor(mode);
          if (saved && saved.day === day && Array.isArray(saved.answers) && saved.ids?.join() === want.join()) {
            run = { prompts: want.map((id) => byId.get(id)), answers: saved.answers, i: saved.i || 0, phase: saved.done ? 'done' : 'intro', sent: saved.sent || null, scored: !!saved.scored, first: saved.first ?? null };
            if (saved.done) return finish(false);
            if (run.i > 0) return intro(true);
            return intro();
          }
          run = { prompts: want.map((id) => byId.get(id)), answers: [], i: 0, phase: 'intro', sent: null, scored: false, first: null };
        } else {
          run = { prompts: idsFor(mode).map((id) => byId.get(id)), answers: [], i: 0, phase: 'intro', sent: null, scored: false, first: null };
        }
        intro();
      }

      function save() {
        if (!mode.daily || !run) return;
        api.store.set(storeKey(), { day, ids: run.prompts.map((p) => p.id), answers: run.answers, i: run.i, done: run.phase === 'done', sent: run.sent, scored: run.scored, first: run.first });
      }

      function ticks() {
        stage.querySelectorAll('[data-mode]').forEach((b) => {
          const m = cfg.modes.find((x) => x.key === b.dataset.mode);
          const s = m.daily ? api.store.get(storeKey(m), null) : null;
          const done = s && s.day === day && s.done;
          b.querySelector('.cw-tick').textContent = done ? ' ✓' : '';
          b.setAttribute('aria-label', `${m.label}${done ? ', played today' : ''}`);
        });
      }

      // ---------- intro ----------
      // The intro card. It's also drawn early (see below), as soon as the small
      // schedule module says how many prompts today has, so the page's main
      // text shows without waiting for the prompt bank; `action` is then a
      // loading line instead of the START button.
      function introCard(n, action) {
        const what = mode.fields.length > 1 ? `one ${mode.fields.map((f) => f.label.toLowerCase()).join(' and one ')} answer` : cfg.goal;
        api.setStatus(mode.daily ? `${mode.label} #${day + 1}` : 'Practice');
        panel.innerHTML = `
          <div class="cw-card cw-intro">
            <p class="cw-big">${escapeHTML(mode.daily ? `${mode.label} #${day + 1}` : 'PRACTICE')}</p>
            <p>${n} prompts &middot; ${mode.seconds} seconds each</p>
            <p elementtiming="cw-intro">Give ${escapeHTML(what)}.</p>
            <p class="cw-dim">${mode.daily ? 'Same prompts for everyone today.' : 'Random prompts. Nothing is sent.'}</p>
            ${action}
          </div>`;
      }

      function intro(resume = false) {
        run.phase = 'intro';
        const n = run.prompts.length;
        introCard(n, `<button type="button" class="px-btn px-btn-big cw-start">${resume ? `CARRY ON (${run.i + 1}/${n})` : 'START'}</button>`);
        panel.querySelector('.cw-start').addEventListener('click', () => { api.sfx('coin'); play(); });
      }

      // ---------- playing ----------
      function play() {
        run.phase = 'play';
        const p = run.prompts[run.i];
        const got = run.answers[run.i] || {};
        run.answers[run.i] = got;
        save();
        const mult = cfg.multiplier ? cfg.multiplier(run.i) : null;
        panel.innerHTML = `
          <div class="cw-card cw-play">
            <div class="cw-meta"><span>PROMPT ${run.i + 1}/${run.prompts.length}</span>${mult ? `<span>x${mult.toFixed(1)}</span>` : ''}</div>
            <div class="cw-timer" role="timer" aria-label="Time left"><i></i></div>
            <p class="cw-prompt">${escapeHTML(p.text)}</p>
            ${mode.fields.map((f) => `
              <form class="cw-field" data-field="${f.key}" autocomplete="off">
                <label class="cw-label" for="cw-in-${f.key}">${escapeHTML(f.label)}</label>
                <div class="cw-row">
                  <input id="cw-in-${f.key}" class="cw-input" type="text" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" />
                  <button type="submit" class="px-btn cw-go">OK</button>
                </div>
                <p class="cw-say" aria-live="polite"></p>
              </form>`).join('')}
            <button type="button" class="px-btn cw-pass">PASS</button>
          </div>`;
        for (const f of mode.fields) {
          const form = panel.querySelector(`[data-field="${f.key}"]`);
          if (got[f.key]) lockView(form, got[f.key]);
          form.addEventListener('submit', (e) => { e.preventDefault(); submit(f.key, form.querySelector('input').value); });
        }
        panel.querySelector('.cw-pass').addEventListener('click', () => next());
        const first = mode.fields.find((f) => !got[f.key]);
        if (first) panel.querySelector(`#cw-in-${first.key}`).focus({ preventScroll: true });
        left = mode.seconds * 1000;
        const bar = panel.querySelector('.cw-timer i');
        const t0 = performance.now();
        clearInterval(timer);
        timer = setInterval(() => {
          left = mode.seconds * 1000 - (performance.now() - t0);
          bar.style.transform = `scaleX(${Math.max(0, left / (mode.seconds * 1000))})`;
          bar.parentElement.classList.toggle('low', left < 5000);
          if (left <= 0) { api.sfx('lose'); next(); }
        }, 100);
      }

      function lockView(form, answer) {
        const input = form.querySelector('input');
        input.value = display(answer);
        input.disabled = true;
        form.querySelector('.cw-go').disabled = true;
        form.classList.add('locked');
        form.querySelector('.cw-say').textContent = `LOCKED IN: ${display(answer)}`;
      }

      function submit(field, text) {
        if (run.phase !== 'play') return { ok: false, why: 'not playing' };
        const p = run.prompts[run.i];
        const got = run.answers[run.i];
        const form = panel.querySelector(`[data-field="${field}"]`);
        const say = form.querySelector('.cw-say');
        if (got[field]) return { ok: false, why: 'locked' };
        if (!text.trim()) return { ok: false, why: 'empty' };
        const a = lib.match(p, text);
        if (!a) {
          say.textContent = 'NOT ON THE LIST. TRY ANOTHER.';
          form.classList.remove('nope');
          void form.offsetWidth;
          form.classList.add('nope');
          form.querySelector('input').select();
          api.sfx('hit');
          return { ok: false, why: 'not on the list' };
        }
        if (Object.entries(got).some(([k, v]) => k !== field && v === a)) {
          say.textContent = 'ALREADY USED. PICK ANOTHER.';
          api.sfx('hit');
          return { ok: false, why: 'same answer' };
        }
        got[field] = a;
        save();
        lockView(form, a);
        api.sfx('click');
        const open = mode.fields.find((f) => !got[f.key]);
        if (open) panel.querySelector(`#cw-in-${open.key}`).focus({ preventScroll: true });
        else { clearInterval(timer); setTimeout(() => { if (run.phase === 'play' && run.answers[run.i] === got) next(); }, reduced() ? 150 : 650); }
        return { ok: true, answer: a };
      }

      function next() {
        clearInterval(timer);
        if (run.phase !== 'play') return;
        run.i++;
        save();
        if (run.i >= run.prompts.length) finish(true);
        else play();
      }

      // ---------- results ----------
      async function finish(fresh) {
        clearInterval(timer);
        run.phase = 'done';
        if (fresh) run.sent = mode.daily ? 'pending' : null;
        save();
        ticks();
        panel.innerHTML = `<div class="cw-card cw-tally"><p class="cw-big">TALLYING</p><p class="cw-dim">Counting everyone's answers...</p></div>`;
        api.setStatus('');
        busy = true;
        const myRun = run;
        if (mode.daily && fresh) {
          myRun.prompts.forEach((p, i) => {
            for (const f of mode.fields) {
              const a = myRun.answers[i]?.[f.key];
              if (a) queue(cfg.id, [{ day, prompt: p.id, kind: f.kind, answer: a }]);
            }
          });
        }
        let online = true;
        if (mode.daily && myRun.sent === 'pending') {
          const r = await flush(day);
          if (r === 'ok') myRun.sent = 'ok';
          else online = false;
        }
        const kinds = [...new Set(mode.fields.map((f) => f.kind))];
        const promptIds = myRun.prompts.map((p) => p.id);
        const got = online ? await Promise.all(kinds.map((k) => fetchCounts(promptIds, k))) : kinds.map(() => null);
        if (got.some((c) => c === null)) online = false;
        busy = false;
        if (run !== myRun || !stage.isConnected) return;
        save();
        const counts = Object.fromEntries(kinds.map((k, j) => [k, got[j]]));
        results(counts, online);
      }

      function results(counts, online) {
        const held = cfg.holdWhenOffline && !online && mode.daily;
        const entries = run.prompts.map((p, i) => {
          const answers = run.answers[i] || {};
          const c = {};
          for (const f of mode.fields) {
            let k = counts[f.kind]?.[p.id] || null;
            // counts fetched after we sent include our own answer: take it back out
            if (k && mode.daily && run.sent === 'ok') k = withoutMine(k, answers[f.key]);
            c[f.kind] = k;
          }
          return { prompt: p, answers, counts: c, result: held ? null : cfg.score(p, answers, c, i, mode) };
        });
        const total = held ? null : entries.reduce((n, e) => n + e.result.points, 0);
        run.results = entries;
        run.total = total;
        run.estimated = !online;
        if (total !== null) {
          api.setScore(total);
          if (!run.scored) {
            run.scored = true;
            run.first = total;
            const { isNew } = api.submitScore(total, mode.key);
            run.newBest = isNew;
            save();
          }
        }
        api.setStatus(held ? 'Scores will update later' : online ? (mode.daily ? 'Scores move as more people play' : '') : 'Estimates (offline)');
        view = Math.min(view, entries.length - 1);
        draw();
      }

      function draw() {
        const e = run.results;
        const held = run.total === null;
        panel.innerHTML = `
          <div class="cw-card cw-results">
            <p class="cw-big">${held ? 'ANSWERS IN' : `${run.total} POINTS`}</p>
            ${held ? '<p class="cw-wait">SCORES WILL UPDATE LATER</p><p class="cw-dim">You\'re offline. Your answers are saved in this browser and will be counted when you\'re back.</p>' : ''}
            ${!held && run.estimated ? '<p class="cw-dim">From estimates: you\'re offline, so live counts will come later.</p>' : ''}
            ${run.newBest ? '<p class="new-hi">NEW BEST!</p>' : ''}
            <div class="cw-nav" role="group" aria-label="Prompts">
              <button type="button" class="px-btn cw-prev" aria-label="Previous prompt">&#9664;</button>
              <span class="cw-dots">${e.map((_, i) => `<button type="button" class="cw-dot${i === view ? ' on' : ''}" data-v="${i}" aria-label="Prompt ${i + 1}"></button>`).join('')}</span>
              <button type="button" class="px-btn cw-next" aria-label="Next prompt">&#9654;</button>
            </div>
            <div class="cw-detail"></div>
            <div class="cw-end">
              ${held ? '<button type="button" class="px-btn cw-retry">TRY AGAIN NOW</button>' : '<button type="button" class="px-btn cw-share">SHARE RESULT</button>'}
              <button type="button" class="px-btn cw-again">${mode.daily ? 'PLAY PRACTICE' : 'PLAY AGAIN'}</button>
            </div>
            <textarea class="cw-sharetext" readonly hidden aria-label="Result to copy"></textarea>
          </div>`;
        showDetail();
        panel.querySelector('.cw-prev').addEventListener('click', () => { view = (view + e.length - 1) % e.length; showDetail(); });
        panel.querySelector('.cw-next').addEventListener('click', () => { view = (view + 1) % e.length; showDetail(); });
        panel.querySelectorAll('.cw-dot').forEach((b) => b.addEventListener('click', () => { view = Number(b.dataset.v); showDetail(); }));
        panel.querySelector('.cw-again').addEventListener('click', () => {
          const practice = cfg.modes.find((m) => !m.daily);
          if (mode.daily && practice) setMode(practice.key);
          else load();
        });
        panel.querySelector('.cw-retry')?.addEventListener('click', () => { if (!busy) finish(false); });
        panel.querySelector('.cw-share')?.addEventListener('click', (ev) => share(ev.currentTarget));
      }

      function showDetail() {
        panel.querySelectorAll('.cw-dot').forEach((d, i) => d.classList.toggle('on', i === view));
        const el = panel.querySelector('.cw-detail');
        const entry = run.results[view];
        el.innerHTML = '';
        if (!entry.result) {
          // waiting for live counts: show what was given, no score yet
          el.innerHTML = `<p class="cw-prompt">${escapeHTML(entry.prompt.text)}</p>
            <p class="cw-you">${mode.fields.map((f) => `${mode.fields.length > 1 ? escapeHTML(f.label.split(' ')[0]) : 'YOU'}: <b>${entry.answers[f.key] ? escapeHTML(display(entry.answers[f.key])) : 'NO ANSWER'}</b>`).join('<br>')}<br>SCORE: WAITING</p>`;
          return;
        }
        cfg.detail(el, entry.prompt, entry.answers, entry.result, { i: view, mode, estimated: run.estimated, counts: entry.counts, reduced: reduced() });
      }

      function shareText() {
        const cols = [];
        run.results.forEach((e, i) => {
          if (i) cols.push(null);
          for (const f of mode.fields) cols.push(cfg.bars(e.result, f.key));
        });
        const rows = [];
        const height = mode.fields.some((f) => f.kind === 'rare') ? 6 : 5;
        for (let r = height; r >= 1; r--) rows.push(cols.map((h) => (h === null ? ' ' : h >= r ? '█' : '·')).join(''));
        const url = `${location.origin}${location.pathname}#/play/${cfg.id}`;
        const name = mode.daily ? `${mode.label === 'DAILY' ? cfg.name : mode.label} #${day + 1}` : `${cfg.name} practice`;
        return `em.million. ${name}\n${run.total} points\n${rows.join('\n')}\n${url}`;
      }

      function share(btn) {
        const text = shareText();
        const box = panel.querySelector('.cw-sharetext');
        const fallback = () => {
          box.hidden = false;
          box.value = text;
          box.rows = text.split('\n').length;
          box.select();
          btn.textContent = 'COPY THE TEXT BELOW';
        };
        try {
          navigator.clipboard.writeText(text).then(() => { btn.textContent = 'COPIED!'; }, fallback);
        } catch {
          fallback();
        }
        return text;
      }

      function setMode(key) {
        const m = cfg.modes.find((x) => x.key === key);
        if (!m) return;
        mode = m;
        view = 0;
        api.store.set('mode', mode.key);
        if (lib) load();
        else waitCard();
      }

      stage.querySelector('.toolbar').addEventListener('click', (e) => {
        const b = e.target.closest('[data-mode]');
        if (!b) return;
        b.blur();
        api.sfx('coin');
        setMode(b.dataset.mode);
      });
      api.onCleanup(() => clearInterval(timer));

      let gone = false;
      // The schedule is small and part of this module, so the intro card is
      // drawn at once; only the START button waits for the prompt bank.
      function waitCard() {
        introCard(mode.daily ? schedule.dailyIds(day)[mode.slice].length : mode.count, '<p class="cw-dim cw-wait-start">LOADING PROMPTS...</p>');
      }
      day = schedule.dayNumber();
      waitCard();
      // Fetch the bank only once the card's text is on screen, so the download
      // never sits in front of the page's main text. START waits for it; the
      // rest of the card doesn't. Chromium reports the paint (Element Timing);
      // elsewhere, two frames and an idle moment stand in for it.
      const afterPaint = new Promise((done) => {
        const idle = () => (window.requestIdleCallback ? requestIdleCallback(done, { timeout: 300 }) : setTimeout(done, 50));
        if (!PerformanceObserver.supportedEntryTypes?.includes('element')) {
          requestAnimationFrame(() => requestAnimationFrame(idle));
          return;
        }
        const timer = setTimeout(finish, 1000); // never wait long
        const obs = new PerformanceObserver((list) => {
          if (list.getEntries().some((e) => e.identifier === 'cw-intro')) finish();
        });
        function finish() { clearTimeout(timer); obs.disconnect(); done(); }
        obs.observe({ type: 'element', buffered: true });
      });
      const ready = afterPaint.then(() => import('./bank.js')).then((bank) => {
        if (gone) return;
        lib = { ...bank, ...schedule };
        day = lib.dayNumber();
        byId = lib.BY_ID;
        load();
      }, () => {
        if (!gone) panel.innerHTML = '<div class="cw-card"><p class="cw-dim">COULD NOT LOAD THE PROMPTS. RELOAD TO TRY AGAIN.</p></div>';
      });
      api.onCleanup(() => { gone = true; });

      return {
        restart() { if (lib && (!mode.daily || run?.phase !== 'done')) load(); },
        destroy() { clearInterval(timer); },
        debug: {
          ready,
          get loaded() { return !!lib; },
          get mode() { return mode.key; },
          get day() { return day; },
          get state() { return run && { phase: run.phase, i: run.i, ids: run.prompts.map((p) => p.id), answers: run.answers, sent: run.sent, total: run.total, estimated: run.estimated }; },
          get results() { return run?.results?.map((e) => ({ id: e.prompt.id, answers: e.answers, result: e.result && { ...e.result, shares: undefined, order: e.result.order?.slice(0, 12) } })); },
          get busy() { return busy; },
          setMode,
          start() { panel.querySelector('.cw-start')?.click(); },
          type(text, field = mode.fields[0].key) { return submit(field, text); },
          expire() { if (run.phase === 'play') next(); },
          shareText: () => run?.total != null && shareText(),
          view(i) { view = i; showDetail(); },
          /** Test-only prompts (exist in the database but are never scheduled). */
          async useTest() {
            if (!import.meta.env.DEV) return;
            const { TEST_RAW } = await import('./test-prompts.js');
            const test = lib.parseBank(TEST_RAW);
            byId = new Map(test.map((p) => [p.id, p]));
            ids = test.map((p) => p.id);
            keyPrefix = 'test.';
            load();
          },
          prompt: (id) => byId.get(id),
        },
      };
    },
  };
}
