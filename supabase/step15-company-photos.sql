-- Step 15 (Dec 2026): factory and product photos on company pages in the MatchMarket app.
-- Up to 4 photos per company. The files live in the existing public "company-logos" bucket,
-- inside the member's own folder. Nothing existing is changed.
create table if not exists public.company_photos (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  url text not null check (length(url) < 500),
  created_at timestamptz not null default now()
);
create index if not exists company_photos_company on public.company_photos(company_id);
alter table public.company_photos enable row level security;

create or replace function public.company_is_approved(c uuid) returns boolean
language sql stable security definer set search_path to 'public'
as $$ select exists (select 1 from companies where id = c and status = 'approved') $$;
create or replace function public.company_photo_count(c uuid) returns int
language sql stable security definer set search_path to 'public'
as $$ select count(*)::int from company_photos where company_id = c $$;
revoke all on function public.company_is_approved(uuid) from public, anon;
revoke all on function public.company_photo_count(uuid) from public, anon;
grant execute on function public.company_is_approved(uuid) to authenticated;
grant execute on function public.company_photo_count(uuid) to authenticated;

drop policy if exists "see photos" on public.company_photos;
create policy "see photos" on public.company_photos for select to authenticated
  using (company_id = my_company() or is_admin() or company_is_approved(company_id));
drop policy if exists "add own photos" on public.company_photos;
create policy "add own photos" on public.company_photos for insert to authenticated
  with check (company_id = my_company() and company_photo_count(company_id) < 4
    and url like 'https://hbobppslyikleonzvzxp.supabase.co/storage/v1/object/public/company-logos/' || auth.uid()::text || '/%');
drop policy if exists "remove own photos" on public.company_photos;
create policy "remove own photos" on public.company_photos for delete to authenticated
  using (company_id = my_company() or is_admin());
revoke all on public.company_photos from anon;
grant select, insert, delete on public.company_photos to authenticated;
