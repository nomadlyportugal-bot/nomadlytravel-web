import { Helmet } from "react-helmet";

const BASE_URL = "https://nomadlytravel.com";

interface RentalCarSchemaProps {
  pickupLocation?: string;
  dropoffLocation?: string;
  vehicleType?: string;
  pricePerDay?: number;
}

const RentalCarSchema = ({
  pickupLocation = "Portugal",
  dropoffLocation = "Portugal", 
  vehicleType = "Camping-Car",
  pricePerDay = 65
}: RentalCarSchemaProps) => {
  const carRentalSchema = {
    "@context": "https://schema.org",
    "@type": "AutoRental",
    "@id": `${BASE_URL}/#autorental`,
    "name": "Nomadly - Location Camping-Car Portugal",
    "alternateName": [
      "Location Van Algarve",
      "Camping-Car Portugal",
      "Location Entre Particuliers Portugal"
    ],
    "url": BASE_URL,
    "logo": `${BASE_URL}/icon-512.png`,
    "image": `${BASE_URL}/og-image.jpg`,
    "description": "Location de camping-car et van aménagé au Portugal. Location entre particuliers en Algarve, Lisbonne, Porto. Assurance incluse.",
    "telephone": "+351-XXX-XXX-XXX",
    "email": "nomadly.portugal@gmail.com",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Rua da Liberdade",
      "addressLocality": "Lisboa",
      "postalCode": "1000-001",
      "addressCountry": "PT"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 38.7223,
      "longitude": -9.1393
    },
    "priceRange": "€€",
    "paymentAccepted": ["Credit Card", "Debit Card", "Bank Transfer"],
    "currenciesAccepted": "EUR",
    "areaServed": [
      {
        "@type": "State",
        "name": "Algarve",
        "containedInPlace": {
          "@type": "Country",
          "name": "Portugal"
        }
      },
      { "@type": "City", "name": "Lisbonne" },
      { "@type": "City", "name": "Porto" },
      { "@type": "City", "name": "Faro" }
    ],
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        "opens": "08:00",
        "closes": "20:00"
      }
    ],
    "makesOffer": [
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Vehicle",
          "vehicleType": "Camping-Car",
          "name": "Location Camping-Car Algarve"
        },
        "priceCurrency": "EUR",
        "priceValidUntil": new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        "availability": "https://schema.org/InStock"
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Vehicle",
          "vehicleType": "Van Aménagé",
          "name": "Location Van Aménagé Portugal"
        },
        "priceCurrency": "EUR",
        "priceValidUntil": new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        "availability": "https://schema.org/InStock"
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Vehicle",
          "vehicleType": "Fourgon Aménagé",
          "name": "Location Fourgon Entre Particuliers"
        },
        "priceCurrency": "EUR",
        "priceValidUntil": new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        "availability": "https://schema.org/InStock"
      }
    ]
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(carRentalSchema)}
      </script>
    </Helmet>
  );
};

export default RentalCarSchema;