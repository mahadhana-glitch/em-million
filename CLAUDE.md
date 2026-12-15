# em.million. — notes for Claude

A retro arcade portal of small browser games (Vite, plain JS). The name is always lowercase with both dots: **em.million.** Full project notes live in the Obsidian vault folder `~/Documents/Obsidian Vault/em.million/`; the README covers the layout and how to add a game.

## Ground rules
- Never use the names Wordle, Connections, Strands, Spangram, Asteroids, Pong, Tetris or "tetromino", or any NYT or Atari branding. All art is original, drawn in code.
- Same Brain and Oddball never reference Krillion, Noillirk, Crowdict, Family Feud or krill (names, art or themes); `npm run check:crowd` scans the prompt bank for them.
- Play-test before committing: `npm run dev`, then `npm run playtest -- http://localhost:<port>/` (zero console errors). After a deploy, `npm run livetest` checks the live site.
- Keep Lighthouse at 100 in **both themes** (light and dark; accessibility and contrast included) and keep reduced-motion behavior.
- **Never hard-code a color.** Use the tokens in `src/styles.css` or a game's own custom properties (dark on `:root`, light on `:root[data-theme='light']`); text on a solid accent fill uses `--on-c`; glows multiply by `--glow`. Canvas games read colors from `src/theme.js` (`readColors`, `cssVar`, `glowLevel`) and repaint on `onThemeChange`. Every game in `games.js` needs a `light` color. `npm run check:theme` enforces AA contrast and no literal colors in CSS.
- Check every changed page in both themes (the play-test loads every page in light and dark, CRT on and off).
- After finishing any feature, update this file if anything here changed.
- Commit in logical steps. Push only when asked: `git -c credential.helper='!/opt/homebrew/bin/gh auth git-credential' push origin main`.

## Supabase (online play)
- Project **em-million**, ref `gzdbwtskncjaqkivkild` (us-east-1, free plan). CLI: `~/.local/bin/supabase` (official binary, not Homebrew). Use `--remote=gzdbwtskncjaqkivkild`, `--read-only` for reads and `--yes` for hosted writes.
- **Keys:** the site, `.env`, the GitHub repo variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_KEY`) and the keep-awake workflow use **only the publishable key** (`sb_publishable_…`). The room clean-up is a pg_cron job inside the database and needs no key.
- **Legacy `anon` and `service_role` keys are turned OFF** (since 2026-12-15). Don't turn them back on, and don't write code that expects a JWT-style key (`eyJ…`).
- The secret key (`server`, rolled 2026-12-15) is never used by the site. Never put it in the site, `.env`, the repo, logs or chat, and never print key listings: when the Management API is needed, print only key ids, names and types.
- **Word-game answer counts** (Same Brain, Oddball): tables `crowd_prompts` (every accepted answer) and `crowd_answers` (one row per answer). Browsers add answers only through `crowd_submit()`, which skips repeats quietly, and read only totals through `crowd_counts()`; nobody can read single rows. Rules: answers must be on the prompt's list, one per prompt per day per browser, recent days only, 60 an hour. The hourly clean-up clears browser ids after 7 days and deletes test-prompt answers after a day.
- **After adding prompts** (`src/crowd/prompts.js` or a batch in `src/crowd/more/`): `npm run build:crowd-rotation`, `npm run check:crowd`, then `npm run build:crowd-sql` and `supabase db push --remote=gzdbwtskncjaqkivkild --yes` (works without the database password), or the database will refuse the new answers.
- **Never rename or delete a played prompt id or answer.** Answer counts are keyed by prompt id and answer across all days. `build:crowd-sql` only adds rows, and `build:crowd-rotation` only appends new ids to the end of the rotation.
- **Drift:** `npm run check:drift` compares the live database (functions, tables, grants, policies, publication, cron) with `supabase/migrations`, read-only. It stands in for `supabase db diff`, which needs Docker. Never edit a migration that has been applied; add a new one.
- Anonymous sign-ins are limited to 30 an hour per network. The tests reuse saved sign-ins in `node_modules/.cache`; a run of HTTP 429s means the limit was hit.

## Decisions and history

### Look and naming
- **Theme:** the site started bright and playful and switched early on to **retro arcade**. The pink and cyan dots are the signature motif.
- **Light theme** (2026-12-15), because some visitors found the dark theme hard on their eyes: "arcade in daylight", warm cabinet beige (`#f3ead8`) with dark ink and deeper versions of every accent and game color (4.5:1 or better). Not plain white, not pale blue-grey. Theme toggle: AUTO (follows the device, the default), LIGHT, DARK. Separate CRT effects toggle: ON, SOFT, OFF (scanlines, glow, blinking); default SOFT in light, ON in dark, OFF with reduced motion. Both are remembered (`em.million.theme`, `em.million.crt`) and applied by the `<head>` script before the first paint, which must stay in step with `src/theme.js` and `public/404.html`. In light mode the hero flower is ink on paper with no glow.
- Physical objects look the same in both themes: playing cards, the chess board, Mole Bonk's lawn, the Reaction pads, 2048's tiles, checkers pieces. The favicon keeps its own dark tile (it shows on light and dark tabs); the share image stays dark.
- **Hero:** the text-cell flower (a "peony" made of the letters of "em.million.", in site pink and neon green), merged with the daily featured game.
- **Original names** instead of famous ones: Fiver, Grouped, Wordtrail, Rockblast, Mole Bonk (not "Whack-a-Mole", too close to the "Whac-A-Mole" trademark), Volley, Stackfall. Any new clone-style game gets an original name *and* an original look.

### How games work
- **Daily puzzles** are the same for everyone that day, with a practice mode alongside.
- **Daily word games** (Same Brain, Oddball; Split Mind is a Same Brain daily mode): 14 prompts a day from a fixed rotation (`src/crowd/rotation.js`), split 6 / 5 / 3 so they never share a prompt. No prompt comes back as a daily within 60 days (about 900 prompts; the rotation repeats every ~64 days). Practice deals only prompts not due as a daily in the next 60 days. `npm run check:crowd` proves both for years ahead. Days before 350 keep the original 22-a-day schedule (10 / 7 / 5 on the first 161 prompts). Only answers on a prompt's accepted list are scored, stored or shown; everything else is "NOT ON THE LIST", so there's no free text to moderate. Same Brain works offline from the estimates; Oddball holds scores ("SCORES WILL UPDATE LATER") and sends the waiting answers on the next visit. Shares are emoji-free block charts.
- **Cards** got its own category tab (2026-12-14). Shared card code lives in `src/cards/`, so FreeCell or Spider only need a rules file and a layout.

### Online play
- **Backend:** Supabase, free plan (chosen 2026-12-14). Online 2-player covers Tic-Tac-Toe, Connect Four, Chess, Checkers and Volley.
- **Rooms are link-only:** no chat and no accounts. Players are "You" and "Friend", or optional 3-letter initials that pass a word filter.
- **Moves:** every move is checked on both devices, and an illegal move stops the game. Volley is real time: each device judges its own paddle, and the host keeps score in the database.
- **Leaving and reconnecting:** a refresh or closed tab keeps you in the room, so the link reconnects. After 12 s the friend sees "FRIEND LEFT?" with KEEP WAITING. Leaving from inside the site closes the room at once.
- **Clean-up:** rooms are deleted after a day without moves.
- **Keep-awake:** a GitHub Action pings the database every 2 days so the free project doesn't pause. If Supabase is down, players get a friendly "online play is offline right now" message.
- **Rejected:**
  - **Leaderboards**, because scores can be faked. If they're ever added, use a weekly reset only.
  - **Accounts**, to avoid storing logins.

### Project history
- **Up to 2026-12-13:** Wave 1, 8 games plus the portal.
- **2026-12-14:** pre-launch polish (Lighthouse 100).
  - Moved out of the home-folder repo into this repo, keeping the history.
  - Deployed to GitHub Pages.
  - The site address stays `mahadhana-glitch.github.io/em-million/`; a repo rename, the root domain and a custom domain were all considered and dropped.
  - Wave 2: 7 games.
- **2026-12-15:** Wave 3: Solitaire, Stackfall, Checkers, Sudoku, Volley.
  - Supabase set up with the official CLI binary; Homebrew needed newer Command Line Tools.
  - Online play shipped.
  - The secret key was rolled, and the legacy keys were turned off (rules in the Supabase section above).
- **2026-12-15:** Wave 4: Same Brain (with the Split Mind daily) and Oddball, 161 original prompts, anonymous answer counts in Supabase.
  - Game pages now wait for the pixel font and two frames before fetching game code. That keeps the title's paint ahead of the download and lifted every game page, including Fiver, to Lighthouse 100.
- **2026-12-15:** Wave 4 follow-ups.
  - Daily counts cut to 6 / 5 / 3, and the bank grown to 908 prompts, so no daily repeats within 60 days; the fixed rotation starts on day 350 (2026-12-17).
  - Practice can't spoil an upcoming daily.
  - `check:crowd` also rejects alcohol words and brand names.
  - Drift check added. It found the `crowd_submit` migration had been edited after it was applied; the file was restored and the fix recorded as a new migration.
- **2026-12-15:** Light theme and CRT effects setting (see Look and naming). Every color moved to custom properties; canvas games repaint on a theme switch. On phones the header toggles are icon-only. Placeholder text raised to AA in the dark theme too. In light mode a game's largest text can be its own content rather than the glowing title, so Same Brain and Oddball now draw their intro card at once and fetch the prompt bank only after it has painted (Lighthouse counts any request started before that paint).

### Future ideas (not started)
- FreeCell and Spider, reusing `src/cards/`
- Reversi
- A Battleship-style game
- Dots and Boxes
- A math-equation guesser
- A mini crossword
- An invaders-style shooter
- Simon
- A typing test
- Daily puzzle stats, which is next on the backlog
