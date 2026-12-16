-- Add slug column to community_posts
ALTER TABLE community_posts ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE;

-- Create function to generate a valid SEO slug from the title
CREATE OR REPLACE FUNCTION generate_valid_slug(title TEXT)
RETURNS TEXT AS $$
DECLARE
  base_slug TEXT;
  final_slug TEXT;
BEGIN
  -- Lowercase and basic replace
  base_slug := lower(title);
  base_slug := regexp_replace(base_slug, '[^a-z0-9\s-]', '', 'g'); -- Remove special chars
  base_slug := regexp_replace(base_slug, '[\s]+', '-', 'g');      -- Replace spaces with hyphens
  base_slug := regexp_replace(base_slug, '-+', '-', 'g');         -- Remove duplicate hyphens
  base_slug := trim(both '-' from base_slug);                     -- Trim hyphens
  
  -- Prevent totally empty slugs
  IF base_slug IS NULL OR base_slug = '' THEN
    base_slug := 'post';
  END IF;

  -- Append random string or UUID part to guarantee uniqueness immediately and cheaply
  final_slug := base_slug || '-' || substr(md5(random()::text), 1, 6);

  RETURN final_slug;
END;
$$ LANGUAGE plpgsql;

-- Create the trigger function
CREATE OR REPLACE FUNCTION notify_community_post_slug()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.slug IS NULL AND NEW.title IS NOT NULL THEN
    NEW.slug := generate_valid_slug(NEW.title);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Attach trigger to the table
DROP TRIGGER IF EXISTS ensure_community_post_slug ON community_posts;
CREATE TRIGGER ensure_community_post_slug
BEFORE INSERT OR UPDATE ON community_posts
FOR EACH ROW
EXECUTE FUNCTION notify_community_post_slug();

-- Backfill exiting posts
UPDATE community_posts SET slug = generate_valid_slug(title) WHERE slug IS NULL AND title IS NOT NULL;
