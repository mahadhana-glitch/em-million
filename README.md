# em.million.

A retro arcade game portal that runs in the browser. It's plain HTML, CSS and JavaScript (ES modules), built with [Vite](https://vite.dev).

## Games

| Game | Category | What it is |
|---|---|---|
| Fiver | Word | Daily five-letter word guessing game |
| Grouped | Word | Sort 16 words into four hidden groups of four (daily + practice, 120 puzzles) |
| Wordtrail | Word | Trace themed words through a 6×8 letter board; one trail word spans it edge to edge (daily + practice, 63 boards) |
| Same Brain | Word | Name what most people would say: 6 daily prompts on a flipping game-show board, plus the Split Mind daily (one common, one rare answer) and practice |
| Oddball | Word | Name what nobody else would: 5 daily prompts, rarity shown on a radar from Basic to Unheard of, plus practice |
| Chess | Board | Play the computer (our own engine) |
| Connect Four | Board | Drop discs, four in a row |
| Tic-Tac-Toe | Board | Easy, Hard (never loses) or 2 players on one device |
| Checkers | Board | English draughts: forced captures, multi-jumps, kings; Easy, Hard or 2 players |
| Snake | Arcade | Eat, grow, don't bite yourself |
| Breakout | Arcade | Paddle, ball, bricks |
| Rockblast | Arcade | Turn, thrust and shoot drifting space rocks; saucer, waves, extra ships |
| Stackfall | Arcade | Falling-block stacker: wall kicks, hold, next preview, levels, touch controls |
| Volley | Arcade | Two-paddle ball duel vs. the computer (Easy / Medium / Hard), first to 7 |
| 2048 | Puzzle | Slide and merge to 2048 |
| Minesweeper | Puzzle | Three difficulties, best time each |
| Sliding Tiles | Puzzle | 3×3, 4×4 and 5×5 number puzzles, best moves and time per size |
| Sudoku | Puzzle | Daily Easy / Medium / Hard (same for everyone) plus practice; pencil marks, undo, mistake highlighting |
| Solitaire | Cards | Klondike, draw 1 or 3, drag or tap, auto-move home, undo; best time and fewest moves |
| Memory Match | Casual | Flip and match pairs |
| Mole Bonk | Casual | 30 seconds of bonking moles (not bombs), with combos |
| Reaction Test | Casual | Wait for green; best average of five tries in ms |

## Run it

```bash
npm install
npm run dev        # local dev server with hot reload (http://localhost:5173)
```

## Test it

```bash
npm run dev                                    # in one terminal
npm run playtest -- http://localhost:5173/     # in another
```

`tests/playtest.mjs` drives your installed Chrome (set `CHROME_PATH` if it isn't found) through every game: start, score, finish, restart, hi-score, plus a phone-width check and real touch input where it matters. It fails on any console error or warning.

Puzzle content has its own checks:

```bash
npm run check:grouped      # Grouped: shape, spelling, giveaway labels, ambiguous compound / hidden-word groups
npm run build:wordtrail    # Wordtrail: regenerate boards (+ bonus dictionary) from scripts/wordtrail-themes.mjs
npm run check:wordtrail    # Wordtrail: verify every shipped board (--show N prints one)
npm run build:sudoku       # Sudoku: regenerate the 3 x 365 puzzle bank (seeded)
npm run check:sudoku       # Sudoku: every puzzle has exactly one solution and the right difficulty
npm run check:theme        # light and dark themes: AA contrast for every text color and game color, no hard-coded colors in CSS
npm run check:crowd        # Same Brain / Oddball: 800+ prompts, top 10s on their lists, no ambiguous answers or repeated questions,
                           #   no daily repeat within 60 days, practice never touches the next 60 days' dailies
npm run build:crowd-rotation # Same Brain / Oddball: add new prompts to the end of the daily rotation (never reorders it)
npm run build:crowd-sql    # Same Brain / Oddball: write a migration that adds new prompts' answers to the database (insert-only)
npm run check:drift        # read-only: compare the live database with supabase/migrations (functions, tables, grants, policies, cron)
```

Card games share `src/cards/` (deck and seeded shuffle, card faces, drag-or-tap controller), so FreeCell or Spider only need their own rules file. The homepage's meta description, the no-JavaScript game list and the footer privacy note are generated from `games.js` at build time (see `siteText()` in `vite.config.js`).

The play-test also checks both themes: the saved theme is applied before the app's code runs, AUTO follows the device, the theme and CRT toggles cycle and are remembered, CRT OFF removes scanlines, glow and blinking, a canvas game repaints when the theme changes, and every page (the 404s included) loads in light and dark, CRT on and off, with no console errors. `npm run livetest` repeats the theme checks on the built site, including that the right colors are painted before the app's code runs.

With a `.env` (see Online play below), the play-test also plays every online game between two separate browsers against the real database: pairing from the link, moves, wins on both screens, rematch, a refresh mid-game, a friend leaving, and a rule-breaking move being stopped. After a deploy, `npm run livetest` checks the live site with real clicks: every page loads, and two browsers play online Tic-Tac-Toe and Volley against each other. `npm run check:online` checks the database rules: a third person can't read, join, move in or listen to someone else's room, and the word games' answers can only be added once, only from the list, never read one by one. The play-test also runs Same Brain and Oddball live (on test-only prompts, so real counts are untouched) and with the database blocked (the offline path). Both reuse saved test sign-ins (in `node_modules/.cache`), because Supabase allows 30 new anonymous sign-ins an hour per network.

The Wordtrail builder is seeded, so rebuilding gives the same boards. To add a theme, add `[clue, TRAIL WORD, 'POOL OF WORDS']` to `scripts/wordtrail-themes.mjs`, then build and check. Grouped puzzles live in `games/grouped/puzzles.js` (easiest group first); run the checker after editing.

## Build it

```bash
npm run build      # writes a static site to dist/
npm run preview    # serves dist/ locally to check the build
```

**Before launch, build with your real address** so link previews (Open Graph / Twitter cards) get an absolute image URL and the 404 page links home correctly:

```bash
SITE_URL=https://your-domain.example npm run build
```

Without `SITE_URL` the share tags use relative paths. That's fine for local testing, but some sites then show no preview image.

### Deploying to GitHub Pages

`.github/workflows/deploy.yml` builds and publishes the site on every push to `main`. It sets `SITE_URL=https://<owner>.github.io/<repo>` and `BASE_PATH=/<repo>/` from the repository itself, so nothing needs editing. In the repo on github.com, go to **Settings → Pages → Build and deployment → Source** and pick **GitHub Actions** once.

To build the Pages version locally: `SITE_URL=https://you.github.io/em-million BASE_PATH=/em-million/ npm run build`.

### Other hosts

Upload `dist/` to any static host: GitHub Pages, Netlify, Cloudflare Pages, S3, and so on. All paths are relative (`base: './'` in `vite.config.js`) and routing uses the URL hash (`#/play/snake`), so it also works from a sub-folder and needs no server rewrites.

## Project layout

```
index.html          page shell (header, logo, sound toggle)
games.js            THE games list: the homepage is built from this
src/
  main.js           hash router (#/ = portal, #/play/<id> = game)
  portal.js         homepage: text-flower hero (featured game + PLAY), search, tabs, favorites
  text-flower.js    the animated flower-of-letters canvas behind the hero
  gamepage.js       shared game page: HUD, hi-score, restart, how-to-play, overlay
  registry.js       finds each game's code and preview art by folder name
  storage.js        localStorage (always wrapped in try/catch) + favorites + scores
  sound.js          8-bit sound effects made with the Web Audio API
  pixel.js          pixel-art helpers (text rows -> SVG)
  cards/            shared card-game code (deck, faces, drag-or-tap)
  online/           Supabase client and link-only rooms
  crowd/            the daily word games' prompt bank, matching, schedule, scoring and answer counts
  styles.css        the arcade look: every color as a custom property, dark and light
  theme.js          Auto / Light / Dark theme and CRT effects; lets canvas games read the theme's colors
games/<id>/
  index.js          the game (loaded only when someone opens it)
  preview.js        16x12 pixel art for the game's card
  style.css         optional, imported by index.js
```

## Add a new game

1. **Make a folder** `games/<id>/` (for example `games/coin-flip/`).

2. **Write `games/<id>/index.js`.** It exports an object with `howTo` and `mount`:

   ```js
   import './style.css'; // optional

   export default {
     howTo: ['Pick HEADS or TAILS before the coin lands.', 'Every right call adds one to your streak.'],
     mount(stage, api) {
       stage.innerHTML = `<div class="my-board">...</div>`;
       let score = 0;

       function reset() { score = 0; api.setScore(0); api.setStatus('Your turn'); }
       function gameOver() {
         const { isNew } = api.submitScore(score);         // saves the hi-score if it's a new best
         api.sfx('lose');
         api.overlay({ title: 'GAME OVER', lines: [`Score: ${score}`],
                       extra: isNew ? '<p class="new-hi">NEW HI-SCORE!</p>' : '' });
       }

       reset();
       return {
         restart: reset,                                   // the RESTART and PLAY AGAIN buttons call this
         destroy() { /* remove window listeners, stop timers and animation frames */ },
       };
     },
   };
   ```

   What `api` gives you:

   | | |
   |---|---|
   | `api.setScore(n or text)` | update the score box in the HUD |
   | `api.submitScore(n, variant?)` | save the score if it beats the best; returns `{ best, isNew }` |
   | `api.setVariant(key)` / `api.getBest()` | for games with a separate best per mode (see Minesweeper) |
   | `api.setStatus(text)` | the one-line message under the HUD |
   | `api.overlay({ title, lines, button, onButton, extra })` / `api.hideOverlay()` | end-of-game screen |
   | `api.sfx(name)` | `click move flip blip eat hit brick score coin error boom lose win drop` |
   | `api.store.get(key, fallback)` / `api.store.set(key, value)` | saved settings, scoped to your game |
   | `api.game` | this game's entry from `games.js` (title, ...); `api.game.color` is the color for the current theme |

3. **Optional: add `games/<id>/preview.js`** for the card art. `c` stands for the game's color. Use theme variables (`'var(--hi)'`, `'var(--pink)'`, `'var(--screen)'`, ...) so the art follows the light and dark themes:

   ```js
   export default {
     palette: { w: 'var(--hi)' },
     pixels: [ '................', '..cc..ww..cc....', /* 12 rows of 16 */ ],
   };
   ```

4. **Add one entry to `games.js`:**

   ```js
   { id: 'coin-flip', title: 'Coin Flip', category: 'Casual',
     description: 'Call it in the air. How long can your streak go?', color: '#ff6bf0', light: '#af0ba5',
     highScore: true, scoreLabel: 'STREAK' },
   ```

   `light` is the same color, deeper, for the light theme: `npm run check:theme` says if it's too pale. The comment at the top of `games.js` lists every field (`scoreOrder: 'asc'` for "lower is better", `scoreFormat: 'time'`, `scorePad`, `variants`).

That's it. The homepage, search, tabs, favorites, hi-score display and game page all pick up the new game automatically.

### Tips

- Remove anything you add to `window` or `document` in `destroy()`. The page is a single-page app, so leftover listeners keep running.
- Canvas games: use the shared `game-canvas` class and give phones a way to play. The `.dpad` markup in `games/snake` shows up only on touch screens.
- Use the CSS variable `--c` (the game's color) instead of hard-coding it.
- **Colors and themes.** Never hard-code a color in CSS: use the shared tokens in `src/styles.css` (`--screen`, `--tile`, `--text`, `--hi`, `--muted`, `--pink`, `--cyan`, `--yellow`, ...), or define your own at the top of your `style.css` with a dark value on `:root` and a light one on `:root[data-theme='light']` (see any game). Text on a solid `--c` fill uses `--on-c`. Glows multiply by `--glow` (`0 0 calc(8px * var(--glow)) ...`) so CRT effects can soften or remove them. `npm run check:theme` enforces this.
- **Canvas games** read colors with `readColors()` / `cssVar()` from `src/theme.js` while drawing, multiply `shadowBlur` by `glowLevel()`, and repaint in `api.onCleanup(onThemeChange(() => draw()))`. See `games/breakout`.
- In dev mode the running game object is available as `window.__emGame`, which helps with debugging.

## The homepage hero

The flower behind the hero is drawn on canvas from repeating text (`src/text-flower.js`). Its settings are in the `FLOWER` object at the top of `src/portal.js` (and `FLOWER_LIGHT` for the light theme: ink letters on paper, no glow): word (`'em.million.'`), petal and leaf colours, cell size, bloom duration, petal count and position. Every option is documented in the `SETTINGS` block at the top of `text-flower.js`.

- The canvas is decorative (`aria-hidden="true"`). The logo, tagline, featured game and PLAY button are real HTML on top of it (`z-index: 1`, with a fade in the page color behind the text side).
- The bloom plays on the first homepage visit. Returning from a game shows it already open.
- It is capped at 30 fps, pauses when the tab is hidden or the hero is scrolled away, uses bigger cells and fewer petals on phones, and shows one still, fully bloomed frame when reduced motion is on.

## Launch assets (in `public/`, copied to the build as-is)

| File | What |
|---|---|
| `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | the pink and cyan dots as pixel art (180px opaque icon for iOS) |
| `share.png` | 1200×630 social card: the logo and the bloomed text-flower |
| `404.html` | retro "GAME OVER" page. GitHub Pages and Netlify serve it for unknown paths. It's self-contained on purpose. |
| `fonts/` | self-hosted Press Start 2P and VT323 (SIL OFL, see `fonts/LICENSE.txt`), preloaded so text doesn't jump when they load |
| `robots.txt` | allows everything |

Unknown in-app routes (e.g. `#/play/nope`) show the same GAME OVER screen inside the app. The tab title and meta description change per page (`Snake · em.million.`). Link-preview bots don't run JavaScript, so shared links always show the site-wide card.

## Online play

Tic-Tac-Toe, Connect Four, Chess, Checkers and Volley have an ONLINE button: it makes a room, you send the link (`#/play/<game>/<ROOMCODE>`), and your friend plays from their own device. There are no accounts: each browser gets an anonymous Supabase sign-in.

- **Backend:** a free Supabase project. Everything it needs is in `supabase/migrations/` (tables, row-level security, the room functions, and an hourly clean-up job) and `supabase/config.jsonc` (anonymous sign-ins on). Apply with `supabase db push`; push auth settings with `supabase config push`.
- **Who can do what:** players can only read their own room and its moves. Every write goes through database functions that check it's your turn and the move looks right; the other device then checks the move against the full game rules and stops the game if it breaks them. The live channel (`room:<CODE>`: who's connected, Volley's paddles and ball) only lets in the room's two players.
- **Clean-up:** every hour, rooms with no moves for a day are deleted with their moves, closed rooms after an hour, and anonymous sign-ins older than a week that are in no room.
- **Keep-awake:** free projects pause after a week without use, so `.github/workflows/keep-awake.yml` pings the database every two days.
- **Keys:** the site needs only the project URL and the *publishable* key, which are public by design. Locally they go in `.env` (ignored by git):

  ```
  VITE_SUPABASE_URL=https://<project-ref>.supabase.co
  VITE_SUPABASE_KEY=sb_publishable_...
  ```

  For the live site, set the same two names as repo **variables** (Settings → Secrets and variables → Actions → Variables). Never put the secret key anywhere in the site. The project's legacy `anon` / `service_role` keys are turned off, so only `sb_publishable_…` / `sb_secret_…` keys work. Without the values, the site still builds and the ONLINE screens say online play is off.
- **Loading:** the Supabase client (about 220 KB) loads only when someone presses ONLINE or opens a room link.
- **Volley online:** each device judges the ball at its own paddle and tells the other about hits and misses; paddles are sent about 20 times a second. The host keeps score in the database, so a refresh keeps the score.

## Same Brain and Oddball (answer counts)

Both games ask "Name ..." prompts and score your answer against what other players said: Same Brain rewards popular answers, Oddball rare ones.

- **Prompts** are in `src/crowd/prompts.js` (the first 161) and `src/crowd/more/` (the rest, in themed batches listed in `more/index.js`), about 900 in all: each has an id, the prompt, an estimated top 10 and a long list of accepted answers, with spellings and plurals mapped to one answer (`ok: t rex=trex=tyrannosaurus`). Matching ignores case, spaces, punctuation and little words, accepts plurals and forgives a one-letter typo when only one answer is that close. `npm run check:crowd` checks the bank and the schedule. After adding prompts, run `npm run build:crowd-rotation`, `npm run build:crowd-sql` and `supabase db push` so they're scheduled and the database accepts their answers. Answer counts are keyed by prompt id and answer, so never rename or delete a prompt or answer that has been played; the SQL builder only ever adds rows.
- **Daily:** a fixed rotation (`src/crowd/rotation.js`) is cut into days of 14 prompts (Same Brain 6, Oddball 5, Split Mind 3), the same for everyone, so the three never share one on the same day and a prompt comes back as a daily only after about 64 days (never within 60). The first days after launch (before day 350) keep their original 22-a-day schedule. Practice deals only prompts that aren't due as a daily in the next 60 days, so it can't spoil one, and sends nothing.
- **Only list answers exist:** anything else gets NOT ON THE LIST and is never scored, stored or shown, so free text never needs moderating. The database refuses answers that aren't on the prompt's list too.
- **What's stored:** one row per answer: day, prompt, kind (`common` for Same Brain, `rare` for Oddball / Split Mind's rare answer), answer and an anonymous browser id. Each browser can add one answer per prompt per day, at most 60 an hour, and only for recent days. Nobody can read single rows: the site only gets totals from `crowd_counts()`. After 7 days the browser id is cleared.
- **Scoring:** Same Brain's board starts from the estimate and blends in real answers once a prompt has 25 (real counts never count for more than 90%). Oddball uses real counts, with the estimate counted as 40 make-believe early players. Your own answer is left out of the counts you're scored against.
- **Offline:** Same Brain scores from the estimate. Oddball says SCORES WILL UPDATE LATER; the answers wait in this browser and are sent and scored on the next visit.
- **Sharing** copies a plain-text pixel chart (█ and ·), with no emoji.
- **Loading:** the prompt bank (about 150 KB gzipped) loads after the game page is on screen, and the Supabase client only when a round ends.

## Notes

- **Saved data** (hi-scores, favorites, mute, theme, CRT effects, daily Fiver / Grouped / Wordtrail progress and streaks, today's Same Brain / Oddball answers and any waiting to be sent) lives in `localStorage` under keys starting with `em.million.`. If storage is blocked, everything still works for the current visit.
- **Reduced motion:** all CSS animations and transitions are turned off when the system asks for reduced motion, and CRT effects default to OFF.
- **Themes:** the header has a theme toggle (AUTO follows the device's light or dark setting, the default; LIGHT; DARK) and a CRT effects toggle (ON, SOFT, OFF: scanlines, glow and blinking lights). CRT effects default to SOFT in light mode, ON in dark mode and OFF with reduced motion; both choices are remembered. A small script in the `<head>` of `index.html` (and `public/404.html`) applies them before the first paint, so the page never flashes the wrong theme, and sets the `theme-color` meta. The light theme ("arcade in daylight") is warm cabinet beige with dark ink and deeper accents, all at least 4.5:1. Playing cards, the chess board, Mole Bonk's lawn, the Reaction pads and 2048's tiles look the same in both themes. The favicon keeps its own dark tile, so it shows on light and dark tabs; the share image stays dark.
- **Fiver words** are in `games/fiver/words.js`: 858 hand-picked answers (in a fixed shuffled order, so the daily word is the same for everyone) and about 13k accepted guesses built from a public-domain dictionary.
- **Chess:** chess.js (BSD-2-Clause) handles the rules. The computer player is our own engine (`games/chess/engine.js`, alpha-beta search with its own fast move generator, verified with perft) and runs in a Web Worker so the page never freezes.
- **Wordtrail's bonus dictionary** (`games/wordtrail/dict.js`, about 270 KB gzipped) is built from a public-domain word list and loads lazily, only on the Wordtrail page.
- All game art is original pixel or vector art drawn in code. There are no image files.
