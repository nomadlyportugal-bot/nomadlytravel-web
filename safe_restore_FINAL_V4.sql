-- ============================================================
-- NOMADLY - Export complet de la base de données PostgreSQL
-- Compatible avec tout serveur PostgreSQL (OVH, etc.)
-- Généré le 2026-02-16
-- ============================================================

-- Activer l'extension UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- TYPES ENUM
-- ============================================================

DO $$ BEGIN
    CREATE TYPE app_role AS ENUM ('admin', 'moderator', 'user', 'owner');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;
DO $$ BEGIN
    CREATE TYPE badge_category AS ENUM ('rental', 'community', 'special');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;
DO $$ BEGIN
    CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;
DO $$ BEGIN
    CREATE TYPE contract_status AS ENUM ('draft', 'signed', 'active', 'completed', 'terminated');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;
DO $$ BEGIN
    CREATE TYPE difficulty_level AS ENUM ('easy', 'moderate', 'hard');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;
DO $$ BEGIN
    CREATE TYPE payment_method AS ENUM ('card', 'bank_transfer', 'paypal', 'other');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;
DO $$ BEGIN
    CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'failed', 'refunded');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;
DO $$ BEGIN
    CREATE TYPE post_type AS ENUM ('advice', 'experience', 'question', 'photo');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;
DO $$ BEGIN
    CREATE TYPE share_entity_type AS ENUM ('home', 'campervan', 'itinerary', 'community_post');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;
DO $$ BEGIN
    CREATE TYPE share_platform AS ENUM ('copy', 'whatsapp', 'facebook', 'x', 'instagram', 'native');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;
DO $$ BEGIN
    CREATE TYPE ticket_status AS ENUM ('open', 'in_progress', 'resolved', 'closed');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- ============================================================
-- TABLES
-- ============================================================

-- Profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY,
  first_name TEXT,
  last_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  phone TEXT,
  preferred_language TEXT DEFAULT 'fr',
  preferred_currency TEXT DEFAULT 'EUR',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  is_suspended BOOLEAN DEFAULT false,
  deleted_at TIMESTAMPTZ,
  email TEXT,
  username TEXT UNIQUE,
  address TEXT,
  nif TEXT,
  date_of_birth DATE,
  nationality TEXT,
  driving_license_number TEXT,
  driving_license_expiry DATE,
  driving_license_country TEXT
);

-- User roles
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  role app_role NOT NULL DEFAULT 'user',
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, role)
);

-- Campervans
CREATE TABLE IF NOT EXISTS public.campervans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL,
  license_plate TEXT NOT NULL UNIQUE,
  capacity INTEGER NOT NULL,
  price_per_day NUMERIC NOT NULL,
  description TEXT,
  location_city TEXT NOT NULL,
  location_country TEXT DEFAULT 'Portugal',
  latitude NUMERIC,
  longitude NUMERIC,
  main_photo_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  owner_verified BOOLEAN DEFAULT false,
  terms_accepted_at TIMESTAMPTZ,
  video_url TEXT,
  virtual_tour_url TEXT,
  contract_optional BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  is_electric BOOLEAN DEFAULT false,
  ical_export_token TEXT
);

CREATE INDEX IF NOT EXISTS idx_campervans_location ON public.campervans (location_city, location_country);
CREATE INDEX IF NOT EXISTS idx_campervans_price ON public.campervans (price_per_day);
CREATE INDEX IF NOT EXISTS idx_campervans_is_featured ON public.campervans (is_featured);
CREATE INDEX IF NOT EXISTS idx_campervans_is_electric ON public.campervans (is_electric);

-- Campervans public view
CREATE OR REPLACE VIEW public.campervans_public AS
  SELECT id, name, brand, model, year, capacity, price_per_day, location_city, location_country,
         main_photo_url, description, is_active, is_featured, is_electric, video_url, virtual_tour_url,
         owner_verified, created_at, latitude, longitude
  FROM public.campervans
  WHERE is_active = true AND owner_verified = true;

-- Campervan photos
CREATE TABLE IF NOT EXISTS public.campervan_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campervan_id UUID NOT NULL REFERENCES public.campervans(id) ON DELETE CASCADE,
  photo_url TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Campervan features
CREATE TABLE IF NOT EXISTS public.campervan_features (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campervan_id UUID NOT NULL REFERENCES public.campervans(id) ON DELETE CASCADE,
  feature_name TEXT NOT NULL,
  feature_value TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  is_paid BOOLEAN DEFAULT false,
  price_per_day NUMERIC DEFAULT 0,
  icon TEXT
);

-- Campervan pricing periods
CREATE TABLE IF NOT EXISTS public.campervan_pricing_periods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campervan_id UUID NOT NULL REFERENCES public.campervans(id) ON DELETE CASCADE,
  period_name TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  price_per_day NUMERIC NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pricing_campervan ON public.campervan_pricing_periods (campervan_id);
CREATE INDEX IF NOT EXISTS idx_pricing_dates ON public.campervan_pricing_periods (start_date, end_date);

-- Campervan translations
CREATE TABLE IF NOT EXISTS public.campervan_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campervan_id UUID NOT NULL REFERENCES public.campervans(id) ON DELETE CASCADE,
  language TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(campervan_id, language)
);

CREATE INDEX IF NOT EXISTS idx_campervan_translations_campervan_id ON public.campervan_translations (campervan_id);
CREATE INDEX IF NOT EXISTS idx_campervan_translations_language ON public.campervan_translations (language);

-- Campervan availability
CREATE TABLE IF NOT EXISTS public.campervan_availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campervan_id UUID NOT NULL REFERENCES public.campervans(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_available BOOLEAN DEFAULT true
);

CREATE INDEX IF NOT EXISTS idx_campervan_availability_dates ON public.campervan_availability (start_date, end_date);

-- Campervan calendar syncs
CREATE TABLE IF NOT EXISTS public.campervan_calendar_syncs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campervan_id UUID NOT NULL REFERENCES public.campervans(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  ical_url TEXT NOT NULL,
  last_synced_at TIMESTAMPTZ,
  sync_status TEXT DEFAULT 'pending',
  error_message TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_calendar_syncs_campervan ON public.campervan_calendar_syncs (campervan_id);

-- External blocked dates
CREATE TABLE IF NOT EXISTS public.external_blocked_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campervan_id UUID NOT NULL REFERENCES public.campervans(id) ON DELETE CASCADE,
  calendar_sync_id UUID REFERENCES public.campervan_calendar_syncs(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  event_summary TEXT,
  event_uid TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_external_blocked_dates_campervan ON public.external_blocked_dates (campervan_id);
CREATE INDEX IF NOT EXISTS idx_external_blocked_dates_dates ON public.external_blocked_dates (start_date, end_date);

-- Bookings
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  campervan_id UUID NOT NULL REFERENCES public.campervans(id),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_price NUMERIC NOT NULL,
  status booking_status DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_bookings_user ON public.bookings (user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_campervan ON public.bookings (campervan_id);
CREATE INDEX IF NOT EXISTS idx_bookings_dates ON public.bookings (start_date, end_date);

-- Booking options
CREATE TABLE IF NOT EXISTS public.booking_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  feature_id UUID NOT NULL REFERENCES public.campervan_features(id),
  price_per_day NUMERIC NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Booking payments
CREATE TABLE IF NOT EXISTS public.booking_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  stripe_payment_intent_id TEXT NOT NULL UNIQUE,
  stripe_charge_id TEXT,
  amount INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'eur',
  platform_fee INTEGER NOT NULL,
  owner_amount INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  captured_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Booking reminders
CREATE TABLE IF NOT EXISTS public.booking_reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  reminder_type TEXT NOT NULL,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(booking_id, reminder_type)
);

CREATE INDEX IF NOT EXISTS idx_booking_reminders_booking ON public.booking_reminders (booking_id);

-- Check-ins
CREATE TABLE IF NOT EXISTS public.check_ins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id),
  check_in_date TIMESTAMPTZ DEFAULT now(),
  mileage_start INTEGER NOT NULL,
  fuel_level_start INTEGER,
  vehicle_condition_notes TEXT,
  photos_urls TEXT[],
  performed_by UUID,
  created_at TIMESTAMPTZ DEFAULT now(),
  exterior_condition JSONB DEFAULT '{}'::jsonb,
  interior_condition JSONB DEFAULT '{}'::jsonb,
  equipment_checklist JSONB DEFAULT '{}'::jsonb,
  signature_url TEXT
);

-- Check-outs
CREATE TABLE IF NOT EXISTS public.check_outs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id),
  check_out_date TIMESTAMPTZ DEFAULT now(),
  mileage_end INTEGER NOT NULL,
  fuel_level_end INTEGER,
  vehicle_condition_notes TEXT,
  damage_reported BOOLEAN DEFAULT false,
  damage_description TEXT,
  photos_urls TEXT[],
  performed_by UUID,
  created_at TIMESTAMPTZ DEFAULT now(),
  exterior_condition JSONB DEFAULT '{}'::jsonb,
  interior_condition JSONB DEFAULT '{}'::jsonb,
  equipment_checklist JSONB DEFAULT '{}'::jsonb,
  signature_url TEXT
);

-- Reviews
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id),
  reviewer_id UUID NOT NULL,
  campervan_id UUID REFERENCES public.campervans(id),
  rating INTEGER NOT NULL,
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Owner reviews
CREATE TABLE IF NOT EXISTS public.owner_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL UNIQUE REFERENCES public.bookings(id),
  reviewer_id UUID NOT NULL,
  owner_id UUID NOT NULL,
  rating INTEGER NOT NULL,
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Invoices
CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.bookings(id),
  user_id UUID NOT NULL,
  invoice_number TEXT NOT NULL UNIQUE,
  invoice_type TEXT DEFAULT 'rental',
  issued_at TIMESTAMPTZ DEFAULT now(),
  customer_name TEXT NOT NULL,
  customer_email TEXT,
  customer_address TEXT,
  customer_nif TEXT,
  items JSONB DEFAULT '[]'::jsonb,
  subtotal NUMERIC NOT NULL,
  tax_rate NUMERIC DEFAULT 23,
  tax_amount NUMERIC NOT NULL,
  total NUMERIC NOT NULL,
  currency TEXT DEFAULT 'EUR',
  status TEXT DEFAULT 'issued',
  pdf_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_invoices_user_id ON public.invoices (user_id);
CREATE INDEX IF NOT EXISTS idx_invoices_booking_id ON public.invoices (booking_id);
CREATE INDEX IF NOT EXISTS idx_invoices_invoice_number ON public.invoices (invoice_number);

-- Payments
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.bookings(id),
  amount NUMERIC NOT NULL,
  currency TEXT DEFAULT 'EUR',
  payment_method payment_method DEFAULT 'card',
  status payment_status DEFAULT 'pending',
  stripe_payment_id TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Community posts
CREATE TABLE IF NOT EXISTS public.community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL,
  title TEXT,
  content TEXT NOT NULL,
  post_type post_type DEFAULT 'experience',
  tags TEXT[],
  photos_urls TEXT[],
  is_flagged BOOLEAN DEFAULT false,
  is_moderated BOOLEAN DEFAULT false,
  itinerary_id UUID,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_community_posts_author ON public.community_posts (author_id);
CREATE INDEX IF NOT EXISTS idx_community_posts_type ON public.community_posts (post_type);
CREATE INDEX IF NOT EXISTS idx_community_posts_itinerary_id ON public.community_posts (itinerary_id);

-- Post likes
CREATE TABLE IF NOT EXISTS public.post_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(post_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_post_likes_post ON public.post_likes (post_id);

-- Post comments
CREATE TABLE IF NOT EXISTS public.post_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL,
  content TEXT NOT NULL,
  parent_comment_id UUID REFERENCES public.post_comments(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_post_comments_post ON public.post_comments (post_id);
CREATE INDEX IF NOT EXISTS idx_post_comments_post_id ON public.post_comments (post_id);
CREATE INDEX IF NOT EXISTS idx_post_comments_parent ON public.post_comments (parent_comment_id);

-- User follows
CREATE TABLE IF NOT EXISTS public.user_follows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id UUID NOT NULL,
  following_id UUID NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(follower_id, following_id)
);

-- User favorites
CREATE TABLE IF NOT EXISTS public.user_favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  campervan_id UUID NOT NULL REFERENCES public.campervans(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, campervan_id)
);

-- Conversations
CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  last_message_at TIMESTAMPTZ
);

-- Conversation participants
CREATE TABLE IF NOT EXISTS public.conversation_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  joined_at TIMESTAMPTZ DEFAULT now(),
  last_read_at TIMESTAMPTZ,
  consent_given_at TIMESTAMPTZ,
  UNIQUE(conversation_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_conversation_participants_conversation_id ON public.conversation_participants (conversation_id);
CREATE INDEX IF NOT EXISTS idx_conversation_participants_user_id ON public.conversation_participants (user_id);

-- Messages
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL,
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  attachments TEXT[],
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON public.messages (conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.messages (created_at DESC);

-- Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT,
  link TEXT,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON public.notifications (user_id, is_read, created_at);

-- Notification preferences
CREATE TABLE IF NOT EXISTS public.notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  email_booking_confirmed BOOLEAN DEFAULT true,
  email_booking_cancelled BOOLEAN DEFAULT true,
  email_payment_received BOOLEAN DEFAULT true,
  email_new_review BOOLEAN DEFAULT true,
  email_marketing BOOLEAN DEFAULT false,
  push_new_booking BOOLEAN DEFAULT true,
  push_new_message BOOLEAN DEFAULT true,
  push_booking_reminder BOOLEAN DEFAULT true,
  inapp_booking_status BOOLEAN DEFAULT true,
  inapp_new_follower BOOLEAN DEFAULT true,
  inapp_post_like BOOLEAN DEFAULT true,
  inapp_post_comment BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Itineraries
CREATE TABLE IF NOT EXISTS public.itineraries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  duration_days INTEGER NOT NULL,
  difficulty difficulty_level DEFAULT 'moderate',
  total_distance_km NUMERIC,
  eco_score INTEGER,
  cover_photo_url TEXT,
  is_public BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  tags TEXT[],
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_itineraries_public ON public.itineraries (is_public, is_featured);
CREATE INDEX IF NOT EXISTS idx_itineraries_tags ON public.itineraries USING gin (tags);

-- Add FK for community_posts.itinerary_id
DO $$ BEGIN
    ALTER TABLE public.community_posts ADD CONSTRAINT community_posts_itinerary_id_fkey 
    FOREIGN KEY (itinerary_id) REFERENCES public.itineraries(id);
EXCEPTION
    WHEN duplicate_object THEN null;
    WHEN duplicate_table THEN null; -- Just in case
END $$;

-- Itinerary stops
CREATE TABLE IF NOT EXISTS public.itinerary_stops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  itinerary_id UUID NOT NULL REFERENCES public.itineraries(id) ON DELETE CASCADE,
  place_name TEXT NOT NULL,
  description TEXT,
  latitude NUMERIC NOT NULL,
  longitude NUMERIC NOT NULL,
  stop_order INTEGER NOT NULL,
  suggested_duration_hours NUMERIC,
  activities TEXT[],
  photos_urls TEXT[],
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_itinerary_stops_order ON public.itinerary_stops (itinerary_id, stop_order);

-- Guides
CREATE TABLE IF NOT EXISTS public.guides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  content TEXT[] DEFAULT '{}',
  category TEXT NOT NULL,
  image_url TEXT,
  read_time TEXT,
  is_published BOOLEAN DEFAULT true,
  display_order INTEGER,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Contact messages
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'new',
  admin_notes TEXT,
  replied_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON public.contact_messages (status);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at ON public.contact_messages (created_at DESC);

-- Contract templates
CREATE TABLE IF NOT EXISTS public.contract_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_name TEXT NOT NULL,
  country_code TEXT NOT NULL,
  language TEXT DEFAULT 'pt',
  legal_clauses JSONB DEFAULT '[]'::jsonb,
  mandatory_fields TEXT[],
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(country_code, language, is_active)
);

-- Rental contracts
CREATE TABLE IF NOT EXISTS public.rental_contracts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id),
  template_id UUID REFERENCES public.contract_templates(id),
  owner_id UUID NOT NULL,
  renter_id UUID NOT NULL,
  contract_data JSONB DEFAULT '{}'::jsonb,
  status contract_status DEFAULT 'draft',
  owner_signature TEXT,
  owner_signed_at TIMESTAMPTZ,
  renter_signature TEXT,
  renter_signed_at TIMESTAMPTZ,
  pdf_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Owner contract templates
CREATE TABLE IF NOT EXISTS public.owner_contract_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL,
  template_name TEXT NOT NULL DEFAULT 'Mon contrat',
  custom_clauses JSONB DEFAULT '[]'::jsonb,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Owner documents
CREATE TABLE IF NOT EXISTS public.owner_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL,
  document_type TEXT NOT NULL,
  document_url TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  admin_notes TEXT,
  verified_at TIMESTAMPTZ,
  verified_by UUID,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(owner_id, document_type)
);

-- Owner Stripe accounts
CREATE TABLE IF NOT EXISTS public.owner_stripe_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL UNIQUE,
  stripe_account_id TEXT NOT NULL UNIQUE,
  charges_enabled BOOLEAN DEFAULT false,
  payouts_enabled BOOLEAN DEFAULT false,
  onboarding_completed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Owner transfers
CREATE TABLE IF NOT EXISTS public.owner_transfers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_payment_id UUID,
  owner_id UUID NOT NULL,
  stripe_transfer_id TEXT NOT NULL UNIQUE,
  amount INTEGER NOT NULL,
  currency TEXT DEFAULT 'eur',
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Owner subscriptions
CREATE TABLE IF NOT EXISTS public.owner_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL UNIQUE,
  status TEXT DEFAULT 'trial',
  stripe_subscription_id TEXT,
  stripe_customer_id TEXT,
  trial_started_at TIMESTAMPTZ DEFAULT now(),
  first_booking_completed_at TIMESTAMPTZ,
  subscription_started_at TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_owner_subscriptions_owner_id ON public.owner_subscriptions (owner_id);
CREATE INDEX IF NOT EXISTS idx_owner_subscriptions_status ON public.owner_subscriptions (status);

-- Moderation actions
CREATE TABLE IF NOT EXISTS public.moderation_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  moderator_id UUID NOT NULL,
  post_id UUID REFERENCES public.community_posts(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Admin actions
CREATE TABLE IF NOT EXISTS public.admin_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID,
  action_type TEXT NOT NULL,
  target_user_id UUID,
  details JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_actions_admin_id ON public.admin_actions (admin_id);
CREATE INDEX IF NOT EXISTS idx_admin_actions_target_user_id ON public.admin_actions (target_user_id);

-- Platform stats
CREATE TABLE IF NOT EXISTS public.platform_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL UNIQUE,
  total_campervans INTEGER DEFAULT 0,
  total_bookings INTEGER DEFAULT 0,
  total_revenue_paid NUMERIC DEFAULT 0,
  average_price_per_day NUMERIC DEFAULT 0,
  average_occupancy_rate NUMERIC DEFAULT 0,
  average_owner_rating NUMERIC DEFAULT 0,
  total_reviews INTEGER DEFAULT 0,
  pending_documents INTEGER DEFAULT 0
);

-- Push subscriptions
CREATE TABLE IF NOT EXISTS public.push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  endpoint TEXT NOT NULL,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, endpoint)
);

-- Share tracking
CREATE TABLE IF NOT EXISTS public.share_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  entity_type share_entity_type NOT NULL,
  entity_id TEXT,
  platform share_platform NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Referral codes
CREATE TABLE IF NOT EXISTS public.referral_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  code TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Referral uses
CREATE TABLE IF NOT EXISTS public.referral_uses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code_id UUID NOT NULL REFERENCES public.referral_codes(id),
  referred_user_id UUID NOT NULL UNIQUE,
  referrer_user_id UUID NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Kids profiles
CREATE TABLE IF NOT EXISTS public.kids_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL,
  name TEXT NOT NULL,
  age INTEGER NOT NULL,
  avatar_emoji TEXT DEFAULT '🧒',
  current_level INTEGER DEFAULT 1,
  total_xp INTEGER DEFAULT 0,
  current_element_id UUID,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Kids elements
CREATE TABLE IF NOT EXISTS public.kids_elements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  emoji TEXT NOT NULL,
  color TEXT NOT NULL,
  description TEXT NOT NULL,
  display_order INTEGER NOT NULL,
  missions_required_per_level INTEGER DEFAULT 3
);

DO $$ BEGIN
    ALTER TABLE public.kids_profiles ADD CONSTRAINT kids_profiles_current_element_id_fkey 
    FOREIGN KEY (current_element_id) REFERENCES public.kids_elements(id);
EXCEPTION
    WHEN duplicate_object THEN null;
    WHEN duplicate_table THEN null; -- Just in case
END $$;

-- Kids missions
CREATE TABLE IF NOT EXISTS public.kids_missions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  element_id UUID NOT NULL REFERENCES public.kids_elements(id),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  emoji TEXT DEFAULT '🎯',
  difficulty INTEGER DEFAULT 1,
  xp_reward INTEGER DEFAULT 10,
  is_secret BOOLEAN DEFAULT false,
  environment TEXT,
  min_age INTEGER,
  max_age INTEGER,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Kids badges
CREATE TABLE IF NOT EXISTS public.kids_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  emoji TEXT NOT NULL,
  badge_type TEXT DEFAULT 'element',
  element_id UUID REFERENCES public.kids_elements(id),
  required_missions INTEGER DEFAULT 1
);

-- Kids completed missions
CREATE TABLE IF NOT EXISTS public.kids_completed_missions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kid_id UUID NOT NULL REFERENCES public.kids_profiles(id) ON DELETE CASCADE,
  mission_id UUID NOT NULL REFERENCES public.kids_missions(id),
  validated_by UUID NOT NULL,
  photo_url TEXT,
  note TEXT,
  xp_earned INTEGER DEFAULT 10,
  completed_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(kid_id, mission_id)
);

-- Kids daily missions
CREATE TABLE IF NOT EXISTS public.kids_daily_missions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kid_id UUID NOT NULL REFERENCES public.kids_profiles(id) ON DELETE CASCADE,
  mission_id UUID NOT NULL REFERENCES public.kids_missions(id),
  assigned_date DATE DEFAULT CURRENT_DATE,
  is_completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMPTZ,
  UNIQUE(kid_id, assigned_date, mission_id)
);

-- Kids earned badges
CREATE TABLE IF NOT EXISTS public.kids_earned_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kid_id UUID NOT NULL REFERENCES public.kids_profiles(id) ON DELETE CASCADE,
  badge_id UUID NOT NULL REFERENCES public.kids_badges(id),
  earned_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(kid_id, badge_id)
);

-- ============================================================
-- FONCTIONS
-- ============================================================

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION public.generate_invoice_number()
RETURNS TEXT AS $$
DECLARE
  current_year TEXT;
  next_number INTEGER;
  invoice_number TEXT;
BEGIN
  current_year := TO_CHAR(NOW(), 'YYYY');
  SELECT COALESCE(MAX(
    CAST(SPLIT_PART(invoice_number, '-', 3) AS INTEGER)
  ), 0) + 1
  INTO next_number
  FROM invoices
  WHERE invoice_number LIKE 'NOMADLY-' || current_year || '-%';
  invoice_number := 'NOMADLY-' || current_year || '-' || LPAD(next_number::TEXT, 5, '0');
  RETURN invoice_number;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION public.get_campervan_price(p_campervan_id UUID, p_date DATE)
RETURNS NUMERIC AS $$
DECLARE
  v_period_price NUMERIC;
  v_base_price NUMERIC;
BEGIN
  SELECT price_per_day INTO v_period_price
  FROM public.campervan_pricing_periods
  WHERE campervan_id = p_campervan_id
    AND p_date BETWEEN start_date AND end_date
  LIMIT 1;
  IF v_period_price IS NOT NULL THEN
    RETURN v_period_price;
  END IF;
  SELECT price_per_day INTO v_base_price
  FROM public.campervans
  WHERE id = p_campervan_id;
  RETURN v_base_price;
END;
$$ LANGUAGE plpgsql STABLE;

CREATE OR REPLACE FUNCTION public.check_booking_overlap()
RETURNS TRIGGER AS $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.bookings
    WHERE campervan_id = NEW.campervan_id
      AND id != COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::uuid)
      AND status IN ('pending', 'confirmed', 'in_progress')
      AND daterange(start_date, end_date, '[]') && daterange(NEW.start_date, NEW.end_date, '[]')
  ) THEN
    RAISE EXCEPTION 'Ces dates chevauchent une réservation existante';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION public.update_conversation_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.conversations
  SET last_message_at = NEW.created_at,
      updated_at = NEW.created_at
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION public.limit_featured_campervans()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_featured = TRUE THEN
    IF (SELECT COUNT(*) FROM public.campervans WHERE is_featured = TRUE AND id != NEW.id) >= 6 THEN
      RAISE EXCEPTION 'Maximum 6 camping-cars peuvent être mis en avant simultanément';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION public.ensure_single_default_template()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_default = true THEN
    UPDATE owner_contract_templates
    SET is_default = false
    WHERE owner_id = NEW.owner_id AND id != NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION public.update_platform_stats()
RETURNS VOID AS $$
BEGIN
  INSERT INTO public.platform_stats (
    date, total_campervans, total_bookings, total_revenue_paid,
    average_price_per_day, average_occupancy_rate, average_owner_rating
  )
  SELECT
    CURRENT_DATE,
    (SELECT COUNT(*) FROM campervans WHERE is_active = true),
    (SELECT COUNT(*) FROM bookings WHERE status = 'completed'),
    (SELECT COALESCE(SUM(total_price), 0) FROM bookings WHERE status = 'completed'),
    (SELECT COALESCE(AVG(price_per_day), 0) FROM campervans WHERE is_active = true),
    65.0,
    (SELECT COALESCE(AVG(rating), 0) FROM reviews)
  ON CONFLICT (date) DO UPDATE SET
    total_campervans = EXCLUDED.total_campervans,
    total_bookings = EXCLUDED.total_bookings,
    total_revenue_paid = EXCLUDED.total_revenue_paid,
    average_price_per_day = EXCLUDED.average_price_per_day,
    average_occupancy_rate = EXCLUDED.average_occupancy_rate,
    average_owner_rating = EXCLUDED.average_owner_rating;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- TRIGGERS
-- ============================================================

DROP TRIGGER IF EXISTS check_booking_overlap_trigger ON public.bookings;
CREATE TRIGGER check_booking_overlap_trigger
  BEFORE INSERT OR UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.check_booking_overlap();

DROP TRIGGER IF EXISTS update_bookings_updated_at ON public.bookings;
CREATE TRIGGER update_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_campervans_updated_at ON public.campervans;
CREATE TRIGGER update_campervans_updated_at
  BEFORE UPDATE ON public.campervans
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_conversation_timestamp_trigger ON public.messages;
CREATE TRIGGER update_conversation_timestamp_trigger
  AFTER INSERT ON public.messages
  FOR EACH ROW EXECUTE FUNCTION public.update_conversation_timestamp();

DROP TRIGGER IF EXISTS limit_featured_campervans_trigger ON public.campervans;
CREATE TRIGGER limit_featured_campervans_trigger
  BEFORE INSERT OR UPDATE ON public.campervans
  FOR EACH ROW EXECUTE FUNCTION public.limit_featured_campervans();

DROP TRIGGER IF EXISTS ensure_single_default_template_trigger ON public.owner_contract_templates;
CREATE TRIGGER ensure_single_default_template_trigger
  BEFORE INSERT OR UPDATE ON public.owner_contract_templates
  FOR EACH ROW EXECUTE FUNCTION public.ensure_single_default_template();

-- ============================================================
-- FIN DE L'EXPORT
-- Compatible avec PostgreSQL 14+ sur OVH ou tout autre hébergeur
-- ============================================================

-- ============================================================
-- FIX: Restoration des droits ADMIN
-- ============================================================
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::app_role
FROM auth.users
WHERE email = 'franck.salomon.84@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;

-- Verification
SELECT * FROM public.user_roles WHERE role = 'admin';
