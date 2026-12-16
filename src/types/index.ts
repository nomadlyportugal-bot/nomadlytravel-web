export interface Itinerary {
  id: string;
  created_at: string;
  updated_at: string;
  title: string;
  short_description: string;
  description?: string;
  duration: number;
  difficulty: string;
  type: string;
  status: 'free' | 'premium';
  thumbnail_url?: string;
  is_featured?: boolean;
  is_public?: boolean;
  is_premium?: boolean;
  is_for_children?: boolean;
  owner_id?: string;
  tags?: string[];
  slug?: string;
  region?: string[];
  categories?: string[];
  map_path?: string;
  illustration?: string[];
  downloadable_pdf_url?: string;
  created_by?: string;
}

export interface ItineraryStep {
  id: string;
  created_at: string;
  updated_at: string;
  itinerary_id: string;
  step_number: number;
  day_number: number;
  title: string;
  description: string;
  location?: string;
  latitude: number;
  longitude: number;
  media_url?: string;
  image_url?: string;
  type: string;
  step_type?: string;
  media?: string[];
  cost?: number; // Ajout de la propriété cost
  duration?: number; // Ajout de la propriété duration
  is_recommended?: boolean; // Ajout de la propriété is_recommended
}

export interface ItineraryTag {
  id: string;
  created_at: string;
  updated_at: string;
  name: string;
  description?: string;
}

export interface Profile {
  id: string;
  created_at: string;
  updated_at: string;
  full_name?: string;
  avatar_url?: string;
  phone?: string;
  is_admin?: boolean;
  is_owner?: boolean;
}

export interface Van {
  id: string;
  title: string;
  description?: string;
  type: string;
  location: string;
  price_per_day: number;
  sleeps: number;
  owner_id: string;
  created_at: string;
  updated_at: string;
  latitude?: number;
  longitude?: number;
  is_verified?: boolean;
}

export interface ItineraryRating {
  id: string;
  itinerary_id: string;
  user_id: string;
  rating: number;
  created_at: string;
  updated_at: string;
  user_profile?: {
    id: string;
    full_name: string | null;
  };
}

export interface ItineraryComment {
  id: string;
  itinerary_id: string;
  step_id: string | null;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  user_profile?: {
    id: string;
    full_name: string | null;
  } | null;
}

export interface ItinerarySuggestion {
  id: string;
  itinerary_id: string;
  step_id: string | null;
  user_id: string;
  content: string;
  title?: string;
  type: string;
  status: 'pending' | 'approved' | 'rejected' | 'featured';
  is_community_tip: boolean;
  upvotes: number;
  created_at: string;
  updated_at: string;
  latitude?: number | null;
  longitude?: number | null;
  user_profile?: {
    id: string;
    full_name: string | null;
  };
}

export interface UserBadge {
  id: string;
  user_id: string;
  badge_type: string;
  earned_at: string;
  badge?: Badge;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  image_url?: string;
}

export interface VanWithDetails extends Van {
  amenities: VanAmenity[];
  availability: VanAvailability[];
  images: VanImage[];
}

export interface VanAmenity {
  id: string;
  van_id: string;
  name: string;
  description?: string;
  created_at: string;
}

export interface VanAvailability {
  id: string;
  van_id: string;
  start_date: string;
  end_date: string;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface VanImage {
  id: string;
  van_id: string;
  url: string;
  is_primary?: boolean;
  created_at: string;
}

export interface DateRange {
  from: Date;
  to?: Date;
}

export interface VanFilter {
  location?: string;
  startDate?: Date;
  endDate?: Date;
  priceMin?: number;
  priceMax?: number;
  type?: string;
  sleeps?: number;
}

export interface Booking {
  id: string;
  user_id: string;
  van_id: string;
  start_date: string;
  end_date: string;
  total_amount: number;
  status: string;
  stripe_session_id?: string;
  created_at: string;
  updated_at: string;
}

export interface ItineraryPOI {
  id: string;
  step_id: string;
  name: string;
  description?: string;
  type: string;
  latitude: number;
  longitude: number;
  image_url?: string;
  created_at: string;
}

export interface UserItinerary {
  id: string;
  user_id: string;
  itinerary_id: string;
  is_favorite: boolean;
  purchase_date: string;
  stripe_session_id?: string;
}
