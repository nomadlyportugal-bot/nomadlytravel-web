-- Add username column to profiles for @mentions
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS username TEXT UNIQUE;
CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);

-- Trigger function for comment reply notifications
CREATE OR REPLACE FUNCTION public.notify_comment_reply()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  parent_author_id UUID;
  commenter_name TEXT;
BEGIN
  -- Only notify if this is a reply (has parent_comment_id)
  IF NEW.parent_comment_id IS NOT NULL THEN
    -- Get the parent comment author
    SELECT author_id INTO parent_author_id
    FROM post_comments
    WHERE id = NEW.parent_comment_id;
    
    -- Don't notify if replying to yourself
    IF parent_author_id IS NOT NULL AND parent_author_id != NEW.author_id THEN
      -- Get commenter name
      SELECT COALESCE(first_name || ' ' || last_name, 'Un utilisateur')
      INTO commenter_name
      FROM profiles WHERE id = NEW.author_id;
      
      INSERT INTO public.notifications (user_id, type, title, content, link)
      VALUES (
        parent_author_id,
        'comment_reply',
        'Nouvelle réponse',
        commenter_name || ' a répondu à votre commentaire',
        '/community/posts/' || NEW.post_id || '#comments'
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for comment replies
DROP TRIGGER IF EXISTS on_comment_reply ON public.post_comments;
CREATE TRIGGER on_comment_reply
  AFTER INSERT ON public.post_comments
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_comment_reply();

-- Trigger function for @mention notifications
CREATE OR REPLACE FUNCTION public.notify_mention()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  mentioned_username TEXT;
  mentioned_user_id UUID;
  commenter_name TEXT;
  mention_pattern TEXT := '@([a-zA-Z0-9_]+)';
  matches TEXT[];
BEGIN
  -- Get commenter name
  SELECT COALESCE(first_name || ' ' || last_name, 'Un utilisateur')
  INTO commenter_name
  FROM profiles WHERE id = NEW.author_id;
  
  -- Find all @mentions in the content
  FOR mentioned_username IN
    SELECT (regexp_matches(NEW.content, '@([a-zA-Z0-9_]+)', 'g'))[1]
  LOOP
    -- Find user by username
    SELECT id INTO mentioned_user_id
    FROM profiles
    WHERE username = mentioned_username;
    
    -- Create notification if user exists and is not the author
    IF mentioned_user_id IS NOT NULL AND mentioned_user_id != NEW.author_id THEN
      INSERT INTO public.notifications (user_id, type, title, content, link)
      VALUES (
        mentioned_user_id,
        'mention',
        'Vous avez été mentionné',
        commenter_name || ' vous a mentionné dans un commentaire',
        '/community/posts/' || NEW.post_id || '#comments'
      );
    END IF;
  END LOOP;
  
  RETURN NEW;
END;
$$;

-- Create trigger for mentions
DROP TRIGGER IF EXISTS on_comment_mention ON public.post_comments;
CREATE TRIGGER on_comment_mention
  AFTER INSERT ON public.post_comments
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_mention();