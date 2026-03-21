-- Add creator_email column to ideas for attribution without N+1 auth lookups.
-- Existing rows will have NULL — the app handles this gracefully (string | null).
-- New rows set this at insert time from the authenticated user's email.

ALTER TABLE ideas ADD COLUMN creator_email TEXT;
