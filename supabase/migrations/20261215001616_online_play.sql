-- em.million. online 2-player: database setup (applied with `supabase db push`).
--
-- How it is locked down:
--   * Every visitor signs in anonymously (no email, no password), so the database
--     knows "this device" by its auth.uid().
--   * The tables have row-level security on. Visitors can only READ the one room
--     they are playing in (and its moves). Nobody can insert, update or delete
--     rows directly.
--   * All changes go through the functions below, which check that you are in the
--     room, that it is your turn, that the move number is the next one and that the
--     move has the right shape (and, for Tic-Tac-Toe / Connect Four, is legal).
--     Chess and Checkers legality is checked on both devices by the game code.
--   * Volley is real time: paddles and ball events go over a PRIVATE Realtime
--     channel 'room:<code>' that only the two players in the room may join
--     (policies on realtime.messages below). Points are written by the host.
--   * A cleanup job (hourly) deletes rooms idle for a day, closed rooms after an
--     hour, and anonymous visitors older than a week who are in no room.

create extension if not exists pg_cron;

-- ---------- tables ----------
create table if not exists public.rooms (
  code         text primary key check (code ~ '^[A-HJ-NP-Z2-9]{8}$'),
  game         text not null check (game in ('tic-tac-toe', 'connect-four', 'chess', 'checkers', 'volley')),
  host         uuid not null,
  guest        uuid,
  host_tag     text check (host_tag ~ '^[A-Z]{3}$'),
  guest_tag    text check (guest_tag ~ '^[A-Z]{3}$'),
  round        int not null default 1,
  host_first   boolean not null default true,   -- does the host move first this round?
  status       text not null default 'waiting' check (status in ('waiting', 'playing', 'over', 'closed')),
  rematch_host boolean not null default false,
  rematch_guest boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists public.moves (
  room       text not null references public.rooms (code) on delete cascade,
  round      int not null,
  seq        int not null,                     -- 0, 1, 2, ... within the round
  player     uuid not null,
  move       text not null check (length(move) between 1 and 40),
  created_at timestamptz not null default now(),
  primary key (room, round, seq)
);

create index if not exists rooms_updated_idx on public.rooms (updated_at);
create index if not exists rooms_host_idx on public.rooms (host, created_at);

-- ---------- row-level security: read your own room, write nothing ----------
alter table public.rooms enable row level security;
alter table public.moves enable row level security;

drop policy if exists "players read their room" on public.rooms;
create policy "players read their room" on public.rooms
  for select to authenticated
  using ((select auth.uid()) in (host, guest));

drop policy if exists "players read their moves" on public.moves;
create policy "players read their moves" on public.moves
  for select to authenticated
  using (exists (
    select 1 from public.rooms r
    where r.code = moves.room and (select auth.uid()) in (r.host, r.guest)
  ));

revoke all on public.rooms, public.moves from anon, authenticated;
grant select on public.rooms, public.moves to authenticated;

-- live updates for the two tables (still filtered by the policies above)
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'rooms') then
    alter publication supabase_realtime add table public.rooms;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'moves') then
    alter publication supabase_realtime add table public.moves;
  end if;
end $$;

-- ---------- helpers ----------
-- optional 3-letter initials: letters only, and not on this word list
create or replace function public.tag_ok(t text) returns boolean
language sql immutable set search_path = '' as $$
  select t is null or (t ~ '^[A-Z]{3}$' and t <> all (array[
    'ASS','AZZ','FUK','FUC','FCK','FKU','FAG','FGT','SEX','SXY','CUM','JIZ','DIK','DIC','DIX','COK','COC','KOK',
    'KKK','NIG','NGR','NGA','TIT','TTS','PIS','VAG','CNT','KNT','KYS','NAZ','HOE','SUK','SUC','WTF','ANL',
    'CLT','FAP','RPE','SHT','SLT','SMD','TWT','WOP','XXX','DYK','FKN'
  ]));
$$;

-- where may this move go, given the round's earlier moves? (shape + simple legality)
create or replace function public.move_ok(p_game text, p_room text, p_round int, p_move text) returns boolean
language plpgsql stable set search_path = '' as $$
begin
  if p_game = 'tic-tac-toe' then
    return p_move ~ '^[0-8]$' and not exists (
      select 1 from public.moves m where m.room = p_room and m.round = p_round and m.move = p_move);
  elsif p_game = 'connect-four' then
    return p_move ~ '^[0-6]$' and (
      select count(*) from public.moves m where m.room = p_room and m.round = p_round and m.move = p_move) < 6;
  elsif p_game = 'chess' then -- from, to, optional promotion; full rules checked by chess.js on both devices
    return p_move ~ '^[a-h][1-8][a-h][1-8][qrbn]?$';
  elsif p_game = 'checkers' then -- from square then each landing square (0-63); rules checked on both devices
    return p_move ~ '^[0-9]{1,2}(-[0-9]{1,2}){1,12}$';
  elsif p_game = 'volley' then -- a point: H = host scored, G = guest scored
    return p_move ~ '^[HG]$';
  end if;
  return false;
end $$;

-- ---------- the only ways to change anything ----------
create or replace function public.create_room(p_game text, p_tag text default null) returns text
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  new_code text;
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  if me is null then raise exception 'not signed in'; end if;
  if p_game not in ('tic-tac-toe', 'connect-four', 'chess', 'checkers', 'volley') then raise exception 'unknown game'; end if;
  if not public.tag_ok(p_tag) then raise exception 'pick other initials'; end if;
  if (select count(*) from public.rooms where host = me and created_at > now() - interval '1 hour') >= 30 then
    raise exception 'too many rooms, try again later';
  end if;
  loop
    new_code := '';
    for i in 1..8 loop
      new_code := new_code || substr(alphabet, 1 + floor(random() * 32)::int, 1);
    end loop;
    exit when not exists (select 1 from public.rooms where code = new_code);
  end loop;
  insert into public.rooms (code, game, host, host_tag) values (new_code, p_game, me, p_tag);
  return new_code;
end $$;

-- join (or re-join after a refresh). Returns the room.
create or replace function public.join_room(p_code text, p_tag text default null) returns public.rooms
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  r public.rooms;
begin
  if me is null then raise exception 'not signed in'; end if;
  select * into r from public.rooms where code = upper(p_code) for update;
  if not found then raise exception 'room not found'; end if;
  if me = r.host or me = r.guest then
    update public.rooms set updated_at = now() where code = r.code returning * into r;
    return r;
  end if;
  if r.guest is not null or r.status <> 'waiting' then raise exception 'room is full'; end if;
  if not public.tag_ok(p_tag) then raise exception 'pick other initials'; end if;
  update public.rooms set guest = me, guest_tag = p_tag, status = 'playing', updated_at = now()
    where code = r.code returning * into r;
  return r;
end $$;

create or replace function public.make_move(p_code text, p_round int, p_seq int, p_move text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := auth.uid();
  r public.rooms;
  n int;
  mover uuid;
begin
  select * into r from public.rooms where code = upper(p_code) for update;
  if not found or me is null or (me is distinct from r.host and me is distinct from r.guest) then raise exception 'not in this room'; end if;
  if r.status <> 'playing' then raise exception 'game is not running'; end if;
  if p_round <> r.round then raise exception 'old round'; end if;
  select count(*) into n from public.moves where room = r.code and round = r.round;
  if p_seq <> n then raise exception 'out of turn'; end if;
  -- turn games alternate; in Volley the host keeps score, so only the host writes points
  if r.game = 'volley' then mover := r.host;
  else mover := case when (n % 2 = 0) = r.host_first then r.host else r.guest end;
  end if;
  if mover <> me then raise exception 'not your turn'; end if;
  if not public.move_ok(r.game, r.code, r.round, p_move) then raise exception 'illegal move'; end if;
  insert into public.moves (room, round, seq, player, move) values (r.code, r.round, n, me, p_move);
  update public.rooms set updated_at = now() where code = r.code;
end $$;

-- either player marks the round finished (win, loss, draw or resign)
create or replace function public.end_round(p_code text, p_round int) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); r public.rooms;
begin
  select * into r from public.rooms where code = upper(p_code) for update;
  if not found or me is null or (me is distinct from r.host and me is distinct from r.guest) then raise exception 'not in this room'; end if;
  if r.round = p_round and r.status = 'playing' then
    update public.rooms set status = 'over', updated_at = now() where code = r.code;
  end if;
end $$;

-- ask for a rematch; when both have asked, a new round starts and the first move swaps
create or replace function public.rematch(p_code text) returns public.rooms
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); r public.rooms;
begin
  select * into r from public.rooms where code = upper(p_code) for update;
  if not found or me is null or (me is distinct from r.host and me is distinct from r.guest) then raise exception 'not in this room'; end if;
  if r.status not in ('over', 'playing') or r.guest is null then raise exception 'no rematch possible'; end if;
  if me = r.host then r.rematch_host := true; else r.rematch_guest := true; end if;
  if r.rematch_host and r.rematch_guest then
    update public.rooms set round = r.round + 1, host_first = not r.host_first, status = 'playing',
      rematch_host = false, rematch_guest = false, updated_at = now()
      where code = r.code returning * into r;
  else
    update public.rooms set rematch_host = r.rematch_host, rematch_guest = r.rematch_guest, updated_at = now()
      where code = r.code returning * into r;
  end if;
  return r;
end $$;

create or replace function public.leave_room(p_code text) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  update public.rooms set status = 'closed', updated_at = now()
    where code = upper(p_code) and me in (host, guest);
end $$;

-- used by the site's "is online play up?" check and the keep-awake GitHub Action
create or replace function public.ping() returns text
language sql stable set search_path = '' as $$ select 'ok'::text $$;

revoke execute on function public.create_room(text, text), public.join_room(text, text),
  public.make_move(text, int, int, text), public.end_round(text, int), public.rematch(text),
  public.leave_room(text), public.ping(), public.tag_ok(text), public.move_ok(text, text, int, text)
  from public, anon;
grant execute on function public.create_room(text, text), public.join_room(text, text),
  public.make_move(text, int, int, text), public.end_round(text, int), public.rematch(text),
  public.leave_room(text) to authenticated;
grant execute on function public.ping() to anon, authenticated;

-- ---------- private Realtime channels: only the room's two players ----------
-- Topic 'room:<code>'. Covers broadcast (Volley paddles / ball, "rematch?" pings)
-- and presence (who is connected, to show "Friend left").
drop policy if exists "room players receive" on realtime.messages;
create policy "room players receive" on realtime.messages
  for select to authenticated
  using (
    realtime.messages.extension in ('broadcast', 'presence')
    and exists (
      select 1 from public.rooms r
      where 'room:' || r.code = (select realtime.topic())
        and (select auth.uid()) in (r.host, r.guest)
    )
  );
drop policy if exists "room players send" on realtime.messages;
create policy "room players send" on realtime.messages
  for insert to authenticated
  with check (
    realtime.messages.extension in ('broadcast', 'presence')
    and exists (
      select 1 from public.rooms r
      where 'room:' || r.code = (select realtime.topic())
        and (select auth.uid()) in (r.host, r.guest)
    )
  );

-- ---------- cleanup, every hour ----------
-- rooms nobody has touched for a day (their moves go with them), closed rooms
-- after an hour, and anonymous visitors older than a week who are in no room.
-- Returns how many rooms it deleted. Not callable from the site.
create or replace function public.cleanup() returns int
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  delete from public.rooms
    where updated_at < now() - interval '1 day'
       or (status = 'closed' and updated_at < now() - interval '1 hour');
  get diagnostics n = row_count;
  delete from auth.users u
    where u.is_anonymous and u.created_at < now() - interval '7 days'
      and not exists (select 1 from public.rooms r where u.id in (r.host, r.guest));
  return n;
end $$;
revoke execute on function public.cleanup() from public, anon, authenticated;

do $$
begin
  if exists (select 1 from cron.job where jobname = 'em-million-cleanup') then
    perform cron.unschedule('em-million-cleanup');
  end if;
end $$;
select cron.schedule('em-million-cleanup', '7 * * * *', 'select public.cleanup()');
