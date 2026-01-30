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

// FAQ SEO optimisées pour les mots-clés cibles - Top Google Keywords
export const seoFAQs: FAQItem[] = [
  {
    question: "Où louer un camping-car pas cher au Portugal ?",
    answer: "Nomadly propose la location de camping-cars et vans aménagés pas cher au Portugal. Avec des prix dès 65€/jour, vous trouverez des véhicules économiques à Lisbonne, Porto et en Algarve. Tous nos véhicules sont vérifiés et l'assurance tous risques est incluse."
  },
  {
    question: "Quel est le prix d'une location de van en Algarve ?",
    answer: "En Algarve, la location d'un van aménagé commence à partir de 65€/jour sur Nomadly. Nous proposons le meilleur prix pour les vans et camping-cars en Algarve, avec une flotte de véhicules économiques et premium disponibles toute l'année à Faro, Lagos et Albufeira."
  },
  {
    question: "Comment fonctionne la location de camping-car entre particuliers ?",
    answer: "La location de camping-car entre particuliers sur Nomadly est simple : choisissez votre véhicule parmi 500+ camping-cars de propriétaires vérifiés, réservez en ligne avec paiement sécurisé, et récupérez les clés directement chez le propriétaire. Économisez jusqu'à 40% par rapport aux agences traditionnelles."
  },
  {
    question: "La location entre particuliers est-elle sécurisée ?",
    answer: "Oui, absolument. Sur Nomadly, tous les propriétaires sont vérifiés et les véhicules contrôlés. L'assurance tous risques est incluse dans chaque location. Paiement sécurisé, support client 24/7, et plus de 98% de clients satisfaits."
  },
  {
    question: "Peut-on louer un van aménagé pas cher à Lisbonne ?",
    answer: "Oui, Nomadly propose des vans aménagés pas cher à Lisbonne dès 70€/jour. Notre sélection inclut des véhicules économiques pour 2 personnes jusqu'aux camping-cars familiaux. Réservation en ligne simple avec assurance incluse et kilométrage illimité."
  },
  {
    question: "Quelle est la meilleure période pour louer un camping-car en Algarve ?",
    answer: "L'Algarve se visite toute l'année grâce à son climat doux ! Pour les meilleurs prix de location de camping-car, privilégiez la basse saison (octobre-avril) avec des tarifs dès 65€/jour. En haute saison (mai-septembre), réservez tôt pour garantir les meilleurs tarifs."
  },
  {
    question: "La location de camping-car au Portugal inclut-elle l'assurance ?",
    answer: "Oui, sur Nomadly toutes les locations de vans et camping-cars au Portugal incluent l'assurance tous risques complète. Couverture vol, dommages, responsabilité civile - tout est compris dans le prix affiché. Zéro frais cachés, location économique et transparente."
  },
  {
    question: "Combien coûte une location de camping-car pour une semaine au Portugal ?",
    answer: "Une semaine de location de camping-car au Portugal sur Nomadly coûte à partir de 455€ (65€/jour). Ce prix inclut l'assurance tous risques, le kilométrage illimité et l'équipement de base. Des options supplémentaires (vélos, table camping) sont disponibles."
  },
  {
    question: "Où récupérer son camping-car de location en Algarve ?",
    answer: "Vous récupérez votre camping-car directement chez le propriétaire en Algarve. Nos véhicules sont disponibles à Faro (proche aéroport), Lagos, Albufeira, Portimão et dans toute la région. Le propriétaire vous fait le tour du véhicule et vous donne ses conseils locaux."
  },
  {
    question: "Pourquoi choisir Nomadly pour louer un camping-car au Portugal ?",
    answer: "Nomadly est la plateforme n°1 de location de camping-cars entre particuliers au Portugal. Avantages : prix 30-40% moins cher que les agences, 500+ véhicules vérifiés, assurance incluse, support 24/7, et propriétaires passionnés qui partagent leurs conseils. Note moyenne : 4.8/5."
  }
];

export default FAQStructuredData;
