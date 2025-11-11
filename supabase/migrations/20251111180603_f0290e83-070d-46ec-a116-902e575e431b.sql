-- Add video and virtual tour URL fields to campervans table
ALTER TABLE public.campervans
ADD COLUMN video_url TEXT,
ADD COLUMN virtual_tour_url TEXT;

COMMENT ON COLUMN public.campervans.video_url IS 'URL vers une vidéo YouTube ou autre du camping-car';
COMMENT ON COLUMN public.campervans.virtual_tour_url IS 'URL vers un tour virtuel du camping-car';