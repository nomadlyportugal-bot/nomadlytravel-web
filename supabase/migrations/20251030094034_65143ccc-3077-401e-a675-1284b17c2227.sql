-- Create storage bucket for community photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('community-photos', 'community-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for community photos
CREATE POLICY "Community photos are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'community-photos');

CREATE POLICY "Authenticated users can upload community photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'community-photos');

CREATE POLICY "Users can delete own photos"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'community-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Create notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT,
  link TEXT,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON public.notifications(user_id, is_read, created_at);

-- Enable RLS on notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Notifications policies
CREATE POLICY "Users can view own notifications"
ON public.notifications FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
ON public.notifications FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

-- Create user badges table
CREATE TABLE IF NOT EXISTS public.user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  badge_type TEXT NOT NULL,
  earned_at TIMESTAMPTZ DEFAULT now(),
  is_displayed BOOLEAN DEFAULT true,
  UNIQUE(user_id, badge_type)
);

-- Enable RLS on badges
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;

-- Badges policies
CREATE POLICY "Badges viewable by everyone"
ON public.user_badges FOR SELECT
USING (true);

CREATE POLICY "System can create badges"
ON public.user_badges FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Trigger for new follower notification
CREATE OR REPLACE FUNCTION public.notify_new_follower()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.notifications (user_id, type, title, content, link)
  VALUES (
    NEW.following_id,
    'new_follower',
    'Nouveau follower',
    (SELECT COALESCE(first_name || ' ' || last_name, 'Un utilisateur') FROM profiles WHERE id = NEW.follower_id) || ' vous suit maintenant',
    '/community/profile/' || NEW.follower_id
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_new_follower
AFTER INSERT ON public.user_follows
FOR EACH ROW EXECUTE FUNCTION public.notify_new_follower();

-- Trigger for post like notification
CREATE OR REPLACE FUNCTION public.notify_post_like()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.notifications (user_id, type, title, content, link)
  SELECT
    cp.author_id,
    'post_like',
    'Nouveau like',
    (SELECT COALESCE(first_name || ' ' || last_name, 'Un utilisateur') FROM profiles WHERE id = NEW.user_id) || ' a aimé votre post',
    '/community/posts/' || NEW.post_id
  FROM community_posts cp
  WHERE cp.id = NEW.post_id AND cp.author_id != NEW.user_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_post_like
AFTER INSERT ON public.post_likes
FOR EACH ROW EXECUTE FUNCTION public.notify_post_like();

-- Trigger for post comment notification
CREATE OR REPLACE FUNCTION public.notify_post_comment()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.notifications (user_id, type, title, content, link)
  SELECT
    cp.author_id,
    'post_comment',
    'Nouveau commentaire',
    (SELECT COALESCE(first_name || ' ' || last_name, 'Un utilisateur') FROM profiles WHERE id = NEW.author_id) || ' a commenté votre post',
    '/community/posts/' || NEW.post_id
  FROM community_posts cp
  WHERE cp.id = NEW.post_id AND cp.author_id != NEW.author_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_post_comment
AFTER INSERT ON public.post_comments
FOR EACH ROW EXECUTE FUNCTION public.notify_post_comment();