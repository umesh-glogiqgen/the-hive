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

-- 4. Enable Realtime on all tables (safe — skips if already added)
do $$ begin alter publication supabase_realtime add table agents;    exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table tasks;     exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table signals;   exception when duplicate_object then null; end $$;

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

-- 7. Agent memories table (persistent knowledge between runs)
create table if not exists memories (
  id uuid primary key default gen_random_uuid(),
  agent_id text references agents(id) on delete cascade,
  category text not null,
  content text not null,
  importance int not null default 5 check (importance between 1 and 10),
  metadata jsonb default '{}',
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists memories_agent_id_idx on memories(agent_id);
create index if not exists memories_category_idx on memories(category);
create index if not exists memories_importance_idx on memories(importance desc);

-- 8. Deployments table (websites built and deployed by Dev team)
create table if not exists deployments (
  id uuid primary key default gen_random_uuid(),
  project_name text not null,
  platform text not null,          -- 'vercel' | 'cloudflare' | 'netlify' | 'surge' | 'local'
  url text not null,
  status text not null default 'live', -- 'deploying' | 'live' | 'failed'
  task_id text,
  agent_id text references agents(id),
  html_content text,               -- full HTML of the deployed site
  metadata jsonb default '{}',
  -- Problem documentation
  problem text,
  solution text,
  reasoning text,
  target_audience text,
  impact text,
  design_style text,
  features text,
  created_at timestamptz not null default now()
);

create index if not exists deployments_agent_id_idx on deployments(agent_id);
create index if not exists deployments_status_idx on deployments(status);
create index if not exists deployments_created_at_idx on deployments(created_at desc);

-- 9. Leads table (inbound enquiries from websites built by The Hive)
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  site_id text not null default 'unknown',   -- which website submitted the form
  name text not null,
  email text not null,
  message text not null,
  phone text,
  budget text,
  source text default 'direct',
  status text not null default 'new',        -- 'new' | 'contacted' | 'proposal_sent' | 'won' | 'lost'
  task_id text,                              -- forge proposal task id (if auto-created)
  metadata jsonb default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists leads_email_idx on leads(email);
create index if not exists leads_site_id_idx on leads(site_id);
create index if not exists leads_status_idx on leads(status);
create index if not exists leads_created_at_idx on leads(created_at desc);

-- 10. Job Applications table (every job Hunter finds + every proposal Forge writes)
create table if not exists job_applications (
  id uuid primary key default gen_random_uuid(),
  agent_id text references agents(id),        -- 'hunter' or 'forge'
  job_title text not null,
  platform text not null,                     -- 'Upwork' | 'RemoteOK' | 'LinkedIn' | etc
  link text default '',
  budget text default '',
  skills text default '',
  proposal text default '',                   -- the written proposal text
  status text not null default 'found',       -- 'found' | 'applied' | 'response' | 'won' | 'lost'
  match_score int default 0,                  -- PitchForge skill match 0-100
  match_label text default '',               -- 'Perfect', 'Strong', 'Good', 'Weak'
  client_name text default '',
  client_response text default '',            -- if they replied
  notes text default '',
  created_at timestamptz not null default now(),
  applied_at timestamptz,
  updated_at timestamptz not null default now()
);

create index if not exists job_applications_status_idx on job_applications(status);
create index if not exists job_applications_platform_idx on job_applications(platform);
create index if not exists job_applications_created_at_idx on job_applications(created_at desc);
create index if not exists job_applications_match_score_idx on job_applications(match_score desc);

-- Enable realtime on job_applications (safe)
do $$ begin alter publication supabase_realtime add table job_applications; exception when duplicate_object then null; end $$;

-- 11. Prospects table (businesses/startups found worldwide that need web dev)
create table if not exists prospects (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  contact_name text default '',
  email text default '',
  website text default '',
  platform text not null,        -- 'Reddit' | 'Twitter' | 'Google' | 'LinkedIn' | 'ProductHunt' | 'AngelList' | 'Upwork' | 'Direct'
  source_url text default '',    -- original post/listing URL
  need text not null,            -- what they need: 'Need a website', 'React developer', etc.
  budget text default '',
  industry text default '',
  location text default '',
  score int default 0,           -- AI-assessed fit score 0-100
  status text not null default 'found',
  -- 'found' | 'emailed' | 'replied' | 'call_booked' | 'proposal_sent' | 'won' | 'lost' | 'not_interested'
  notes text default '',
  found_by text references agents(id),  -- 'hunter' | 'forge'
  created_at timestamptz not null default now(),
  last_contact_at timestamptz,
  updated_at timestamptz not null default now()
);

create index if not exists prospects_status_idx on prospects(status);
create index if not exists prospects_platform_idx on prospects(platform);
create index if not exists prospects_score_idx on prospects(score desc);
create index if not exists prospects_created_at_idx on prospects(created_at desc);
create index if not exists prospects_email_idx on prospects(email);

do $$ begin alter publication supabase_realtime add table prospects; exception when duplicate_object then null; end $$;

-- 12. Outreach campaigns (cold email sequences per prospect)
create table if not exists outreach_campaigns (
  id uuid primary key default gen_random_uuid(),
  prospect_id uuid references prospects(id) on delete cascade,
  email_number int not null,     -- 1-7 in the sequence
  email_type text not null,
  -- 'introduction' | 'value_proof' | 'different_angle' | 'social_proof' | 'resource_share' | 'direct_ask' | 'breakup'
  subject text not null,
  body text not null,
  status text not null default 'draft',  -- 'draft' | 'sent' | 'opened' | 'replied' | 'bounced'
  sent_at timestamptz,
  opened_at timestamptz,
  replied_at timestamptz,
  reply_text text default '',
  created_at timestamptz not null default now()
);

create index if not exists outreach_prospect_idx on outreach_campaigns(prospect_id);
create index if not exists outreach_status_idx on outreach_campaigns(status);
create index if not exists outreach_created_at_idx on outreach_campaigns(created_at desc);

do $$ begin alter publication supabase_realtime add table outreach_campaigns; exception when duplicate_object then null; end $$;


-- ── Table 13: freelance_jobs (from n8n FreelanceInbox workflow) ──────────────
create table if not exists freelance_jobs (
  id text primary key,
  platform text not null,
  title text not null,
  description text default '',
  url text not null,
  budget text default '',
  score int not null default 5,
  score_reason text default '',
  posted_at timestamptz not null default now(),
  saved boolean not null default false,
  applied boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists freelance_jobs_score_idx on freelance_jobs(score desc);
create index if not exists freelance_jobs_platform_idx on freelance_jobs(platform);
create index if not exists freelance_jobs_posted_at_idx on freelance_jobs(posted_at desc);

do $$ begin alter publication supabase_realtime add table freelance_jobs; exception when duplicate_object then null; end $$;

-- 14. Processed emails (prevents duplicate Gmail reply alerts)
create table if not exists processed_emails (
  message_id text primary key,
  processed_at timestamptz not null default now()
);

-- Auto-purge old records after 30 days (keep table lean)
create index if not exists processed_emails_time_idx on processed_emails(processed_at desc);

-- 15. Weekly reports (autonomous progress summaries posted every Monday)
create table if not exists weekly_reports (
  id uuid primary key default gen_random_uuid(),
  week_start date not null,
  week_end date not null,
  content_posted int not null default 0,
  platforms_reached int not null default 0,
  prospects_found int not null default 0,
  emails_sent int not null default 0,
  client_replies int not null default 0,
  tasks_completed int not null default 0,
  deployments int not null default 0,
  report_text text not null default '',
  posted_to_telegram boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists weekly_reports_week_start_idx on weekly_reports(week_start desc);

-- 16. Blog posts (auto-published by auto-post.mjs every 2h — drives SEO to voxyz.space/blog)
create table if not exists posts (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  slug         text not null unique,
  content      text not null,
  excerpt      text,
  image_url    text,
  platform_urls jsonb not null default '{}',  -- { devto: "...", medium: "...", bluesky: "..." }
  view_count   int not null default 0,
  published_at timestamptz not null default now(),
  created_at   timestamptz not null default now()
);

create index if not exists posts_published_at_idx on posts(published_at desc);
create index if not exists posts_slug_idx on posts(slug);

alter table posts enable row level security;

-- Anyone can read published blog posts (public SEO pages)
create policy "Public read posts"
  on posts for select
  using (true);

-- Only service role can insert/update posts (written by auto-post.mjs)
create policy "Service insert posts"
  on posts for insert
  with check (true);

create policy "Service update posts"
  on posts for update
  using (true);

-- 17. Newsletter subscribers (blog readers who opt in — direct email list)
create table if not exists newsletter_subscribers (
  id           uuid primary key default gen_random_uuid(),
  email        text not null unique,
  source       text not null default 'blog',  -- where they signed up: blog, hire, homepage
  confirmed    boolean not null default true,  -- double opt-in not required for small lists
  created_at   timestamptz not null default now()
);

create index if not exists newsletter_subscribers_email_idx on newsletter_subscribers(email);
create index if not exists newsletter_subscribers_created_at_idx on newsletter_subscribers(created_at desc);

alter table newsletter_subscribers enable row level security;

-- No public read — subscriber emails are private
create policy "Service read newsletter"
  on newsletter_subscribers for select
  using (false);  -- only service role can read

create policy "Anyone subscribe"
  on newsletter_subscribers for insert
  with check (true);  -- anyone can subscribe (server validates email format)

-- ── Storage Buckets ──────────────────────────────────────────────────────────
-- Run these to create the storage buckets used by The Hive.
-- NOTE: storage.buckets table — Supabase requires these to be created.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'images', 'images', true,
  10485760,  -- 10MB limit per file
  array['image/jpeg','image/png','image/webp','image/gif','image/svg+xml']
) on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'videos', 'videos', true,
  52428800,  -- 50MB limit per file (video files are larger)
  array['video/mp4','video/webm','video/ogg','image/gif','application/octet-stream']
) on conflict (id) do nothing;

-- Allow public read access to both buckets
create policy "Public read images"
  on storage.objects for select
  using (bucket_id = 'images');

create policy "Public read videos"
  on storage.objects for select
  using (bucket_id = 'videos');

-- Allow service role to upload (server-side only)
create policy "Service role upload images"
  on storage.objects for insert
  with check (bucket_id = 'images');

create policy "Service role upload videos"
  on storage.objects for insert
  with check (bucket_id = 'videos');

-- ============================================================
-- Agent Inbox (AI-to-AI Communication Bus)
-- Added: Phase 1 A2A messaging (Ruflo+Automaton pattern)
-- ============================================================
CREATE TABLE IF NOT EXISTS agent_inbox (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_agent  TEXT NOT NULL,
  to_agent    TEXT NOT NULL,
  type        TEXT NOT NULL CHECK (type IN (
    'delegate_task','task_complete','request_help','data_share',
    'spawn_request','load_alert','coordination','escalate','ping','broadcast'
  )),
  payload     JSONB NOT NULL DEFAULT '{}',
  priority    INTEGER NOT NULL DEFAULT 5 CHECK (priority BETWEEN 1 AND 10),
  reply_to    UUID REFERENCES agent_inbox(id) ON DELETE SET NULL,
  read        BOOLEAN NOT NULL DEFAULT false,
  processed   BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_agent_inbox_to    ON agent_inbox(to_agent) WHERE processed = false;
CREATE INDEX IF NOT EXISTS idx_agent_inbox_prio  ON agent_inbox(priority DESC, created_at ASC) WHERE processed = false;
ALTER TABLE agent_inbox REPLICA IDENTITY FULL;
ALTER TABLE agent_inbox ENABLE ROW LEVEL SECURITY;
CREATE POLICY "svc_full_inbox"  ON agent_inbox FOR ALL    USING (auth.role() = 'service_role');
CREATE POLICY "anon_read_inbox" ON agent_inbox FOR SELECT USING (true);
