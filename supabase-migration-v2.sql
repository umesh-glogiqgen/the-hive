-- ============================================
-- The Hive — V2 Migration: Memory + Feedback + Deployments + Revenue
-- ============================================
-- Run this in your Supabase SQL Editor AFTER the initial setup
-- https://supabase.com/dashboard → SQL Editor → New Query → Paste → Run

-- 1. Agent Memories — persistent knowledge between runs
create table if not exists memories (
  id uuid primary key default gen_random_uuid(),
  agent_id text references agents(id),
  category text not null,
  content text not null,
  importance int not null default 5 check (importance >= 1 and importance <= 10),
  metadata jsonb default '{}',
  created_at timestamptz not null default now(),
  expires_at timestamptz
);

create index if not exists idx_memories_agent on memories(agent_id);
create index if not exists idx_memories_category on memories(category);
create index if not exists idx_memories_importance on memories(importance desc);

-- 2. Feedback — tracks content performance metrics
create table if not exists feedback (
  id uuid primary key default gen_random_uuid(),
  task_id uuid references tasks(id),
  agent_id text references agents(id),
  content_type text not null,
  platform text not null,
  metrics jsonb default '{}',
  score int not null default 0 check (score >= 0 and score <= 100),
  created_at timestamptz not null default now()
);

create index if not exists idx_feedback_agent on feedback(agent_id);
create index if not exists idx_feedback_score on feedback(score desc);
create index if not exists idx_feedback_platform on feedback(platform);

-- 3. Deployments — websites deployed by the Dev team
create table if not exists deployments (
  id uuid primary key default gen_random_uuid(),
  project_name text not null,
  platform text not null,
  url text not null,
  status text not null default 'deploying',
  task_id uuid references tasks(id),
  agent_id text references agents(id),
  html_content text,
  metadata jsonb default '{}',
  created_at timestamptz not null default now()
);

create index if not exists idx_deployments_status on deployments(status);

-- 4. Revenue — income and expense tracking
create table if not exists revenue (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('income', 'expense')),
  category text not null,
  amount numeric(12, 2) not null default 0,
  currency text not null default 'USD',
  description text not null default '',
  agent_id text references agents(id),
  source text not null default 'manual',
  metadata jsonb default '{}',
  created_at timestamptz not null default now()
);

create index if not exists idx_revenue_type on revenue(type);
create index if not exists idx_revenue_agent on revenue(agent_id);
create index if not exists idx_revenue_created on revenue(created_at desc);

-- 5. Enable Realtime on new tables
alter publication supabase_realtime add table memories;
alter publication supabase_realtime add table feedback;
alter publication supabase_realtime add table deployments;
alter publication supabase_realtime add table revenue;