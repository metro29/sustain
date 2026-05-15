-- S.U.S.T.A.I.N: profiles, user-scoped wardrobe/scans, RLS, profile stats sync
-- Apply in Supabase SQL editor or via: supabase db push / migration pipeline

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  email text,
  username text UNIQUE,
  sustainability_score numeric(6, 2) NOT NULL DEFAULT 0,
  total_items_scanned integer NOT NULL DEFAULT 0,
  city text NOT NULL DEFAULT 'Global',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- ---------------------------------------------------------------------------
-- Auto-create profile on signup
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, username)
  VALUES (
    new.id,
    new.email,
    COALESCE(
      NULLIF(trim(new.raw_user_meta_data ->> 'username'), ''),
      split_part(new.email, '@', 1)
    )
  )
  ON CONFLICT (id) DO UPDATE
    SET email = excluded.email;
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE PROCEDURE public.handle_new_user();

CREATE OR REPLACE FUNCTION public.handle_user_email_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF new.email IS DISTINCT FROM old.email THEN
    UPDATE public.profiles SET email = new.email WHERE id = new.id;
  END IF;
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_updated ON auth.users;
CREATE TRIGGER on_auth_user_updated
  AFTER UPDATE OF email ON auth.users
  FOR EACH ROW
  EXECUTE PROCEDURE public.handle_user_email_update();

-- ---------------------------------------------------------------------------
-- Wardrobe + scan columns (idempotent)
-- ---------------------------------------------------------------------------
ALTER TABLE public.wardrobe_items
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users (id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS is_favorite boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS archived_at timestamptz,
  ADD COLUMN IF NOT EXISTS barcode text,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.scanned_items
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users (id) ON DELETE CASCADE;

-- ---------------------------------------------------------------------------
-- Profile aggregates from wardrobe (non-archived)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.sync_profile_wardrobe_stats()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid;
BEGIN
  IF tg_op = 'DELETE' THEN
    uid := old.user_id;
  ELSE
    uid := new.user_id;
  END IF;

  IF uid IS NULL THEN
    RETURN coalesce(new, old);
  END IF;

  UPDATE public.profiles p
  SET
    total_items_scanned = coalesce(
      (
        SELECT count(*)::int
        FROM public.wardrobe_items w
        WHERE w.user_id = uid AND w.archived_at IS NULL
      ),
      0
    ),
    sustainability_score = coalesce(
      (
        SELECT round(avg(w.sustainability_score)::numeric, 2)
        FROM public.wardrobe_items w
        WHERE w.user_id = uid AND w.archived_at IS NULL
      ),
      0
    )
  WHERE p.id = uid;

  RETURN coalesce(new, old);
END;
$$;

DROP TRIGGER IF EXISTS wardrobe_items_sync_profile ON public.wardrobe_items;
CREATE TRIGGER wardrobe_items_sync_profile
  AFTER INSERT OR UPDATE OR DELETE ON public.wardrobe_items
  FOR EACH ROW
  EXECUTE PROCEDURE public.sync_profile_wardrobe_stats();

-- ---------------------------------------------------------------------------
-- RLS: wardrobe_items
-- ---------------------------------------------------------------------------
ALTER TABLE public.wardrobe_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "wardrobe_select_own" ON public.wardrobe_items;
CREATE POLICY "wardrobe_select_own" ON public.wardrobe_items
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "wardrobe_insert_own" ON public.wardrobe_items;
CREATE POLICY "wardrobe_insert_own" ON public.wardrobe_items
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "wardrobe_update_own" ON public.wardrobe_items;
CREATE POLICY "wardrobe_update_own" ON public.wardrobe_items
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "wardrobe_delete_own" ON public.wardrobe_items;
CREATE POLICY "wardrobe_delete_own" ON public.wardrobe_items
  FOR DELETE USING (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- RLS: scanned_items
-- ---------------------------------------------------------------------------
ALTER TABLE public.scanned_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "scanned_select_own" ON public.scanned_items;
CREATE POLICY "scanned_select_own" ON public.scanned_items
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "scanned_insert_own" ON public.scanned_items;
CREATE POLICY "scanned_insert_own" ON public.scanned_items
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "scanned_update_own" ON public.scanned_items;
CREATE POLICY "scanned_update_own" ON public.scanned_items
  FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "scanned_delete_own" ON public.scanned_items;
CREATE POLICY "scanned_delete_own" ON public.scanned_items
  FOR DELETE USING (auth.uid() = user_id);

COMMENT ON TABLE public.profiles IS 'S.U.S.T.A.I.N user profile + aggregate wardrobe stats';
