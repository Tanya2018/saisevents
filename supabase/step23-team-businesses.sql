-- Business list with vetting status on the team dashboard (30 Dec 2026). The VIP payment link is offered only for approved companies.
create or replace function public.team_business_list(p_codes text[]) returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('name',q.name,'country',q.country,'code',q.referred_by,'date',to_char(q.d,'DD Mon YYYY'),
    'status', case when q.vip then 'vip' else q.status end) order by q.d desc),'[]'::json)
  from (select c.name, c.country, c.referred_by, c.status, coalesce(c.referred_at,c.created_at) as d,
          exists(select 1 from member_plans m where m.company_id=c.id and m.vip) as vip
        from companies c where c.referred_by = any(p_codes) order by coalesce(c.referred_at,c.created_at) desc limit 200) q
$$;
revoke all on function public.team_business_list(text[]) from public, anon, authenticated;

create or replace function public.my_affiliate_businesses() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('registered',count(c.id),'vetted',count(c.id) filter (where c.status='approved'),
    'list', team_business_list(array(select code from affiliates where user_id=auth.uid())))
  from affiliates a left join companies c on c.referred_by=a.code where a.user_id=auth.uid()
$$;

do $do$
declare d text; n text;
begin
  d := pg_get_functiondef('public.team_dashboard(text)'::regprocedure);
  if position('team_business_list' in d) > 0 then return; end if;
  n := replace(d, '''sales'', (select coalesce(json_agg(x)', '''companies'', team_business_list(array(select code from a) || l.code), ''sales'', (select coalesce(json_agg(x)');
  if n = d then raise exception 'team_dashboard was not updated'; end if;
  execute n;
end $do$;
