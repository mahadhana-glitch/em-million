# em.million. — notes for Claude

A retro arcade portal of small browser games (Vite, plain JS). The name is always lowercase with both dots: **em.million.** Full project notes live in the Obsidian vault folder `~/Documents/Obsidian Vault/em.million/`; the README covers the layout and how to add a game.

## Ground rules
- Never use the names Wordle, Connections, Strands, Spangram, Asteroids, Pong, Tetris or "tetromino", or any NYT or Atari branding. All art is original, drawn in code.
- Play-test before committing: `npm run dev`, then `npm run playtest -- http://localhost:<port>/` (zero console errors). After a deploy, `npm run livetest` checks the live site.
- Keep Lighthouse at 100 and keep reduced-motion behavior.
- Commit in logical steps. Push only when asked: `git -c credential.helper='!/opt/homebrew/bin/gh auth git-credential' push origin main`.

## Supabase (online play)
- Project **em-million**, ref `gzdbwtskncjaqkivkild` (us-east-1, free plan). CLI: `~/.local/bin/supabase` (official binary, not Homebrew). Use `--remote=gzdbwtskncjaqkivkild`, `--read-only` for reads and `--yes` for hosted writes.
- **Keys:** the site, `.env`, the GitHub repo variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_KEY`) and the keep-awake workflow use **only the publishable key** (`sb_publishable_…`). The room clean-up is a pg_cron job inside the database and needs no key.
- **Legacy `anon` and `service_role` keys are turned OFF** (since 2026-12-15). Don't turn them back on, and don't write code that expects a JWT-style key (`eyJ…`).
- The secret key (`server`, rolled 2026-12-15) is never used by the site. Never put it in the site, `.env`, the repo, logs or chat, and never print key listings: when the Management API is needed, print only key ids, names and types.
- Anonymous sign-ins are limited to 30 an hour per network. The tests reuse saved sign-ins in `node_modules/.cache`; a run of HTTP 429s means the limit was hit.
