import { Helmet } from "react-helmet";

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQStructuredDataProps {
  faqs: FAQItem[];
}

const FAQStructuredData = ({ faqs }: FAQStructuredDataProps) => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map((faq) => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(structuredData)}
      </script>
    </Helmet>
  );
};

// FAQ SEO optimisées pour les mots-clés cibles
export const seoFAQs: FAQItem[] = [
  {
    question: "Où louer un camping-car pas cher au Portugal ?",
    answer: "Nomadly propose la location de camping-cars et vans aménagés pas cher au Portugal. Avec des prix dès 75€/jour, vous trouverez des véhicules économiques à Lisbonne, Porto et en Algarve. Tous nos véhicules sont vérifiés et l'assurance est incluse."
  },
  {
    question: "Quel est le prix d'une location de van en Algarve ?",
    answer: "En Algarve, la location d'un van aménagé commence à partir de 65€/jour sur Nomadly. Nous proposons le meilleur prix pour les vans et camping-cars en Algarve, avec une flotte de véhicules économiques et premium disponibles toute l'année."
  },
  {
    question: "Comment trouver une location de camping-car économique au Portugal ?",
    answer: "Pour une location économique au Portugal, utilisez Nomadly. Notre plateforme compare les prix des camping-cars et vans entre particuliers. Vous bénéficiez du meilleur prix garanti, avec des véhicules dès 75€/jour assurance incluse."
  },
  {
    question: "Peut-on louer un van aménagé pas cher à Lisbonne ?",
    answer: "Oui, Nomadly propose des vans aménagés pas cher à Lisbonne dès 75€/jour. Notre sélection inclut des véhicules économiques pour 2 personnes jusqu'aux camping-cars familiaux. Réservation en ligne simple avec assurance incluse."
  },
  {
    question: "Quelle est la meilleure période pour louer un camping-car en Algarve ?",
    answer: "L'Algarve se visite toute l'année ! Pour les meilleurs prix de location de camping-car, privilégiez la basse saison (octobre-avril). En haute saison (mai-septembre), réservez tôt sur Nomadly pour bénéficier des tarifs économiques."
  },
  {
    question: "La location de van au Portugal inclut-elle l'assurance ?",
    answer: "Oui, sur Nomadly toutes les locations de vans et camping-cars au Portugal incluent l'assurance tous risques. Pas de frais cachés, le prix affiché est le prix final. Location économique et transparente."
  }
];

export default FAQStructuredData;
