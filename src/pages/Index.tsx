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
import SEOFooterContent from "@/components/SEOFooterContent";
import { GlobalStructuredData, HowToStructuredData, ServiceStructuredData, FAQStructuredData, seoFAQs } from "@/components/seo";

const websiteStructuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "Nomadly",
  "url": "https://nomadly.lovable.app",
  "description": "Location de camping-cars et vans aménagés au Portugal pas cher - Algarve, Lisbonne, Porto - Meilleur prix garanti",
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
  { name: "Recherchez votre camping-car", text: "Sélectionnez votre destination au Portugal (Algarve, Lisbonne, Porto) et vos dates pour trouver le camping-car ou van aménagé idéal au meilleur prix." },
  { name: "Réservez en ligne", text: "Choisissez vos options, ajoutez l'assurance et finalisez votre réservation économique en toute sécurité via notre plateforme." },
  { name: "Prenez la route", text: "Récupérez votre camping-car pas cher auprès du propriétaire et partez à l'aventure sur les routes du Portugal." }
];

const Index = () => {
  return (
    <div className="min-h-screen">
      <SEOHead
        title="Location Camping-Car & Van Portugal | Algarve | Pas Cher dès 75€/jour"
        description="Location de camping-car et van aménagé au Portugal pas cher. Algarve, Lisbonne, Porto. Meilleur prix garanti dès 75€/jour. +500 véhicules vérifiés, assurance incluse. Location économique entre particuliers."
        keywords="location camping-car algarve, location camping-car portugal, location camping-car pas cher, loc van pas cher, location van portugal, location van algarve, économique, meilleur prix, van aménagé portugal, road trip algarve, camping-car lisbonne, camping-car porto"
        canonicalUrl="/"
        ogType="website"
        structuredData={websiteStructuredData}
      />
      <GlobalStructuredData includeLocalBusiness={true} />
      <ServiceStructuredData
        serviceName="Location de Camping-Cars et Vans au Portugal - Meilleur Prix"
        description="Plateforme de location de camping-cars et vans aménagés pas cher au Portugal. Louez économique en Algarve, Lisbonne, Porto. Assurance incluse, meilleur prix garanti."
        areaServed={["Portugal", "Algarve", "Lisbonne", "Porto", "Faro", "Lagos", "Sintra", "Cascais"]}
        priceRange="65-200"
      />
      <HowToStructuredData
        name="Comment louer un camping-car pas cher sur Nomadly"
        description="Guide étape par étape pour louer votre camping-car ou van aménagé au Portugal au meilleur prix"
        steps={howToSteps}
        totalTime="PT10M"
      />
      <FAQStructuredData faqs={seoFAQs} />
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
        <SEOFooterContent />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
