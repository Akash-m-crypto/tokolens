-- Run once in the database SQL editor before setting DATABASE_URL.
create table if not exists reports (
  id uuid primary key,
  snapshot jsonb not null,
  created_at timestamptz not null default now()
);
alter table reports enable row level security;
-- No anonymous table policies: reports are fetched only by the server.

-- Day 2: shared, atomic intake protections. Use the server database role only.
create table if not exists intake_daily_budget (
  day date primary key,
  reserved_micro_usd bigint not null check (reserved_micro_usd between 0 and 5000000)
);
create table if not exists intake_rate_limits (
  subject text not null,
  window_name text not null check (window_name in ('minute','day')),
  window_start timestamp without time zone not null,
  requests integer not null check (requests > 0),
  primary key(subject,window_name,window_start)
);
alter table intake_daily_budget enable row level security;
alter table intake_rate_limits enable row level security;
revoke all on intake_daily_budget, intake_rate_limits from public;
-- No anon/authenticated policies. Apply periodic retention to old rate buckets
-- after operational verification; do not delete the current day's budget.
