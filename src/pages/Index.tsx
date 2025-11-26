import Navbar from "@/components/Navbar";
import HeroSearch from "@/components/HeroSearch";
import TrustBadges from "@/components/TrustBadges";
import PopularDestinations from "@/components/PopularDestinations";
import CampervanSection from "@/components/CampervanSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import ItinerarySection from "@/components/ItinerarySection";
import CommunitySection from "@/components/CommunitySection";
import FinalCTA from "@/components/FinalCTA";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-20">
        <HeroSearch />
        <TrustBadges />
        <PopularDestinations />
        <CampervanSection />
        <TestimonialsSection />
        <ItinerarySection />
        <CommunitySection />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
