-- Add itinerary_id column to community_posts to link posts with itineraries
ALTER TABLE community_posts 
ADD COLUMN itinerary_id uuid REFERENCES itineraries(id) ON DELETE CASCADE;

-- Create index for better query performance
CREATE INDEX idx_community_posts_itinerary_id ON community_posts(itinerary_id);