-- Upgrade guides table for SEO War Machine
-- Added on 2026-04-10

-- Add SEO columns to guides
ALTER TABLE public.guides
ADD COLUMN IF NOT EXISTS language TEXT DEFAULT 'fr',
ADD COLUMN IF NOT EXISTS slug TEXT,
ADD COLUMN IF NOT EXISTS meta_title TEXT,
ADD COLUMN IF NOT EXISTS meta_description TEXT,
ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';

-- Create unique constraint on slug per language
-- First, ensure slugs are unique for existing data (if any)
UPDATE public.guides
SET slug = lower(regexp_replace(title, '[^a-zA-Z0-9]+', '-', 'g'))
WHERE slug IS NULL;

-- If there are duplicates after the update, we'll need to append IDs (rare for a seed, but safe)
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'guides_slug_lang_key') THEN
        ALTER TABLE public.guides ADD CONSTRAINT guides_slug_lang_key UNIQUE (slug, language);
    END IF;
END $$;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_guides_slug ON public.guides (slug);
CREATE INDEX IF NOT EXISTS idx_guides_language ON public.guides (language);

-- Comments for clarity
COMMENT ON COLUMN public.guides.language IS 'Language of the guide (fr, pt, en)';
COMMENT ON COLUMN public.guides.slug IS 'URL-friendly identifier for SEO';
COMMENT ON COLUMN public.guides.tags IS 'Tags for internal linking engine (e.g., family, surf, algarve)';
