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
  // Questions principales - Mots clés prioritaires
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
  // Questions Featured Snippets - Format "Comment"
  {
    question: "Comment organiser un road trip au Portugal en camping-car ?",
    answer: "1) Choisissez votre point de départ (Lisbonne, Porto ou aéroport Faro). 2) Réservez votre camping-car sur Nomadly dès 65€/jour. 3) Planifiez votre itinéraire : Algarve 7 jours ou Portugal complet 14 jours. 4) Téléchargez Park4Night pour les aires. Budget total : 100-150€/jour pour 2 personnes."
  },
  {
    question: "Comment louer un van aménagé pas cher ?",
    answer: "Pour louer un van aménagé pas cher : 1) Comparez sur Nomadly (entre particuliers = 30-40% moins cher). 2) Réservez en basse saison (octobre-avril). 3) Choisissez un van 2 personnes plutôt qu'un camping-car familial. 4) Réservez à l'avance. Prix dès 65€/jour assurance incluse."
  },
  // Questions budget - Intent transactionnel
  {
    question: "Quel budget pour un road trip Portugal en camping-car ?",
    answer: "Budget road trip Portugal en camping-car : Location 65-90€/jour, essence 50€/semaine, aires camping-car 10-20€/nuit, nourriture 40€/jour pour 2. Total 2 semaines : 1800-2500€ pour 2 personnes. 30-40% moins cher qu'hôtel + location voiture classique."
  },
  {
    question: "Combien coûte une semaine de camping-car au Portugal ?",
    answer: "Une semaine de location de camping-car au Portugal sur Nomadly coûte à partir de 455€ (65€/jour). Ce prix inclut l'assurance tous risques, le kilométrage illimité et l'équipement de base. Avec aires et essence : environ 700-900€ tout compris pour 2 personnes."
  },
  // Questions véhicules - Mots clés longue traîne
  {
    question: "Quelle différence entre van aménagé et fourgon aménagé ?",
    answer: "Le van aménagé (type VW California) est compact, facile à conduire et stationner. Le fourgon aménagé (type Fiat Ducato, Mercedes Sprinter) offre plus d'espace, souvent douche et WC intégrés. Le van convient aux couples, le fourgon aux familles. Les deux sont disponibles sur Nomadly."
  },
  {
    question: "Peut-on louer un combi Volkswagen au Portugal ?",
    answer: "Oui ! Nomadly propose des combi Volkswagen vintage et modernes (California). Le combi VW est parfait pour un road trip authentique en Algarve. Nos propriétaires passionnés entretiennent leurs véhicules avec soin. Location dès 75€/jour."
  },
  {
    question: "Location camping-car familial 4-6 places Portugal ?",
    answer: "Nomadly propose des camping-cars familiaux 4-6 places idéaux pour les vacances en famille. Véhicules avec lits superposés enfants, coin repas, cuisine équipée. Prix dès 95€/jour. Parfaits pour l'Algarve avec enfants : plages sûres, campings familiaux."
  },
  // Questions géographiques
  {
    question: "Peut-on louer un van aménagé pas cher à Lisbonne ?",
    answer: "Oui, Nomadly propose des vans aménagés pas cher à Lisbonne dès 70€/jour. Notre sélection inclut des véhicules économiques pour 2 personnes jusqu'aux camping-cars familiaux. Réservation en ligne simple avec assurance incluse et kilométrage illimité."
  },
  {
    question: "Où récupérer son camping-car de location en Algarve ?",
    answer: "Vous récupérez votre camping-car directement chez le propriétaire en Algarve. Nos véhicules sont disponibles à Faro (proche aéroport), Lagos, Albufeira, Portimão et dans toute la région. Le propriétaire vous fait le tour du véhicule et partage ses conseils locaux."
  },
  {
    question: "Location camping-car aéroport Faro ou Lisbonne ?",
    answer: "Aéroport Faro : idéal pour explorer l'Algarve immédiatement (plages à 15 min). Aéroport Lisbonne : parfait pour un road trip nord-sud complet. Nos propriétaires Nomadly proposent la récupération aux deux aéroports. Prix similaires dès 65€/jour."
  },
  // Questions activités - Surf, plage, famille
  {
    question: "Où faire un surf trip en camping-car au Portugal ?",
    answer: "Meilleurs spots surf en camping-car : Sagres et Costa Vicentina (Algarve), Ericeira (près Lisbonne), Nazaré (vagues géantes), Peniche. Aires de camping-car proches de chaque spot. Louez un van aménagé 2 personnes compact pour suivre les vagues. Dès 65€/jour sur Nomadly."
  },
  {
    question: "Quelles plages visiter en camping-car en Algarve ?",
    answer: "Top plages Algarve en camping-car : Praia da Marinha (plus belle d'Europe), Praia Dona Ana (Lagos), Praia do Camilo, Praia de Benagil (grotte), Praia da Falésia (6km de sable). Toutes accessibles en camping-car avec stationnement à proximité."
  },
  // Questions pratiques
  {
    question: "La location de camping-car au Portugal inclut-elle l'assurance ?",
    answer: "Oui, sur Nomadly toutes les locations de vans et camping-cars au Portugal incluent l'assurance tous risques complète. Couverture vol, dommages, responsabilité civile - tout est compris dans le prix affiché. Zéro frais cachés, location économique et transparente."
  },
  {
    question: "Peut-on dormir n'importe où en camping-car au Portugal ?",
    answer: "Le camping sauvage est techniquement interdit au Portugal. Utilisez les aires de camping-car officielles (10-25€/nuit), les campings, ou l'app Park4Night pour les spots tolérés. En Algarve, la police verbalise le stationnement sauvage sur les plages."
  },
  {
    question: "Quelle est la meilleure période pour louer un camping-car au Portugal ?",
    answer: "Mai-juin et septembre-octobre : temps parfait (20-28°C), moins de touristes, meilleurs prix de location. Été (juillet-août) : réservez tôt, plages animées. Hiver : Algarve douce (15-18°C), tarifs très avantageux dès 55€/jour. Portugal = toute l'année !"
  },
  // Question marque/confiance
  {
    question: "Pourquoi choisir Nomadly pour louer un camping-car au Portugal ?",
    answer: "Nomadly est la plateforme n°1 de location de camping-cars entre particuliers au Portugal. Avantages : prix 30-40% moins cher que les agences, 500+ véhicules vérifiés, assurance incluse, support 24/7, et propriétaires passionnés qui partagent leurs conseils. Note moyenne : 4.8/5."
  }
];

export default FAQStructuredData;
