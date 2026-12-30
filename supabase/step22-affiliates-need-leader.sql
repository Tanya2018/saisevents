-- Kate, 30 Dec 2026: affiliates join only under a team leader, who pays their 10%. Existing accounts are not touched.
create or replace function public.affiliates_code_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' and new.coordinator_id is null then
    raise exception 'Please choose your team leader'; end if;
  if exists(select 1 from coordinators where new.code in (upper(code),upper(username),upper(ref_prefix))) then
    raise exception 'That username is taken. Please try another one'; end if;
  return new;
end $$;
