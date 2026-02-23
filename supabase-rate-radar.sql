-- ============================================================
-- Rate Radar — Supabase Setup (STANDALONE — not The Hive)
-- ============================================================
-- Run this separately in your Supabase SQL Editor.
-- Rate Radar tracks real market rates extracted from job postings.
-- Builds a compounding intelligence database over time.

-- Core rate observations (one row per job posting that mentions a rate)
create table if not exists rate_observations (
  id uuid primary key default gen_random_uuid(),
  skill text not null,            -- 'React', 'Python', 'Video Editing', etc.
  platform text not null,         -- 'RemoteOK' | 'Freelancer.com' | 'Guru.com' | etc.
  rate_min numeric,               -- extracted min rate (USD)
  rate_max numeric,               -- extracted max rate (USD)
  rate_type text not null,        -- 'hourly' | 'fixed' | 'monthly'
  raw_budget text not null,       -- original budget string from job post
  job_title text not null,
  job_url text not null,
  job_id text not null,           -- dedup key per platform
  observed_at timestamptz not null default now()
);

create unique index if not exists rate_obs_job_id_idx on rate_observations(job_id);
create index if not exists rate_obs_skill_idx on rate_observations(skill);
create index if not exists rate_obs_platform_idx on rate_observations(platform);
create index if not exists rate_obs_observed_at_idx on rate_observations(observed_at desc);
create index if not exists rate_obs_rate_type_idx on rate_observations(rate_type);

-- Aggregated rate snapshots (materialized hourly by the engine)
-- Stores the computed median/p25/p75 per skill × platform × period
create table if not exists rate_snapshots (
  id uuid primary key default gen_random_uuid(),
  skill text not null,
  platform text not null,   -- 'all' for cross-platform aggregate
  rate_type text not null,  -- 'hourly' | 'fixed' | 'monthly'
  period text not null,     -- 'week' | 'month'
  p25 numeric not null,     -- 25th percentile (low end)
  median numeric not null,  -- 50th percentile
  p75 numeric not null,     -- 75th percentile (high end)
  sample_count int not null,
  computed_at timestamptz not null default now()
);

create index if not exists rate_snap_skill_idx    on rate_snapshots(skill);
create index if not exists rate_snap_platform_idx on rate_snapshots(platform);
create index if not exists rate_snap_computed_idx on rate_snapshots(computed_at desc);

-- Enable Realtime so /rates page updates live
do $$ begin
  alter publication supabase_realtime add table rate_observations;
exception when duplicate_object then null;
end $$;
