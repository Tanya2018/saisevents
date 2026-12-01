-- Step 13: buying signals. The intent hunter looks for public posts, buying requests
-- and tenders where a company says it wants to buy what our expos sell.
-- Safe to run more than once.
alter table lead_hunts add column if not exists intent_last_run_at timestamptz;
alter table lead_hunts add column if not exists intent_found integer not null default 0;
alter table leads add column if not exists buying_signal text;
alter table leads add column if not exists signal_url text;
alter table leads add column if not exists signal_date date;
