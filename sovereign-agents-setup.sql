-- Sovereign Agents (Automaton-inspired) — Run this in Supabase SQL editor
-- These tables power the /hive-agents dashboard and /api/automaton/* routes

-- ─── sovereign_agents ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS sovereign_agents (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  genesis_prompt TEXT NOT NULL,
  credits DECIMAL(10, 2) DEFAULT 30,
  tier TEXT CHECK (tier IN ('normal', 'low_compute', 'critical', 'dead')) DEFAULT 'normal',
  parent_id TEXT REFERENCES sovereign_agents(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  last_active TIMESTAMPTZ DEFAULT now(),
  turns_completed INTEGER DEFAULT 0,
  tasks_completed INTEGER DEFAULT 0,
  tasks_succeeded INTEGER DEFAULT 0,
  soul_md TEXT,
  status TEXT CHECK (status IN ('running', 'idle', 'dead')) DEFAULT 'idle',
  current_task TEXT
);

-- ─── sovereign_tasks ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS sovereign_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id TEXT REFERENCES sovereign_agents(id) ON DELETE CASCADE,
  task TEXT NOT NULL,
  thought TEXT,
  action TEXT,
  observation TEXT,
  success BOOLEAN DEFAULT false,
  credits_earned DECIMAL(6, 2) DEFAULT 0,
  credits_after DECIMAL(10, 2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ─── Indexes ──────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_sovereign_agents_status ON sovereign_agents(status);
CREATE INDEX IF NOT EXISTS idx_sovereign_agents_tier ON sovereign_agents(tier);
CREATE INDEX IF NOT EXISTS idx_sovereign_agents_parent ON sovereign_agents(parent_id);
CREATE INDEX IF NOT EXISTS idx_sovereign_tasks_agent ON sovereign_tasks(agent_id);
CREATE INDEX IF NOT EXISTS idx_sovereign_tasks_created ON sovereign_tasks(created_at DESC);

-- ─── Realtime ─────────────────────────────────────────────────────────────
ALTER TABLE sovereign_agents REPLICA IDENTITY FULL;
ALTER TABLE sovereign_tasks REPLICA IDENTITY FULL;

-- ─── RLS ──────────────────────────────────────────────────────────────────
ALTER TABLE sovereign_agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE sovereign_tasks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role full access" ON sovereign_agents;
DROP POLICY IF EXISTS "Anon read sovereign_agents" ON sovereign_agents;
DROP POLICY IF EXISTS "Service role full access" ON sovereign_tasks;
DROP POLICY IF EXISTS "Anon read sovereign_tasks" ON sovereign_tasks;

CREATE POLICY "Service role full access" ON sovereign_agents
  FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "Anon read sovereign_agents" ON sovereign_agents
  FOR SELECT TO anon USING (true);

CREATE POLICY "Service role full access" ON sovereign_tasks
  FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "Anon read sovereign_tasks" ON sovereign_tasks
  FOR SELECT TO anon USING (true);

-- ─── decrement helper (used by child spawn) ───────────────────────────────
CREATE OR REPLACE FUNCTION decrement(x DECIMAL)
RETURNS DECIMAL LANGUAGE SQL AS $$
  SELECT x;
$$;
