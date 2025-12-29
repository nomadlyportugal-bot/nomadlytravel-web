import { Helmet } from "react-helmet";

const BASE_URL = "https://nomadly.lovable.app";

// Organization Schema - appears on all pages
const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${BASE_URL}/#organization`,
  "name": "Nomadly",
  "url": BASE_URL,
  "logo": {
    "@type": "ImageObject",
    "url": `${BASE_URL}/icon-512.png`,
    "width": 512,
    "height": 512
  },
  "image": `${BASE_URL}/og-image.jpg`,
  "description": "Plateforme de location de camping-cars entre particuliers au Portugal. Louez ou proposez votre camping-car en toute confiance.",
  "foundingDate": "2024",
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
    "addressLocality": "Lisbonne"
  }
};

// LocalBusiness Schema for local SEO
const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${BASE_URL}/#localbusiness`,
  "name": "Nomadly - Location Camping-Car Portugal",
  "image": `${BASE_URL}/og-image.jpg`,
  "url": BASE_URL,
  "telephone": "+351-XXX-XXX-XXX",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Rua da Liberdade",
    "addressLocality": "Lisbonne",
    "postalCode": "1000-001",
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
  "areaServed": {
    "@type": "Country",
    "name": "Portugal"
  },
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "Location de camping-cars",
    "itemListElement": [
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": "Location camping-car journalière"
        }
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": "Location van aménagé"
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
