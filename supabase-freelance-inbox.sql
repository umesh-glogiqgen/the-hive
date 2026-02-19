-- ============================================================
-- FreelanceInbox — Supabase Setup (STANDALONE — not The Hive)
-- ============================================================
-- Run this separately in your Supabase SQL Editor:
-- https://supabase.com/dashboard → SQL Editor → New Query → Paste → Run
--
-- This is a separate tool from The Hive.
-- It aggregates freelance jobs from 5 platforms via n8n workflow.

create table if not exists freelance_jobs (
  id text primary key,                    -- platform-prefixed: fl_*, gu_*, pph_*, ro_*, an_*
  platform text not null,                -- 'Freelancer.com' | 'Guru.com' | 'PeoplePerHour' | 'RemoteOK' | 'Arbeitnow'
  title text not null,
  description text default '',
  url text not null,
  budget text default '',
  score int not null default 5,           -- AI relevance score 1-10 (from Groq via n8n)
  score_reason text default '',           -- AI explanation of score
  posted_at timestamptz not null default now(),
  saved boolean not null default false,   -- bookmarked by user on /inbox
  applied boolean not null default false, -- marked as applied by user
  created_at timestamptz not null default now()
);

create index if not exists freelance_jobs_score_idx    on freelance_jobs(score desc);
create index if not exists freelance_jobs_platform_idx on freelance_jobs(platform);
create index if not exists freelance_jobs_posted_at_idx on freelance_jobs(posted_at desc);
create index if not exists freelance_jobs_saved_idx    on freelance_jobs(saved) where saved = true;

-- Enable Realtime so /inbox updates live when n8n posts new jobs
do $$ begin
  alter publication supabase_realtime add table freelance_jobs;
exception when duplicate_object then null;
end $$;
