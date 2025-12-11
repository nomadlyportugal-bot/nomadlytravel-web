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
  author?: {
    first_name?: string | null;
    last_name?: string | null;
  } | null;
  created_at?: string | null;
  updated_at?: string | null;
  likes_count?: number;
  comments_count?: number;
}) => {
  const title = post.title || "Publication communautaire";
  const authorName = post.author
    ? `${post.author.first_name || ""} ${post.author.last_name || ""}`.trim()
    : undefined;

  // Create engaging description with interaction stats
  let description = post.content.substring(0, 130);
  if (post.content.length > 130) description += "...";
  if (post.likes_count || post.comments_count) {
    const stats = [];
    if (post.likes_count) stats.push(`${post.likes_count} j'aime`);
    if (post.comments_count) stats.push(`${post.comments_count} commentaires`);
    description += ` • ${stats.join(" • ")}`;
  }

  const postTypeLabels: Record<string, string> = {
    experience: "Expérience de voyage",
    question: "Question voyage",
    advice: "Conseil voyage",
    photo: "Photo voyage",
  };

  return {
    title: `${title}${authorName ? ` par ${authorName}` : ""}`,
    description,
    keywords: [
      ...(post.tags || []),
      "communauté camping-car",
      "voyageurs nomades",
      postTypeLabels[post.post_type || ""] || "conseils voyage",
    ].join(", "),
    ogImage: post.photos_urls?.[0] || undefined,
    structuredData: {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: title,
      description: post.content.substring(0, 200),
      image: post.photos_urls?.[0],
      articleSection: postTypeLabels[post.post_type || ""] || "Communauté",
      ...(authorName && {
        author: {
          "@type": "Person",
          name: authorName,
        },
      }),
      ...(post.created_at && { datePublished: post.created_at }),
      ...(post.updated_at && { dateModified: post.updated_at }),
    },
  };
};
