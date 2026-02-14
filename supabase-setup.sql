-- ============================================
-- The Hive — Supabase Database Setup
-- ============================================
-- Run this in your Supabase SQL Editor:
-- https://supabase.com/dashboard → your project → SQL Editor → New Query → Paste this → Run

-- 1. Create agents table
create table if not exists agents (
  id text primary key,
  name text not null,
  role text not null,
  team text not null,
  description text not null default '',
  status text not null default 'idle',
  current_task_id text,
  tasks_completed int not null default 0,
  color text not null default '#ffffff',
  icon text not null default 'Hammer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Create tasks table
create table if not exists tasks (
  id uuid primary key default gen_random_uuid(),
  agent_id text references agents(id),
  title text not null,
  description text default '',
  status text not null default 'queued',
  priority int not null default 0,
  input jsonb default '{}',
  output jsonb default '{}',
  created_at timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz
);

-- 3. Create signals table
create table if not exists signals (
  id uuid primary key default gen_random_uuid(),
  agent_id text references agents(id),
  type text not null,
  message text not null,
  metadata jsonb default '{}',
  created_at timestamptz not null default now()
);

-- 4. Enable Realtime on all tables
alter publication supabase_realtime add table agents;
alter publication supabase_realtime add table tasks;
alter publication supabase_realtime add table signals;

-- 5. Helper function: increment tasks_completed
create or replace function increment_tasks_completed(agent_id_input text)
returns void as $$
begin
  update agents
  set tasks_completed = tasks_completed + 1,
      updated_at = now()
  where id = agent_id_input;
end;
$$ language plpgsql;

-- 6. Seed all 21 agents
insert into agents (id, name, role, team, description, status, tasks_completed, color, icon) values
  -- Content Team
  ('pixel', 'Pixel', 'Video Creator', 'content', 'Generates videos from text, edits clips, creates reels', 'idle', 18, '#ec4899', 'Video'),
  ('quill', 'Quill', 'Writer', 'content', 'Blog posts, articles, scripts, ad copy, documentation', 'idle', 24, '#3b82f6', 'Pen'),
  ('buzz', 'Buzz', 'Social Manager', 'content', 'Posts to Instagram, Twitter/X, LinkedIn, schedules content', 'idle', 31, '#f59e0b', 'Share2'),
  ('canvas', 'Canvas', 'Designer', 'content', 'Thumbnails, banners, graphics, design mockups', 'idle', 27, '#06b6d4', 'Palette'),
  ('radar', 'Radar', 'SEO Specialist', 'content', 'Keywords, meta tags, sitemaps, SEO audits, ranking', 'idle', 15, '#84cc16', 'Radar'),
  ('showcase', 'Showcase', 'Portfolio Manager', 'content', 'Manages portfolio page, adds projects, takes screenshots', 'idle', 12, '#f472b6', 'Layout'),
  -- Dev Team
  ('minion', 'Minion', 'Code Builder', 'dev', 'Writes code, builds features, implements designs', 'idle', 22, '#facc15', 'Hammer'),
  ('lint', 'Lint', 'Code Reviewer', 'dev', 'Reviews PRs, finds bugs, security checks', 'idle', 19, '#ef4444', 'ShieldCheck'),
  ('xalt', 'Xalt', 'Deployer', 'dev', 'Ships to production, CI/CD, DNS, infrastructure', 'idle', 21, '#f97316', 'Rocket'),
  ('probe', 'Probe', 'Tester', 'dev', 'Writes tests, finds edge cases, QA', 'idle', 14, '#8b5cf6', 'FlaskConical'),
  ('spark', 'Spark', 'Auto-Builder', 'dev', 'Finds real-world problems, builds solutions automatically', 'idle', 7, '#fbbf24', 'Zap'),
  ('flux', 'Flux', 'UI/UX Designer', 'dev', 'User experience flows, layout systems, component architecture, accessibility', 'idle', 0, '#06d6a0', 'Layers'),
  -- Research Team
  ('scout', 'Scout', 'Trend Scout', 'research', 'Trending topics, competitor monitoring, discovery', 'idle', 13, '#22c55e', 'Search'),
  ('sage', 'Sage', 'Strategy Analyst', 'research', 'Deep analysis, market research, strategy documents', 'idle', 25, '#a855f7', 'Brain'),
  ('nexus', 'Nexus', 'Data Collector', 'research', 'Scrapes data, builds datasets, creates visualizations', 'idle', 9, '#14b8a6', 'Database'),
  -- Business Team
  ('forge', 'Forge', 'Sales Agent', 'business', 'Proposals, outreach emails, pitch decks, client comms', 'idle', 11, '#f97316', 'Handshake'),
  ('ledger', 'Ledger', 'Finance Tracker', 'business', 'Revenue tracking, expense reports, margin analysis', 'idle', 8, '#10b981', 'Receipt'),
  ('hunter', 'Hunter', 'Job Hunter', 'business', 'Scans Upwork, Freelancer, LinkedIn for gigs, auto-applies', 'idle', 16, '#e879f9', 'Target'),
  -- Operations
  ('hivemind', 'Hive Mind', 'Orchestrator', 'ops', 'Routes tasks, manages priorities, coordinates teams', 'idle', 149, '#ffffff', 'Crown'),
  ('sentinel', 'Sentinel', 'System Monitor', 'ops', 'Health checks, error tracking, uptime, alerts', 'idle', 42, '#6366f1', 'Eye'),
  ('tempo', 'Tempo', 'Scheduler', 'ops', 'Content calendar, auto-posting schedule, triggers timed tasks', 'idle', 34, '#38bdf8', 'Clock')
on conflict (id) do nothing;
