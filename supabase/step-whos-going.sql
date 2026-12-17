-- Public "Who is going" counts for expo pages. Aggregates only: no names, emails or contacts leave the database.
-- Counts approved member companies that chose the expo; organiser listings and SAIS's own rows are left out.
create or replace function public.expo_going(p_expo text)
returns jsonb
language sql stable security definer set search_path = public as $$
  with c as (
    select country, role from companies
    where status = 'approved' and p_expo = any(expos)
      and coalesce(role,'') <> 'Organiser' and name not ilike 'SAIS%'
  )
  select jsonb_build_object(
    'total', (select count(*) from c),
    'countries', (select count(distinct country) from c where coalesce(country,'') <> ''),
    'top_countries', coalesce((select jsonb_agg(jsonb_build_object('c', country, 'n', n)) from (select country, count(*) n from c where coalesce(country,'') <> '' group by country order by n desc, country limit 40) t), '[]'::jsonb),
    'roles', coalesce((select jsonb_agg(jsonb_build_object('r', role, 'n', n)) from (select role, count(*) n from c where coalesce(role,'') <> '' group by role order by n desc limit 5) t), '[]'::jsonb)
  )
$$;
revoke all on function public.expo_going(text) from public;
grant execute on function public.expo_going(text) to anon, authenticated;
