import { Helmet } from "react-helmet";

const BASE_URL = "https://nomadly.lovable.app";

interface ProductSchemaProps {
  productName?: string;
  description?: string;
  priceRange?: { min: number; max: number };
  reviewCount?: number;
  ratingValue?: number;
}

const ProductSchema = ({
  productName = "Location Camping-Car Portugal",
  description = "Location de camping-car et van aménagé au Portugal. Algarve, Lisbonne, Porto. Location entre particuliers.",
  priceRange = { min: 65, max: 200 },
  reviewCount,
  ratingValue
}: ProductSchemaProps) => {
  const productSchema: Record<string, unknown> = {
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
      "availability": "https://schema.org/InStock",
      "priceValidUntil": new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      "seller": {
        "@type": "Organization",
        "name": "Nomadly"
      }
    }
  };

  // Only include aggregateRating when we have real reviews
  if (reviewCount && reviewCount > 0 && ratingValue && ratingValue > 0) {
    productSchema.aggregateRating = {
      "@type": "AggregateRating",
      "ratingValue": ratingValue.toString(),
      "reviewCount": reviewCount.toString(),
      "bestRating": "5",
      "worstRating": "1"
    };
  }

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(productSchema)}
      </script>
    </Helmet>
  );
};

export default ProductSchema;