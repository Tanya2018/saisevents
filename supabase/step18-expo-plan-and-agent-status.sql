-- Step 18 (Dec 2026): My expo plan, VIP contact download, and a health record for the AI agent.
alter table public.meetings add column if not exists expo text;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'meetings_expo_len') then
    alter table public.meetings add constraint meetings_expo_len check (length(expo) <= 80);
  end if;
end $$;

-- VIP members download everyone they met by QR badge, with website and WhatsApp. The database enforces VIP, not only the page.
create or replace function public.badge_export()
returns table (company text, role text, city text, country text, offers text, wants text, website text, whatsapp text, expo text, met_on timestamptz, note text)
language plpgsql stable security definer set search_path to 'public'
as $$
begin
  if auth.uid() is null or not (is_vip() or is_admin()) then raise exception 'VIP members only' using errcode = '42501'; end if;
  return query select c.name, c.role, c.city, c.country, c.sells, c.wants, c.website, p.whatsapp, b.expo, b.created_at, b.note
    from badge_contacts b join companies c on c.id = b.met_company and c.status = 'approved'
    left join company_private p on p.company_id = c.id
    where b.company_id = my_company() order by b.created_at desc;
end $$;
revoke all on function public.badge_export() from public, anon;
grant execute on function public.badge_export() to authenticated;

-- The agent writes here after every run, so SAIS admins see at once when it stops.
create table if not exists public.agent_status (
  name text primary key,
  last_run timestamptz,
  last_ok timestamptz,
  last_message text,
  last_error text
);
alter table public.agent_status enable row level security;
drop policy if exists "admins read agent status" on public.agent_status;
create policy "admins read agent status" on public.agent_status for select to authenticated using (is_admin());
revoke all on public.agent_status from anon, authenticated;
grant select on public.agent_status to authenticated;
