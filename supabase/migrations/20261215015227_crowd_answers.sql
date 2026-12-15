-- em.million. daily word games (Same Brain, Oddball): anonymous answer counts.
--
-- What's stored: for each daily prompt, which accepted answer each browser
-- gave (one set per prompt per day), so the games can show how popular or
-- rare an answer is. Only answers on the prompt's accepted list can be
-- stored (foreign key to crowd_prompts), so free text is never kept.
--
-- Who can do what (row-level security):
--   - a visitor (anonymous sign-in) can INSERT their own answers, once per
--     prompt per day (unique index), at most 60 an hour (trigger);
--   - nobody can read, change or delete individual answers through the API;
--   - anyone can read only the totals, through crowd_counts().
-- After 7 days the link between an answer and a browser is removed.

create table if not exists public.crowd_prompts (
  prompt text not null check (prompt ~ '^[a-z0-9-]{1,40}$'),
  answer text not null check (answer ~ '^[a-z0-9 ]{1,60}$'),
  primary key (prompt, answer)
);

create table if not exists public.crowd_answers (
  id         bigint generated always as identity primary key,
  player     uuid default auth.uid(),          -- set by the guard; cleared after 7 days
  day        int not null,                     -- days since 2026-01-01 (the daily number)
  prompt     text not null,
  kind       text not null check (kind in ('common', 'rare')),  -- Same Brain vs. Oddball answers
  answer     text not null,
  created_at timestamptz not null default now(),
  foreign key (prompt, answer) references public.crowd_prompts (prompt, answer) on update cascade on delete cascade
);
create unique index if not exists crowd_answers_once on public.crowd_answers (player, day, prompt, kind);
create index if not exists crowd_answers_count on public.crowd_answers (prompt, kind, answer);
create index if not exists crowd_answers_rate on public.crowd_answers (player, created_at);

alter table public.crowd_prompts enable row level security;   -- no policies: not readable or writable via the API
alter table public.crowd_answers enable row level security;

revoke all on public.crowd_prompts from public, anon, authenticated;
revoke all on public.crowd_answers from public, anon, authenticated;
grant insert (day, prompt, kind, answer) on public.crowd_answers to authenticated;

drop policy if exists "players add their own answers" on public.crowd_answers;
create policy "players add their own answers" on public.crowd_answers
  for insert to authenticated
  with check (player = (select auth.uid()));
-- (no select, update or delete policies: individual answers stay private)

-- Fills in who and when (the browser can't choose), keeps answers to recent
-- days, and limits each browser to 60 answers an hour. A row trigger sees the
-- rows added earlier in the same insert, so one big insert can't get round it.
create or replace function public.crowd_answer_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
declare today int := current_date - date '2026-01-01';
begin
  new.player := auth.uid();
  new.created_at := now();
  if new.player is null then raise exception 'not signed in'; end if;
  if new.day < today - 3 or new.day > today + 1 then raise exception 'wrong day'; end if;
  if (select count(*) from public.crowd_answers
       where player = new.player and created_at > now() - interval '1 hour') >= 60 then
    raise exception 'too many answers, try again later';
  end if;
  return new;
end $$;
revoke execute on function public.crowd_answer_guard() from public, anon, authenticated;
drop trigger if exists crowd_answer_guard on public.crowd_answers;
create trigger crowd_answer_guard before insert on public.crowd_answers
  for each row execute function public.crowd_answer_guard();

-- Totals only: one row per (prompt, answer) plus a '*' row with each prompt's total.
create or replace function public.crowd_counts(p_prompts text[], p_kind text)
returns table (prompt text, answer text, n bigint)
language sql stable security definer set search_path = '' as $$
  with a as (
    select c.prompt, c.answer from public.crowd_answers c
     where c.prompt = any (p_prompts[1:30]) and c.kind = p_kind
  )
  select a.prompt, a.answer, count(*) from a group by a.prompt, a.answer
  union all
  select a.prompt, '*', count(*) from a group by a.prompt
$$;
revoke execute on function public.crowd_counts(text[], text) from public;
grant execute on function public.crowd_counts(text[], text) to anon, authenticated;

-- The hourly clean-up now also forgets which browser gave which answer after
-- 7 days, and deletes answers to the test-only prompts after a day.
create or replace function public.cleanup() returns int
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  delete from public.rooms
    where updated_at < now() - interval '1 day'
       or (status = 'closed' and updated_at < now() - interval '1 hour');
  get diagnostics n = row_count;
  update public.crowd_answers set player = null
    where player is not null and created_at < now() - interval '7 days';
  delete from public.crowd_answers
    where prompt like 'test-%' and created_at < now() - interval '1 day';
  delete from auth.users u
    where u.is_anonymous and u.created_at < now() - interval '7 days'
      and not exists (select 1 from public.rooms r where u.id in (r.host, r.guest));
  return n;
end $$;
revoke execute on function public.cleanup() from public, anon, authenticated;
