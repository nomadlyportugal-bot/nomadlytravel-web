import Navbar from "@/components/Navbar";
import HeroSearch from "@/components/HeroSearch";
import HowItWorks from "@/components/HowItWorks";
import AdventureConfigurator from "@/components/AdventureConfigurator";
import CollectionsCarousel from "@/components/CollectionsCarousel";
import CampervanSection from "@/components/CampervanSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import LegendaryTrips from "@/components/LegendaryTrips";
import FinalCTA from "@/components/FinalCTA";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";

const websiteStructuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "Nomadly",
  "url": "https://nomadly.lovable.app",
  "description": "Location de camping-cars entre particuliers au Portugal",
  "potentialAction": {
    "@type": "SearchAction",
    "target": {
      "@type": "EntryPoint",
      "urlTemplate": "https://nomadly.lovable.app/campervans?search={search_term_string}"
    },
    "query-input": "required name=search_term_string"
  }
};

const organizationStructuredData = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Nomadly",
  "url": "https://nomadly.lovable.app",
  "logo": "https://nomadly.lovable.app/icon-512.png",
  "sameAs": [],
  "contactPoint": {
    "@type": "ContactPoint",
    "contactType": "customer service",
    "availableLanguage": ["French", "Portuguese", "English"]
  }
};

const Index = () => {
  return (
    <div className="min-h-screen">
      <SEOHead
        title="Location Camping-Car Portugal - Louez entre Particuliers"
        description="Louez un camping-car au Portugal entre particuliers. +500 véhicules vérifiés, assurance incluse, itinéraires exclusifs. Réservez votre aventure dès maintenant !"
        keywords="location camping-car Portugal, louer van aménagé, camping-car Lisbonne, road trip Portugal, location entre particuliers, van aménagé Porto, camping-car Algarve"
        canonicalUrl="/"
        ogType="website"
        structuredData={[websiteStructuredData, organizationStructuredData]}
      />
      <Navbar />
      <main>
        <HeroSearch />
        <CampervanSection />
        <CollectionsCarousel />
        <AdventureConfigurator />
        <HowItWorks />
        <TestimonialsSection />
        <LegendaryTrips />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
