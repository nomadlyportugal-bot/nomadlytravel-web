import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Home, Star, Users, Sun, ChevronLeft, Navigation, Compass } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useTripPlannerStore } from "@/lib/trip-planner/store";

interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  weatherTemp?: number;
  rightSlot?: React.ReactNode;
  hideBottomNav?: boolean;
}

export const AppShell: React.FC<AppShellProps> = ({
  children,
  showBack = false,
  onBack,
  weatherTemp,
  rightSlot,
  hideBottomNav = false,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { trips } = useTripPlannerStore();

  const activeTrip = trips[0];
  const displayTemp = weatherTemp ?? activeTrip?.weatherTempC ?? 28;

  const isTrips = location.pathname === "/" || location.pathname.startsWith("/trip");
  const isGps = location.pathname.startsWith("/navigator");
  const isTribu = location.pathname.startsWith("/community");
  const isNoma = location.pathname.startsWith("/noma");
  const isFamily = location.pathname.startsWith("/family") || location.pathname.startsWith("/settings");

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-emerald-500/30">
      <Navbar />

      {/* Main Content */}
      <main
        className={`flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 pt-[calc(5.25rem+env(safe-area-inset-top,0px))] md:pt-[calc(6.5rem+env(safe-area-inset-top,0px))] ${
          hideBottomNav ? "pb-14" : "pb-28 md:pb-16"
        }`}
      >
        {/* Contextual sub-header: Back / Weather / Right action */}
        {(showBack || rightSlot || weatherTemp !== undefined) && (
          <div className="flex items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-3">
              {showBack && (
                <button
                  type="button"
                  onClick={() => (onBack ? onBack() : navigate(-1))}
                  className="w-10 h-10 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center hover:bg-slate-50 transition-colors"
                  aria-label="Retour"
                >
                  <ChevronLeft className="w-5 h-5 text-slate-700" />
                </button>
              )}
              <div
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 text-xs font-bold border border-amber-200/80 shadow-sm"
                title="Météo de la destination"
              >
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                <span>{displayTemp}°</span>
              </div>
            </div>

            {rightSlot && <div>{rightSlot}</div>}
          </div>
        )}

        {children}
      </main>

      <div className="hidden md:block">
        <Footer />
      </div>

      {/* Mobile Bottom Tab Bar (Nomadly emerald & glass style) */}
      {!hideBottomNav && (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 shadow-[0_-4px_20px_rgba(0,0,0,0.04)] pb-[env(safe-area-inset-bottom,0px)]">
          <div className="max-w-md mx-auto h-16 grid grid-cols-5">
            <Link
              to="/"
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                isTrips ? "text-primary" : "text-slate-400"
              }`}
            >
              <Home className="w-5 h-5" />
              <span>Voyages</span>
            </Link>
            <Link
              to="/navigator"
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                isGps ? "text-primary" : "text-slate-400"
              }`}
            >
              <Navigation className="w-5 h-5" />
              <span>GPS</span>
            </Link>
            <Link
              to="/community"
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                isTribu ? "text-primary" : "text-slate-400"
              }`}
            >
              <Compass className="w-5 h-5" />
              <span>Tribu</span>
            </Link>
            <Link
              to="/noma"
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                isNoma ? "text-amber-600" : "text-slate-400"
              }`}
            >
              <Star className="w-5 h-5" />
              <span>Noma</span>
            </Link>
            <Link
              to="/family"
              className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                isFamily ? "text-primary" : "text-slate-400"
              }`}
            >
              <Users className="w-5 h-5" />
              <span>Famille</span>
            </Link>
          </div>
        </nav>
      )}
    </div>
  );
};
