import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { BreadcrumbStructuredData, HowToStructuredData } from "@/components/seo";
import HeroOwner from "@/components/owner/HeroOwner";
import RevenueCalculator from "@/components/owner/RevenueCalculator";
import MarketStats from "@/components/owner/MarketStats";
import OwnerBenefits from "@/components/owner/OwnerBenefits";
import ProcessSteps from "@/components/owner/ProcessSteps";
import OwnerTestimonials from "@/components/owner/OwnerTestimonials";
import OwnerFAQ from "@/components/owner/OwnerFAQ";
import CompetitorComparison from "@/components/owner/CompetitorComparison";
import TrustSignals from "@/components/owner/TrustSignals";
import FinalCTA from "@/components/owner/FinalCTA";

const ownerHowToSteps = [
  { name: "Créez votre annonce", text: "Inscrivez-vous gratuitement et créez l'annonce de votre camping-car avec photos, description et équipements." },
  { name: "Définissez vos tarifs", text: "Fixez votre prix par jour, ajoutez des options payantes et définissez vos périodes de disponibilité." },
  { name: "Recevez des réservations", text: "Les voyageurs réservent en ligne. Vous recevez une notification et pouvez accepter ou refuser." },
  { name: "Gagnez de l'argent", text: "Après chaque location, recevez votre paiement directement sur votre compte. Gardez 100% de vos gains grâce à notre modèle par abonnement (0% commission)." }
];

const BecomeOwner = () => {
  const navigate = useNavigate();

  const scrollToCalculator = () => {
    const calculator = document.getElementById("calculator");
    calculator?.scrollIntoView({ behavior: "smooth" });
  };

  const handleAddCampervan = () => {
    navigate("/add-campervan");
  };

  return (
    <>
      <SEOHead
        title="Devenir Loueur - Gagnez jusqu'à 15 000€/an avec Votre Camping-Car"
        description="Rejoignez les propriétaires qui rentabilisent leur camping-car sur Nomadly. Assurance tous risques incluse, contrats automatiques, paiement sécurisé. Calculez vos revenus potentiels."
        keywords="louer camping-car, revenus camping-car, location entre particuliers, camping-car rentable, devenir loueur, gagner argent camping-car, rentabiliser camping-car, location van aménagé"
        canonicalUrl="/become-owner"
      />
      <BreadcrumbStructuredData items={[{ name: "Devenir Propriétaire", path: "/become-owner" }]} />
      <HowToStructuredData
        name="Comment louer son camping-car sur Nomadly"
        description="Guide complet pour mettre votre camping-car en location sur Nomadly et générer des revenus passifs"
        steps={ownerHowToSteps}
        totalTime="PT15M"
      />

      <div className="min-h-screen flex flex-col">
        <Navbar />

        <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
          <HeroOwner
            onCalculate={scrollToCalculator}
            onAddCampervan={handleAddCampervan}
          />
          <RevenueCalculator />
          <MarketStats />
          <OwnerBenefits />
          <ProcessSteps />
          <OwnerTestimonials />
          <OwnerFAQ />
          <CompetitorComparison />
          <TrustSignals />
          <FinalCTA onCalculate={scrollToCalculator} />
        </main>

        <Footer />
      </div>
    </>
  );
};

export default BecomeOwner;
