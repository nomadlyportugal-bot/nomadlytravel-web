import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { usePageTracking } from "@/hooks/usePageTracking";
import ScrollToTop from "@/components/ScrollToTop";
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

const AppRoutes = () => {
  usePageTracking();
  
  return (
    <>
      <ScrollToTop />
      <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/dashboard" element={<UnifiedDashboard />} />
          <Route path="/super-admin" element={<SuperAdmin />} />
          <Route path="/add-campervan" element={<AddCampervan />} />
          <Route path="/edit-campervan/:id" element={<EditCampervan />} />
          <Route path="/campervans" element={<Campervans />} />
          <Route path="/campervans/:id" element={<CampervanDetail />} />
          <Route path="/bookings" element={<MyBookings />} />
          <Route path="/bookings/:id" element={<BookingDetail />} />
          <Route path="/itineraries" element={<Itineraries />} />
          <Route path="/itineraries/create" element={<CreateItinerary />} />
          <Route path="/itineraries/:id" element={<ItineraryDetail />} />
          <Route path="/guides" element={<Guides />} />
          <Route path="/become-owner" element={<BecomeOwner />} />
          <Route path="/community" element={<Community />} />
          <Route path="/community/profile/:id" element={<CommunityProfile />} />
          <Route path="/community/posts/:id" element={<PostDetail />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/messages/new" element={<NewConversation />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/legal" element={<Legal />} />
          <Route path="/cookies" element={<Cookies />} />
          <Route path="/about" element={<About />} />
          <Route path="/settings" element={<Settings />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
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
