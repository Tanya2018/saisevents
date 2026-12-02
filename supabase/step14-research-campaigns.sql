-- Step 14 (Dec 2026): a "research" campaign status.
-- Research campaigns are hunted for prospects, but get no automatic MatchMarket invites
-- and no intent searches (see mm-invite.js and intent-hunter.js). Safe to run more than once.
alter table public.campaigns drop constraint if exists campaigns_status_check;
alter table public.campaigns add constraint campaigns_status_check
  check (status = any (array['research','planning','recruiting','closed','done']));
