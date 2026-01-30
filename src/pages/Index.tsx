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
  "name": "Nomadly - Location Camping-Car Portugal Pas Cher",
  "alternateName": ["Location Van Algarve", "Camping-Car Entre Particuliers Portugal"],
  "url": "https://nomadly.lovable.app",
  "description": "Location de camping-car et van aménagé pas cher au Portugal. Location entre particuliers en Algarve, Lisbonne, Porto dès 65€/jour. Meilleur prix garanti.",
  "inLanguage": ["fr-FR", "pt-PT", "en-US", "es-ES"],
  "publisher": {
    "@type": "Organization",
    "name": "Nomadly",
    "logo": {
      "@type": "ImageObject",
      "url": "https://nomadly.lovable.app/icon-512.png"
    }
  },
  "potentialAction": {
    "@type": "SearchAction",
    "target": {
      "@type": "EntryPoint",
      "urlTemplate": "https://nomadly.lovable.app/campervans?search={search_term_string}"
    },
    "query-input": "required name=search_term_string"
  }
};

// HowTo Steps optimisés pour Featured Snippets Google
const howToSteps = [
  { 
    name: "Recherchez votre camping-car pas cher", 
    text: "Sélectionnez votre destination au Portugal (Algarve, Lisbonne, Porto) et vos dates pour trouver le camping-car ou van aménagé idéal au meilleur prix. Plus de 500 véhicules économiques disponibles." 
  },
  { 
    name: "Réservez en ligne de façon sécurisée", 
    text: "Choisissez vos options, ajoutez l'assurance tous risques incluse et finalisez votre réservation de location camping-car pas cher en toute sécurité via notre plateforme." 
  },
  { 
    name: "Récupérez et partez à l'aventure", 
    text: "Récupérez votre camping-car ou van aménagé directement chez le propriétaire particulier et partez à l'aventure sur les routes du Portugal. Location économique garantie." 
  }
];

const Index = () => {
  return (
    <div className="min-h-screen">
      {/* SEO Head - Meta Tags Optimisés */}
      <SEOHead
        title="Location Camping-Car Portugal Pas Cher | Algarve dès 65€/jour"
        description="🚐 Location camping-car & van aménagé pas cher au Portugal. Algarve, Lisbonne, Porto dès 65€/jour. Location entre particuliers, +500 véhicules vérifiés, assurance incluse. N°1 location économique."
        keywords="location camping-car algarve, location camping-car portugal pas cher, location van entre particuliers, location camping-car economique, van aménagé portugal, road trip algarve, camping-car lisbonne pas cher"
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
        productName="Location Camping-Car Portugal - Van Aménagé Pas Cher"
        description="Location de camping-car et van aménagé pas cher au Portugal. Location entre particuliers en Algarve, Lisbonne, Porto. Dès 65€/jour assurance incluse."
        priceRange={{ min: 65, max: 200 }}
        reviewCount={1247}
        ratingValue={4.8}
      />
      
      {/* Catalogue de produits - Carrousel Google */}
      <OfferCatalogSchema />
      
      {/* Service Schema optimisé */}
      <ServiceStructuredData
        serviceName="Location Camping-Car & Van Pas Cher Portugal - Meilleur Prix"
        description="Plateforme n°1 de location de camping-cars et vans aménagés pas cher au Portugal. Location économique entre particuliers en Algarve, Lisbonne, Porto. Assurance incluse, meilleur prix garanti dès 65€/jour."
        areaServed={["Portugal", "Algarve", "Lisbonne", "Porto", "Faro", "Lagos", "Sintra", "Cascais", "Albufeira", "Portimão"]}
        priceRange="65-200"
        aggregateRating={{ ratingValue: 4.8, reviewCount: 1247 }}
      />
      
      {/* HowTo Schema pour Featured Snippets */}
      <HowToStructuredData
        name="Comment louer un camping-car pas cher au Portugal"
        description="Guide complet pour louer un camping-car ou van aménagé pas cher au Portugal. Location économique entre particuliers."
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
        <CollectionsCarousel />
        <AdventureConfigurator />
        <HowItWorks />
        <TestimonialsSection />
        <LegendaryTrips />
        <FinalCTA />
        {/* Contenu SEO avec mots-clés longue traîne */}
        <SEOFooterContent />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
