import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useParams } from "react-router-dom";
import { usePageTracking } from "@/hooks/usePageTracking";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import ScrollToTop from "@/components/ScrollToTop";
import HreflangTags from "@/components/HreflangTags";
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from "@/i18n/config";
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
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// Wrapper component to handle language from URL
const LanguageWrapper = ({ children }: { children: React.ReactNode }) => {
  const { lang } = useParams<{ lang?: string }>();
  const { i18n } = useTranslation();

  useEffect(() => {
    if (lang && SUPPORTED_LANGUAGES.includes(lang as SupportedLanguage)) {
      if (i18n.language !== lang) {
        i18n.changeLanguage(lang);
      }
    }
  }, [lang, i18n]);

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
  { path: "campervans/:id", element: <CampervanDetail /> },
  { path: "bookings", element: <MyBookings /> },
  { path: "bookings/:id", element: <BookingDetail /> },
  { path: "itineraries", element: <Itineraries /> },
  { path: "itineraries/create", element: <CreateItinerary /> },
  { path: "itineraries/:id", element: <ItineraryDetail /> },
  { path: "guides", element: <Guides /> },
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
  { path: "settings", element: <Settings /> },
];

const AppRoutes = () => {
  usePageTracking();
  
  return (
    <>
      <ScrollToTop />
      <HreflangTags />
      <Routes>
        {/* Default routes (French - no prefix) */}
        {routeComponents.map(({ path, element }) => (
          <Route key={path || "index"} path={`/${path}`} element={element} />
        ))}
        
        {/* Language-prefixed routes */}
        {SUPPORTED_LANGUAGES.filter(lang => lang !== "fr").map((lang) => (
          <Route key={lang} path={`/${lang}`} element={<LanguageWrapper><Index /></LanguageWrapper>}>
            {/* This is just for the wrapper, actual routes below */}
          </Route>
        ))}
        
        {/* Language-prefixed routes for each language */}
        {SUPPORTED_LANGUAGES.filter(lang => lang !== "fr").map((lang) => (
          routeComponents.map(({ path, element }) => (
            <Route 
              key={`${lang}-${path || "index"}`} 
              path={`/${lang}/${path}`} 
              element={<LanguageWrapper>{element}</LanguageWrapper>} 
            />
          ))
        )).flat()}
        
        {/* Catch-all for 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
