-- Correction (Kate, 30 Dec 2026): SAIS keeps 50% of every VIP sale, the leader gets 50%.
-- The 10% for team members is the leader's own incentive and comes out of the leader's half (USD 300 = SAIS 150, leader 150, of which 30 to the member).
do $do$
declare d text; n text;
begin
  d := pg_get_functiondef('public.team_dashboard(text)'::regprocedure);
  n := replace(d, 'case when rc in (select code from a) then round((amount_usd-round(amount_usd*0.1,2))/2,2) else round(amount_usd/2,2) end', 'round(amount_usd/2,2)');
  n := replace(n, 'case when s.rc in (select code from a) then round((s.amount_usd-round(s.amount_usd*0.1,2))/2,2) else round(s.amount_usd/2,2) end as share', 'round(s.amount_usd/2,2) as share');
  if position('*0.1,2))/2' in n) > 0 or position('round(s.amount_usd/2,2) as share' in n) = 0 then raise exception 'team_dashboard was not updated'; end if;
  execute n;
end $do$;
