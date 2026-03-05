-- FOUNDERS Team — Startup Intelligence Tables
-- Run this in Supabase SQL editor

-- ─── startup_ideas ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS startup_ideas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  tagline TEXT,
  problem TEXT,
  solution TEXT,
  target_users TEXT,
  monetization TEXT,
  tech_stack TEXT[] DEFAULT '{}',
  competitors TEXT[] DEFAULT '{}',
  market_gap TEXT,
  replication_strategy TEXT,
  success_probability INTEGER DEFAULT 0,
  urgency TEXT CHECK (urgency IN ('critical', 'high', 'medium', 'low')) DEFAULT 'medium',
  blueprint TEXT,
  source_signals TEXT[] DEFAULT '{}',
  discovered_at TIMESTAMPTZ DEFAULT now(),
  built BOOLEAN DEFAULT false,
  built_at TIMESTAMPTZ
);

-- ─── Indexes ──────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_startup_ideas_urgency ON startup_ideas(urgency);
CREATE INDEX IF NOT EXISTS idx_startup_ideas_probability ON startup_ideas(success_probability DESC);
CREATE INDEX IF NOT EXISTS idx_startup_ideas_discovered ON startup_ideas(discovered_at DESC);

-- ─── Realtime ─────────────────────────────────────────────────────────────
ALTER TABLE startup_ideas REPLICA IDENTITY FULL;

-- ─── RLS ──────────────────────────────────────────────────────────────────
ALTER TABLE startup_ideas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role full access" ON startup_ideas;
DROP POLICY IF EXISTS "Anon read startup_ideas" ON startup_ideas;

CREATE POLICY "Service role full access" ON startup_ideas
  FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "Anon read startup_ideas" ON startup_ideas
  FOR SELECT TO anon USING (true);
