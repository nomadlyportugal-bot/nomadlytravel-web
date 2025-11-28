import Navbar from "@/components/Navbar";
import HeroSearch from "@/components/HeroSearch";
import TrustPillars from "@/components/TrustPillars";
import AdventureConfigurator from "@/components/AdventureConfigurator";
import CollectionsCarousel from "@/components/CollectionsCarousel";
import CampervanSection from "@/components/CampervanSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import LegendaryTrips from "@/components/LegendaryTrips";
import FinalCTA from "@/components/FinalCTA";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-20">
        <HeroSearch />
        <TrustPillars />
        <AdventureConfigurator />
        <CollectionsCarousel />
        <CampervanSection />
        <TestimonialsSection />
        <LegendaryTrips />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
