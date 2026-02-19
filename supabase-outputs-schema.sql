-- ============================================
-- THE HIVE - AGENT OUTPUTS TABLE
-- Stores everything agents create (REAL DATA)
-- ============================================

-- Create agent_outputs table
CREATE TABLE IF NOT EXISTS agent_outputs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Agent info
  agent_id TEXT NOT NULL,           -- 'scout', 'quill', 'canvas', 'spark', 'minion', 'forge', 'hunter'
  agent_name TEXT NOT NULL,         -- 'Scout', 'Quill', 'Canvas', 'Spark', 'Minion', 'Forge', 'Hunter'

  -- Output info
  type TEXT NOT NULL CHECK (type IN ('content', 'image', 'code', 'job', 'analysis')),
  title TEXT NOT NULL,
  description TEXT,
  content JSONB DEFAULT '{}',       -- Full output data
  url TEXT,                          -- External URL (Telegram, image, job listing, etc.)

  -- Status
  status TEXT DEFAULT 'published' CHECK (status IN ('draft', 'published')),

  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_agent_outputs_created ON agent_outputs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_agent_outputs_type ON agent_outputs(type);
CREATE INDEX IF NOT EXISTS idx_agent_outputs_agent ON agent_outputs(agent_id);
CREATE INDEX IF NOT EXISTS idx_agent_outputs_status ON agent_outputs(status);

-- Enable Row Level Security (RLS)
ALTER TABLE agent_outputs ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can read published outputs
CREATE POLICY "Anyone can view published outputs"
  ON agent_outputs
  FOR SELECT
  USING (status = 'published');

-- Policy: Service role can do anything
CREATE POLICY "Service role has full access"
  ON agent_outputs
  FOR ALL
  USING (auth.role() = 'service_role');

-- Enable real-time subscriptions
ALTER PUBLICATION supabase_realtime ADD TABLE agent_outputs;

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to auto-update updated_at
CREATE TRIGGER update_agent_outputs_updated_at
  BEFORE UPDATE ON agent_outputs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- SAMPLE DATA (for testing - delete later)
-- ============================================

-- Sample content output
INSERT INTO agent_outputs (agent_id, agent_name, type, title, description, content, url)
VALUES (
  'quill',
  'Quill',
  'content',
  '7 AI Automation Tools Taking Over 2026',
  'A deep dive into the hottest AI automation trends',
  '{"text": "Blog post content here..."}',
  'https://t.me/your_channel/123'
);

-- Sample image output
INSERT INTO agent_outputs (agent_id, agent_name, type, title, description, content, url)
VALUES (
  'canvas',
  'Canvas',
  'image',
  'Featured: AI Automation Tools',
  'Cover image for latest blog post',
  '{"width": 1200, "height": 630, "format": "png"}',
  'https://pollinations.ai/p/ai-automation-tools'
);

-- Sample code output
INSERT INTO agent_outputs (agent_id, agent_name, type, title, description, content)
VALUES (
  'minion',
  'Minion',
  'code',
  'TaskRouter Component',
  'React component for AI task routing',
  '{"language": "typescript", "code": "export default function TaskRouter() { ... }"}'
);

-- Sample job output
INSERT INTO agent_outputs (agent_id, agent_name, type, title, description, content, url)
VALUES (
  'hunter',
  'Hunter',
  'job',
  'Senior AI Engineer @ TechCorp',
  'Remote • $120k-180k • Found on RemoteOK',
  '{"company": "TechCorp", "salary": "120k-180k", "location": "Remote", "proposal": "AI-generated proposal text..."}',
  'https://remoteok.com/remote-jobs/123456'
);

-- Sample analysis output
INSERT INTO agent_outputs (agent_id, agent_name, type, title, description, content)
VALUES (
  'scout',
  'Scout',
  'analysis',
  'AI Automation Trends - Feb 16, 2026',
  'Found 15 trending topics and 8 new job listings',
  '{"topics": [...], "jobs": [...], "sentiment": "positive"}'
);

-- ============================================
-- CLEANUP (run if you want to start fresh)
-- ============================================

-- DROP TABLE IF EXISTS agent_outputs CASCADE;

-- ============================================
-- QUERIES FOR TESTING
-- ============================================

-- Get all outputs
SELECT * FROM agent_outputs ORDER BY created_at DESC;

-- Get outputs by type
SELECT * FROM agent_outputs WHERE type = 'content' ORDER BY created_at DESC;

-- Get outputs by agent
SELECT * FROM agent_outputs WHERE agent_id = 'quill' ORDER BY created_at DESC;

-- Count outputs by type
SELECT type, COUNT(*) as count
FROM agent_outputs
GROUP BY type
ORDER BY count DESC;

-- Get recent outputs (last 24 hours)
SELECT * FROM agent_outputs
WHERE created_at > NOW() - INTERVAL '24 hours'
ORDER BY created_at DESC;
