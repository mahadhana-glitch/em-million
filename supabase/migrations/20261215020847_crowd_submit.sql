-- Sends one browser's answers, skipping any it already sent (same prompt,
-- day and kind) instead of failing, so a repeat isn't an error in the
-- browser console. Runs with the caller's own rights (security invoker):
-- the insert policy, the accepted-answer list, the day window and the
-- hourly limit all still apply. At most 30 answers per call.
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
