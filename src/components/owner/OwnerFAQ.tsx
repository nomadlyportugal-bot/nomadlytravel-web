import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "Combien puis-je gagner en louant mon camping-car ?",
    answer: "En moyenne, les propriétaires génèrent 8 500€/an. Les plus actifs peuvent atteindre 26 000€/an en fonction du nombre de jours loués et du tarif pratiqué.",
  },
  {
    question: "Mon véhicule est-il assuré pendant les locations ?",
    answer: "Oui, une assurance tous risques est incluse pour chaque location avec une franchise de 500€ seulement. Votre véhicule est couvert à 100% pendant toute la durée de la location.",
  },
  {
    question: "Qui paie les réparations en cas de dommage ?",
    answer: "L'assurance couvre tous les dommages. La franchise de 500€ est à la charge du locataire. Vous n'avez rien à payer de votre poche.",
  },
  {
    question: "Comment fixer mon prix de location ?",
    answer: "Notre système analyse automatiquement le marché et vous suggère le prix optimal selon votre modèle, votre localisation et la saisonnalité. Vous restez libre d'ajuster ce tarif à tout moment.",
  },
  {
    question: "Puis-je refuser une réservation ?",
    answer: "Oui, vous validez chaque réservation manuellement. Vous pouvez accepter ou refuser une demande en fonction de vos disponibilités et du profil du locataire.",
  },
  {
    question: "Comment se passe l'état des lieux ?",
    answer: "100% digital ! Vous prenez des photos horodatées au départ et au retour via notre application. Le système compare automatiquement les états et génère un rapport avec signature électronique.",
  },
  {
    question: "Quand suis-je payé ?",
    answer: "Le paiement est effectué automatiquement par virement bancaire 48h après le check-out du locataire. La caution est débloquée dans les mêmes délais si aucun dommage n'est constaté.",
  },
  {
    question: "Quel est le coût pour les propriétaires ?",
    answer: "Un abonnement de 29€/mois seulement, sans aucune commission sur vos locations. Vous conservez 100% de vos revenus locatifs ! L'abonnement inclut l'assurance tous risques, le système de paiement sécurisé, les contrats automatiques et le support client 7j/7. Période d'essai gratuite jusqu'à votre première réservation confirmée.",
  },
  {
    question: "Puis-je bloquer des dates ?",
    answer: "Oui, vous gérez votre calendrier librement depuis votre dashboard. Bloquez les dates pendant lesquelles vous utilisez votre camping-car ou quand vous n'êtes pas disponible.",
  },
  {
    question: "Que se passe-t-il si le locataire annule ?",
    answer: "Notre politique d'annulation est équilibrée : remboursement total si l'annulation intervient plus de 7 jours avant, 50% entre 3 et 7 jours, aucun remboursement moins de 3 jours avant le départ.",
  },
];

const OwnerFAQ = () => {
  return (
    <section className="py-20 bg-background">
      <div className="container">
        <div className="mx-auto max-w-3xl">
          <div className="mb-12 text-center">
            <h2 className="mb-4">Questions fréquentes</h2>
            <p className="text-lg text-muted-foreground">
              Tout ce que vous devez savoir avant de commencer
            </p>
          </div>

          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-left">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default OwnerFAQ;
