import { Helmet } from "react-helmet";

interface TouristTripSchemaProps {
  tripName: string;
  description: string;
  duration: string;
  startLocation: string;
  endLocation?: string;
  highlights?: string[];
  priceRange?: { min: number; max: number };
  imageUrl?: string;
}

const TouristTripSchema = ({
  tripName,
  description,
  duration,
  startLocation,
  endLocation,
  highlights = [],
  priceRange,
  imageUrl
}: TouristTripSchemaProps) => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    "name": tripName,
    "description": description,
    "touristType": ["Adventure tourism", "Road trip", "Nature tourism", "Cultural tourism"],
    "itinerary": {
      "@type": "ItemList",
      "itemListElement": highlights.map((highlight, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": highlight
      }))
    },
    "offers": priceRange ? {
      "@type": "AggregateOffer",
      "lowPrice": priceRange.min,
      "highPrice": priceRange.max,
      "priceCurrency": "EUR",
      "availability": "https://schema.org/InStock"
    } : undefined,
    "duration": duration,
    "departureLocation": {
      "@type": "Place",
      "name": startLocation,
      "address": {
        "@type": "PostalAddress",
        "addressCountry": "PT"
      }
    },
    ...(endLocation && {
      "arrivalLocation": {
        "@type": "Place",
        "name": endLocation,
        "address": {
          "@type": "PostalAddress",
          "addressCountry": "PT"
        }
      }
    }),
    ...(imageUrl && { "image": imageUrl }),
    "provider": {
      "@type": "Organization",
      "name": "Nomadly",
      "url": "https://nomadly.lovable.app"
    },
    "audience": {
      "@type": "Audience",
      "audienceType": ["Couples", "Families", "Solo travelers", "Adventure seekers"]
    }
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(structuredData)}
      </script>
    </Helmet>
  );
};

export default TouristTripSchema;
