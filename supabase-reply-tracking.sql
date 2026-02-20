-- ============================================================
-- Reply Tracking — run this in Supabase SQL Editor
-- Tracks Gmail message IDs so we don't alert twice for same email
-- ============================================================

CREATE TABLE IF NOT EXISTS processed_emails (
  message_id  TEXT PRIMARY KEY,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_processed_emails_created ON processed_emails(created_at);

-- Auto-cleanup: delete entries older than 30 days (prevents table bloat)
CREATE OR REPLACE FUNCTION cleanup_old_processed_emails()
RETURNS void AS $$
BEGIN
  DELETE FROM processed_emails WHERE created_at < NOW() - INTERVAL '30 days';
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- Also add `replied_at` column to prospects if not already there
-- ============================================================

ALTER TABLE prospects
  ADD COLUMN IF NOT EXISTS replied_at TIMESTAMPTZ;

-- ============================================================
-- To run this:
-- 1. Go to supabase.com → your project → SQL Editor
-- 2. Paste this file → Run
-- ============================================================
