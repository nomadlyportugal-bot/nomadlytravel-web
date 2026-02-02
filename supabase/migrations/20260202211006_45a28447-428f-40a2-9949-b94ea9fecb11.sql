-- Create virtual tours table for 360° panoramic photos
CREATE TABLE public.virtual_tours (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  campervan_id UUID NOT NULL REFERENCES public.campervans(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Tour Virtuel',
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create virtual tour scenes (each 360° photo in a tour)
CREATE TABLE public.virtual_tour_scenes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tour_id UUID NOT NULL REFERENCES public.virtual_tours(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  photo_url TEXT NOT NULL,
  thumbnail_url TEXT,
  scene_order INTEGER NOT NULL DEFAULT 0,
  initial_view_heading DECIMAL(5,2) DEFAULT 0,
  initial_view_pitch DECIMAL(5,2) DEFAULT 0,
  initial_view_zoom DECIMAL(3,2) DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create hotspots for navigation between scenes
CREATE TABLE public.virtual_tour_hotspots (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  scene_id UUID NOT NULL REFERENCES public.virtual_tour_scenes(id) ON DELETE CASCADE,
  target_scene_id UUID REFERENCES public.virtual_tour_scenes(id) ON DELETE SET NULL,
  hotspot_type TEXT NOT NULL DEFAULT 'navigation', -- 'navigation', 'info', 'link'
  title TEXT,
  description TEXT,
  pitch DECIMAL(6,2) NOT NULL,
  yaw DECIMAL(6,2) NOT NULL,
  icon TEXT DEFAULT 'arrow',
  external_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.virtual_tours ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.virtual_tour_scenes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.virtual_tour_hotspots ENABLE ROW LEVEL SECURITY;

-- Policies for virtual_tours
-- Anyone can view active tours
CREATE POLICY "Anyone can view active virtual tours" 
ON public.virtual_tours 
FOR SELECT 
USING (is_active = true);

-- Owners can manage tours for their campervans
CREATE POLICY "Owners can manage their campervan tours" 
ON public.virtual_tours 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.campervans 
    WHERE campervans.id = virtual_tours.campervan_id 
    AND campervans.owner_id = auth.uid()
  )
);

-- Policies for virtual_tour_scenes
-- Anyone can view scenes from active tours
CREATE POLICY "Anyone can view scenes from active tours" 
ON public.virtual_tour_scenes 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.virtual_tours 
    WHERE virtual_tours.id = virtual_tour_scenes.tour_id 
    AND virtual_tours.is_active = true
  )
);

-- Owners can manage scenes for their tours
CREATE POLICY "Owners can manage their tour scenes" 
ON public.virtual_tour_scenes 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.virtual_tours 
    JOIN public.campervans ON campervans.id = virtual_tours.campervan_id
    WHERE virtual_tours.id = virtual_tour_scenes.tour_id 
    AND campervans.owner_id = auth.uid()
  )
);

-- Policies for virtual_tour_hotspots
-- Anyone can view hotspots from active tours
CREATE POLICY "Anyone can view hotspots from active tours" 
ON public.virtual_tour_hotspots 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.virtual_tour_scenes
    JOIN public.virtual_tours ON virtual_tours.id = virtual_tour_scenes.tour_id
    WHERE virtual_tour_scenes.id = virtual_tour_hotspots.scene_id 
    AND virtual_tours.is_active = true
  )
);

-- Owners can manage hotspots for their scenes
CREATE POLICY "Owners can manage their scene hotspots" 
ON public.virtual_tour_hotspots 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.virtual_tour_scenes
    JOIN public.virtual_tours ON virtual_tours.id = virtual_tour_scenes.tour_id
    JOIN public.campervans ON campervans.id = virtual_tours.campervan_id
    WHERE virtual_tour_scenes.id = virtual_tour_hotspots.scene_id 
    AND campervans.owner_id = auth.uid()
  )
);

-- Create indexes for performance
CREATE INDEX idx_virtual_tours_campervan ON public.virtual_tours(campervan_id);
CREATE INDEX idx_virtual_tour_scenes_tour ON public.virtual_tour_scenes(tour_id);
CREATE INDEX idx_virtual_tour_hotspots_scene ON public.virtual_tour_hotspots(scene_id);

-- Add trigger for updated_at
CREATE TRIGGER update_virtual_tours_updated_at
BEFORE UPDATE ON public.virtual_tours
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage bucket for 360 photos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'virtual-tours', 
  'virtual-tours', 
  true,
  52428800, -- 50MB limit for high-res 360 photos
  ARRAY['image/jpeg', 'image/png', 'image/webp']
);

-- Storage policies for virtual tours bucket
CREATE POLICY "Anyone can view virtual tour images"
ON storage.objects FOR SELECT
USING (bucket_id = 'virtual-tours');

CREATE POLICY "Authenticated users can upload virtual tour images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'virtual-tours' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update their own virtual tour images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'virtual-tours' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own virtual tour images"
ON storage.objects FOR DELETE
USING (bucket_id = 'virtual-tours' AND auth.uid()::text = (storage.foldername(name))[1]);