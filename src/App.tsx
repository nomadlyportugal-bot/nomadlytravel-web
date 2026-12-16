import React, { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { usePageTracking } from "@/hooks/usePageTracking";
import { useLanguageDetection } from "@/hooks/useLanguageDetection";
import ScrollToTop from "@/components/ScrollToTop";
import { TeamAccessGate } from "@/components/planner/TeamAccessGate";
import { Button } from "@/components/ui/button";

// Nomadly Travel Organizer Pages (V1)
import TripsHomePage from "./pages/planner/TripsHomePage";
import TripWizardPage from "./pages/planner/TripWizardPage";
import TripDashboardPage from "./pages/planner/TripDashboardPage";
import NomaModePage from "./pages/planner/NomaModePage";
import FamilyPage from "./pages/planner/FamilyPage";
import ShareTripPage from "./pages/planner/ShareTripPage";

// Account & Legal Pages
import Auth from "./pages/Auth";
import Contact from "./pages/Contact";
import FAQ from "./pages/FAQ";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import Legal from "./pages/Legal";
import Cookies from "./pages/Cookies";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";

// Existing GPS & Tribu (Community) features
const Navigator = React.lazy(() => import("./pages/Navigator"));
const Community = React.lazy(() => import("./pages/Community"));
const CommunityProfile = React.lazy(() => import("./pages/CommunityProfile"));
const PostDetail = React.lazy(() => import("./pages/PostDetail"));
const Messages = React.lazy(() => import("./pages/Messages"));

const queryClient = new QueryClient();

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
        <div className="min-h-screen flex items-center justify-center p-8 bg-[#FAF8F3]">
          <div className="max-w-md w-full bg-white p-6 rounded-3xl border border-border text-center">
            <h1 className="text-xl font-bold text-red-600 mb-2">Erreur Nomadly</h1>
            <p className="text-sm text-muted-foreground mb-2">Une erreur est survenue.</p>
            {this.state.error?.message && (
              <p className="text-xs text-muted-foreground font-mono mb-4 break-words">
                {this.state.error.message}
              </p>
            )}
            <Button onClick={() => window.location.reload()} className="w-full rounded-2xl">
              Rafraîchir
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const LanguageDetector = ({ children }: { children: React.ReactNode }) => {
  useLanguageDetection();
  return <>{children}</>;
};

const AppRoutes = () => {
  usePageTracking();
  const navigate = useNavigate();

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        navigate("/auth?mode=reset", { replace: true });
      }
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<TripsHomePage />} />
        <Route path="/index.html" element={<TripsHomePage />} />
        <Route path="/trip/new" element={<TripWizardPage />} />
        <Route path="/trip/:id" element={<TripDashboardPage />} />
        <Route path="/noma" element={<NomaModePage />} />
        <Route path="/family" element={<FamilyPage />} />
        <Route path="/share/:token" element={<ShareTripPage />} />

        {/* GPS & Tribu */}
        <Route path="/navigator" element={<Navigator />} />
        <Route path="/community" element={<Community />} />
        <Route path="/community/profile/:id" element={<CommunityProfile />} />
        <Route path="/community/posts/:id" element={<PostDetail />} />
        <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />

        <Route path="/auth" element={<Auth />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/legal" element={<Legal />} />
        <Route path="/cookies" element={<Cookies />} />

        {/* Redirect legacy campervan URLs to the travel organizer */}
        <Route path="/campervans/*" element={<Navigate to="/" replace />} />
        <Route path="/itineraries/*" element={<Navigate to="/" replace />} />
        <Route path="/kids/*" element={<Navigate to="/noma" replace />} />
        <Route path="/edl/*" element={<Navigate to="/" replace />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

const App = () => {
  return (
    <ErrorBoundary>
      <React.Suspense
        fallback={
          <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center font-bold text-primary">
            nomadly...
          </div>
        }
      >
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <LanguageDetector>
                <TeamAccessGate>
                  <AppRoutes />
                </TeamAccessGate>
              </LanguageDetector>
            </BrowserRouter>
          </TooltipProvider>
        </QueryClientProvider>
      </React.Suspense>
    </ErrorBoundary>
  );
};

export default App;
