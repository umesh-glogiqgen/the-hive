-- ============================================
-- The Hive — Add Problem Documentation to Deployments Table
-- ============================================
-- Run this in your Supabase SQL Editor to add problem/solution documentation

-- Add new columns to deployments table for problem documentation
ALTER TABLE deployments
ADD COLUMN IF NOT EXISTS problem TEXT,
ADD COLUMN IF NOT EXISTS solution TEXT,
ADD COLUMN IF NOT EXISTS reasoning TEXT,
ADD COLUMN IF NOT EXISTS target_audience TEXT,
ADD COLUMN IF NOT EXISTS impact TEXT,
ADD COLUMN IF NOT EXISTS design_style TEXT,
ADD COLUMN IF NOT EXISTS features TEXT;

-- Add comment to explain the new columns
COMMENT ON COLUMN deployments.problem IS 'The world-class problem this website solves';
COMMENT ON COLUMN deployments.solution IS 'The solution/website name and description';
COMMENT ON COLUMN deployments.reasoning IS 'Why this is a world-class problem worth solving';
COMMENT ON COLUMN deployments.target_audience IS 'Who specifically faces this problem';
COMMENT ON COLUMN deployments.impact IS 'Measurable difference the solution makes';
COMMENT ON COLUMN deployments.design_style IS 'Visual design approach and inspiration';
COMMENT ON COLUMN deployments.features IS 'Key features/sections of the website';
