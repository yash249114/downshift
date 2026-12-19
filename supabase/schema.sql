create table reports (
  id text primary key,                 -- 10-char nanoid
  created_at timestamptz not null default now(),
  workload jsonb not null,             -- lines only; no email, no company
  result jsonb not null,               -- engine output at save time
  current_monthly numeric(14,2) not null,
  optimized_monthly numeric(14,2) not null,
  annual_savings numeric(14,2) not null,
  verdict text not null check (verdict in ('low','medium','high')),
  pricing_checked date not null
);
create index reports_created_at on reports (created_at desc);

create table leads (
  id uuid primary key default gen_random_uuid(),
  report_id text not null references reports(id) on delete cascade,
  email text not null,
  company text, role text,
  spend_band text check (spend_band in ('<1k','1-10k','10-50k','50k+')),
  intent text not null check (intent in ('save','call','price_alert')),
  consent boolean not null,
  created_at timestamptz not null default now(),
  unique (report_id, email, intent)
);
create index leads_email on leads (lower(email));

create table rate_limits (
  key text not null, window_start timestamptz not null, count int not null default 0,
  primary key (key, window_start)
);

create table llm_spend (day date primary key, reserved_usd numeric(10,4) not null default 0);

alter table reports enable row level security;
alter table leads enable row level security;
alter table rate_limits enable row level security;
alter table llm_spend enable row level security;
-- no policies: only the service role (server) can read or write.

create or replace function hit_rate_limit(p_key text, p_window_seconds int, p_max int)
returns boolean language plpgsql as $$
declare w timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
        c int;
begin
  insert into rate_limits(key, window_start, count) values (p_key, w, 1)
  on conflict (key, window_start) do update set count = rate_limits.count + 1
  returning count into c;
  return c <= p_max;
end $$;

create or replace function reserve_llm_spend(p_amount numeric, p_cap numeric)
returns boolean language plpgsql as $$
declare total numeric;
begin
  insert into llm_spend(day, reserved_usd) values (current_date, p_amount)
  on conflict (day) do update set reserved_usd = llm_spend.reserved_usd + p_amount
  where llm_spend.reserved_usd + p_amount <= p_cap
  returning reserved_usd into total;
  return total is not null and total <= p_cap;
end $$;
