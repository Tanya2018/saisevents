-- Member documents are private: only SAIS admins and the company that uploaded them can open them.
-- Adds a business card upload for hosted buyer applications.
create table if not exists public.company_documents (
  company_id uuid not null references public.companies(id) on delete cascade,
  kind text not null check (kind in ('business_card')),
  path text not null check (length(path) < 400),
  updated_at timestamptz not null default now(),
  primary key (company_id, kind)
);
alter table public.company_documents enable row level security;
revoke all on public.company_documents from anon, authenticated;
grant select, insert, update, delete on public.company_documents to authenticated;
drop policy if exists "owner or admin sees documents" on public.company_documents;
create policy "owner or admin sees documents" on public.company_documents for select to authenticated
  using (company_id = my_company() or is_admin());
drop policy if exists "owner adds documents" on public.company_documents;
create policy "owner adds documents" on public.company_documents for insert to authenticated
  with check (company_id = my_company() and split_part(path, '/', 1) = auth.uid()::text);
drop policy if exists "owner replaces documents" on public.company_documents;
create policy "owner replaces documents" on public.company_documents for update to authenticated
  using (company_id = my_company())
  with check (company_id = my_company() and split_part(path, '/', 1) = auth.uid()::text);
drop policy if exists "owner or admin removes documents" on public.company_documents;
create policy "owner or admin removes documents" on public.company_documents for delete to authenticated
  using (company_id = my_company() or is_admin());

-- Before this, any signed-in account could open every company profile file.
drop policy if exists "members read company profiles" on storage.objects;
drop policy if exists "owner or admin reads company documents" on storage.objects;
create policy "owner or admin reads company documents" on storage.objects for select to authenticated
  using (bucket_id = 'company-profiles' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- The member directory stops giving out the file path to other members.
do $do$
declare d text; n text;
begin
  select pg_get_functiondef('public.member_directory'::regproc) into d;
  n := replace(d, 'case when full_ then c.profile_file end', 'case when me.a or c.owner = me.u then c.profile_file end');
  if n = d and position('case when me.a or c.owner = me.u then c.profile_file end' in d) = 0 then
    raise exception 'member_directory has changed, profile_file line not found';
  end if;
  execute n;
end $do$;
