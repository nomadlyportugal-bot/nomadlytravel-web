-- Add virtual_tour_metadata_url column to campervans table
ALTER TABLE campervans ADD COLUMN IF NOT EXISTS virtual_tour_metadata_url TEXT;
