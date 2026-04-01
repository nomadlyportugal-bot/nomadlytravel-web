
-- Plate Cache table to store vehicle information once identified
CREATE TABLE IF NOT EXISTS public.license_plate_cache (
    plate_number TEXT PRIMARY KEY,
    brand TEXT NOT NULL,
    model TEXT NOT NULL,
    year INTEGER,
    fuel_type TEXT,
    transmission TEXT,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.license_plate_cache ENABLE ROW LEVEL SECURITY;

-- Allow everyone to read the cache
CREATE POLICY "Public can read plate cache" ON public.license_plate_cache
    FOR SELECT USING (true);

-- Allow authenticated users to insert/update the cache 
-- (This happens when they successfully identify a vehicle)
CREATE POLICY "Authenticated users can manage plate cache" ON public.license_plate_cache
    FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Grant permissions
GRANT SELECT ON public.license_plate_cache TO anon, authenticated;
GRANT ALL ON public.license_plate_cache TO authenticated;
