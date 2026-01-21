-- Phase 1: Referral program + share tracking (retry with fixed quoting)

-- 1) Referral codes
CREATE TABLE IF NOT EXISTS public.referral_codes (
  user_id uuid PRIMARY KEY,
  code text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.referral_codes ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public' AND tablename='referral_codes' AND policyname='Users can read own referral code'
  ) THEN
    CREATE POLICY "Users can read own referral code"
    ON public.referral_codes
    FOR SELECT
    USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public' AND tablename='referral_codes' AND policyname='Users can upsert own referral code'
  ) THEN
    CREATE POLICY "Users can upsert own referral code"
    ON public.referral_codes
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public' AND tablename='referral_codes' AND policyname='Users can update own referral code'
  ) THEN
    CREATE POLICY "Users can update own referral code"
    ON public.referral_codes
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);
  END IF;
END;
$$;

CREATE INDEX IF NOT EXISTS idx_referral_codes_code ON public.referral_codes (code);

-- 2) Referral clicks (anonymous attribution)
CREATE TABLE IF NOT EXISTS public.referral_clicks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL,
  landing_path text,
  referrer text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.referral_clicks ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public' AND tablename='referral_clicks' AND policyname='Anyone can insert referral clicks'
  ) THEN
    CREATE POLICY "Anyone can insert referral clicks"
    ON public.referral_clicks
    FOR INSERT
    WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public' AND tablename='referral_clicks' AND policyname='Admins can read referral clicks'
  ) THEN
    CREATE POLICY "Admins can read referral clicks"
    ON public.referral_clicks
    FOR SELECT
    USING (has_role(auth.uid(), 'admin'::app_role));
  END IF;
END;
$$;

CREATE INDEX IF NOT EXISTS idx_referral_clicks_code_created ON public.referral_clicks (code, created_at DESC);

-- 3) Share analytics
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_namespace n ON n.oid=t.typnamespace WHERE n.nspname='public' AND t.typname='share_platform') THEN
    CREATE TYPE public.share_platform AS ENUM ('copy', 'whatsapp', 'facebook', 'x', 'instagram', 'native');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_namespace n ON n.oid=t.typnamespace WHERE n.nspname='public' AND t.typname='share_entity_type') THEN
    CREATE TYPE public.share_entity_type AS ENUM ('home', 'campervan', 'itinerary', 'community_post');
  END IF;
END;
$$;

CREATE TABLE IF NOT EXISTS public.share_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  platform public.share_platform NOT NULL,
  entity_type public.share_entity_type NOT NULL,
  entity_id uuid,
  url text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.share_events ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public' AND tablename='share_events' AND policyname='Anyone can insert share events'
  ) THEN
    CREATE POLICY "Anyone can insert share events"
    ON public.share_events
    FOR INSERT
    WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public' AND tablename='share_events' AND policyname='Admins can read share events'
  ) THEN
    CREATE POLICY "Admins can read share events"
    ON public.share_events
    FOR SELECT
    USING (has_role(auth.uid(), 'admin'::app_role));
  END IF;
END;
$$;

CREATE INDEX IF NOT EXISTS idx_share_events_created ON public.share_events (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_share_events_entity ON public.share_events (entity_type, entity_id, created_at DESC);

-- 4) Utilities
CREATE OR REPLACE FUNCTION public.generate_referral_code()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
DECLARE
  v_code text;
BEGIN
  LOOP
    v_code := upper(substring(encode(gen_random_bytes(6), 'hex') from 1 for 8));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.referral_codes WHERE code = v_code);
  END LOOP;
  RETURN v_code;
END;
$fn$;

CREATE OR REPLACE FUNCTION public.get_referrer_by_code(p_code text)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
  SELECT user_id
  FROM public.referral_codes
  WHERE code = p_code
  LIMIT 1;
$fn$;

CREATE OR REPLACE FUNCTION public.ensure_referral_code_for_user(p_user_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
DECLARE
  v_code text;
BEGIN
  SELECT code INTO v_code
  FROM public.referral_codes
  WHERE user_id = p_user_id;

  IF v_code IS NOT NULL THEN
    RETURN v_code;
  END IF;

  v_code := public.generate_referral_code();

  INSERT INTO public.referral_codes (user_id, code)
  VALUES (p_user_id, v_code)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN v_code;
END;
$fn$;

-- Timestamp trigger
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'set_referral_codes_updated_at') THEN
    CREATE TRIGGER set_referral_codes_updated_at
    BEFORE UPDATE ON public.referral_codes
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END;
$$;

-- 5) Auto-create referral code on profile insert (if profiles exists)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'profiles'
  ) THEN
    CREATE OR REPLACE FUNCTION public.create_referral_code_on_profile_insert()
    RETURNS trigger
    LANGUAGE plpgsql
    SECURITY DEFINER
    SET search_path TO 'public'
    AS $fn$
    BEGIN
      PERFORM public.ensure_referral_code_for_user(NEW.id);
      RETURN NEW;
    END;
    $fn$;

    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'profiles_create_referral_code') THEN
      CREATE TRIGGER profiles_create_referral_code
      AFTER INSERT ON public.profiles
      FOR EACH ROW
      EXECUTE FUNCTION public.create_referral_code_on_profile_insert();
    END IF;
  END IF;
END;
$$;