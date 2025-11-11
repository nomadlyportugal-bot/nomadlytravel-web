import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import CampervanSection from "@/components/CampervanSection";
import ItinerarySection from "@/components/ItinerarySection";
import CommunitySection from "@/components/CommunitySection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-20">
        <Hero />
        <CampervanSection />
        <ItinerarySection />
        <CommunitySection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
