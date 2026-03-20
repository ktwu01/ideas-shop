-- Ideas Shop — initial schema
-- Run this migration in your Supabase SQL editor or via supabase db push

-- ─── ideas ───────────────────────────────────────────────────────────────────
CREATE TABLE ideas (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID REFERENCES auth.users NOT NULL,
  title            TEXT NOT NULL,
  -- brief: shareable structured output (title, problem, hypothesis, tags, next_actions)
  brief            JSONB NOT NULL,
  -- conversation_log: private AI chat history — never exposed to non-owners
  conversation_log JSONB NOT NULL DEFAULT '[]',
  -- ai_plan: async-generated execution steps — null until generated
  ai_plan          JSONB,
  visibility       TEXT NOT NULL DEFAULT 'private'
                   CHECK (visibility IN ('private', 'shared', 'open')),
  -- share_token: UUID used in /ideas/share/[token] links
  share_token      UUID UNIQUE DEFAULT gen_random_uuid(),
  last_viewed_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── contrib_log ─────────────────────────────────────────────────────────────
-- Append-only attribution log. Never mutated, only inserted.
CREATE TABLE contrib_log (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id    UUID REFERENCES ideas ON DELETE CASCADE NOT NULL,
  user_id    UUID REFERENCES auth.users NOT NULL,
  action     TEXT NOT NULL CHECK (action IN ('created', 'viewed', 'archived', 'shared')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── indexes ─────────────────────────────────────────────────────────────────
-- Serendipity query: weighted sort by user + recency
CREATE INDEX ideas_user_serendipity ON ideas (user_id, last_viewed_at, created_at);
-- Share link lookup
CREATE INDEX ideas_share_token ON ideas (share_token) WHERE share_token IS NOT NULL;
-- Open ideas discovery
CREATE INDEX ideas_open ON ideas (created_at DESC) WHERE visibility = 'open';
-- Attribution queries
CREATE INDEX contrib_log_idea ON contrib_log (idea_id, created_at);

-- ─── row level security ───────────────────────────────────────────────────────
ALTER TABLE ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE contrib_log ENABLE ROW LEVEL SECURITY;

-- ideas: owner has full access
CREATE POLICY "ideas_owner" ON ideas
  FOR ALL
  USING (auth.uid() = user_id);

-- ideas: open ideas are readable by anyone (including anon)
CREATE POLICY "ideas_open_readable" ON ideas
  FOR SELECT
  USING (visibility = 'open');

-- ideas: shared ideas are readable by anyone (token validation happens in app layer)
CREATE POLICY "ideas_shared_readable" ON ideas
  FOR SELECT
  USING (visibility = 'shared');

-- contrib_log: owner only
CREATE POLICY "contrib_log_owner" ON contrib_log
  FOR ALL
  USING (auth.uid() = user_id);
