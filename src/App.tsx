import React, { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { usePageTracking } from "@/hooks/usePageTracking";
import { useLanguageDetection } from "@/hooks/useLanguageDetection";
import ScrollToTop from "@/components/ScrollToTop";
import HreflangTags from "@/components/HreflangTags";
import { CookieConsent } from "@/components/CookieConsent";

// ErrorBoundary to catch silent React crashes and display them
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 32, fontFamily: "sans-serif" }}>
          <h1 style={{ color: "red" }}>Erreur de chargement</h1>
          <pre style={{ whiteSpace: "pre-wrap", background: "#f5f5f5", padding: 16 }}>
            {this.state.error?.message}
            {"\n"}
            {this.state.error?.stack}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import UnifiedDashboard from "./pages/UnifiedDashboard";
import SuperAdmin from "./pages/SuperAdmin";
import AddCampervan from "./pages/AddCampervan";
import EditCampervan from "./pages/EditCampervan";
import Campervans from "./pages/Campervans";
import CampervanDetail from "./pages/CampervanDetail";
import MyBookings from "./pages/MyBookings";
import BookingDetail from "./pages/BookingDetail";
import Itineraries from "./pages/Itineraries";
import ItineraryDetail from "./pages/ItineraryDetail";
import CreateItinerary from "./pages/CreateItinerary";
import Guides from "./pages/Guides";
import GuideDetail from "./pages/GuideDetail";
import BecomeOwner from "./pages/BecomeOwner";
import Community from "./pages/Community";
import CommunityProfile from "./pages/CommunityProfile";
import PostDetail from "./pages/PostDetail";
import Messages from "./pages/Messages";
import NewConversation from "./pages/NewConversation";
import Contact from "./pages/Contact";
import FAQ from "./pages/FAQ";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import Legal from "./pages/Legal";
import Cookies from "./pages/Cookies";
import About from "./pages/About";
import Pricing from "./pages/Pricing";
import Settings from "./pages/Settings";
import Checkout from "./pages/Checkout";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentCancelled from "./pages/PaymentCancelled";
import NotFound from "./pages/NotFound";
import CampervansAlgarve from "./pages/CampervansAlgarve";
import CampervansLisbonne from "./pages/CampervansLisbonne";
import CampervansPorto from "./pages/CampervansPorto";
import CampervansFaro from "./pages/CampervansFaro";
import CampervansLagos from "./pages/CampervansLagos";
import LocationEntreParticuliers from "./pages/LocationEntreParticuliers";
import LocationPasCher from "./pages/LocationPasCher";
import RoadTripPortugal from "./pages/RoadTripPortugal";
import KidsQuest from "./pages/KidsQuest";
import KidsColoriages from "./pages/KidsColoriages";
import KidsGame from "./pages/kids/KidsGame";
import Sales from "./pages/Sales";
import Navigator from "./pages/Navigator";
const queryClient = new QueryClient();

// Component to handle automatic language detection
const LanguageDetector = ({ children }: { children: React.ReactNode }) => {
  useLanguageDetection();
  return <>{children}</>;
};

// All routes configuration
const routeComponents = [
  { path: "", element: <Index /> },
  { path: "auth", element: <Auth /> },
  { path: "dashboard", element: <UnifiedDashboard /> },
  { path: "super-admin", element: <SuperAdmin /> },
  { path: "add-campervan", element: <AddCampervan /> },
  { path: "edit-campervan/:id", element: <EditCampervan /> },
  { path: "campervans", element: <Campervans /> },
  { path: "campervans/algarve", element: <CampervansAlgarve /> },
  { path: "campervans/lisbonne", element: <CampervansLisbonne /> },
  { path: "campervans/porto", element: <CampervansPorto /> },
  { path: "campervans/faro", element: <CampervansFaro /> },
  { path: "campervans/lagos", element: <CampervansLagos /> },
  { path: "campervans/:id", element: <CampervanDetail /> },
  { path: "location-entre-particuliers", element: <LocationEntreParticuliers /> },
  { path: "location-camping-car-pas-cher", element: <LocationPasCher /> },
  { path: "road-trip-portugal", element: <RoadTripPortugal /> },
  { path: "kids", element: <KidsQuest /> },
  { path: "kids/coloriages", element: <KidsColoriages /> },
  { path: "kids/game", element: <KidsGame /> },
  { path: "bookings", element: <MyBookings /> },
  { path: "my-bookings", element: <MyBookings /> },
  { path: "bookings/:id", element: <BookingDetail /> },
  { path: "itineraries", element: <Itineraries /> },
  { path: "itineraries/create", element: <CreateItinerary /> },
  { path: "itineraries/:id", element: <ItineraryDetail /> },
  { path: "guides", element: <Guides /> },
  { path: "guides/:id", element: <GuideDetail /> },
  { path: "become-owner", element: <BecomeOwner /> },
  { path: "community", element: <Community /> },
  { path: "community/profile/:id", element: <CommunityProfile /> },
  { path: "community/posts/:id", element: <PostDetail /> },
  { path: "messages", element: <Messages /> },
  { path: "messages/new", element: <NewConversation /> },
  { path: "contact", element: <Contact /> },
  { path: "faq", element: <FAQ /> },
  { path: "terms", element: <Terms /> },
  { path: "privacy", element: <Privacy /> },
  { path: "legal", element: <Legal /> },
  { path: "cookies", element: <Cookies /> },
  { path: "about", element: <About /> },
  { path: "pricing", element: <Pricing /> },
  { path: "sales", element: <Sales /> },
  { path: "settings", element: <Settings /> },
  { path: "navigator", element: <Navigator /> },
  { path: "checkout/:bookingId", element: <Checkout /> },
  { path: "payment-success", element: <PaymentSuccess /> },
  { path: "payment-cancelled", element: <PaymentCancelled /> },
];

// Capture le hash immédiatement au chargement du script, AVANT que Supabase ne le nettoie
let initialHash = typeof window !== "undefined" ? window.location.hash : "";

const AppRoutes = () => {
  usePageTracking();
  const navigate = useNavigate();

  useEffect(() => {
    // 1. Fallback for raw hash decoding
    if (initialHash.includes("type=recovery")) {
      const hashToUse = initialHash;
      initialHash = ""; // On nettoie pour éviter une boucle de redirection
      navigate("/auth?mode=reset" + hashToUse, { replace: true });
    }

    // 2. Official Supabase event listener (when token is validly processed)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        navigate('/auth?mode=reset', { replace: true });
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [navigate]);

  return (
    <>
      <ScrollToTop />
      <HreflangTags />
      <Routes>
        {routeComponents.map(({ path, element }) => (
          <Route key={path || "index"} path={`/${path}`} element={element} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

const App = () => (
  <ErrorBoundary>
    <React.Suspense fallback={<div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center" }}>Chargement...</div>}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <LanguageDetector>
              <AppRoutes />
              <CookieConsent />
            </LanguageDetector>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </React.Suspense>
  </ErrorBoundary>
);

export default App;
