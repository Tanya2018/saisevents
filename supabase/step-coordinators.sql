-- SAIS regional coordinators and referral links (Dec 2026)
-- Each approved coordinator gets a code. Businesses that register through
-- saisevents.com/market.html?ref=CODE are tagged with that code for life.

create table if not exists public.coordinators(
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null,
  email text,
  whatsapp text,
  city text,
  country text,
  region text,
  about text,
  code text unique,
  status text not null default 'pending' check (status in ('pending','approved','paused')),
  created_at timestamptz not null default now(),
  approved_at timestamptz
);
alter table public.coordinators enable row level security;

drop policy if exists "apply as coordinator" on public.coordinators;
create policy "apply as coordinator" on public.coordinators for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending' and code is null);
drop policy if exists "see own coordinator or admin" on public.coordinators;
create policy "see own coordinator or admin" on public.coordinators for select to authenticated
  using (user_id = auth.uid() or is_admin());
drop policy if exists "admin updates coordinators" on public.coordinators;
create policy "admin updates coordinators" on public.coordinators for update to authenticated
  using (is_admin()) with check (is_admin());

alter table public.companies add column if not exists referred_by text;
alter table public.companies add column if not exists referred_at timestamptz;
create index if not exists companies_referred_by_idx on public.companies(referred_by);

create or replace function public.my_coord_code() returns text
language sql stable security definer set search_path = public as $$
  select code from public.coordinators where user_id = auth.uid() and status = 'approved'
$$;

-- Coordinators see every company they brought, including ones still being vetted
drop policy if exists "coordinators see their companies" on public.companies;
create policy "coordinators see their companies" on public.companies for select to authenticated
  using (referred_by is not null and referred_by = my_coord_code());

-- The first link wins: a valid code is kept on insert and never changes later (admins can correct it)
create or replace function public.companies_ref_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if new.referred_by is not null then
      new.referred_by := upper(trim(new.referred_by));
      if not exists (select 1 from public.coordinators c where c.code = new.referred_by and c.status = 'approved') then
        new.referred_by := null;
      end if;
    end if;
    new.referred_at := case when new.referred_by is not null then now() else null end;
  elsif not is_admin() then
    new.referred_by := old.referred_by;
    new.referred_at := old.referred_at;
  end if;
  return new;
end $$;
drop trigger if exists companies_ref_guard on public.companies;
create trigger companies_ref_guard before insert or update on public.companies
  for each row execute function public.companies_ref_guard();

-- Fuller coordinator application (Dec 2026)
alter table public.coordinators add column if not exists details jsonb not null default '{}'::jsonb;
