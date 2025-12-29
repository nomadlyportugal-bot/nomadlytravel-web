import { Helmet } from "react-helmet";

const BASE_URL = "https://nomadly.lovable.app";

interface ServiceStructuredDataProps {
  serviceName: string;
  description: string;
  provider?: string;
  areaServed?: string[];
  priceRange?: string;
  aggregateRating?: {
    ratingValue: number;
    reviewCount: number;
  };
}

const ServiceStructuredData = ({
  serviceName,
  description,
  provider = "Nomadly",
  areaServed = ["Portugal", "Lisbonne", "Porto", "Algarve"],
  priceRange = "75-200",
  aggregateRating
}: ServiceStructuredDataProps) => {
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": serviceName,
    "description": description,
    "provider": {
      "@type": "Organization",
      "name": provider,
      "url": BASE_URL
    },
    "areaServed": areaServed.map(area => ({
      "@type": "Place",
      "name": area
    })),
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Tarifs location camping-car",
      "itemListElement": [
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Location journalière"
          },
          "priceSpecification": {
            "@type": "PriceSpecification",
            "price": priceRange,
            "priceCurrency": "EUR",
            "unitText": "DAY"
          }
        }
      ]
    },
    ...(aggregateRating && {
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": aggregateRating.ratingValue.toString(),
        "reviewCount": aggregateRating.reviewCount.toString(),
        "bestRating": "5",
        "worstRating": "1"
      }
    })
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(serviceSchema)}
      </script>
    </Helmet>
  );
};

export default ServiceStructuredData;
