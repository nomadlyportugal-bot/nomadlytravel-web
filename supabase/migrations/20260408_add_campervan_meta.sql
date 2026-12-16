-- Migration 20260408_add_campervan_meta.sql
-- Goal: Add missing metadata for campervan listings based on audit

ALTER TABLE public.campervans 
ADD COLUMN IF NOT EXISTS vehicle_type TEXT, -- Van, Fourgon, Profilé, Intégral, Capucine
ADD COLUMN IF NOT EXISTS bed_count INTEGER DEFAULT 2, -- Number of beds
ADD COLUMN IF NOT EXISTS vehicle_length NUMERIC, -- Length in meters
ADD COLUMN IF NOT EXISTS bed_details JSONB DEFAULT '[]'; -- Detailed bed info 

-- Update comments for clarity
COMMENT ON COLUMN public.campervans.vehicle_type IS 'Category of the vehicle (e.g. Van, Fourgon, Profilé)';
COMMENT ON COLUMN public.campervans.bed_count IS 'Number of beds available in the vehicle';
COMMENT ON COLUMN public.campervans.vehicle_length IS 'Overall length of the vehicle in meters';
COMMENT ON COLUMN public.campervans.bed_details IS 'Detailed JSON array of beds with label, type and dimensions';
