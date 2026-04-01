-- Migration to fix Supabase security failures
-- Enabled RLS on all tables and defined baseline policies
-- Generated on: 2026-03-13

-- ============================================================
-- 1. ENABLE RLS ON ALL TABLES
-- ============================================================

DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (
        SELECT tablename 
        FROM pg_tables 
        WHERE schemaname = 'public' 
        AND rowsecurity = false
    ) 
    LOOP
        EXECUTE 'ALTER TABLE public.' || quote_ident(r.tablename) || ' ENABLE ROW LEVEL SECURITY;';
    END LOOP;
END $$;

-- ============================================================
-- 2. PUBLIC READ POLICIES (All users can view)
-- ============================================================

-- Tables that should be publicly viewable (read-only for everyone)
DO $$ 
DECLARE 
    tables TEXT[] := ARRAY[
        'campervans', 'campervan_photos', 'campervan_features', 'campervan_pricing_periods', 
        'campervan_translations', 'campervan_availability', 'itineraries', 'itinerary_stops', 
        'guides', 'kids_elements', 'kids_missions', 'kids_badges', 'external_blocked_dates',
        'platform_stats', 'contract_templates'
    ];
    t TEXT;
BEGIN
    FOR t IN SELECT unnest(tables) LOOP
        EXECUTE format('DROP POLICY IF EXISTS "Public can view %I" ON public.%I', t, t);
        EXECUTE format('CREATE POLICY "Public can view %I" ON public.%I FOR SELECT USING (true)', t, t);
    END LOOP;
END $$;

-- ============================================================
-- 3. USER PRIVATE POLICIES (Own data only)
-- ============================================================

-- Tables where users only see/manage their own data
-- Bookings and related
DO $$ 
DECLARE 
    tables TEXT[] := ARRAY['bookings', 'booking_options', 'booking_payments', 'booking_reminders', 'check_ins', 'check_outs', 'invoices', 'payments', 'rental_contracts', 'owner_documents', 'owner_stripe_accounts', 'owner_subscriptions', 'owner_transfers', 'owner_contract_templates', 'push_subscriptions', 'referral_codes', 'user_favorites', 'notification_preferences'];
    t TEXT;
    uid_col TEXT;
BEGIN
    FOR t IN SELECT unnest(tables) LOOP
        -- Default to user_id or owner_id based on common patterns
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = t AND column_name = 'user_id') THEN
            uid_col := 'user_id';
        ELSIF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = t AND column_name = 'owner_id') THEN
            uid_col := 'owner_id';
        ELSIF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = t AND column_name = 'parent_id') THEN
            uid_col := 'parent_id';
        ELSE
            CONTINUE;
        END IF;

        EXECUTE format('DROP POLICY IF EXISTS "Users can manage own %I" ON public.%I', t, t);
        EXECUTE format('CREATE POLICY "Users can manage own %I" ON public.%I FOR ALL TO authenticated USING (auth.uid() = %I) WITH CHECK (auth.uid() = %I)', t, t, uid_col, uid_col);
    END LOOP;
END $$;

-- Conversations & Messages
DROP POLICY IF EXISTS "Users can see own conversations" ON public.conversations;
-- Conversations often don't have a user_id directly, they are joined via participants.
-- Participant-based check for conversations and messages:
DROP POLICY IF EXISTS "Users can see conversations they participate in" ON public.conversation_participants;
CREATE POLICY "Users can see conversations they participate in" ON public.conversation_participants FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can see messages in their conversations" ON public.messages;
CREATE POLICY "Users can see messages in their conversations" ON public.messages FOR SELECT TO authenticated 
USING (EXISTS (SELECT 1 FROM public.conversation_participants WHERE conversation_id = messages.conversation_id AND user_id = auth.uid()));

-- Notifications
DROP POLICY IF EXISTS "Users can view own notifications" ON public.notifications;
CREATE POLICY "Users can view own notifications" ON public.notifications FOR ALL TO authenticated USING (auth.uid() = user_id);

-- Kids Profiles (Parent access)
DROP POLICY IF EXISTS "Parents can manage own kids profiles" ON public.kids_profiles;
CREATE POLICY "Parents can manage own kids profiles" ON public.kids_profiles FOR ALL TO authenticated USING (auth.uid() = parent_id);

-- Reviews
DO $$ 
DECLARE 
    tables TEXT[] := ARRAY['reviews', 'owner_reviews'];
    t TEXT;
    reviewer_col TEXT;
BEGIN
    FOR t IN SELECT unnest(tables) LOOP
        reviewer_col := 'reviewer_id';
        EXECUTE format('DROP POLICY IF EXISTS "Users can manage own %I" ON public.%I', t, t);
        EXECUTE format('CREATE POLICY "Users can manage own %I" ON public.%I FOR ALL TO authenticated USING (auth.uid() = %I) WITH CHECK (auth.uid() = %I)', t, t, reviewer_col, reviewer_col);
        EXECUTE format('DROP POLICY IF EXISTS "Public can view %I" ON public.%I', t, t);
        EXECUTE format('CREATE POLICY "Public can view %I" ON public.%I FOR SELECT USING (true)', t, t);
    END LOOP;
END $$;

-- Community Posts & Comments
DO $$ 
DECLARE 
    tables TEXT[] := ARRAY['community_posts', 'post_comments', 'post_likes'];
    t TEXT;
    author_col TEXT;
BEGIN
    FOR t IN SELECT unnest(tables) LOOP
        IF t = 'community_posts' OR t = 'post_comments' THEN author_col := 'author_id'; ELSE author_col := 'user_id'; END IF;
        
        EXECUTE format('DROP POLICY IF EXISTS "Users can manage own %I" ON public.%I', t, t);
        EXECUTE format('CREATE POLICY "Users can manage own %I" ON public.%I FOR ALL TO authenticated USING (auth.uid() = %I) WITH CHECK (auth.uid() = %I)', t, t, author_col, author_col);
        EXECUTE format('DROP POLICY IF EXISTS "Public can view %I" ON public.%I', t, t);
        EXECUTE format('CREATE POLICY "Public can view %I" ON public.%I FOR SELECT USING (true)', t, t);
    END LOOP;
END $$;

-- ============================================================
-- 4. FIX VIEW SECURITY
-- ============================================================

-- Redefine view to remove SECURITY DEFINER
-- We drop and recreate to avoid "cannot drop columns" or "cannot change security properties" errors
DROP VIEW IF EXISTS public.campervans_public;
CREATE VIEW public.campervans_public WITH (security_invoker = true) AS
  SELECT id, name, brand, model, year, capacity, price_per_day, location_city, location_country,
         main_photo_url, description, is_active, is_featured, is_electric, video_url, virtual_tour_url,
         owner_verified, created_at, latitude, longitude
  FROM public.campervans
  WHERE is_active = true AND owner_verified = true;

-- ============================================================
-- 5. ADMIN/MODERATOR TABLES
-- ============================================================
-- These remain restrictive (RLS enabled, no public policies means denied by default)
-- Specific policies for 'admin' role could be added if rls_enabled.
