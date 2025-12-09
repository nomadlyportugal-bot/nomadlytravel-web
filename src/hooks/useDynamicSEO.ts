import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface SEOMetadata {
  id: string;
  page_id: string;
  page_type: string;
  meta_title: string;
  meta_description: string;
  keywords: string[] | null;
  og_image_url: string | null;
  canonical_url: string | null;
}

export const useDynamicSEO = (pageType: string, pageId?: string) => {
  return useQuery({
    queryKey: ["seo-metadata", pageType, pageId],
    queryFn: async () => {
      let query = supabase
        .from("seo_metadata")
        .select("*")
        .eq("page_type", pageType);

      if (pageId) {
        query = query.eq("page_id", pageId);
      }

      const { data, error } = await query.maybeSingle();

      if (error) {
        console.error("Error fetching SEO metadata:", error);
        return null;
      }

      return data as SEOMetadata | null;
    },
    enabled: !!pageType,
  });
};

// Generate dynamic SEO for campervans
export const generateCampervanSEO = (campervan: {
  name: string;
  brand: string;
  model: string;
  year: number;
  location_city: string;
  price_per_day: number;
  description?: string | null;
  main_photo_url?: string | null;
}) => {
  const title = `${campervan.name} - ${campervan.brand} ${campervan.model} ${campervan.year}`;
  const description = campervan.description
    ? campervan.description.substring(0, 155) + "..."
    : `Louez le ${campervan.brand} ${campervan.model} à ${campervan.location_city} dès ${campervan.price_per_day}€/jour. Réservation en ligne, assurance incluse.`;

  return {
    title,
    description,
    keywords: `location ${campervan.brand.toLowerCase()}, ${campervan.model.toLowerCase()}, camping-car ${campervan.location_city.toLowerCase()}, location van ${campervan.location_city.toLowerCase()}`,
    ogImage: campervan.main_photo_url || undefined,
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Product",
      name: title,
      description,
      image: campervan.main_photo_url,
      offers: {
        "@type": "Offer",
        price: campervan.price_per_day,
        priceCurrency: "EUR",
        availability: "https://schema.org/InStock",
      },
      brand: {
        "@type": "Brand",
        name: campervan.brand,
      },
    },
  };
};

// Generate dynamic SEO for itineraries
export const generateItinerarySEO = (itinerary: {
  title: string;
  description?: string | null;
  duration_days: number;
  total_distance_km?: number | null;
  difficulty?: string | null;
  cover_photo_url?: string | null;
  tags?: string[] | null;
}) => {
  const title = `${itinerary.title} - Itinéraire ${itinerary.duration_days} jours`;
  const description = itinerary.description
    ? itinerary.description.substring(0, 155) + "..."
    : `Découvrez cet itinéraire de ${itinerary.duration_days} jours${itinerary.total_distance_km ? ` sur ${itinerary.total_distance_km}km` : ""}. Guide complet avec étapes et conseils.`;

  return {
    title,
    description,
    keywords: itinerary.tags?.join(", ") || "itinéraire camping-car, road trip, voyage",
    ogImage: itinerary.cover_photo_url || undefined,
    structuredData: {
      "@context": "https://schema.org",
      "@type": "TouristTrip",
      name: itinerary.title,
      description,
      touristType: "Camping-car travelers",
      itinerary: {
        "@type": "ItemList",
        numberOfItems: itinerary.duration_days,
      },
    },
  };
};

// Generate dynamic SEO for community posts
export const generatePostSEO = (post: {
  title?: string | null;
  content: string;
  post_type?: string | null;
  tags?: string[] | null;
  photos_urls?: string[] | null;
}) => {
  const title = post.title || "Publication communautaire";
  const description = post.content.substring(0, 155) + (post.content.length > 155 ? "..." : "");

  return {
    title,
    description,
    keywords: post.tags?.join(", ") || "communauté camping-car, voyageurs, conseils",
    ogImage: post.photos_urls?.[0] || undefined,
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: title,
      description,
      image: post.photos_urls?.[0],
      articleSection: post.post_type || "general",
    },
  };
};
