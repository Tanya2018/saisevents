-- VIP contacts and hosted buyer scores (15 Dec 2026)
-- 1. Members see every vetted company, but website, WhatsApp, company profile file and registration details
--    only reach VIP members, SAIS admins, the company itself, or the coordinator who brought it.
-- 2. Companies see their own hosted buyer check (score, status, ticks) without SAIS's internal notes.

create or replace function public.is_vip() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from member_plans where company_id = my_company() and vip)
$$;

create or replace function public.member_directory() returns setof public.companies
language sql stable security definer set search_path = public as $$
  with me as (select is_admin() a, is_vip() v, auth.uid() u, my_coord_code() k)
  select c.id, c.owner, c.name, c.city, c.country, c.role,
    case when full_ then c.sells else regexp_replace(regexp_replace(regexp_replace(coalesce(c.sells,''), '[[:alnum:]._%+-]+@[[:alnum:].-]+\.[[:alpha:]]{2,}', '[contact for VIP members]', 'g'), '(https?://|www\.)[^[:space:]]+', '[link for VIP members]', 'gi'), '\+?[0-9][0-9 ()-]{7,}[0-9]', '[contact for VIP members]', 'g') end,
    case when full_ then c.wants else regexp_replace(regexp_replace(regexp_replace(coalesce(c.wants,''), '[[:alnum:]._%+-]+@[[:alnum:].-]+\.[[:alpha:]]{2,}', '[contact for VIP members]', 'g'), '(https?://|www\.)[^[:space:]]+', '[link for VIP members]', 'gi'), '\+?[0-9][0-9 ()-]{7,}[0-9]', '[contact for VIP members]', 'g') end,
    c.markets, c.deal_size,
    case when full_ then c.website end,
    case when full_ then c.whatsapp end,
    c.status, c.created_at,
    case when full_ then c.profile_file end,
    c.jv_open, c.expos, c.public_listing,
    case when full_ then c.business_id end,
    c.established, c.expo_details,
    case when full_ then c.private_details end,
    case when full_ then c.about else regexp_replace(regexp_replace(regexp_replace(coalesce(c.about,''), '[[:alnum:]._%+-]+@[[:alnum:].-]+\.[[:alpha:]]{2,}', '[contact for VIP members]', 'g'), '(https?://|www\.)[^[:space:]]+', '[link for VIP members]', 'gi'), '\+?[0-9][0-9 ()-]{7,}[0-9]', '[contact for VIP members]', 'g') end,
    c.logo_url,
    case when me.a or c.owner = me.u then c.referred_by end,
    case when me.a or c.owner = me.u then c.referred_at end
  from companies c, me,
  lateral (select (me.a or me.v or c.owner = me.u or (c.referred_by is not null and c.referred_by = me.k)) as full_) f
  where c.status = 'approved' or c.owner = me.u or me.a or (c.referred_by is not null and c.referred_by = me.k)
  order by c.created_at desc
$$;
grant execute on function public.member_directory() to authenticated;
grant execute on function public.is_vip() to authenticated;

create or replace function public.my_hosted_checks()
returns table(expo text, manual jsonb, score int, status text, updated_at timestamptz)
language sql stable security definer set search_path = public as $$
  select h.expo, h.manual, h.score, h.status, h.updated_at from hosted_checks h where h.company_id = my_company()
$$;
grant execute on function public.my_hosted_checks() to authenticated;

-- Run at release time, after the new market.html is live: members can no longer read other companies' raw rows.
drop policy if exists "see approved, own, or all if admin" on public.companies;
drop policy if exists "see own or admin" on public.companies;
create policy "see own or admin" on public.companies for select to authenticated using (owner = auth.uid() or is_admin());
