-- Team leader dashboard (30 Dec 2026)
-- One level only: a team member earns 10% on VIP memberships sold with their own code. Nobody earns for recruiting people.

create table if not exists public.team_payouts(
  id uuid primary key default gen_random_uuid(),
  coordinator_id uuid not null references public.coordinators(id) on delete cascade,
  affiliate_id uuid not null references public.affiliates(id) on delete cascade,
  amount_usd numeric(10,2) not null check (amount_usd > 0),
  sales integer not null,
  reference text,
  created_by uuid,
  created_at timestamptz not null default now()
);
alter table public.team_payouts enable row level security;
drop policy if exists "admins manage team payouts" on public.team_payouts;
create policy "admins manage team payouts" on public.team_payouts for all to authenticated using (is_admin()) with check (is_admin());
create index if not exists team_payouts_aff_idx on public.team_payouts(affiliate_id);
create index if not exists team_payouts_coord_idx on public.team_payouts(coordinator_id);

-- The signed-in approved coordinator, or any team when a SAIS admin asks for it by name
create or replace function public.team_lead_row(p_team text) returns public.coordinators
language plpgsql stable security definer set search_path = public as $$
declare v coordinators%rowtype;
begin
  if auth.uid() is null then return null; end if;
  if nullif(trim(p_team),'') is not null and is_admin() then
    select * into v from coordinators where upper(username)=upper(trim(p_team)) and status='approved';
  else
    select * into v from coordinators where user_id=auth.uid() and status='approved' and username is not null;
  end if;
  return v;
end $$;
revoke all on function public.team_lead_row(text) from public, anon, authenticated;

create or replace function public.team_dashboard(p_team text default null) returns json
language plpgsql stable security definer set search_path = public as $$
declare l coordinators%rowtype;
begin
  l := team_lead_row(p_team);
  if l.id is null then return null; end if;
  return (
  with a as (select * from affiliates where coordinator_id=l.id and status<>'closed'),
  s as (select v.*, upper(v.ref_code) as rc from vip_sales v
        where v.commission_status<>'cancelled' and (upper(v.ref_code) in (select code from a) or upper(v.ref_code) in (upper(l.code),upper(l.username)))),
  t as (select s.*, a.id as aff_id from s join a on a.code=s.rc),
  c as (select referred_by, status from companies where referred_by in (select code from a) or referred_by=l.code)
  select json_build_object(
    'team', l.username, 'code', l.code, 'own', l.user_id=auth.uid(),
    'members', (select count(*) from a where status='active'),
    'businesses', (select count(*) from c), 'vetted', (select count(*) from c where status='approved'),
    'month', (select count(*) from s where date_trunc('month',sale_date)=date_trunc('month',current_date)),
    'sold', (select count(*) from s),
    'to_pay', (select coalesce(sum(round(amount_usd*0.1,2)),0) from t where verified and commission_status='unpaid'),
    'waiting', (select count(*) from t where not verified and commission_status='unpaid'),
    'paid', (select coalesce(sum(round(amount_usd*0.1,2)),0) from t where commission_status='paid'),
    'mine', json_build_object('sold',(select count(*) from s where rc in (upper(l.code),upper(l.username))),'businesses',(select count(*) from c where referred_by=l.code)),
    'list', (select coalesce(json_agg(m order by m.sold desc, m.businesses desc, m.joined),'[]'::json) from (
       select a.code, a.full_name as name, a.whatsapp, a.email, a.country, a.status, a.created_at as joined, a.user_id is not null as opened,
         (select count(*) from c where c.referred_by=a.code) as businesses,
         (select count(*) from t where t.aff_id=a.id) as sold,
         (select coalesce(sum(round(amount_usd*0.1,2)),0) from t where t.aff_id=a.id and verified and commission_status='unpaid') as to_pay,
         (select coalesce(sum(round(amount_usd*0.1,2)),0) from t where t.aff_id=a.id and commission_status='paid') as paid
       from a) m),
    'sales', (select coalesce(json_agg(x),'[]'::json) from (
       select to_char(s.sale_date,'DD Mon YYYY') as date, s.rc as code, coalesce(s.buyer_company,'Company name not given') as company, s.amount_usd as amount,
         case when s.rc not in (select code from a) then 'Your own sale' when s.commission_status='paid' then 'Paid' when s.verified then 'To pay' else 'Being verified' end as status
       from s order by s.sale_date desc, s.created_at desc limit 50) x),
    'payouts', (select coalesce(json_agg(y),'[]'::json) from (
       select to_char(p.created_at,'DD Mon YYYY') as date, af.code, p.amount_usd as amount, p.reference
       from team_payouts p join affiliates af on af.id=p.affiliate_id where p.coordinator_id=l.id order by p.created_at desc limit 30) y)
  ));
end $$;

-- Close a gap: a new username must never match a coordinator's referral code
create or replace function public.affiliates_code_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists(select 1 from coordinators where new.code in (upper(code),upper(username),upper(ref_prefix))) then
    raise exception 'That username is taken. Please try another one'; end if;
  return new;
end $$;
revoke all on function public.affiliates_code_guard() from public, anon, authenticated;
drop trigger if exists affiliates_code_guard on public.affiliates;
create trigger affiliates_code_guard before insert or update of code on public.affiliates for each row execute function public.affiliates_code_guard();

create or replace function public.team_add_member(p_username text, p_full_name text, p_email text, p_whatsapp text, p_country text default null, p_team text default null) returns json
language plpgsql security definer set search_path = public as $$
declare l coordinators%rowtype;
begin
  l := team_lead_row(p_team);
  if l.id is null then raise exception 'Only a SAIS team leader can add members'; end if;
  if exists(select 1 from affiliates where lower(email)=lower(trim(coalesce(p_email,'')))) then
    raise exception 'This email is already signed up as an affiliate'; end if;
  if (select count(*) from affiliates where coordinator_id=l.id and created_at>now()-interval '1 day')>=50 then
    raise exception 'You have added many members today. Please continue tomorrow'; end if;
  return affiliate_signup(p_username,p_full_name,p_email,p_whatsapp,p_country,l.id);
end $$;

create or replace function public.team_set_status(p_code text, p_status text, p_team text default null) returns void
language plpgsql security definer set search_path = public as $$
declare l coordinators%rowtype;
begin
  l := team_lead_row(p_team);
  if l.id is null then raise exception 'Only a SAIS team leader can do this'; end if;
  if p_status not in ('active','paused') then raise exception 'Please choose active or paused'; end if;
  update affiliates set status=p_status where code=upper(p_code) and coordinator_id=l.id and status<>'closed';
  if not found then raise exception 'This member is not in your team'; end if;
end $$;

-- p_amount is what the leader saw on screen, so a sale verified in between is never marked paid by mistake
create or replace function public.team_mark_paid(p_code text, p_amount numeric, p_reference text, p_team text default null) returns json
language plpgsql security definer set search_path = public as $$
declare l coordinators%rowtype; v_aff uuid; v_ids uuid[]; v_sum numeric;
begin
  l := team_lead_row(p_team);
  if l.id is null then raise exception 'Only a SAIS team leader can do this'; end if;
  if length(trim(coalesce(p_reference,'')))<3 then raise exception 'Please write the payment reference'; end if;
  select id into v_aff from affiliates where code=upper(p_code) and coordinator_id=l.id for update;
  if v_aff is null then raise exception 'This member is not in your team'; end if;
  select array_agg(id), sum(round(amount_usd*0.1,2)) into v_ids, v_sum from vip_sales
    where upper(ref_code)=upper(p_code) and verified and commission_status='unpaid';
  if v_ids is null then raise exception 'There is nothing to pay for this member now'; end if;
  if v_sum<>p_amount then raise exception 'The amount has changed. Please refresh and check it again'; end if;
  update vip_sales set commission_status='paid', paid_at=current_date where id=any(v_ids);
  insert into team_payouts(coordinator_id,affiliate_id,amount_usd,sales,reference,created_by)
    values(l.id,v_aff,v_sum,array_length(v_ids,1),left(trim(p_reference),80),auth.uid());
  return json_build_object('amount',v_sum,'sales',array_length(v_ids,1));
end $$;

-- What a team member sees: businesses registered through their link
create or replace function public.my_affiliate_businesses() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('registered',count(c.id),'vetted',count(c.id) filter (where c.status='approved'))
  from affiliates a left join companies c on c.referred_by=a.code where a.user_id=auth.uid()
$$;

-- Businesses that register through a team member's link are now credited to that member too
create or replace function public.companies_ref_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if new.referred_by is not null then
      new.referred_by := upper(trim(new.referred_by));
      if not exists (select 1 from public.coordinators c where c.code = new.referred_by and c.status = 'approved')
         and not exists (select 1 from public.affiliates a where a.code = new.referred_by and a.status = 'active') then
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

-- If a buyer pays without typing a code, credit whoever brought that company to MatchMarket
create or replace function public.vip_sale_ref() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if nullif(trim(new.ref_code),'') is null and new.buyer_email is not null then
    select c.referred_by into new.ref_code from companies c join auth.users u on u.id=c.owner
      where lower(u.email)=lower(trim(new.buyer_email)) and c.referred_by is not null order by c.created_at limit 1;
  end if;
  return new;
end $$;
revoke all on function public.vip_sale_ref() from public, anon, authenticated;
drop trigger if exists vip_sale_ref on public.vip_sales;
create trigger vip_sale_ref before insert on public.vip_sales for each row execute function public.vip_sale_ref();

revoke all on function public.team_dashboard(text) from public, anon;
revoke all on function public.team_add_member(text,text,text,text,text,text) from public, anon;
revoke all on function public.team_set_status(text,text,text) from public, anon;
revoke all on function public.team_mark_paid(text,numeric,text,text) from public, anon;
revoke all on function public.my_affiliate_businesses() from public, anon;
grant execute on function public.team_dashboard(text), public.team_add_member(text,text,text,text,text,text), public.team_set_status(text,text,text), public.team_mark_paid(text,numeric,text,text), public.my_affiliate_businesses() to authenticated;
