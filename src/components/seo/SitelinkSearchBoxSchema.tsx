import { Helmet } from "react-helmet";

const BASE_URL = "https://nomadly.lovable.app";

/**
 * Sitelinks Searchbox Schema - Optimisé pour Google Sitelinks
 * Permet d'afficher une barre de recherche directement dans les résultats Google
 */

const SitelinkSearchBoxSchema = () => {
  const searchBoxSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "url": BASE_URL,
    "name": "Nomadly - Location Camping-Car Portugal",
    "alternateName": ["Location Van Algarve", "Camping-Car Pas Cher Portugal"],
    "potentialAction": [
      {
        "@type": "SearchAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": `${BASE_URL}/campervans?search={search_term_string}`
        },
        "query-input": "required name=search_term_string"
      }
    ]
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(searchBoxSchema)}
      </script>
    </Helmet>
  );
};

export default SitelinkSearchBoxSchema;
