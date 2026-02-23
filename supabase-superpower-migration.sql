-- ============================================================
-- The Hive — Superpower Integration Migration
-- Run this AFTER supabase-setup.sql
-- Adds 5 new tables for Phase 1-3 integrations
-- ============================================================

-- ── 1. WhatsApp Messages ─────────────────────────────────────────────
-- Logs all inbound and outbound WhatsApp messages

create table if not exists whatsapp_messages (
  id          uuid primary key default gen_random_uuid(),
  direction   text not null check (direction in ('inbound', 'outbound')),
  phone       text not null,        -- sender/recipient phone number
  from_name   text,                 -- WhatsApp display name
  group_jid   text,                 -- null if DM, group JID if group message
  body        text not null,
  media_url   text,                 -- image/video URL if any
  media_type  text,                 -- 'image' | 'video' | 'audio' | 'document'
  task_id     uuid references tasks(id) on delete set null,
  agent_id    text references agents(id) on delete set null,
  status      text not null default 'received',  -- received | processed | replied
  created_at  timestamptz not null default now()
);

create index if not exists idx_whatsapp_phone    on whatsapp_messages(phone);
create index if not exists idx_whatsapp_created  on whatsapp_messages(created_at desc);
create index if not exists idx_whatsapp_task     on whatsapp_messages(task_id);

do $$ begin
  alter publication supabase_realtime add table whatsapp_messages;
exception when duplicate_object then null;
end $$;

-- ── 2. LinkedIn Applications ─────────────────────────────────────────
-- Tracks every LinkedIn job application made by Hunter agent

create table if not exists linkedin_applications (
  id              uuid primary key default gen_random_uuid(),
  job_url         text not null unique,
  job_title       text not null,
  company         text,
  location        text,
  cover_letter    text,             -- AI-generated cover letter used
  application_id  text,             -- ID returned by Flask applier
  status          text not null default 'pending',  -- pending | applied | failed | responded
  response_text   text,             -- any reply from employer
  agent_id        text references agents(id) on delete set null,
  task_id         uuid references tasks(id) on delete set null,
  applied_at      timestamptz,
  responded_at    timestamptz,
  created_at      timestamptz not null default now()
);

create index if not exists idx_linkedin_status    on linkedin_applications(status);
create index if not exists idx_linkedin_created   on linkedin_applications(created_at desc);
create index if not exists idx_linkedin_agent     on linkedin_applications(agent_id);

do $$ begin
  alter publication supabase_realtime add table linkedin_applications;
exception when duplicate_object then null;
end $$;

-- ── 3. OSINT Reports ─────────────────────────────────────────────────
-- Phantom agent OSINT findings across 300+ networks

create table if not exists osint_reports (
  id              uuid primary key default gen_random_uuid(),
  target          text not null,                    -- username, email, or domain
  target_type     text not null default 'username', -- 'username' | 'email' | 'domain' | 'full'
  tool            text not null default 'sherlock', -- 'sherlock' | 'ghunt' | 'spiderfoot'
  platforms_found jsonb not null default '[]',      -- [{ name, url, found }]
  total_found     int  not null default 0,
  total_checked   int  not null default 0,
  full_report     jsonb not null default '{}',      -- raw tool output
  agent_id        text references agents(id) on delete set null,
  task_id         uuid references tasks(id) on delete set null,
  created_at      timestamptz not null default now()
);

create index if not exists idx_osint_target   on osint_reports(target);
create index if not exists idx_osint_type     on osint_reports(target_type);
create index if not exists idx_osint_created  on osint_reports(created_at desc);

do $$ begin
  alter publication supabase_realtime add table osint_reports;
exception when duplicate_object then null;
end $$;

-- ── 4. Livestreams ───────────────────────────────────────────────────
-- Pixel agent live streaming sessions via Restreamer

create table if not exists livestreams (
  id            uuid primary key default gen_random_uuid(),
  stream_id     text not null,                   -- Restreamer internal stream ID
  title         text not null,
  description   text,
  platforms     jsonb not null default '[]',     -- ["youtube", "twitch", "twitter"]
  watch_urls    jsonb not null default '{}',     -- { youtube: "url", twitch: "url" }
  rtmp_url      text,                            -- input RTMP URL
  status        text not null default 'starting',-- starting | live | stopped | error
  viewer_count  int  not null default 0,
  peak_viewers  int  not null default 0,
  agent_id      text references agents(id) on delete set null,
  task_id       uuid references tasks(id) on delete set null,
  started_at    timestamptz not null default now(),
  ended_at      timestamptz
);

create index if not exists idx_livestreams_status   on livestreams(status);
create index if not exists idx_livestreams_started  on livestreams(started_at desc);

do $$ begin
  alter publication supabase_realtime add table livestreams;
exception when duplicate_object then null;
end $$;

-- ── 5. Social Mentions ───────────────────────────────────────────────
-- Scout/Echo monitoring across 120+ platforms for brand/keyword mentions

create table if not exists social_mentions (
  id               uuid primary key default gen_random_uuid(),
  platform         text not null,       -- "reddit", "twitter", "hackernews", etc.
  author           text,
  content          text not null,
  url              text,
  keywords_matched jsonb not null default '[]',   -- ["thehive", "ai agents"]
  sentiment        text not null default 'neutral',-- 'positive' | 'neutral' | 'negative'
  sentiment_score  float,                          -- -1.0 to 1.0
  agent_id         text references agents(id) on delete set null,
  task_id          uuid references tasks(id) on delete set null,
  created_at       timestamptz not null default now()
);

create index if not exists idx_mentions_platform  on social_mentions(platform);
create index if not exists idx_mentions_created   on social_mentions(created_at desc);
create index if not exists idx_mentions_sentiment on social_mentions(sentiment);

do $$ begin
  alter publication supabase_realtime add table social_mentions;
exception when duplicate_object then null;
end $$;

-- ── Done ─────────────────────────────────────────────────────────────
-- 5 tables added:
--   whatsapp_messages    (inbound/outbound WhatsApp log)
--   linkedin_applications (Hunter auto-apply tracking)
--   osint_reports         (Phantom OSINT findings)
--   livestreams           (Pixel live stream sessions)
--   social_mentions       (Scout/Echo monitoring)
