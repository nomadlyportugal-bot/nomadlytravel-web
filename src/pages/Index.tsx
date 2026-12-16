import Navbar from "@/components/Navbar";
import HeroSearch from "@/components/HeroSearch";
import HowItWorks from "@/components/HowItWorks";
import AdventureConfigurator from "@/components/AdventureConfigurator";
import CollectionsCarousel from "@/components/CollectionsCarousel";
import CampervanSection from "@/components/CampervanSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import LegendaryTrips from "@/components/LegendaryTrips";
import FinalCTA from "@/components/FinalCTA";
import KidsQuestPromo from "@/components/KidsQuestPromo";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import SEOFooterContent from "@/components/SEOFooterContent";
import VirtualTourPromo from "@/components/VirtualTourPromo";
import ForSalePromo from "@/components/ForSalePromo";
import LatestGuides from "@/components/LatestGuides";
import {
  GlobalStructuredData,
  HowToStructuredData,
  ServiceStructuredData,
  FAQStructuredData,
  seoFAQs,
  ProductSchema,
  RentalCarSchema,
  OfferCatalogSchema,
  SpeakableSchema
} from "@/components/seo";

// WebSite Schema avec SearchAction pour Google Sitelinks
const websiteStructuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "Nomadly - Location Camping-Car Portugal",
  "alternateName": ["Location Van Algarve", "Camping-Car Entre Particuliers Portugal"],
  "url": "https://nomadlytravel.com",
  "description": "Location de camping-car et van aménagé au Portugal. Location entre particuliers en Algarve, Lisbonne, Porto. Assurance incluse.",
  "inLanguage": ["fr-FR", "pt-PT", "en-US", "es-ES"],
  "publisher": {
    "@type": "Organization",
    "name": "Nomadly",
    "logo": {
      "@type": "ImageObject",
      "url": "https://nomadlytravel.com/icon-512.png"
    }
  },
  "potentialAction": {
    "@type": "SearchAction",
    "target": {
      "@type": "EntryPoint",
      "urlTemplate": "https://nomadlytravel.com/campervans?search={search_term_string}"
    },
    "query-input": "required name=search_term_string"
  }
};

// HowTo Steps optimisés pour Featured Snippets Google
const howToSteps = [
  {
    name: "Recherchez votre camping-car",
    text: "Sélectionnez votre destination au Portugal (Algarve, Lisbonne, Porto) et vos dates pour trouver le camping-car ou van aménagé idéal."
  },
  {
    name: "Réservez en ligne de façon sécurisée",
    text: "Choisissez vos options, ajoutez l'assurance tous risques incluse et finalisez votre réservation en toute sécurité via notre plateforme."
  },
  {
    name: "Récupérez et partez à l'aventure",
    text: "Récupérez votre camping-car ou van aménagé directement chez le propriétaire particulier et partez à l'aventure sur les routes du Portugal."
  }
];

const Index = () => {
  return (
    <div className="min-h-screen">
      {/* SEO Head - Meta Tags Optimisés */}
      <SEOHead
        title="Location Camping-Car Portugal | Algarve dès 65€/jour"
        description="🚐 Location camping-car & van aménagé au Portugal. Algarve, Lisbonne, Porto dès 65€/jour. Location entre particuliers, véhicules vérifiés, assurance incluse."
        keywords="location camping-car algarve, location camping-car portugal, location van entre particuliers, van aménagé portugal, road trip algarve, camping-car lisbonne"
        canonicalUrl="/"
        ogType="website"
        structuredData={websiteStructuredData}
      />

      {/* Structured Data Avancés pour Rich Snippets Google */}
      <GlobalStructuredData includeLocalBusiness={true} />

      {/* AutoRental Schema - Spécifique location véhicules */}
      <RentalCarSchema />

      {/* Product Schema avec AggregateOffer - Prix dans les SERPs */}
      <ProductSchema
        productName="Location Camping-Car Portugal - Van Aménagé"
        description="Location de camping-car et van aménagé au Portugal. Location entre particuliers en Algarve, Lisbonne, Porto. Assurance incluse."
        priceRange={{ min: 65, max: 200 }}
      />

      {/* Catalogue de produits - Carrousel Google */}
      <OfferCatalogSchema />

      {/* Service Schema optimisé */}
      <ServiceStructuredData
        serviceName="Location Camping-Car & Van Portugal"
        description="Plateforme de location de camping-cars et vans aménagés au Portugal. Location entre particuliers en Algarve, Lisbonne, Porto. Assurance incluse."
        areaServed={["Portugal", "Algarve", "Lisbonne", "Porto", "Faro", "Lagos", "Sintra", "Cascais", "Albufeira", "Portimão"]}
        priceRange="65-200"
      />

      {/* HowTo Schema pour Featured Snippets */}
      <HowToStructuredData
        name="Comment louer un camping-car au Portugal"
        description="Guide complet pour louer un camping-car ou van aménagé au Portugal. Location entre particuliers."
        steps={howToSteps}
        totalTime="PT10M"
      />

      {/* FAQ Schema pour Rich Snippets FAQ */}
      <FAQStructuredData faqs={seoFAQs} />

      {/* Speakable Schema pour recherche vocale */}
      <SpeakableSchema />

      <Navbar />
      <main>
        {/* Section héro avec speakable class pour Google Assistant */}
        <HeroSearch />
        <CampervanSection />
        <VirtualTourPromo /> {/* MISE EN AVANT TOUR VIRTUEL */}
        <CollectionsCarousel />
        <AdventureConfigurator />
        <ForSalePromo /> {/* MISE EN AVANT VENTE */}
        <HowItWorks />
        <TestimonialsSection />
        <LatestGuides />
        <LegendaryTrips />
        <KidsQuestPromo />
        <FinalCTA />
        {/* Contenu SEO avec mots-clés longue traîne */}
        <SEOFooterContent />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
