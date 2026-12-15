-- Run once in the database SQL editor before setting DATABASE_URL.
create table if not exists reports (
  id uuid primary key,
  snapshot jsonb not null,
  created_at timestamptz not null default now()
);
alter table reports enable row level security;
-- No anonymous table policies: reports are fetched only by the server.
