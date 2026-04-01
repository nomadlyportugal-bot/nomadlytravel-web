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
    { id: "contrats", label: "7. Contrats de location" },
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
              <p className="text-muted-foreground">Dernière mise à jour : 27 novembre 2024</p>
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
                    Nomadly est une plateforme de mise en relation entre propriétaires de camping-cars (ci-après "Loueurs") et 
                    personnes souhaitant louer un camping-car (ci-après "Voyageurs"), spécialisée dans les locations au Portugal.
                  </p>
                  <p className="mt-4">
                    L'utilisation de la Plateforme implique l'acceptation pleine et entière des présentes CGU. Si vous n'acceptez pas 
                    ces conditions, veuillez ne pas utiliser nos services.
                  </p>
                  <p className="mt-4">
                    Nomadly se réserve le droit de modifier les présentes CGU à tout moment. Les utilisateurs seront informés de toute 
                    modification substantielle par email ou notification sur la Plateforme.
                  </p>
                </LegalSection>

                <LegalSection id="definitions" title="2. Définitions">
                  <ul className="list-disc pl-6 space-y-2">
                    <li><strong>Utilisateur :</strong> Toute personne physique ou morale utilisant la Plateforme, qu'elle soit Loueur ou Voyageur.</li>
                    <li><strong>Loueur :</strong> Propriétaire d'un camping-car qui propose son véhicule à la location via la Plateforme.</li>
                    <li><strong>Voyageur :</strong> Personne qui réserve et loue un camping-car via la Plateforme.</li>
                    <li><strong>Camping-car :</strong> Véhicule aménagé pour le voyage et l'hébergement proposé à la location.</li>
                    <li><strong>Réservation :</strong> Demande de location d'un camping-car effectuée par un Voyageur et acceptée par un Loueur.</li>
                    <li><strong>Plateforme :</strong> Le site web et l'application Nomadly, incluant tous ses services et fonctionnalités.</li>
                  </ul>
                </LegalSection>

                <LegalSection id="inscription" title="3. Inscription et compte utilisateur">
                  <h3 className="text-xl font-semibold mb-2 mt-4">3.1 Conditions d'inscription</h3>
                  <p>
                    Pour utiliser la Plateforme, vous devez être majeur et avoir la capacité juridique de contracter. L'inscription nécessite 
                    la création d'un compte avec une adresse email valide.
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">3.2 Exactitude des informations</h3>
                  <p>
                    Vous vous engagez à fournir des informations exactes, complètes et à jour lors de votre inscription et tout au long de 
                    l'utilisation de la Plateforme. Toute information erronée ou frauduleuse peut entraîner la suspension de votre compte.
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">3.3 Sécurité du compte</h3>
                  <p>
                    Vous êtes responsable de la confidentialité de vos identifiants de connexion. Toute activité effectuée depuis votre compte 
                    sera présumée avoir été effectuée par vous. En cas de perte ou de vol de vos identifiants, vous devez immédiatement en 
                    informer Nomadly.
                  </p>
                </LegalSection>

                <LegalSection id="services" title="4. Services de la plateforme">
                  <p>Nomadly propose les services suivants :</p>
                  <ul className="list-disc pl-6 space-y-2 mt-4">
                    <li><strong>Location de camping-cars :</strong> Mise en relation entre Loueurs et Voyageurs, gestion des réservations et paiements sécurisés.</li>
                    <li><strong>Itinéraires :</strong> Proposition d'itinéraires de voyage au Portugal, créés par la communauté ou générés automatiquement.</li>
                    <li><strong>Communauté :</strong> Espace d'échange entre utilisateurs (conseils, expériences, photos).</li>
                    <li><strong>Messagerie :</strong> Communication sécurisée entre Loueurs et Voyageurs.</li>
                  </ul>
                </LegalSection>

                <LegalSection id="loueurs" title="5. Pour les loueurs">
                  <h3 className="text-xl font-semibold mb-2 mt-4">5.1 Conditions de mise en location</h3>
                  <p>
                    Pour proposer un camping-car à la location, vous devez être propriétaire du véhicule ou avoir l'autorisation explicite du 
                    propriétaire. Le véhicule doit être en bon état de fonctionnement et conforme aux réglementations en vigueur au Portugal.
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">5.2 Tarification et commissions</h3>
                  <p>
                    Vous fixez librement le prix de location de votre camping-car. Nomadly prélève une commission sur chaque réservation 
                    confirmée (taux à définir, exemple : 15% du montant de la location).
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">5.3 Obligations du loueur</h3>
                  <ul className="list-disc pl-6 space-y-2 mt-2">
                    <li>Fournir des informations exactes sur le véhicule (photos, équipements, état).</li>
                    <li>Souscrire une assurance couvrant la location du véhicule à des tiers.</li>
                    <li>Remettre le véhicule dans l'état décrit lors de la réservation.</li>
                    <li>Effectuer un état des lieux complet lors du check-in et du check-out.</li>
                  </ul>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">5.4 Badge véhicule électrique</h3>
                  <p>
                    Si votre camping-car est électrique, vous pouvez activer le badge correspondant pour le mettre en avant auprès des 
                    voyageurs soucieux de l'environnement.
                  </p>
                </LegalSection>

                <LegalSection id="voyageurs" title="6. Pour les voyageurs">
                  <h3 className="text-xl font-semibold mb-2 mt-4">6.1 Réservation et paiement</h3>
                  <p>
                    Vous pouvez réserver un camping-car en sélectionnant les dates souhaitées et en effectuant le paiement via la Plateforme. 
                    Le paiement est sécurisé et traité par un prestataire tiers certifié.
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">6.2 Annulation et remboursement</h3>
                  <p>
                    Les conditions d'annulation dépendent de la politique définie par chaque Loueur. En cas d'annulation, vous serez remboursé 
                    selon les modalités prévues (à définir : ex. remboursement intégral si annulation 7 jours avant, 50% si 3 jours avant, etc.).
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">6.3 Responsabilités du voyageur</h3>
                  <ul className="list-disc pl-6 space-y-2 mt-2">
                    <li>Être titulaire d'un permis de conduire valide pour la catégorie du véhicule.</li>
                    <li>Respecter le code de la route et les réglementations locales.</li>
                    <li>Restituer le véhicule dans l'état reçu (sauf usure normale).</li>
                    <li>Verser un dépôt de garantie si requis par le Loueur.</li>
                  </ul>
                </LegalSection>

                <LegalSection id="contrats" title="7. Contrats de location">
                  <h3 className="text-xl font-semibold mb-2 mt-4">7.1 Check-in et check-out</h3>
                  <p>
                    Un état des lieux détaillé doit être effectué lors de la prise en charge (check-in) et de la restitution (check-out) du 
                    véhicule. Des photos peuvent être prises et stockées sur la Plateforme.
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">7.2 Signature électronique</h3>
                  <p>
                    Un contrat de location peut être généré et signé électroniquement par les deux parties via la Plateforme. Cette signature 
                    a la même valeur juridique qu'une signature manuscrite.
                  </p>
                </LegalSection>

                <LegalSection id="responsabilites" title="8. Responsabilités et garanties">
                  <h3 className="text-xl font-semibold mb-2 mt-4">8.1 Assurance obligatoire</h3>
                  <p>
                    Les Loueurs doivent souscrire une assurance couvrant la location de leur véhicule. Les Voyageurs doivent vérifier les 
                    conditions d'assurance avant toute réservation.
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">8.2 Dommages et litiges</h3>
                  <p>
                    En cas de dommage au véhicule, le Voyageur en est responsable sauf si le dommage est dû à un vice caché ou à un défaut 
                    d'entretien du Loueur. Les litiges entre Loueurs et Voyageurs doivent d'abord être réglés à l'amiable.
                  </p>
                  
                  <h3 className="text-xl font-semibold mb-2 mt-4">8.3 Limitation de responsabilité de Nomadly</h3>
                  <p>
                    Nomadly agit uniquement en tant qu'intermédiaire de mise en relation. La Plateforme ne peut être tenue responsable des 
                    dommages survenus pendant la location, des annulations ou des litiges entre utilisateurs.
                  </p>
                </LegalSection>

                <LegalSection id="propriete" title="9. Propriété intellectuelle">
                  <p>
                    Tous les éléments de la Plateforme (logo, charte graphique, textes, photos, vidéos) sont la propriété exclusive de Nomadly 
                    ou de ses partenaires. Toute reproduction ou utilisation sans autorisation est interdite.
                  </p>
                  <p className="mt-4">
                    En publiant du contenu sur la Plateforme (photos, avis, itinéraires), vous accordez à Nomadly une licence non exclusive 
                    pour utiliser ce contenu à des fins promotionnelles.
                  </p>
                </LegalSection>

                <LegalSection id="donnees" title="10. Données personnelles">
                  <p>
                    Vos données personnelles sont collectées et traitées conformément au Règlement Général sur la Protection des Données (RGPD). 
                    Pour plus d'informations, consultez notre{" "}
                    <Link to="/privacy" className="text-primary underline font-medium">
                      Politique de Confidentialité
                    </Link>.
                  </p>
                </LegalSection>

                <LegalSection id="resiliation" title="11. Résiliation">
                  <p>
                    Vous pouvez supprimer votre compte à tout moment depuis votre espace personnel. Nomadly se réserve le droit de suspendre ou 
                    supprimer un compte en cas de violation des présentes CGU, de comportement frauduleux ou de non-respect des réglementations.
                  </p>
                </LegalSection>

                <LegalSection id="droit" title="12. Droit applicable et juridiction">
                  <p>
                    Les présentes CGU sont régies par le droit portugais. En cas de litige, une solution amiable sera recherchée en priorité. 
                    À défaut, les tribunaux de Lisbonne seront compétents.
                  </p>
                  <p className="mt-4">
                    Conformément à la réglementation européenne, vous pouvez également recourir à une plateforme de règlement en ligne des litiges : 
                    <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener noreferrer" className="text-primary underline ml-1">
                      https://ec.europa.eu/consumers/odr
                    </a>
                  </p>
                </LegalSection>

                <Alert className="mt-8">
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    Pour toute question concernant ces conditions, contactez-nous à{" "}
                    <a href="mailto:support@nomadlytravel.com" className="text-primary underline font-medium">
                      support@nomadlytravel.com
                    </a>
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
