import { Helmet } from "react-helmet";

const BASE_URL = "https://nomadly.lovable.app";

// Organization Schema - SEO optimisé pour mots clés cibles
const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${BASE_URL}/#organization`,
  "name": "Nomadly - Location Camping-Car Portugal",
  "alternateName": ["Nomadly", "Nomadly Portugal", "Location Van Algarve"],
  "url": BASE_URL,
  "logo": {
    "@type": "ImageObject",
    "url": `${BASE_URL}/icon-512.png`,
    "width": 512,
    "height": 512
  },
  "image": `${BASE_URL}/og-image.jpg`,
  "description": "Location de camping-car et van aménagé pas cher au Portugal. Location entre particuliers en Algarve, Lisbonne, Porto. Meilleur prix garanti dès 65€/jour, assurance incluse.",
  "foundingDate": "2024",
  "slogan": "Location camping-car pas cher au Portugal - Entre particuliers",
  "sameAs": [
    "https://www.facebook.com/nomadlyportugal",
    "https://www.instagram.com/nomadly_portugal",
    "https://twitter.com/nomadly"
  ],
  "contactPoint": [
    {
      "@type": "ContactPoint",
      "telephone": "+351-XXX-XXX-XXX",
      "contactType": "customer service",
      "availableLanguage": ["French", "Portuguese", "English", "Spanish"],
      "areaServed": "PT"
    }
  ],
  "address": {
    "@type": "PostalAddress",
    "addressCountry": "PT",
    "addressLocality": "Lisbonne",
    "addressRegion": "Lisboa"
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.8",
    "reviewCount": "1247",
    "bestRating": "5",
    "worstRating": "1"
  },
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "Location de Camping-Cars et Vans au Portugal",
    "itemListElement": [
      {
        "@type": "OfferCatalog",
        "name": "Location Camping-Car Algarve",
        "itemListElement": [
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Service",
              "name": "Location camping-car Algarve pas cher"
            }
          }
        ]
      },
      {
        "@type": "OfferCatalog", 
        "name": "Location Van Entre Particuliers",
        "itemListElement": [
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Service",
              "name": "Location van aménagé entre particuliers Portugal"
            }
          }
        ]
      }
    ]
  }
};

// LocalBusiness Schema - SEO local optimisé
const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${BASE_URL}/#localbusiness`,
  "name": "Nomadly - Location Camping-Car Portugal Pas Cher",
  "alternateName": "Location Van Algarve Entre Particuliers",
  "image": `${BASE_URL}/og-image.jpg`,
  "url": BASE_URL,
  "telephone": "+351-XXX-XXX-XXX",
  "description": "Location de camping-car et van aménagé pas cher au Portugal. Location économique entre particuliers en Algarve, Lisbonne, Porto. Dès 65€/jour assurance incluse.",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Rua da Liberdade",
    "addressLocality": "Lisbonne",
    "postalCode": "1000-001",
    "addressRegion": "Lisboa",
    "addressCountry": "PT"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": 38.7223,
    "longitude": -9.1393
  },
  "openingHoursSpecification": {
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    "opens": "00:00",
    "closes": "23:59"
  },
  "priceRange": "€€",
  "paymentAccepted": "Credit Card, Debit Card",
  "currenciesAccepted": "EUR",
  "areaServed": [
    {
      "@type": "Place",
      "name": "Algarve",
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": 37.0179,
        "longitude": -7.9304
      }
    },
    {
      "@type": "Place",
      "name": "Lisbonne"
    },
    {
      "@type": "Place",
      "name": "Porto"
    },
    {
      "@type": "Country",
      "name": "Portugal"
    }
  ],
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.8",
    "reviewCount": "1247",
    "bestRating": "5"
  },
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "Location de camping-cars pas cher",
    "itemListElement": [
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": "Location camping-car journalière Algarve"
        },
        "priceSpecification": {
          "@type": "UnitPriceSpecification",
          "price": "65",
          "priceCurrency": "EUR",
          "unitText": "DAY"
        }
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": "Location van aménagé entre particuliers"
        },
        "priceSpecification": {
          "@type": "UnitPriceSpecification",
          "price": "65",
          "priceCurrency": "EUR",
          "unitText": "DAY"
        }
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": "Location camping-car pas cher Portugal"
        },
        "priceSpecification": {
          "@type": "UnitPriceSpecification",
          "price": "75",
          "priceCurrency": "EUR",
          "unitText": "DAY"
        }
      }
    ]
  }
};

// Website Schema with SearchAction
const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${BASE_URL}/#website`,
  "name": "Nomadly",
  "url": BASE_URL,
  "description": "Location de camping-cars entre particuliers au Portugal - Réservez votre aventure en toute confiance",
  "inLanguage": ["fr-FR", "pt-PT", "en-US", "es-ES"],
  "publisher": {
    "@id": `${BASE_URL}/#organization`
  },
  "potentialAction": {
    "@type": "SearchAction",
    "target": {
      "@type": "EntryPoint",
      "urlTemplate": `${BASE_URL}/campervans?search={search_term_string}`
    },
    "query-input": "required name=search_term_string"
  }
};

interface GlobalStructuredDataProps {
  includeLocalBusiness?: boolean;
}

type SchemaType = Record<string, unknown>;

const GlobalStructuredData = ({ includeLocalBusiness = true }: GlobalStructuredDataProps) => {
  const schemas: SchemaType[] = [organizationSchema, websiteSchema];
  
  if (includeLocalBusiness) {
    schemas.push(localBusinessSchema as SchemaType);
  }

  return (
    <Helmet>
      {schemas.map((schema, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
};

export default GlobalStructuredData;
