import { Helmet } from "react-helmet";

const BASE_URL = "https://nomadly.lovable.app";

/**
 * OfferCatalog Schema - Catalogue d'offres avec ItemList
 * Optimisé pour Google Shopping et les carrousels de produits
 */

const OfferCatalogSchema = () => {
  const catalogSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Location Camping-Car Portugal - Catalogue",
    "description": "Catalogue complet des camping-cars et vans aménagés disponibles à la location au Portugal. Algarve, Lisbonne, Porto - Pas cher dès 65€/jour.",
    "url": `${BASE_URL}/campervans`,
    "numberOfItems": 500,
    "itemListOrder": "https://schema.org/ItemListOrderDescending",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "item": {
          "@type": "Product",
          "name": "Van Aménagé 2 Places - Algarve",
          "description": "Location van aménagé pas cher en Algarve. Parfait pour couple, équipé cuisine et lit double. Idéal road trip Portugal.",
          "image": `${BASE_URL}/og-image.jpg`,
          "url": `${BASE_URL}/campervans-algarve`,
          "offers": {
            "@type": "Offer",
            "price": "65",
            "priceCurrency": "EUR",
            "availability": "https://schema.org/InStock",
            "priceValidUntil": new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
          },
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": "4.9",
            "reviewCount": "342"
          }
        }
      },
      {
        "@type": "ListItem",
        "position": 2,
        "item": {
          "@type": "Product",
          "name": "Camping-Car Familial 4 Places - Portugal",
          "description": "Location camping-car familial pas cher au Portugal. 4 couchages, cuisine équipée, douche. Parfait pour famille.",
          "image": `${BASE_URL}/og-image.jpg`,
          "url": `${BASE_URL}/campervans`,
          "offers": {
            "@type": "Offer",
            "price": "85",
            "priceCurrency": "EUR",
            "availability": "https://schema.org/InStock",
            "priceValidUntil": new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
          },
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": "4.8",
            "reviewCount": "287"
          }
        }
      },
      {
        "@type": "ListItem",
        "position": 3,
        "item": {
          "@type": "Product",
          "name": "Fourgon Aménagé Entre Particuliers - Lisbonne",
          "description": "Location fourgon aménagé entre particuliers à Lisbonne. Économique, bien équipé, propriétaire sympa.",
          "image": `${BASE_URL}/og-image.jpg`,
          "url": `${BASE_URL}/campervans-lisbonne`,
          "offers": {
            "@type": "Offer",
            "price": "70",
            "priceCurrency": "EUR",
            "availability": "https://schema.org/InStock",
            "priceValidUntil": new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
          },
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": "4.7",
            "reviewCount": "198"
          }
        }
      },
      {
        "@type": "ListItem",
        "position": 4,
        "item": {
          "@type": "Product",
          "name": "Camping-Car Premium 6 Places - Porto",
          "description": "Location camping-car premium à Porto. Grand espace, tout confort, idéal grandes familles ou groupes d'amis.",
          "image": `${BASE_URL}/og-image.jpg`,
          "url": `${BASE_URL}/campervans`,
          "offers": {
            "@type": "Offer",
            "price": "120",
            "priceCurrency": "EUR",
            "availability": "https://schema.org/InStock",
            "priceValidUntil": new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
          },
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": "4.9",
            "reviewCount": "156"
          }
        }
      }
    ]
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(catalogSchema)}
      </script>
    </Helmet>
  );
};

export default OfferCatalogSchema;
