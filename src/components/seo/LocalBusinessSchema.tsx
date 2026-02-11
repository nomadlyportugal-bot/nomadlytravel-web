import { Helmet } from "react-helmet";

interface LocalBusinessSchemaProps {
  name: string;
  description: string;
  areaName: string;
  latitude: number;
  longitude: number;
  priceRange?: string;
  ratingValue?: number;
  reviewCount?: number;
  url?: string;
}

const LocalBusinessSchema = ({
  name,
  description,
  areaName,
  latitude,
  longitude,
  priceRange = "€€",
  ratingValue,
  reviewCount,
  url
}: LocalBusinessSchemaProps) => {
  const structuredData: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `https://nomadly.lovable.app${url || ""}#localbusiness`,
    "name": name,
    "description": description,
    "url": `https://nomadly.lovable.app${url || ""}`,
    "logo": "https://nomadly.lovable.app/icon-512.png",
    "image": "https://nomadly.lovable.app/icon-512.png",
    "priceRange": priceRange,
    "areaServed": {
      "@type": "Place",
      "name": areaName,
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": latitude,
        "longitude": longitude
      }
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": latitude,
      "longitude": longitude
    },
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "PT",
      "addressRegion": areaName
    },
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        "opens": "08:00",
        "closes": "20:00"
      }
    ],
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "customer service",
      "availableLanguage": ["French", "Portuguese", "English", "Spanish"],
      "hoursAvailable": {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        "opens": "08:00",
        "closes": "20:00"
      }
    },
    "sameAs": [
      "https://www.facebook.com/nomadlyportugal",
      "https://www.instagram.com/nomadlyportugal"
    ]
  };

  // Only include aggregateRating when we have real reviews
  if (reviewCount && reviewCount > 0 && ratingValue && ratingValue > 0) {
    structuredData.aggregateRating = {
      "@type": "AggregateRating",
      "ratingValue": ratingValue,
      "reviewCount": reviewCount,
      "bestRating": "5"
    };
  }

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(structuredData)}
      </script>
    </Helmet>
  );
};

export default LocalBusinessSchema;