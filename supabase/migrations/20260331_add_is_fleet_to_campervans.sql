-- Migration to add is_fleet column to campervans table
-- This allows identifying Nomadly's official fleet for sales/marketing purposes

ALTER TABLE public.campervans 
ADD COLUMN IF NOT EXISTS is_fleet BOOLEAN DEFAULT false;

COMMENT ON COLUMN public.campervans.is_fleet IS 'Whether the vehicle belongs to the Nomadly official fleet.';
