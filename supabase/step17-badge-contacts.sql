-- Step 17 (Dec 2026): SAIS QR badge. When a member scans another member's badge, the company is saved here.
-- Notes are private to the company that wrote them. Contact details are never stored in this table.
create table if not exists public.badge_contacts (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  met_company uuid not null references public.companies(id) on delete cascade,
  expo text check (length(expo) <= 80),
  note text check (length(note) <= 500),
  created_at timestamptz not null default now(),
  unique (company_id, met_company),
  check (company_id <> met_company)
);
create index if not exists badge_contacts_met on public.badge_contacts(met_company);
alter table public.badge_contacts enable row level security;

drop policy if exists "see my contacts" on public.badge_contacts;
create policy "see my contacts" on public.badge_contacts for select to authenticated using (company_id = my_company());
drop policy if exists "save a contact" on public.badge_contacts;
create policy "save a contact" on public.badge_contacts for insert to authenticated
  with check (company_id = my_company() and company_is_approved(met_company));
drop policy if exists "edit my contact" on public.badge_contacts;
create policy "edit my contact" on public.badge_contacts for update to authenticated
  using (company_id = my_company()) with check (company_id = my_company());
drop policy if exists "remove my contact" on public.badge_contacts;
create policy "remove my contact" on public.badge_contacts for delete to authenticated using (company_id = my_company());

revoke all on public.badge_contacts from anon, authenticated;
grant select, delete on public.badge_contacts to authenticated;
grant insert (company_id, met_company, expo) on public.badge_contacts to authenticated;
grant update (note) on public.badge_contacts to authenticated;

-- Companies that scanned my badge. Their private note is not returned.
create or replace function public.badge_scanned_me()
returns table (company_id uuid, expo text, created_at timestamptz)
language sql stable security definer set search_path to 'public'
as $$ select b.company_id, b.expo, b.created_at from badge_contacts b
      where b.met_company = my_company() and company_is_approved(b.company_id) order by b.created_at desc $$;
revoke all on function public.badge_scanned_me() from public, anon;
grant execute on function public.badge_scanned_me() to authenticated;
