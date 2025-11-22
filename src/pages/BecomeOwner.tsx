import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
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
        title="Devenir Loueur - Gagnez jusqu'à 15 000€/an"
        description="Rejoignez 500+ propriétaires qui rentabilisent leur camping-car sur Nomadly. Assurance tous risques, contrats automatiques, paiement sécurisé. Commission 12% seulement."
        keywords="louer camping-car, revenus camping-car, location entre particuliers, camping-car rentable, devenir loueur"
        canonicalUrl="/become-owner"
      />
      
      <div className="min-h-screen flex flex-col">
        <Navbar />
        
        <main className="flex-1 pt-20">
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
