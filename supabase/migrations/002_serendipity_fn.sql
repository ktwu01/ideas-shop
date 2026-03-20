-- Serendipity: weighted random idea selection
-- weight = (days_since_created * 0.4) + (days_since_viewed * 0.6) + random() * 0.2
-- Excludes ideas viewed today (last_viewed_at::date = today)

CREATE OR REPLACE FUNCTION get_serendipity_idea(p_user_id UUID, p_today DATE)
RETURNS TABLE (
  id             UUID,
  title          TEXT,
  visibility     TEXT,
  created_at     TIMESTAMPTZ,
  last_viewed_at TIMESTAMPTZ
)
LANGUAGE sql
STABLE
AS $$
  SELECT
    id,
    title,
    visibility,
    created_at,
    last_viewed_at
  FROM ideas
  WHERE
    user_id = p_user_id
    AND last_viewed_at::date < p_today
  ORDER BY
    (
      EXTRACT(EPOCH FROM (NOW() - created_at))     / 86400 * 0.4 +
      EXTRACT(EPOCH FROM (NOW() - last_viewed_at)) / 86400 * 0.6 +
      random() * 0.2
    ) DESC
  LIMIT 1;
$$;
