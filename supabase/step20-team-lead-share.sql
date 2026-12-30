-- Leader share (Kate, 30 Dec 2026). Team sale: 10% to the member, the rest split equally (USD 300 = 30 + 135 + 135).
-- Leader's own sale: 50% (USD 150). Counted once SAIS has verified the buyer.
do $do$
declare d text; n text;
begin
  d := pg_get_functiondef('public.team_dashboard(text)'::regprocedure);
  if position('''share''' in d) > 0 then return; end if;
  n := replace(d, '''mine'', json_build_object(',
    '''share'', (select coalesce(sum(case when rc in (select code from a) then round((amount_usd-round(amount_usd*0.1,2))/2,2) else round(amount_usd/2,2) end),0) from s where verified),
    ''mine'', json_build_object(');
  n := replace(n, 's.amount_usd as amount,',
    's.amount_usd as amount, case when s.rc in (select code from a) then round((s.amount_usd-round(s.amount_usd*0.1,2))/2,2) else round(s.amount_usd/2,2) end as share,');
  if n = d or position(' as share,' in n) = 0 then raise exception 'team_dashboard was not updated'; end if;
  execute n;
end $do$;
