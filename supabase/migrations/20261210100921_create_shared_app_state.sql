/*
# Create shared app state storage

1. New Tables
- `app_state` stores one JSON document per application key so the couple's shared calendar, countdowns, notes, trips, favourites, messages, and world places survive reloads and are visible on every device.
- `key` (text, primary key) is the stable state name used by the frontend.
- `value` (jsonb, not null) contains the validated JSON value for that state key.
- `updated_at` (timestamptz, not null) records the most recent save.

2. Modified Tables
- None.

3. Security
- Row level security is enabled.
- This is an intentionally shared, no-sign-in keepsake app, so anonymous and authenticated visitors may read, insert, update, or delete the shared state rows.
- Explicit CRUD grants are provided to `anon` and `authenticated`.

4. Important Notes
- The table has no user_id because this app has no sign-in screen and is designed as one shared space.
- JSON keeps the existing app state shapes intact while moving persistence from one browser to the shared database.
*/

CREATE TABLE IF NOT EXISTS public.app_state (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.app_state ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.app_state TO anon, authenticated;

DROP POLICY IF EXISTS "Shared state can be read" ON public.app_state;
CREATE POLICY "Shared state can be read"
ON public.app_state FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Shared state can be created" ON public.app_state;
CREATE POLICY "Shared state can be created"
ON public.app_state FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Shared state can be changed" ON public.app_state;
CREATE POLICY "Shared state can be changed"
ON public.app_state FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Shared state can be removed" ON public.app_state;
CREATE POLICY "Shared state can be removed"
ON public.app_state FOR DELETE
TO anon, authenticated
USING (true);
