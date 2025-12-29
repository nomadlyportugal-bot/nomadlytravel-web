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
import { GlobalStructuredData, HowToStructuredData, ServiceStructuredData } from "@/components/seo";

const websiteStructuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "Nomadly",
  "url": "https://nomadly.lovable.app",
  "description": "Location de camping-cars entre particuliers au Portugal - Réservez votre aventure en toute confiance",
  "inLanguage": ["fr-FR", "pt-PT", "en-US", "es-ES"],
  "potentialAction": {
    "@type": "SearchAction",
    "target": {
      "@type": "EntryPoint",
      "urlTemplate": "https://nomadly.lovable.app/campervans?search={search_term_string}"
    },
    "query-input": "required name=search_term_string"
  }
};

const howToSteps = [
  { name: "Recherchez votre camping-car", text: "Sélectionnez votre destination au Portugal et vos dates de voyage pour trouver le camping-car idéal parmi notre sélection de véhicules vérifiés." },
  { name: "Réservez en ligne", text: "Choisissez vos options, ajoutez l'assurance souhaitée et finalisez votre réservation en toute sécurité via notre plateforme." },
  { name: "Prenez la route", text: "Récupérez votre camping-car auprès du propriétaire après l'état des lieux et partez à l'aventure sur les routes du Portugal." }
];

const Index = () => {
  return (
    <div className="min-h-screen">
      <SEOHead
        title="Location Camping-Car Portugal - Louez entre Particuliers dès 75€/jour"
        description="Louez un camping-car au Portugal entre particuliers. +500 véhicules vérifiés, assurance incluse, itinéraires exclusifs. Lisbonne, Porto, Algarve. Réservez votre aventure dès maintenant !"
        keywords="location camping-car Portugal, louer van aménagé, camping-car Lisbonne, road trip Portugal, location entre particuliers, van aménagé Porto, camping-car Algarve, location camping-car pas cher, prix location camping-car Portugal"
        canonicalUrl="/"
        ogType="website"
        structuredData={websiteStructuredData}
      />
      <GlobalStructuredData includeLocalBusiness={true} />
      <ServiceStructuredData
        serviceName="Location de Camping-Cars au Portugal"
        description="Plateforme de location de camping-cars entre particuliers au Portugal. Louez ou proposez votre véhicule en toute confiance avec assurance incluse."
        areaServed={["Portugal", "Lisbonne", "Porto", "Algarve", "Sintra", "Cascais"]}
        priceRange="75-200"
      />
      <HowToStructuredData
        name="Comment louer un camping-car sur Nomadly"
        description="Guide étape par étape pour louer votre camping-car au Portugal sur la plateforme Nomadly"
        steps={howToSteps}
        totalTime="PT10M"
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
