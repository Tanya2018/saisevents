-- Step 12: automatic MatchMarket invitations to Lead Hunter buyers.
-- Adds tracking columns to leads. Safe to run more than once.
alter table leads add column if not exists invite_sent_at timestamptz;
alter table leads add column if not exists reminder_sent_at timestamptz;
alter table leads add column if not exists unsubscribed_at timestamptz;
alter table leads add column if not exists unsub_token uuid default gen_random_uuid();
update leads set unsub_token = gen_random_uuid() where unsub_token is null;
create unique index if not exists leads_unsub_token_idx on leads (unsub_token);

-- The 11 buyers Kate invited by hand on 1 Dec 2026 count as invited, so they only get the reminder.
update leads set invite_sent_at = '2026-12-01T01:00:00Z'
where invite_sent_at is null and lower(email) in (
  'john@jamboplastics.com','gm@rohapack.com','info@kibokoplastics.com','info@zenitheth.com',
  'matthew@recycler.co.tz','info@cobaimpact.com','sales@creativepackagingtz.com',
  'admin@blowplastuganda.com','contact@mrgreentrading.com','agruni@yahoo.fr','info@souk-ig.com');
