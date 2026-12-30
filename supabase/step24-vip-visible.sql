-- VIP members are visible to other signed-in members on MatchMarket (30 Dec 2026). Returns ids only, approved companies only.
create or replace function public.vip_company_ids() returns setof uuid
language sql stable security definer set search_path = public as $$
  select m.company_id from member_plans m join companies c on c.id=m.company_id where m.vip and c.status='approved' and auth.uid() is not null
$$;
revoke all on function public.vip_company_ids() from public, anon;
grant execute on function public.vip_company_ids() to authenticated;
