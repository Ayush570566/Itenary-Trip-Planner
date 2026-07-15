-- ============================================================
-- TravelFlow — Supabase Migration for new project
-- Run this in: https://supabase.com/dashboard/project/bpjlphfphwnkrhfdfgyr/sql/new
-- ============================================================

-- 1. Create itineraries table
CREATE TABLE IF NOT EXISTS public.itineraries (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  destination   text,
  title         text,
  name          text,
  description   text,
  analytics     jsonb,
  total_days    integer,
  days          jsonb       NOT NULL DEFAULT '[]'::jsonb,
  hotels        jsonb       NOT NULL DEFAULT '[]'::jsonb,
  restaurants   jsonb       NOT NULL DEFAULT '[]'::jsonb,
  attractions   jsonb       NOT NULL DEFAULT '[]'::jsonb,
  routes        jsonb       NOT NULL DEFAULT '[]'::jsonb,
  weather       jsonb,
  preview_image text,
  source        text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- 2. Enable Row Level Security
ALTER TABLE public.itineraries ENABLE ROW LEVEL SECURITY;

-- 3. Drop any old policies (safe to run even if they don't exist)
DROP POLICY IF EXISTS "Users can view own itineraries"   ON public.itineraries;
DROP POLICY IF EXISTS "Users can insert own itineraries" ON public.itineraries;
DROP POLICY IF EXISTS "Users can delete own itineraries" ON public.itineraries;
DROP POLICY IF EXISTS "Users can update own itineraries" ON public.itineraries;

-- 4. RLS Policies — users can only touch their own rows
CREATE POLICY "Users can view own itineraries"
  ON public.itineraries FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own itineraries"
  ON public.itineraries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own itineraries"
  ON public.itineraries FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own itineraries"
  ON public.itineraries FOR UPDATE
  USING (auth.uid() = user_id);

-- 5. Auto-update updated_at on every row change
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_updated_at ON public.itineraries;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON public.itineraries
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Done! Verify with:
-- SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
