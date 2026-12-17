create table if not exists leads (
  id uuid primary key,
  report_id uuid not null references reports(id),
  email text not null check(length(email)<=254),
  company text not null default '' check(length(company)<=120),
  role text not null default '' check(length(role)<=80),
  spend_band text not null default '' check(spend_band in ('','under-100','100-1000','1000-10000','over-10000')),
  price_alerts boolean not null default false,
  request_call boolean not null default false,
  consent_at timestamptz not null,
  email_status text not null check(email_status in ('pending','accepted','failed','unavailable')),
  created_at timestamptz not null default now(),
  unique(report_id,email)
);
create table if not exists lead_rate_limits (
  subject text not null,
  window_name text not null check(window_name in ('hour','day','month')),
  window_start timestamp without time zone not null,
  requests integer not null check(requests>0),
  primary key(subject,window_name,window_start)
);
alter table leads enable row level security;
alter table lead_rate_limits enable row level security;
revoke all on leads,lead_rate_limits from public,anon,authenticated;
-- Server-only tables. No public policies and no contact details in report snapshots.
