-- ============================================================
-- THE HIVE — MASTER MIGRATION (Run this ONCE in Supabase SQL Editor)
-- Covers ALL tables needed for all 40 agents and 8 teams
-- Run at: https://supabase.com/dashboard/project/oyvcvqijzsmqbsjgoiza/editor
-- ============================================================

-- ── STEP 0: Extensions ─────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";    -- for fuzzy text search

-- ============================================================
-- TABLE 1: AGENTS (core)
-- ============================================================
CREATE TABLE IF NOT EXISTS agents (
  id              TEXT PRIMARY KEY,
  name            TEXT NOT NULL,
  role            TEXT NOT NULL,
  team            TEXT NOT NULL,
  status          TEXT NOT NULL DEFAULT 'idle'
    CHECK (status IN ('idle','working','thinking','paused','error')),
  current_task_id UUID,
  tasks_completed INTEGER NOT NULL DEFAULT 0,
  color           TEXT NOT NULL DEFAULT '#6366f1',
  icon            TEXT NOT NULL DEFAULT '🤖',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add missing columns to existing agents table
ALTER TABLE agents ADD COLUMN IF NOT EXISTS color           TEXT DEFAULT '#6366f1';
ALTER TABLE agents ADD COLUMN IF NOT EXISTS icon            TEXT DEFAULT '🤖';
ALTER TABLE agents ADD COLUMN IF NOT EXISTS current_task_id UUID;
ALTER TABLE agents ADD COLUMN IF NOT EXISTS updated_at      TIMESTAMPTZ DEFAULT now();

ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read agents" ON agents;
CREATE POLICY "Public read agents" ON agents FOR SELECT USING (true);
DROP POLICY IF EXISTS "Service write agents" ON agents;
CREATE POLICY "Service write agents" ON agents FOR ALL USING (true);

-- ============================================================
-- TABLE 2: TASKS
-- ============================================================
CREATE TABLE IF NOT EXISTS tasks (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_id    TEXT REFERENCES agents(id),
  title       TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  status      TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','running','completed','failed','cancelled')),
  priority    INTEGER NOT NULL DEFAULT 5,
  input       JSONB,
  output      JSONB,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add missing columns to existing tasks table
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS input       JSONB;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS output      JSONB;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS priority    INTEGER DEFAULT 5;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS updated_at  TIMESTAMPTZ DEFAULT now();

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read tasks" ON tasks;
CREATE POLICY "Public read tasks" ON tasks FOR SELECT USING (true);
DROP POLICY IF EXISTS "Service write tasks" ON tasks;
CREATE POLICY "Service write tasks" ON tasks FOR ALL USING (true);

CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_agent_id ON tasks(agent_id);
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at DESC);

-- ============================================================
-- TABLE 3: SIGNALS (activity stream)
-- ============================================================
CREATE TABLE IF NOT EXISTS signals (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_id   TEXT NOT NULL,
  type       TEXT NOT NULL DEFAULT 'info',
  message    TEXT NOT NULL,
  metadata   JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add missing columns to existing signals table
ALTER TABLE signals ADD COLUMN IF NOT EXISTS metadata JSONB;

ALTER TABLE signals ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read signals" ON signals;
CREATE POLICY "Public read signals" ON signals FOR SELECT USING (true);
DROP POLICY IF EXISTS "Service write signals" ON signals;
CREATE POLICY "Service write signals" ON signals FOR ALL USING (true);

CREATE INDEX IF NOT EXISTS idx_signals_agent_id ON signals(agent_id);
CREATE INDEX IF NOT EXISTS idx_signals_created_at ON signals(created_at DESC);

-- ============================================================
-- TABLE 4: PROSPECTS (client pipeline)
-- ============================================================
CREATE TABLE IF NOT EXISTS prospects (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name    TEXT NOT NULL,
  contact_name    TEXT,
  email           TEXT,
  website         TEXT,
  platform        TEXT,
  source_url      TEXT,
  need            TEXT,
  budget          TEXT,
  industry        TEXT,
  location        TEXT,
  score           INTEGER DEFAULT 0,
  status          TEXT NOT NULL DEFAULT 'found'
    CHECK (status IN ('found','emailed','replied','call_booked','proposal_sent','won','lost','unsubscribed')),
  last_contact_at TIMESTAMPTZ,
  found_by        TEXT DEFAULT 'hunter',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(company_name, email)
);

-- Add missing columns to existing prospects table
ALTER TABLE prospects ADD COLUMN IF NOT EXISTS contact_name    TEXT;
ALTER TABLE prospects ADD COLUMN IF NOT EXISTS website         TEXT;
ALTER TABLE prospects ADD COLUMN IF NOT EXISTS platform        TEXT;
ALTER TABLE prospects ADD COLUMN IF NOT EXISTS source_url      TEXT;
ALTER TABLE prospects ADD COLUMN IF NOT EXISTS need            TEXT;
ALTER TABLE prospects ADD COLUMN IF NOT EXISTS budget          TEXT;
ALTER TABLE prospects ADD COLUMN IF NOT EXISTS industry        TEXT;
ALTER TABLE prospects ADD COLUMN IF NOT EXISTS location        TEXT;
ALTER TABLE prospects ADD COLUMN IF NOT EXISTS score           INTEGER DEFAULT 0;
ALTER TABLE prospects ADD COLUMN IF NOT EXISTS last_contact_at TIMESTAMPTZ;
ALTER TABLE prospects ADD COLUMN IF NOT EXISTS found_by        TEXT DEFAULT 'hunter';
ALTER TABLE prospects ADD COLUMN IF NOT EXISTS updated_at      TIMESTAMPTZ DEFAULT now();

ALTER TABLE prospects ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service all prospects" ON prospects;
CREATE POLICY "Service all prospects" ON prospects FOR ALL USING (true);

CREATE INDEX IF NOT EXISTS idx_prospects_status ON prospects(status);
CREATE INDEX IF NOT EXISTS idx_prospects_score ON prospects(score DESC);
CREATE INDEX IF NOT EXISTS idx_prospects_email ON prospects(email);

-- ============================================================
-- TABLE 5: POSTS (blog + content)
-- ============================================================
CREATE TABLE IF NOT EXISTS posts (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  slug        TEXT UNIQUE NOT NULL,
  content     TEXT NOT NULL,
  excerpt     TEXT,
  author      TEXT DEFAULT 'The Hive',
  agent_id    TEXT,
  image_url   TEXT,
  video_url   TEXT,
  published   BOOLEAN DEFAULT false,
  views       INTEGER DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add missing columns to existing posts table (safe — no-op if already exists)
ALTER TABLE posts ADD COLUMN IF NOT EXISTS tags       TEXT[];
ALTER TABLE posts ADD COLUMN IF NOT EXISTS excerpt    TEXT;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS agent_id   TEXT;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS image_url  TEXT;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS video_url  TEXT;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS published  BOOLEAN DEFAULT false;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS views      INTEGER DEFAULT 0;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read posts" ON posts;
CREATE POLICY "Public read posts" ON posts FOR SELECT USING (true);
DROP POLICY IF EXISTS "Service write posts" ON posts;
CREATE POLICY "Service write posts" ON posts FOR ALL USING (true);

CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts(slug);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_tags ON posts USING GIN(tags);

-- ============================================================
-- TABLE 6: NEWSLETTER SUBSCRIBERS
-- ============================================================
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email        TEXT UNIQUE NOT NULL,
  name         TEXT,
  source       TEXT DEFAULT 'website',
  confirmed    BOOLEAN DEFAULT false,
  unsubscribed BOOLEAN DEFAULT false,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add missing columns to existing newsletter_subscribers table
ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS name         TEXT;
ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS source       TEXT DEFAULT 'website';
ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS confirmed    BOOLEAN DEFAULT false;
ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS unsubscribed BOOLEAN DEFAULT false;
ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS created_at   TIMESTAMPTZ DEFAULT now();

ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service all subscribers" ON newsletter_subscribers;
CREATE POLICY "Service all subscribers" ON newsletter_subscribers FOR ALL USING (true);

-- ============================================================
-- TABLE 7: EMAIL OUTREACH LOG
-- ============================================================
CREATE TABLE IF NOT EXISTS email_outreach (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  prospect_id UUID REFERENCES prospects(id),
  to_email    TEXT NOT NULL,
  subject     TEXT NOT NULL,
  body        TEXT,
  status      TEXT DEFAULT 'sent'
    CHECK (status IN ('sent','delivered','opened','replied','bounced','failed')),
  resend_id   TEXT,
  sent_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  replied_at  TIMESTAMPTZ,
  opened_at   TIMESTAMPTZ
);

-- Add missing columns to existing email_outreach table
ALTER TABLE email_outreach ADD COLUMN IF NOT EXISTS body        TEXT;
ALTER TABLE email_outreach ADD COLUMN IF NOT EXISTS status      TEXT DEFAULT 'sent';
ALTER TABLE email_outreach ADD COLUMN IF NOT EXISTS resend_id   TEXT;
ALTER TABLE email_outreach ADD COLUMN IF NOT EXISTS replied_at  TIMESTAMPTZ;
ALTER TABLE email_outreach ADD COLUMN IF NOT EXISTS opened_at   TIMESTAMPTZ;
ALTER TABLE email_outreach ADD COLUMN IF NOT EXISTS sent_at     TIMESTAMPTZ DEFAULT now();

ALTER TABLE email_outreach ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service all outreach" ON email_outreach;
CREATE POLICY "Service all outreach" ON email_outreach FOR ALL USING (true);

CREATE INDEX IF NOT EXISTS idx_outreach_prospect_id ON email_outreach(prospect_id);
CREATE INDEX IF NOT EXISTS idx_outreach_status ON email_outreach(status);

-- ============================================================
-- TABLE 8: INTEL REPORTS (intelligence team)
-- ============================================================
CREATE TABLE IF NOT EXISTS intel_reports (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type        TEXT NOT NULL DEFAULT 'daily'
    CHECK (type IN ('daily','weekly','competitor','threat','forecast')),
  title       TEXT NOT NULL,
  content     TEXT NOT NULL,
  metadata    JSONB,
  agent_id    TEXT DEFAULT 'herald',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add missing columns to existing intel_reports table
ALTER TABLE intel_reports ADD COLUMN IF NOT EXISTS metadata   JSONB;
ALTER TABLE intel_reports ADD COLUMN IF NOT EXISTS agent_id   TEXT DEFAULT 'herald';
ALTER TABLE intel_reports ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

ALTER TABLE intel_reports ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service all intel" ON intel_reports;
CREATE POLICY "Service all intel" ON intel_reports FOR ALL USING (true);

CREATE INDEX IF NOT EXISTS idx_intel_type ON intel_reports(type);
CREATE INDEX IF NOT EXISTS idx_intel_created_at ON intel_reports(created_at DESC);

-- ============================================================
-- TABLE 9: REVENUE TRACKING
-- ============================================================
CREATE TABLE IF NOT EXISTS revenue (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  amount      NUMERIC NOT NULL,
  currency    TEXT DEFAULT 'USD',
  type        TEXT NOT NULL DEFAULT 'freelance'
    CHECK (type IN ('freelance','retainer','product','affiliate','ads','other')),
  client      TEXT,
  description TEXT,
  status      TEXT DEFAULT 'confirmed'
    CHECK (status IN ('projected','confirmed','received')),
  date        DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add missing columns to existing revenue table (safe — no-op if already exists)
ALTER TABLE revenue ADD COLUMN IF NOT EXISTS date        DATE DEFAULT CURRENT_DATE;
ALTER TABLE revenue ADD COLUMN IF NOT EXISTS client      TEXT;
ALTER TABLE revenue ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE revenue ADD COLUMN IF NOT EXISTS status      TEXT DEFAULT 'confirmed';
ALTER TABLE revenue ADD COLUMN IF NOT EXISTS currency    TEXT DEFAULT 'USD';

ALTER TABLE revenue ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service all revenue" ON revenue;
CREATE POLICY "Service all revenue" ON revenue FOR ALL USING (true);

CREATE INDEX IF NOT EXISTS idx_revenue_date ON revenue(date DESC);
CREATE INDEX IF NOT EXISTS idx_revenue_type ON revenue(type);

-- ============================================================
-- TABLE 10: DEPLOYMENTS (dev team projects)
-- ============================================================
CREATE TABLE IF NOT EXISTS deployments (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  url         TEXT,
  repo_url    TEXT,
  description TEXT,
  tech_stack  TEXT[],
  status      TEXT DEFAULT 'deployed'
    CHECK (status IN ('building','deployed','failed','archived')),
  agent_id    TEXT DEFAULT 'xalt',
  screenshot  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add missing columns to existing deployments table
ALTER TABLE deployments ADD COLUMN IF NOT EXISTS url         TEXT;
ALTER TABLE deployments ADD COLUMN IF NOT EXISTS repo_url    TEXT;
ALTER TABLE deployments ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE deployments ADD COLUMN IF NOT EXISTS tech_stack  TEXT[];
ALTER TABLE deployments ADD COLUMN IF NOT EXISTS status      TEXT DEFAULT 'deployed';
ALTER TABLE deployments ADD COLUMN IF NOT EXISTS agent_id    TEXT DEFAULT 'xalt';
ALTER TABLE deployments ADD COLUMN IF NOT EXISTS screenshot  TEXT;
ALTER TABLE deployments ADD COLUMN IF NOT EXISTS created_at  TIMESTAMPTZ DEFAULT now();

ALTER TABLE deployments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service all deployments" ON deployments;
CREATE POLICY "Service all deployments" ON deployments FOR ALL USING (true);

-- ============================================================
-- TABLE 11: RESEARCH REPORTS
-- ============================================================
CREATE TABLE IF NOT EXISTS research_reports (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  topic       TEXT NOT NULL,
  summary     TEXT NOT NULL,
  full_report TEXT,
  sources     JSONB,
  agent_id    TEXT DEFAULT 'sage',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add missing columns to existing research_reports table
ALTER TABLE research_reports ADD COLUMN IF NOT EXISTS full_report TEXT;
ALTER TABLE research_reports ADD COLUMN IF NOT EXISTS sources     JSONB;
ALTER TABLE research_reports ADD COLUMN IF NOT EXISTS agent_id    TEXT DEFAULT 'sage';
ALTER TABLE research_reports ADD COLUMN IF NOT EXISTS created_at  TIMESTAMPTZ DEFAULT now();

ALTER TABLE research_reports ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service all research" ON research_reports;
CREATE POLICY "Service all research" ON research_reports FOR ALL USING (true);

CREATE INDEX IF NOT EXISTS idx_research_created_at ON research_reports(created_at DESC);

-- ============================================================
-- TABLE 12: AGENT INBOX (A2A messaging)
-- ============================================================
CREATE TABLE IF NOT EXISTS agent_inbox (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  from_agent  TEXT NOT NULL,
  to_agent    TEXT NOT NULL,
  type        TEXT NOT NULL DEFAULT 'task'
    CHECK (type IN ('task','result','error','info','question','approval_request')),
  payload     JSONB NOT NULL DEFAULT '{}',
  read        BOOLEAN DEFAULT false,
  parent_id   UUID REFERENCES agent_inbox(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add missing columns to existing agent_inbox table
ALTER TABLE agent_inbox ADD COLUMN IF NOT EXISTS payload    JSONB DEFAULT '{}';
ALTER TABLE agent_inbox ADD COLUMN IF NOT EXISTS read       BOOLEAN DEFAULT false;
ALTER TABLE agent_inbox ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

ALTER TABLE agent_inbox ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service all inbox" ON agent_inbox;
CREATE POLICY "Service all inbox" ON agent_inbox FOR ALL USING (true);

CREATE INDEX IF NOT EXISTS idx_inbox_to_agent ON agent_inbox(to_agent);
CREATE INDEX IF NOT EXISTS idx_inbox_created_at ON agent_inbox(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inbox_read ON agent_inbox(read) WHERE read = false;

-- ============================================================
-- TABLE 13: SOVEREIGN AGENTS (Automaton fleet)
-- ============================================================
CREATE TABLE IF NOT EXISTS sovereign_agents (
  id              TEXT PRIMARY KEY,
  name            TEXT NOT NULL,
  role            TEXT NOT NULL,
  archetype       TEXT NOT NULL DEFAULT 'generalist',
  status          TEXT NOT NULL DEFAULT 'idle'
    CHECK (status IN ('idle','working','low_compute','critical','dead')),
  credits         NUMERIC NOT NULL DEFAULT 20,
  tasks_completed INTEGER NOT NULL DEFAULT 0,
  tasks_failed    INTEGER NOT NULL DEFAULT 0,
  children        TEXT[] DEFAULT '{}',
  parent_id       TEXT,
  metadata        JSONB DEFAULT '{}',
  spawned_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_tick_at    TIMESTAMPTZ,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE sovereign_agents ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service all sovereign" ON sovereign_agents;
CREATE POLICY "Service all sovereign" ON sovereign_agents FOR ALL USING (true);

CREATE TABLE IF NOT EXISTS sovereign_tasks (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_id     TEXT REFERENCES sovereign_agents(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  description  TEXT,
  platform     TEXT,
  budget       TEXT,
  status       TEXT NOT NULL DEFAULT 'assigned'
    CHECK (status IN ('assigned','working','completed','failed')),
  credits_cost NUMERIC DEFAULT 2,
  output       TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE sovereign_tasks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service all sovereign_tasks" ON sovereign_tasks;
CREATE POLICY "Service all sovereign_tasks" ON sovereign_tasks FOR ALL USING (true);

-- ============================================================
-- TABLE 14: STARTUP IDEAS (FOUNDERS team)
-- ============================================================
CREATE TABLE IF NOT EXISTS startup_ideas (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name                TEXT UNIQUE NOT NULL,
  market_gap          TEXT NOT NULL,
  target_audience     TEXT NOT NULL,
  solution            TEXT NOT NULL,
  revenue_model       TEXT NOT NULL,
  tech_stack          TEXT,
  competitors         TEXT[],
  success_probability INTEGER DEFAULT 50 CHECK (success_probability BETWEEN 0 AND 100),
  urgency             TEXT NOT NULL DEFAULT 'medium'
    CHECK (urgency IN ('critical','high','medium','low')),
  blueprint           TEXT,
  sources             JSONB,
  signals             JSONB,
  status              TEXT DEFAULT 'discovered'
    CHECK (status IN ('discovered','validated','building','launched','archived')),
  agent_id            TEXT DEFAULT 'nova',
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add missing columns to existing startup_ideas table
ALTER TABLE startup_ideas ADD COLUMN IF NOT EXISTS tech_stack             TEXT;
ALTER TABLE startup_ideas ADD COLUMN IF NOT EXISTS competitors            TEXT[];
ALTER TABLE startup_ideas ADD COLUMN IF NOT EXISTS success_probability    INTEGER DEFAULT 50;
ALTER TABLE startup_ideas ADD COLUMN IF NOT EXISTS urgency                TEXT DEFAULT 'medium';
ALTER TABLE startup_ideas ADD COLUMN IF NOT EXISTS blueprint              TEXT;
ALTER TABLE startup_ideas ADD COLUMN IF NOT EXISTS sources                JSONB;
ALTER TABLE startup_ideas ADD COLUMN IF NOT EXISTS signals                JSONB;
ALTER TABLE startup_ideas ADD COLUMN IF NOT EXISTS status                 TEXT DEFAULT 'discovered';
ALTER TABLE startup_ideas ADD COLUMN IF NOT EXISTS agent_id               TEXT DEFAULT 'nova';
ALTER TABLE startup_ideas ADD COLUMN IF NOT EXISTS created_at             TIMESTAMPTZ DEFAULT now();
ALTER TABLE startup_ideas ADD COLUMN IF NOT EXISTS updated_at             TIMESTAMPTZ DEFAULT now();
-- Founders cron extra columns
ALTER TABLE startup_ideas ADD COLUMN IF NOT EXISTS tagline                TEXT;
ALTER TABLE startup_ideas ADD COLUMN IF NOT EXISTS problem                TEXT;
ALTER TABLE startup_ideas ADD COLUMN IF NOT EXISTS target_users           TEXT;
ALTER TABLE startup_ideas ADD COLUMN IF NOT EXISTS monetization           TEXT;
ALTER TABLE startup_ideas ADD COLUMN IF NOT EXISTS replication_strategy   TEXT;
ALTER TABLE startup_ideas ADD COLUMN IF NOT EXISTS source_signals         JSONB;
ALTER TABLE startup_ideas ADD COLUMN IF NOT EXISTS discovered_at          TIMESTAMPTZ DEFAULT now();

ALTER TABLE startup_ideas ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service all startup_ideas" ON startup_ideas;
CREATE POLICY "Service all startup_ideas" ON startup_ideas FOR ALL USING (true);

CREATE INDEX IF NOT EXISTS idx_startup_urgency ON startup_ideas(urgency);
CREATE INDEX IF NOT EXISTS idx_startup_probability ON startup_ideas(success_probability DESC);
CREATE INDEX IF NOT EXISTS idx_startup_created ON startup_ideas(created_at DESC);

-- ============================================================
-- TABLE 15: SOCIAL POSTS LOG
-- ============================================================
CREATE TABLE IF NOT EXISTS social_posts (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  platform    TEXT NOT NULL,
  content     TEXT NOT NULL,
  image_url   TEXT,
  video_url   TEXT,
  post_url    TEXT,
  status      TEXT DEFAULT 'posted'
    CHECK (status IN ('posted','failed','draft','scheduled')),
  agent_id    TEXT DEFAULT 'buzz',
  likes       INTEGER DEFAULT 0,
  shares      INTEGER DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add missing columns to existing social_posts table
ALTER TABLE social_posts ADD COLUMN IF NOT EXISTS image_url  TEXT;
ALTER TABLE social_posts ADD COLUMN IF NOT EXISTS video_url  TEXT;
ALTER TABLE social_posts ADD COLUMN IF NOT EXISTS post_url   TEXT;
ALTER TABLE social_posts ADD COLUMN IF NOT EXISTS status     TEXT DEFAULT 'posted';
ALTER TABLE social_posts ADD COLUMN IF NOT EXISTS agent_id   TEXT DEFAULT 'buzz';
ALTER TABLE social_posts ADD COLUMN IF NOT EXISTS likes      INTEGER DEFAULT 0;
ALTER TABLE social_posts ADD COLUMN IF NOT EXISTS shares     INTEGER DEFAULT 0;
ALTER TABLE social_posts ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

ALTER TABLE social_posts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service all social" ON social_posts;
CREATE POLICY "Service all social" ON social_posts FOR ALL USING (true);

CREATE INDEX IF NOT EXISTS idx_social_platform ON social_posts(platform);
CREATE INDEX IF NOT EXISTS idx_social_created ON social_posts(created_at DESC);

-- ============================================================
-- TABLE 16: HIRE INQUIRIES
-- ============================================================
CREATE TABLE IF NOT EXISTS hire_inquiries (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  company     TEXT,
  message     TEXT NOT NULL,
  budget      TEXT,
  timeline    TEXT,
  status      TEXT DEFAULT 'new'
    CHECK (status IN ('new','contacted','proposal_sent','won','lost')),
  source      TEXT DEFAULT 'hire_page',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add missing columns to existing hire_inquiries table
ALTER TABLE hire_inquiries ADD COLUMN IF NOT EXISTS company    TEXT;
ALTER TABLE hire_inquiries ADD COLUMN IF NOT EXISTS budget     TEXT;
ALTER TABLE hire_inquiries ADD COLUMN IF NOT EXISTS timeline   TEXT;
ALTER TABLE hire_inquiries ADD COLUMN IF NOT EXISTS status     TEXT DEFAULT 'new';
ALTER TABLE hire_inquiries ADD COLUMN IF NOT EXISTS source     TEXT DEFAULT 'hire_page';
ALTER TABLE hire_inquiries ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

ALTER TABLE hire_inquiries ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service all hire" ON hire_inquiries;
CREATE POLICY "Service all hire" ON hire_inquiries FOR ALL USING (true);

-- ============================================================
-- TABLE 17: GROWTH INSIGHTS (growth team outputs)
-- ============================================================
CREATE TABLE IF NOT EXISTS growth_insights (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type         TEXT NOT NULL, -- 'seo', 'reel_script', 'linkedin', 'twitter_thread', 'engagement', 'keyword'
  content      TEXT NOT NULL,
  metadata     JSONB,
  agent_id     TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add missing columns to existing growth_insights table
ALTER TABLE growth_insights ADD COLUMN IF NOT EXISTS metadata   JSONB;
ALTER TABLE growth_insights ADD COLUMN IF NOT EXISTS agent_id   TEXT;
ALTER TABLE growth_insights ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

ALTER TABLE growth_insights ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service all growth" ON growth_insights;
CREATE POLICY "Service all growth" ON growth_insights FOR ALL USING (true);

CREATE INDEX IF NOT EXISTS idx_growth_type ON growth_insights(type);
CREATE INDEX IF NOT EXISTS idx_growth_created ON growth_insights(created_at DESC);

-- ============================================================
-- REALTIME: Enable on all key tables (safe — DROP+ADD to avoid duplicate errors)
-- ============================================================
DO $$
DECLARE
  t TEXT;
  pub TEXT := 'supabase_realtime';
  tables TEXT[] := ARRAY['agents','tasks','signals','agent_inbox','startup_ideas'];
BEGIN
  FOREACH t IN ARRAY tables LOOP
    BEGIN
      EXECUTE format('ALTER PUBLICATION %I ADD TABLE %I', pub, t);
    EXCEPTION WHEN duplicate_object THEN
      NULL; -- already in publication, skip
    END;
  END LOOP;
END
$$;

-- ============================================================
-- SEED: 40 AGENTS — all 8 teams
-- ============================================================
INSERT INTO agents (id, name, role, team, status, color, icon) VALUES
  -- Content Team (6)
  ('pixel',      'Pixel',      'Visual Director',          'content',      'idle', '#f59e0b', '🎨'),
  ('quill',      'Quill',      'Content Writer',           'content',      'idle', '#f59e0b', '✍️'),
  ('buzz',       'Buzz',       'Social Media Manager',     'content',      'idle', '#f59e0b', '📢'),
  ('canvas',     'Canvas',     'Design Agent',             'content',      'idle', '#f59e0b', '🖼'),
  ('radar',      'Radar',      'Trend Scout',              'content',      'idle', '#f59e0b', '📡'),
  ('showcase',   'Showcase',   'Portfolio Manager',        'content',      'idle', '#f59e0b', '🏆'),
  -- Dev Team (7)
  ('spark',      'Spark',      'Tech Lead',                'dev',          'idle', '#6366f1', '⚡'),
  ('flux',       'Flux',       'UI/UX Designer',           'dev',          'idle', '#6366f1', '🎨'),
  ('minion',     'Minion',     'Full-Stack Developer',     'dev',          'idle', '#6366f1', '💻'),
  ('lint',       'Lint',       'Code Reviewer',            'dev',          'idle', '#6366f1', '🔍'),
  ('xalt',       'Xalt',       'DevOps Engineer',          'dev',          'idle', '#6366f1', '🚀'),
  ('probe',      'Probe',      'QA Engineer',              'dev',          'idle', '#6366f1', '🧪'),
  ('cipher',     'Cipher',     'Security Engineer',        'dev',          'idle', '#6366f1', '🔐'),
  -- Research Team (3)
  ('scout',      'Scout',      'Research Lead',            'research',     'idle', '#10b981', '🔭'),
  ('sage',       'Sage',       'Data Analyst',             'research',     'idle', '#10b981', '🧠'),
  ('nexus',      'Nexus',      'Knowledge Manager',        'research',     'idle', '#10b981', '🕸'),
  -- Business Team (4)
  ('hunter',     'Hunter',     'Business Development',     'business',     'idle', '#ec4899', '🎯'),
  ('forge',      'Forge',      'Proposal Writer',          'business',     'idle', '#ec4899', '⚒'),
  ('ledger',     'Ledger',     'Finance Manager',          'business',     'idle', '#ec4899', '💰'),
  ('aide',       'Aide',       'Client Success',           'business',     'idle', '#ec4899', '🤝'),
  -- Growth Team (5)
  ('pulse',      'Pulse',      'Growth Strategist',        'growth',       'idle', '#f43f5e', '📈'),
  ('orbit',      'Orbit',      'Community Manager',        'growth',       'idle', '#f43f5e', '🌐'),
  ('vibe',       'Vibe',       'Brand Voice',              'growth',       'idle', '#f43f5e', '✨'),
  ('reel',       'Reel',       'Video Content Creator',    'growth',       'idle', '#f43f5e', '🎬'),
  ('rank',       'Rank',       'SEO Engineer',             'growth',       'idle', '#f43f5e', '📊'),
  -- Intelligence Team (5)
  ('phantom',    'Phantom',    'OSINT Researcher',         'intelligence', 'idle', '#22d3ee', '👁'),
  ('echo',       'Echo',       'Social Listener',          'intelligence', 'idle', '#22d3ee', '📻'),
  ('rival',      'Rival',      'Competitor Analyst',       'intelligence', 'idle', '#22d3ee', '⚔'),
  ('oracle',     'Oracle',     'Analytics & Prediction',   'intelligence', 'idle', '#22d3ee', '🔮'),
  ('herald',     'Herald',     'Intelligence Reporter',    'intelligence', 'idle', '#22d3ee', '📰'),
  -- Ops Team (3)
  ('hivemind',   'Hivemind',   'Operations Director',      'ops',          'idle', '#8b5cf6', '⬡'),
  ('sentinel',   'Sentinel',   'System Monitor',           'ops',          'idle', '#8b5cf6', '🛡'),
  ('tempo',      'Tempo',      'Scheduler',                'ops',          'idle', '#8b5cf6', '⏱'),
  -- FOUNDERS Team (7)
  ('lens',       'Lens',       'Discovery Agent',          'founders',     'idle', '#f97316', '🔍'),
  ('drift',      'Drift',      'Trend Analyst',            'founders',     'idle', '#f97316', '🌊'),
  ('gap',        'Gap',        'Gap Detection Specialist', 'founders',     'idle', '#f97316', '🎯'),
  ('nova',       'Nova',       'Idea Generator',           'founders',     'idle', '#f97316', '💡'),
  ('proof',      'Proof',      'Validation Expert',        'founders',     'idle', '#f97316', '✅'),
  ('blueprint',  'Blueprint',  'Replication Strategist',   'founders',     'idle', '#f97316', '📋'),
  ('flare',      'Flare',      'Alert System',             'founders',     'idle', '#f97316', '🚨')
ON CONFLICT (id) DO UPDATE SET
  name   = EXCLUDED.name,
  role   = EXCLUDED.role,
  team   = EXCLUDED.team,
  color  = EXCLUDED.color,
  icon   = EXCLUDED.icon;

-- ============================================================
-- TABLE 18: AGENT OUTPUTS (real content agents create)
-- ============================================================
CREATE TABLE IF NOT EXISTS agent_outputs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id    TEXT NOT NULL,
  agent_name  TEXT NOT NULL,
  type        TEXT NOT NULL CHECK (type IN ('content','image','code','job','analysis','video','report')),
  title       TEXT NOT NULL,
  description TEXT,
  content     JSONB DEFAULT '{}',
  url         TEXT,
  status      TEXT DEFAULT 'published' CHECK (status IN ('draft','published')),
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_agent_outputs_created  ON agent_outputs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_agent_outputs_type     ON agent_outputs(type);
CREATE INDEX IF NOT EXISTS idx_agent_outputs_agent    ON agent_outputs(agent_id);
ALTER TABLE agent_outputs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read outputs" ON agent_outputs;
CREATE POLICY "Public read outputs" ON agent_outputs FOR SELECT USING (true);
DROP POLICY IF EXISTS "Service write outputs" ON agent_outputs;
CREATE POLICY "Service write outputs" ON agent_outputs FOR ALL USING (true);

-- ============================================================
-- TABLE 19: RATE OBSERVATIONS (market rate intelligence)
-- ============================================================
CREATE TABLE IF NOT EXISTS rate_observations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  skill       TEXT NOT NULL,
  platform    TEXT NOT NULL,
  rate_min    NUMERIC,
  rate_max    NUMERIC,
  rate_type   TEXT NOT NULL,
  raw_budget  TEXT NOT NULL,
  job_title   TEXT NOT NULL,
  job_url     TEXT NOT NULL,
  job_id      TEXT NOT NULL,
  observed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS rate_obs_job_id_idx  ON rate_observations(job_id);
CREATE INDEX        IF NOT EXISTS rate_obs_skill_idx   ON rate_observations(skill);
CREATE INDEX        IF NOT EXISTS rate_obs_platform_idx ON rate_observations(platform);

-- ============================================================
-- REALTIME (enable subscriptions for live dashboard)
-- ============================================================
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE agent_outputs;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ============================================================
-- DONE! All 19 tables created, 40 agents seeded.
-- Next: Go to Supabase Realtime → enable for agents/tasks/signals/agent_inbox
-- URL: https://supabase.com/dashboard/project/oyvcvqijzsmqbsjgoiza/editor
-- ============================================================
SELECT
  'Tables created: ' || count(*) AS status
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN (
    'agents','tasks','signals','prospects','posts','newsletter_subscribers',
    'email_outreach','intel_reports','revenue','deployments','research_reports',
    'agent_inbox','sovereign_agents','sovereign_tasks','startup_ideas',
    'social_posts','hire_inquiries','growth_insights','agent_outputs','rate_observations'
  );
