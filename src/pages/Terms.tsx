import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { LegalSection } from "@/components/legal/LegalSection";
import { TableOfContents } from "@/components/legal/TableOfContents";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info } from "lucide-react";
import { Link } from "react-router-dom";

const Terms = () => {
  const sections = [
    { id: "objet", label: "1. Objet et acceptation" },
    { id: "definitions", label: "2. Définitions" },
    { id: "inscription", label: "3. Inscription et compte" },
    { id: "services", label: "4. Services de la plateforme" },
    { id: "loueurs", label: "5. Pour les loueurs" },
    { id: "voyageurs", label: "6. Pour les voyageurs" },
    { id: "contrats", label: "7. Contrat et Caution" },
    { id: "responsabilites", label: "8. Responsabilités et garanties" },
    { id: "propriete", label: "9. Propriété intellectuelle" },
    { id: "donnees", label: "10. Données personnelles" },
    { id: "resiliation", label: "11. Résiliation" },
    { id: "droit", label: "12. Droit applicable" },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title="Conditions Générales d'Utilisation"
        description="Consultez les conditions générales d'utilisation de Nomadly, plateforme de location de camping-cars au Portugal."
        keywords="cgu, conditions générales, location camping-car, nomadly, portugal"
        canonicalUrl="/terms"
      />
      <Navbar />
      <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))] pb-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="mb-8">
              <h1 className="text-4xl font-bold mb-4">Conditions Générales d'Utilisation</h1>
              <p className="text-muted-foreground">Dernière mise à jour : 19 mai 2026</p>
            </div>

            <div className="grid lg:grid-cols-4 gap-8">
              <aside className="lg:col-span-1 hidden lg:block">
                <TableOfContents items={sections} />
              </aside>

              <div className="lg:col-span-3 space-y-8">
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    En utilisant la plateforme Nomadly, vous acceptez les présentes conditions générales d'utilisation.
                  </AlertDescription>
                </Alert>

                <LegalSection id="objet" title="1. Objet et acceptation">
                  <p>
                    Les présentes Conditions Générales d'Utilisation (ci-après "CGU") régissent l'accès et l'utilisation de la plateforme 
                    <strong> Nomadly</strong>, accessible à l'adresse nomadlytravel.com (ci-après la "Plateforme").
                  </p>
                  <p className="mt-4">
                    Nomadly est un <strong>annuaire de mise en relation</strong> permettant aux propriétaires de camping-cars (ci-après "Loueurs") 
                    de publier des annonces et aux personnes souhaitant louer un véhicule (ci-après "Voyageurs") de les contacter. 
                    Nomadly agit exclusivement en tant qu'hébergeur d'annonces et n'est pas une agence de location.
                  </p>
                  <p className="mt-4">
                    L'utilisation de la Plateforme implique l'acceptation pleine et entière des présentes CGU. Si vous n'acceptez pas 
                    ces conditions, veuillez ne pas utiliser nos services.
                  </p>
                </LegalSection>

                <LegalSection id="definitions" title="2. Définitions">
                  <ul className="list-disc pl-6 space-y-2">
                    <li><strong>Utilisateur :</strong> Toute personne physique ou morale utilisant la Plateforme, qu'elle soit Loueur ou Voyageur.</li>
                    <li><strong>Loueur :</strong> Propriétaire d'un camping-car qui paie un abonnement pour publier son annonce sur la Plateforme.</li>
                    <li><strong>Voyageur :</strong> Personne qui consulte les annonces et contacte un Loueur via la Plateforme.</li>
                    <li><strong>Abonnement :</strong> Forfait payé par le Loueur à Nomadly pour bénéficier de la visibilité sur la Plateforme.</li>
                  </ul>
                </LegalSection>

                <LegalSection id="inscription" title="3. Inscription et compte utilisateur">
                  <p>
                    Pour utiliser la Plateforme, vous devez être majeur. Vous vous engagez à fournir des informations exactes. 
                    Vous êtes responsable de la confidentialité de vos identifiants.
                  </p>
                </LegalSection>

                <LegalSection id="services" title="4. Services de la plateforme">
                  <p>Nomadly propose les services suivants :</p>
                  <ul className="list-disc pl-6 space-y-2 mt-4">
                    <li><strong>Publication d'annonces :</strong> Mise en avant des véhicules des Loueurs abonnés.</li>
                    <li><strong>Mise en relation :</strong> Outil de contact direct entre Loueurs et Voyageurs.</li>
                    <li><strong>Itinéraires et Communauté :</strong> Espace d'échange et partage de trajets au Portugal.</li>
                  </ul>
                </LegalSection>

                <LegalSection id="loueurs" title="5. Pour les loueurs">
                  <h3 className="text-xl font-semibold mb-2 mt-4">5.1 Modèle par Abonnement</h3>
                  <p>
                    La publication d'une annonce est soumise à la souscription d'un <strong>abonnement</strong> par le Loueur. 
                    En contrepartie, Nomadly ne prélève <strong>aucune commission</strong> sur les transactions de location. 
                    Le paiement de la location est intégralement géré entre le Voyageur et le Loueur.
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">5.2 Obligations de vérification et d'assurance</h3>
                  <ul className="list-disc pl-6 space-y-2 mt-2">
                    <li>Le Loueur a l'<strong>obligation stricte de vérifier l'identité, l'âge et la validité du permis de conduire</strong> du Voyageur avant la remise des clés.</li>
                    <li>Le Loueur doit s'assurer que son contrat d'assurance couvre spécifiquement la location de son véhicule à des tiers.</li>
                    <li>Nomadly décline toute responsabilité si l'assurance du Loueur refuse toute prise en charge suite à un défaut de vérification ou à une exclusion de garantie.</li>
                  </ul>
                </LegalSection>

                <LegalSection id="voyageurs" title="6. Pour les voyageurs">
                  <h3 className="text-xl font-semibold mb-2 mt-4">6.1 Paiement direct et absence d'intermédiation</h3>
                  <p>
                    Le règlement de la location s'effectue <strong>directement auprès du Loueur</strong> selon les modalités définies par ce dernier. 
                    Nomadly n'intervenant à aucun moment dans la transaction financière, la Plateforme décline toute responsabilité en cas de fraude, d'impayé ou de litige financier.
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">6.2 Conditions d'annulation</h3>
                  <p>
                    Les conditions d'annulation et de remboursement sont <strong>strictement et exclusivement définies par le contrat de location privé du Loueur</strong>. 
                    Nomadly ne peut en aucun cas forcer un remboursement ou intervenir dans une demande d'annulation.
                  </p>
                </LegalSection>

                <LegalSection id="contrats" title="7. Contrat de location et Caution">
                  <h3 className="text-xl font-semibold mb-2 mt-4">7.1 Un contrat de gré à gré</h3>
                  <p>
                    Nomadly est un tiers absolu au contrat de location. Le contrat est conclu exclusivement entre le Loueur et le Voyageur (de gré à gré).
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">7.2 Le Dépôt de garantie (Caution)</h3>
                  <p>
                    La collecte, la gestion et la restitution du dépôt de garantie relèvent de la responsabilité exclusive du Loueur. 
                    <strong>Nomadly n'intervient en aucun cas dans la gestion de la caution ni dans les éventuels litiges liés à des retenues sur celle-ci.</strong>
                  </p>
                </LegalSection>

                <LegalSection id="responsabilites" title="8. Responsabilités et garanties">
                  <h3 className="text-xl font-semibold mb-2 mt-4">8.1 Infractions et Péages (SCUTs)</h3>
                  <p>
                    Pendant toute la durée de la location définie dans le contrat privé, <strong>le Voyageur est l'unique responsable civil et pénal</strong> 
                    de la conduite du véhicule. Il s'engage à régler toutes les amendes, contraventions et frais de péages électroniques (SCUTs au Portugal) encourus.
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">8.2 Limitation totale de responsabilité</h3>
                  <p>
                    En tant que simple hébergeur d'annonces (plateforme de mise en relation), Nomadly ne garantit ni l'état réel des véhicules, ni le comportement des Voyageurs. 
                    Notre responsabilité ne saurait être engagée en cas d'accident, de vol, de panne, de litige contractuel, ou de dommage direct ou indirect lié à la location.
                  </p>
                </LegalSection>

                <LegalSection id="propriete" title="9. Propriété intellectuelle">
                  <p>
                    Tous les éléments de la Plateforme sont la propriété de Nomadly. En publiant du contenu (photos, avis), vous nous accordez une licence d'utilisation à des fins promotionnelles.
                  </p>
                </LegalSection>

                <LegalSection id="donnees" title="10. Données personnelles">
                  <p>
                    Vos données sont traitées conformément au RGPD. Consultez notre <Link to="/privacy" className="text-primary underline">Politique de Confidentialité</Link>.
                  </p>
                </LegalSection>

                <LegalSection id="resiliation" title="11. Résiliation">
                  <p>
                    Nomadly se réserve le droit de supprimer un compte ou une annonce en cas de violation des présentes CGU ou de comportement inadapté.
                  </p>
                </LegalSection>

                <LegalSection id="droit" title="12. Droit applicable et juridiction">
                  <p>
                    Les présentes CGU sont régies par le droit portugais. En cas de litige relatif à l'utilisation de la Plateforme (hors litiges de location), les tribunaux de Loulé / Faro seront compétents.
                  </p>
                </LegalSection>

                <Alert className="mt-8">
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    Pour toute question, contactez-nous à <a href="mailto:nomadly.portugal@gmail.com" className="text-primary underline font-medium">nomadly.portugal@gmail.com</a>
                  </AlertDescription>
                </Alert>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Terms;
