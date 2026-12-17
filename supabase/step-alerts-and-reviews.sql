-- Step 3: new expo alerts for members. Step 4: trip reviews after each expo.

-- 3. One alert per company per expo; members can switch alerts off from the email.
-- Kept outside companies on purpose: member_directory() returns setof companies, so new columns there would break it.
create table if not exists public.alert_prefs (
  company_id uuid primary key references public.companies(id) on delete cascade,
  off boolean not null default false,
  token uuid not null default gen_random_uuid()
);
alter table public.alert_prefs enable row level security;
drop policy if exists "admins read prefs" on public.alert_prefs;
create policy "admins read prefs" on public.alert_prefs for select using (is_admin());
create table if not exists public.expo_alerts (
  company_id uuid not null references public.companies(id) on delete cascade,
  expo text not null,
  sent_at timestamptz not null default now(),
  primary key (company_id, expo)
);
alter table public.expo_alerts enable row level security;
drop policy if exists "admins read alerts" on public.expo_alerts;
create policy "admins read alerts" on public.expo_alerts for select using (is_admin());

-- 4. Trip reviews: a member rates an expo they chose; SAIS approves before anything is public.
create table if not exists public.expo_reviews (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  expo text not null,
  stars int not null check (stars between 1 and 5),
  story text not null default '' check (length(story) <= 800),
  show_name boolean not null default false,
  status text not null default 'pending' check (status in ('pending','approved','hidden')),
  created_at timestamptz not null default now(),
  unique (company_id, expo)
);
alter table public.expo_reviews enable row level security;
drop policy if exists "own reviews read" on public.expo_reviews;
create policy "own reviews read" on public.expo_reviews for select using (company_id = my_company() or is_admin());
drop policy if exists "own reviews write" on public.expo_reviews;
create policy "own reviews write" on public.expo_reviews for insert with check (company_id = my_company() and status = 'pending');
drop policy if exists "admins moderate reviews" on public.expo_reviews;
create policy "admins moderate reviews" on public.expo_reviews for update using (is_admin()) with check (is_admin());

-- Public: approved reviews only. A company name shows only when the member ticked "show my company name".
create or replace function public.expo_public_reviews(p_expo text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'count', count(*),
    'avg', round(avg(r.stars)::numeric, 1),
    'items', coalesce(jsonb_agg(jsonb_build_object('stars', r.stars, 'story', r.story,
       'who', case when r.show_name then c.name else coalesce(nullif(c.role,''),'Member') || coalesce(', ' || nullif(c.country,''), '') end)
       order by r.created_at desc) filter (where length(r.story) > 0), '[]'::jsonb))
  from expo_reviews r join companies c on c.id = r.company_id
  where r.expo = p_expo and r.status = 'approved'
$$;
revoke all on function public.expo_public_reviews(text) from public;
grant execute on function public.expo_public_reviews(text) to anon, authenticated;
