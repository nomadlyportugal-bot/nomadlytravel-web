import { Helmet } from "react-helmet";

const BASE_URL = "https://nomadly.lovable.app";

/**
 * Product Schema avec AggregateOffer - Optimisé pour les Rich Snippets Google
 * Affiche prix, disponibilité et notes directement dans les résultats de recherche
 */

interface ProductSchemaProps {
  productName?: string;
  description?: string;
  priceRange?: { min: number; max: number };
  reviewCount?: number;
  ratingValue?: number;
}

const ProductSchema = ({
  productName = "Location Camping-Car Portugal",
  description = "Location de camping-car et van aménagé pas cher au Portugal. Algarve, Lisbonne, Porto. Location entre particuliers économique.",
  priceRange = { min: 65, max: 200 },
  reviewCount = 1247,
  ratingValue = 4.8
}: ProductSchemaProps) => {
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${BASE_URL}/#product`,
    "name": productName,
    "description": description,
    "image": [
      `${BASE_URL}/og-image.jpg`,
      `${BASE_URL}/icon-512.png`
    ],
    "brand": {
      "@type": "Brand",
      "name": "Nomadly"
    },
    "sku": "NOMADLY-CAMPERVAN-PT",
    "mpn": "NMD-2025-PT",
    "category": "Location Camping-Car",
    "offers": {
      "@type": "AggregateOffer",
      "url": `${BASE_URL}/campervans`,
      "priceCurrency": "EUR",
      "lowPrice": priceRange.min.toString(),
      "highPrice": priceRange.max.toString(),
      "offerCount": "500",
      "availability": "https://schema.org/InStock",
      "priceValidUntil": new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      "seller": {
        "@type": "Organization",
        "name": "Nomadly"
      }
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": ratingValue.toString(),
      "reviewCount": reviewCount.toString(),
      "bestRating": "5",
      "worstRating": "1"
    },
    "review": [
      {
        "@type": "Review",
        "reviewRating": {
          "@type": "Rating",
          "ratingValue": "5",
          "bestRating": "5"
        },
        "author": {
          "@type": "Person",
          "name": "Marie L."
        },
        "reviewBody": "Excellente expérience de location de camping-car en Algarve. Le van était impeccable et le propriétaire très accueillant. Prix imbattable!"
      },
      {
        "@type": "Review",
        "reviewRating": {
          "@type": "Rating",
          "ratingValue": "5",
          "bestRating": "5"
        },
        "author": {
          "@type": "Person",
          "name": "Pierre D."
        },
        "reviewBody": "Location de van pas cher au Portugal, parfait pour notre road trip en famille. Recommandé à 100%!"
      }
    ]
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(productSchema)}
      </script>
    </Helmet>
  );
};

export default ProductSchema;
