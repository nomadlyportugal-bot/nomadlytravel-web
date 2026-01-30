import { Helmet } from "react-helmet";

const BASE_URL = "https://nomadly.lovable.app";

/**
 * Speakable Schema - Optimisé pour Google Assistant et la recherche vocale
 * Permet à Google de lire les sections clés via les assistants vocaux
 */

interface SpeakableSchemaProps {
  headline?: string;
  description?: string;
  speakableText?: string[];
}

const SpeakableSchema = ({
  headline = "Location Camping-Car Portugal Pas Cher - Nomadly",
  description = "Louez un camping-car ou van aménagé pas cher au Portugal. Location entre particuliers en Algarve, Lisbonne, Porto dès 65€/jour. Assurance incluse.",
  speakableText = [
    "Nomadly est la plateforme numéro 1 de location de camping-cars entre particuliers au Portugal.",
    "Louez un van aménagé pas cher en Algarve à partir de 65 euros par jour, assurance incluse.",
    "Plus de 500 véhicules vérifiés disponibles à Lisbonne, Porto et en Algarve.",
    "Économisez jusqu'à 40 pourcent par rapport aux agences traditionnelles de location."
  ]
}: SpeakableSchemaProps) => {
  const speakableSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": headline,
    "description": description,
    "url": BASE_URL,
    "speakable": {
      "@type": "SpeakableSpecification",
      "cssSelector": [
        ".speakable-headline",
        ".speakable-description",
        ".speakable-price"
      ],
      "xpath": [
        "/html/body//*[@class='speakable-headline']",
        "/html/body//*[@class='speakable-description']"
      ]
    },
    "mainEntity": {
      "@type": "Service",
      "name": "Location Camping-Car Portugal",
      "description": speakableText.join(" "),
      "provider": {
        "@type": "Organization",
        "name": "Nomadly"
      }
    }
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(speakableSchema)}
      </script>
    </Helmet>
  );
};

export default SpeakableSchema;
