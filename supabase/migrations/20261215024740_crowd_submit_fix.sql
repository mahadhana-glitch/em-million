-- Fix for 20261215020847_crowd_submit: "on conflict (player, day, prompt,
-- kind)" needs SELECT rights on those columns, which players don't have, so
-- every call was refused. "on conflict do nothing" with no target needs no
-- extra rights; the only unique rule on crowd_answers is one answer per
-- prompt, day and kind, so it means the same thing.
-- (This was first applied by hand on 2026-12-15; this migration records it.)
create or replace function public.crowd_submit(p_rows jsonb)
returns int
language plpgsql security invoker set search_path = '' as $$
declare n int;
begin
  if jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) > 30 then
    raise exception 'send 1 to 30 answers';
  end if;
  insert into public.crowd_answers (day, prompt, kind, answer)
  select (r->>'day')::int, r->>'prompt', r->>'kind', r->>'answer'
    from jsonb_array_elements(p_rows) r
  on conflict do nothing;  -- the only unique rule is one answer per prompt, day and kind
  get diagnostics n = row_count;
  return n;
end $$;
revoke execute on function public.crowd_submit(jsonb) from public, anon;
grant execute on function public.crowd_submit(jsonb) to authenticated;
