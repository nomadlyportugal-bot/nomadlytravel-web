-- Migration 002: Row Level Security (RLS) Policies
-- ================================================

-- Activation RLS sur toutes les tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campervans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campervan_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campervan_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campervan_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rental_contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.check_ins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.check_outs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itineraries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itinerary_stops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_itineraries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.owner_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reported_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_metadata ENABLE ROW LEVEL SECURITY;

-- ======================================
-- PROFILES Policies
-- ======================================
CREATE POLICY "Profiles are viewable by everyone"
ON public.profiles FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id);

-- ======================================
-- USER_ROLES Policies
-- ======================================
CREATE POLICY "User roles viewable by authenticated users"
ON public.user_roles FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Only admins can manage roles"
ON public.user_roles FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- ======================================
-- CAMPERVANS Policies
-- ======================================
CREATE POLICY "Campervans are viewable by everyone"
ON public.campervans FOR SELECT
TO authenticated
USING (is_active = true OR owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can insert own campervans"
ON public.campervans FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners and admins can update campervans"
ON public.campervans FOR UPDATE
TO authenticated
USING (auth.uid() = owner_id OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Owners and admins can delete campervans"
ON public.campervans FOR DELETE
TO authenticated
USING (auth.uid() = owner_id OR public.has_role(auth.uid(), 'admin'));

-- ======================================
-- CAMPERVAN_PHOTOS Policies
-- ======================================
CREATE POLICY "Campervan photos viewable by everyone"
ON public.campervan_photos FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.campervans
    WHERE id = campervan_id AND is_active = true
  )
  OR EXISTS (
    SELECT 1 FROM public.campervans
    WHERE id = campervan_id AND owner_id = auth.uid()
  )
  OR public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Owners can manage photos"
ON public.campervan_photos FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.campervans
    WHERE id = campervan_id AND owner_id = auth.uid()
  )
  OR public.has_role(auth.uid(), 'admin')
);

-- ======================================
-- CAMPERVAN_FEATURES Policies
-- ======================================
CREATE POLICY "Features viewable by everyone"
ON public.campervan_features FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.campervans
    WHERE id = campervan_id AND is_active = true
  )
  OR EXISTS (
    SELECT 1 FROM public.campervans
    WHERE id = campervan_id AND owner_id = auth.uid()
  )
);

CREATE POLICY "Owners can manage features"
ON public.campervan_features FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.campervans
    WHERE id = campervan_id AND owner_id = auth.uid()
  )
  OR public.has_role(auth.uid(), 'admin')
);

-- ======================================
-- CAMPERVAN_AVAILABILITY Policies
-- ======================================
CREATE POLICY "Availability viewable by everyone"
ON public.campervan_availability FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Owners can manage availability"
ON public.campervan_availability FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.campervans
    WHERE id = campervan_id AND owner_id = auth.uid()
  )
  OR public.has_role(auth.uid(), 'admin')
);

-- ======================================
-- BOOKINGS Policies
-- ======================================
CREATE POLICY "Users can view own bookings"
ON public.bookings FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id 
  OR auth.uid() IN (
    SELECT owner_id FROM public.campervans WHERE id = campervan_id
  )
  OR public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Users can create bookings"
ON public.bookings FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users and admins can update bookings"
ON public.bookings FOR UPDATE
TO authenticated
USING (
  auth.uid() = user_id 
  OR public.has_role(auth.uid(), 'admin')
);

-- ======================================
-- RENTAL_CONTRACTS Policies
-- ======================================
CREATE POLICY "Contracts viewable by parties"
ON public.rental_contracts FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.bookings b
    WHERE b.id = booking_id AND (
      b.user_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.campervans c
        WHERE c.id = b.campervan_id AND c.owner_id = auth.uid()
      )
    )
  )
  OR public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Contracts can be updated by parties"
ON public.rental_contracts FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.bookings b
    WHERE b.id = booking_id AND (
      b.user_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.campervans c
        WHERE c.id = b.campervan_id AND c.owner_id = auth.uid()
      )
    )
  )
  OR public.has_role(auth.uid(), 'admin')
);

-- ======================================
-- CHECK_INS & CHECK_OUTS Policies
-- ======================================
CREATE POLICY "Check-ins viewable by parties"
ON public.check_ins FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.bookings b
    WHERE b.id = booking_id AND (
      b.user_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.campervans c
        WHERE c.id = b.campervan_id AND c.owner_id = auth.uid()
      )
    )
  )
  OR public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Check-ins manageable by parties"
ON public.check_ins FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.bookings b
    WHERE b.id = booking_id AND (
      b.user_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.campervans c
        WHERE c.id = b.campervan_id AND c.owner_id = auth.uid()
      )
    )
  )
  OR public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Check-outs viewable by parties"
ON public.check_outs FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.bookings b
    WHERE b.id = booking_id AND (
      b.user_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.campervans c
        WHERE c.id = b.campervan_id AND c.owner_id = auth.uid()
      )
    )
  )
  OR public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Check-outs manageable by parties"
ON public.check_outs FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.bookings b
    WHERE b.id = booking_id AND (
      b.user_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.campervans c
        WHERE c.id = b.campervan_id AND c.owner_id = auth.uid()
      )
    )
  )
  OR public.has_role(auth.uid(), 'admin')
);

-- ======================================
-- ITINERARIES Policies
-- ======================================
CREATE POLICY "Public itineraries viewable by everyone"
ON public.itineraries FOR SELECT
TO authenticated
USING (
  is_public = true 
  OR created_by = auth.uid() 
  OR public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Authenticated users can create itineraries"
ON public.itineraries FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Creators and admins can update itineraries"
ON public.itineraries FOR UPDATE
TO authenticated
USING (
  auth.uid() = created_by 
  OR public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Creators and admins can delete itineraries"
ON public.itineraries FOR DELETE
TO authenticated
USING (
  auth.uid() = created_by 
  OR public.has_role(auth.uid(), 'admin')
);

-- ======================================
-- ITINERARY_STOPS Policies
-- ======================================
CREATE POLICY "Stops viewable for accessible itineraries"
ON public.itinerary_stops FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.itineraries i
    WHERE i.id = itinerary_id AND (
      i.is_public = true 
      OR i.created_by = auth.uid()
      OR public.has_role(auth.uid(), 'admin')
    )
  )
);

CREATE POLICY "Stops manageable by itinerary creators"
ON public.itinerary_stops FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.itineraries i
    WHERE i.id = itinerary_id AND (
      i.created_by = auth.uid()
      OR public.has_role(auth.uid(), 'admin')
    )
  )
);

-- ======================================
-- USER_ITINERARIES Policies
-- ======================================
CREATE POLICY "Users can view own itineraries"
ON public.user_itineraries FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own itineraries"
ON public.user_itineraries FOR ALL
TO authenticated
USING (auth.uid() = user_id);

-- ======================================
-- COMMUNITY_POSTS Policies
-- ======================================
CREATE POLICY "Posts are viewable by everyone"
ON public.community_posts FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can create posts"
ON public.community_posts FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors and moderators can update posts"
ON public.community_posts FOR UPDATE
TO authenticated
USING (
  auth.uid() = author_id 
  OR public.has_role(auth.uid(), 'moderator') 
  OR public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Authors and moderators can delete posts"
ON public.community_posts FOR DELETE
TO authenticated
USING (
  auth.uid() = author_id 
  OR public.has_role(auth.uid(), 'moderator') 
  OR public.has_role(auth.uid(), 'admin')
);

-- ======================================
-- POST_LIKES Policies
-- ======================================
CREATE POLICY "Likes are viewable by everyone"
ON public.post_likes FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can manage own likes"
ON public.post_likes FOR ALL
TO authenticated
USING (auth.uid() = user_id);

-- ======================================
-- POST_COMMENTS Policies
-- ======================================
CREATE POLICY "Comments are viewable by everyone"
ON public.post_comments FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can create comments"
ON public.post_comments FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors and moderators can update comments"
ON public.post_comments FOR UPDATE
TO authenticated
USING (
  auth.uid() = author_id 
  OR public.has_role(auth.uid(), 'moderator') 
  OR public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Authors and moderators can delete comments"
ON public.post_comments FOR DELETE
TO authenticated
USING (
  auth.uid() = author_id 
  OR public.has_role(auth.uid(), 'moderator') 
  OR public.has_role(auth.uid(), 'admin')
);

-- ======================================
-- USER_FOLLOWS Policies
-- ======================================
CREATE POLICY "Follows are viewable by everyone"
ON public.user_follows FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can manage own follows"
ON public.user_follows FOR ALL
TO authenticated
USING (auth.uid() = follower_id);

-- ======================================
-- REVIEWS Policies
-- ======================================
CREATE POLICY "Reviews are viewable by everyone"
ON public.reviews FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can create reviews for their bookings"
ON public.reviews FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = reviewer_id
  AND EXISTS (
    SELECT 1 FROM public.bookings
    WHERE id = booking_id AND user_id = auth.uid()
  )
);

CREATE POLICY "Authors can update own reviews"
ON public.reviews FOR UPDATE
TO authenticated
USING (auth.uid() = reviewer_id);

-- ======================================
-- OWNER_REVIEWS Policies
-- ======================================
CREATE POLICY "Owner reviews are viewable by everyone"
ON public.owner_reviews FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Owners can create reviews"
ON public.owner_reviews FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = reviewer_id);

CREATE POLICY "Authors can update own owner reviews"
ON public.owner_reviews FOR UPDATE
TO authenticated
USING (auth.uid() = reviewer_id);

-- ======================================
-- PAYMENTS Policies
-- ======================================
CREATE POLICY "Users can view own payments"
ON public.payments FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id 
  OR public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "System can create payments"
ON public.payments FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- ======================================
-- REFUNDS Policies
-- ======================================
CREATE POLICY "Users can view own refunds"
ON public.refunds FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.payments p
    WHERE p.id = payment_id AND p.user_id = auth.uid()
  )
  OR public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Admins can create refunds"
ON public.refunds FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ======================================
-- SUPPORT_TICKETS Policies
-- ======================================
CREATE POLICY "Users can view own tickets"
ON public.support_tickets FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id 
  OR auth.uid() = assigned_to
  OR public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Users can create tickets"
ON public.support_tickets FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users and admins can update tickets"
ON public.support_tickets FOR UPDATE
TO authenticated
USING (
  auth.uid() = user_id 
  OR public.has_role(auth.uid(), 'admin')
);

-- ======================================
-- REPORTED_CONTENT Policies
-- ======================================
CREATE POLICY "Users can view own reports"
ON public.reported_content FOR SELECT
TO authenticated
USING (
  auth.uid() = reporter_id 
  OR public.has_role(auth.uid(), 'moderator')
  OR public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Users can create reports"
ON public.reported_content FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = reporter_id);

-- ======================================
-- MODERATION_ACTIONS Policies
-- ======================================
CREATE POLICY "Moderators can view actions"
ON public.moderation_actions FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'moderator')
  OR public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Moderators can create actions"
ON public.moderation_actions FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'moderator')
  OR public.has_role(auth.uid(), 'admin')
);

-- ======================================
-- SEO_METADATA Policies
-- ======================================
CREATE POLICY "SEO metadata viewable by everyone"
ON public.seo_metadata FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Admins can manage SEO metadata"
ON public.seo_metadata FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));