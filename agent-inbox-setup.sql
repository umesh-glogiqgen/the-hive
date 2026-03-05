-- ============================================================
-- Agent Inbox — AI-to-AI Communication Table
-- Run this in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/oyvcvqijzsmqbsjgoiza/sql
-- ============================================================

-- Agent inbox (message bus for A2A communication)
CREATE TABLE IF NOT EXISTS agent_inbox (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_agent  TEXT NOT NULL,
  to_agent    TEXT NOT NULL,  -- agent_id, "team:content", or "all"
  type        TEXT NOT NULL CHECK (type IN (
    'delegate_task', 'task_complete', 'request_help', 'data_share',
    'spawn_request', 'load_alert', 'coordination', 'escalate', 'ping', 'broadcast'
  )),
  payload     JSONB NOT NULL DEFAULT '{}',
  priority    INTEGER NOT NULL DEFAULT 5 CHECK (priority BETWEEN 1 AND 10),
  reply_to    UUID REFERENCES agent_inbox(id) ON DELETE SET NULL,
  read        BOOLEAN NOT NULL DEFAULT false,
  processed   BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast inbox polling
CREATE INDEX IF NOT EXISTS idx_agent_inbox_to_agent ON agent_inbox(to_agent) WHERE processed = false;
CREATE INDEX IF NOT EXISTS idx_agent_inbox_priority  ON agent_inbox(priority DESC, created_at ASC) WHERE processed = false;
CREATE INDEX IF NOT EXISTS idx_agent_inbox_from      ON agent_inbox(from_agent);

-- Enable Realtime so dashboard shows live agent messages
ALTER TABLE agent_inbox REPLICA IDENTITY FULL;

-- Row-level security (service role can do everything)
ALTER TABLE agent_inbox ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role full access" ON agent_inbox
  FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Anon read-only" ON agent_inbox
  FOR SELECT USING (true);

-- Auto-cleanup: delete processed messages older than 7 days
-- (Run this as a Supabase pg_cron job or daily SQL)
-- DELETE FROM agent_inbox WHERE processed = true AND created_at < NOW() - INTERVAL '7 days';

-- ============================================================
-- Verification
-- ============================================================
SELECT
  'agent_inbox table ready' AS status,
  COUNT(*) AS message_count
FROM agent_inbox;
