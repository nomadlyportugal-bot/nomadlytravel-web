import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Capacitor } from "@capacitor/core";

const FAQ = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const faqCategories = {
    location: {
      icon: "🚐",
      label: "Location",
      questions: [
        {
          q: "Comment fonctionne la location d'un camping-car sur Nomadly ?",
          a: "La location est simple : recherchez un camping-car selon votre destination et vos dates, réservez en ligne, signez le contrat électroniquement, puis récupérez le véhicule auprès du propriétaire. Un état des lieux complet est réalisé à la prise en main et au retour."
        },
        {
          q: "Quel permis de conduire est nécessaire pour louer un camping-car ?",
          a: "Un permis B (permis voiture classique) suffit pour la majorité de nos camping-cars. Certains modèles plus grands peuvent nécessiter un permis C1 ou C. Le type de permis requis est indiqué sur la fiche de chaque véhicule."
        },
        {
          q: "Quels documents sont requis pour louer un camping-car ?",
          a: "Vous devez fournir : une pièce d'identité valide, un permis de conduire en cours de validité, un justificatif de domicile de moins de 3 mois, et une carte bancaire pour la caution. Les documents peuvent être téléchargés lors de la réservation."
        },
        {
          q: "Puis-je voyager à l'étranger avec un camping-car loué ?",
          a: "Cela dépend du propriétaire et de l'assurance du véhicule. Certains camping-cars autorisent les voyages dans l'Union Européenne, d'autres sont limités au Portugal. Cette information est clairement indiquée sur chaque annonce."
        },
        {
          q: "Y a-t-il un kilométrage limité lors de la location ?",
          a: "La plupart des locations incluent un kilométrage illimité. Cependant, certains propriétaires peuvent appliquer une limite (par exemple 200 km/jour). Consultez les conditions spécifiques de chaque annonce avant de réserver."
        },
        {
          q: "Que se passe-t-il si je rends le camping-car en retard ?",
          a: "Un retard doit être signalé au propriétaire dès que possible. Des frais de retard peuvent s'appliquer selon les conditions du contrat (généralement le tarif journalier prorata temporis). En cas de retard prolongé sans justification, des pénalités supplémentaires peuvent être appliquées."
        }
      ]
    },
    reservation: {
      icon: "📅",
      label: "Réservation",
      questions: [
        {
          q: "Comment réserver un camping-car sur Nomadly ?",
          a: "Sélectionnez vos dates et destination, choisissez votre camping-car, ajoutez vos options (assurance, équipements), puis finalisez le paiement directement auprès du propriétaire via les méthodes sécurisées qu'il propose (Stripe, PayPal ou virement). Vous recevrez une confirmation immédiate."
        },
        {
          q: "Puis-je modifier ma réservation après confirmation ?",
          a: "Oui, vous pouvez modifier vos dates (sous réserve de disponibilité) jusqu'à 7 jours avant le départ. Les modifications de dernière minute dépendent de l'acceptation du propriétaire. Des frais de modification peuvent s'appliquer selon les conditions."
        },
        {
          q: "Quelle est la politique d'annulation ?",
          a: "Annulation flexible : remboursement à 100% jusqu'à 14 jours avant le départ, 50% entre 14 et 7 jours, aucun remboursement à moins de 7 jours. Une assurance annulation optionnelle est disponible pour couvrir les annulations de dernière minute."
        },
        {
          q: "Combien de temps à l'avance dois-je réserver ?",
          a: "Nous recommandons de réserver au moins 2 semaines à l'avance, surtout en haute saison (juillet-août). Certains propriétaires acceptent les réservations de dernière minute (24-48h), mais les disponibilités sont limitées."
        },
        {
          q: "Puis-je prolonger ma location en cours de route ?",
          a: "Oui, si le camping-car n'est pas réservé après votre période initiale et que le propriétaire accepte. Contactez le propriétaire via la messagerie Nomadly pour demander une prolongation. Un avenant au contrat sera alors généré."
        }
      ]
    },
    paiement: {
      icon: "💳",
      label: "Paiement",
      questions: [
        {
          q: "Quels moyens de paiement sont acceptés ?",
          a: "Nomadly facilite le paiement direct au propriétaire. Les moyens acceptés dépendent du loueur, mais incluent généralement les cartes bancaires (Visa, Mastercard), PayPal et parfois les virements ou le paiement en main propre au Check-in."
        },
        {
          q: "Quand suis-je débité pour ma réservation ?",
          a: "Contrairement aux plateformes classiques, Nomadly ne prélève pas votre argent. Vous payez directement le propriétaire selon ses conditions (paiement immédiat ou acompte). La caution est gérée directement avec le loueur lors de la prise du véhicule."
        },
        {
          q: "Comment fonctionne la caution ?",
          a: "Une caution (généralement entre 500€ et 2000€ selon le véhicule) est préautorisée sur votre carte bancaire lors de la remise des clés. Elle est libérée dans les 7 jours après le retour si aucun dommage n'est constaté. En cas de dégâts, seul le montant nécessaire sera prélevé."
        },
        {
          q: "Y a-t-il des frais supplémentaires à prévoir ?",
          a: "Le tarif affiché inclut l'assurance de base et l'assistance 24/7. Des options payantes peuvent s'ajouter : assurance tous risques, équipements (vélos, GPS), nettoyage final. Les frais de carburant et de péage sont à votre charge."
        },
        {
          q: "Comment suis-je remboursé en cas d'annulation ?",
          a: "Le remboursement est effectué sur le même moyen de paiement utilisé lors de la réservation, sous 5 à 10 jours ouvrés selon votre banque. Si vous avez souscrit une assurance annulation, celle-ci peut couvrir les frais non remboursables."
        }
      ]
    },
    assurance: {
      icon: "🛡️",
      label: "Assurance",
      questions: [
        {
          q: "Quelle assurance est incluse dans la location ?",
          a: "Tous nos camping-cars incluent une assurance responsabilité civile obligatoire, une assistance dépannage 24/7, et une protection conducteur. Une franchise s'applique en cas de sinistre (variable selon le véhicule, généralement entre 800€ et 1500€)."
        },
        {
          q: "Que se passe-t-il en cas d'accident ou de panne ?",
          a: "En cas d'accident, contactez immédiatement les autorités (112) puis le propriétaire et Nomadly. Pour une panne, notre assistance 24/7 organise le dépannage ou le véhicule de remplacement selon la situation. Conservez tous les documents officiels."
        },
        {
          q: "La franchise est-elle obligatoire ?",
          a: "Oui, une franchise s'applique par défaut. Cependant, vous pouvez souscrire une option 'rachat de franchise' lors de la réservation pour réduire votre responsabilité financière à 0€ ou 100€ selon la formule choisie."
        },
        {
          q: "Les animaux domestiques sont-ils couverts par l'assurance ?",
          a: "Les dommages causés par les animaux ne sont généralement pas couverts par l'assurance de base. Si vous voyagez avec un animal (et que le propriétaire l'autorise), nous recommandons de souscrire l'option de protection intérieure renforcée."
        },
        {
          q: "Que couvre exactement l'assurance tous risques ?",
          a: "L'assurance tous risques couvre : bris de glace, vol, incendie, dommages collision (y compris responsable), vandalisme. Elle réduit également votre franchise à 100€. L'intérieur du véhicule et les équipements sont également protégés."
        }
      ]
    },
    loueurs: {
      icon: "🏠",
      label: "Pour les Loueurs",
      questions: [
        {
          q: "Combien puis-je gagner en louant mon camping-car ?",
          a: "Le revenu dépend de votre véhicule, sa localisation et votre taux d'occupation. En moyenne, les propriétaires gagnent entre 3000€ et 8000€ par saison (mai-septembre). Notre calculateur de revenus vous donne une estimation personnalisée."
        },
        {
          q: "Mon véhicule est-il assuré quand je le loue ?",
          a: "Oui, tous les camping-cars loués via Nomadly sont couverts par notre assurance partenaire pendant toute la durée de la location. Vous bénéficiez d'une protection complète : responsabilité civile, tous risques, et assistance 24/7."
        },
        {
          q: "Quelle est la commission prélevée par Nomadly ?",
          a: Capacitor.getPlatform() === 'ios'
            ? "Nomadly est la seule plateforme à proposer **0% de commission** sur vos loyers. Sur l'application iPhone, vous pouvez gérer vos véhicules via l'abonnement Nomadly App Store à 39€/mois (sans engagement), vous permettant de conserver 100% de vos revenus locatifs."
            : "Nomadly est la seule plateforme à proposer **0% de commission** sur vos loyers. Nous fonctionnons sur un modèle d'abonnement fixe de 39€/mois par véhicule (sans engagement), vous permettant de conserver 100% de vos revenus locatifs."
        },
        {
          q: "Comment se passe l'état des lieux avec le locataire ?",
          a: "Nomadly fournit un formulaire d'état des lieux digital complet à remplir avec photos à la prise en main et au retour. Le locataire signe électroniquement. Tout dommage constaté est documenté et les photos sont archivées pour d'éventuels recours."
        },
        {
          q: "Puis-je refuser une réservation ?",
          a: "Oui, vous pouvez refuser une demande de réservation (pas une réservation instantanée) dans les 24h sans pénalité. Cependant, un taux de refus élevé peut impacter négativement le classement de votre annonce dans les résultats de recherche."
        },
        {
          q: "Que se passe-t-il si mon camping-car est endommagé ?",
          a: "La caution du locataire couvre les dommages mineurs. Pour les sinistres importants, notre assurance prend le relai. Vous déclarez le sinistre via votre tableau de bord, et notre équipe vous accompagne dans toutes les démarches jusqu'au remboursement."
        }
      ]
    }
  };

  const allQuestions = Object.entries(faqCategories).flatMap(([key, category]) =>
    category.questions.map(q => ({ ...q, category: key, categoryLabel: category.label }))
  );

  const filteredQuestions = (categoryKey?: string) => {
    let questions = categoryKey
      ? faqCategories[categoryKey as keyof typeof faqCategories].questions
      : allQuestions;

    if (searchQuery) {
      questions = questions.filter(
        q =>
          q.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
          q.a.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return questions;
  };

  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": Object.values(faqCategories).flatMap(category =>
      category.questions.map(q => ({
        "@type": "Question",
        "name": q.q,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": q.a
        }
      }))
    )
  };

  return (
    <>
      <SEOHead
        title="FAQ - Toutes les Réponses sur la Location Camping-Car Portugal"
        description="Trouvez toutes les réponses à vos questions sur la location de camping-cars au Portugal : réservation, assurance, paiement, annulation, conseils pour les loueurs. Guide complet."
        keywords="FAQ camping-car Portugal, questions location camping-car, aide Nomadly, assurance camping-car, réservation camping-car, annulation location, franchise camping-car, conditions location"
        canonicalUrl="/faq"
        structuredData={faqStructuredData}
      />
      <Navbar />
      <main className="min-h-screen bg-background">
        {/* Visual Breadcrumbs */}
        <div className="container mx-auto px-4 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
          <Breadcrumbs className="py-3" />
        </div>
        {/* Hero Section */}
        <section className="bg-gradient-to-b from-muted/50 to-background py-16 md:py-24">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
              Questions Fréquentes
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              Tout ce que vous devez savoir sur Nomadly et la location de camping-cars au Portugal
            </p>

            {/* Barre de recherche */}
            <div className="max-w-xl mx-auto relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
              <Input
                type="text"
                placeholder="Rechercher une question..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-12 text-base"
              />
            </div>
          </div>
        </section>

        {/* FAQ Content */}
        <section className="container mx-auto px-4 py-12 md:py-16">
          <Tabs defaultValue="all" className="w-full">
            {/* Navigation par catégories */}
            <TabsList className="w-full justify-start mb-8 flex-wrap h-auto gap-2 bg-transparent">
              <TabsTrigger value="all" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                Toutes
              </TabsTrigger>
              {Object.entries(faqCategories).map(([key, category]) => (
                <TabsTrigger
                  key={key}
                  value={key}
                  className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                >
                  {category.icon} {category.label}
                </TabsTrigger>
              ))}
            </TabsList>

            {/* Toutes les questions */}
            <TabsContent value="all">
              {filteredQuestions().length > 0 ? (
                <Accordion type="single" collapsible className="space-y-4">
                  {filteredQuestions().map((question, idx) => (
                    <AccordionItem key={idx} value={`all-${idx}`} className="border rounded-lg px-6 bg-card">
                      <AccordionTrigger className="text-left hover:no-underline py-5">
                        <span className="font-semibold">{question.q}</span>
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground pb-5">
                        {question.a}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-muted-foreground">
                      Aucune question ne correspond à votre recherche. Essayez avec d'autres mots-clés.
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Questions par catégorie */}
            {Object.entries(faqCategories).map(([key, category]) => (
              <TabsContent key={key} value={key}>
                {filteredQuestions(key).length > 0 ? (
                  <Accordion type="single" collapsible className="space-y-4">
                    {filteredQuestions(key).map((question, idx) => (
                      <AccordionItem key={idx} value={`${key}-${idx}`} className="border rounded-lg px-6 bg-card">
                        <AccordionTrigger className="text-left hover:no-underline py-5">
                          <span className="font-semibold">{question.q}</span>
                        </AccordionTrigger>
                        <AccordionContent className="text-muted-foreground pb-5">
                          {question.a}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                ) : (
                  <Card>
                    <CardContent className="py-12 text-center">
                      <p className="text-muted-foreground">
                        Aucune question ne correspond à votre recherche dans cette catégorie.
                      </p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </section>

        {/* CTA Contact */}
        <section className="container mx-auto px-4 pb-16 md:pb-24">
          <Card className="bg-gradient-to-br from-primary/10 via-primary/5 to-background border-primary/20">
            <CardContent className="py-12 text-center">
              <MessageCircle className="mx-auto mb-4 text-primary" size={48} />
              <h2 className="text-2xl md:text-3xl font-bold mb-3">
                Vous n'avez pas trouvé la réponse ?
              </h2>
              <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
                Notre équipe est là pour vous aider. Posez-nous votre question par email et nous vous répondrons sous 48h maximum.
              </p>
              <Button size="lg" onClick={() => navigate("/contact")}>
                Contactez-nous
              </Button>
            </CardContent>
          </Card>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default FAQ;