import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import LocationSearch from "@/components/LocationSearch";
import { Search, Shield, Star, Clock, ArrowRight, CalendarIcon } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { DateRange } from "react-day-picker";
import heroImage from "@/assets/hero-campervan.png";

const HeroSearch = () => {
  const { t } = useTranslation();
  const [location, setLocation] = useState("");
  const [travelers, setTravelers] = useState(2);
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const navigate = useNavigate();

  // Fetch live stats for social proof
  const { data: liveStats } = useQuery({
    queryKey: ["live-stats"],
    queryFn: async () => {
      const { count: campervanCount } = await supabase
        .from("campervans")
        .select("*", { count: "exact", head: true })
        .eq("is_active", true);

      const { count: bookingCount } = await supabase
        .from("bookings")
        .select("*", { count: "exact", head: true })
        .eq("status", "completed");

      return {
        campervans: campervanCount || 0,
        completedTrips: bookingCount || 0,
      };
    },
  });

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (location) params.append("location", location);
    if (travelers) params.append("capacity", travelers.toString());
    if (dateRange?.from) params.append("startDate", dateRange.from.toISOString());
    if (dateRange?.to) params.append("endDate", dateRange.to.toISOString());
    navigate(`/campervans?${params.toString()}`);
  };

  const formatDateRange = () => {
    if (dateRange?.from && dateRange?.to) {
      return `${format(dateRange.from, "d MMM", { locale: fr })} - ${format(dateRange.to, "d MMM", { locale: fr })}`;
    }
    if (dateRange?.from) {
      return format(dateRange.from, "d MMM yyyy", { locale: fr });
    }
    return null;
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-24 pb-12">
      {/* Background Image - Optimized for LCP */}
      <div className="absolute inset-0">
        <img 
          src={heroImage}
          alt="Famille heureuse voyageant en camping-car sur la côte portugaise au coucher du soleil - Location van aménagé Nomadly"
          className="w-full h-full object-cover"
          width={1920}
          height={1080}
          decoding="sync"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/40 to-background" />
      </div>

      {/* Floating Elements */}
      <div className="absolute top-32 left-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl animate-float" />
      <div className="absolute bottom-32 right-10 w-40 h-40 bg-accent/10 rounded-full blur-3xl animate-float" style={{ animationDelay: "2s" }} />

      {/* Content */}
      <div className="container relative z-10 px-4">
        <div className="max-w-5xl mx-auto text-center">
          {/* Headline */}
          <div className="mb-8 animate-slide-up">
            <span className="inline-block px-4 py-2 mb-6 text-sm font-medium bg-primary/10 text-primary rounded-full border border-primary/20">
              ✨ {t("hero.badge")}
            </span>
            <h1 className="mb-6 text-4xl sm:text-5xl md:text-7xl font-bold leading-tight tracking-tighter">
              {t("hero.title")}
              <span className="block text-gradient">{t("hero.titleHighlight")}</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              {t("hero.subtitle")}
            </p>
          </div>

          {/* Search Bar - Premium Design with Dates */}
          <div className="max-w-4xl mx-auto mb-8 animate-slide-up stagger-2">
            <div className="glass-card p-4 md:p-6 rounded-2xl md:rounded-3xl">
              <div className="flex flex-col md:flex-row gap-4">
                {/* Location */}
                <div className="flex-1">
                  <label className="block text-xs font-medium text-muted-foreground mb-2 text-left">
                    {t("hero.destination")}
                  </label>
                  <LocationSearch
                    value={location}
                    onChange={(value) => setLocation(value)}
                    placeholder={t("hero.destinationPlaceholder")}
                  />
                </div>

                {/* Dates */}
                <div className="flex-1">
                  <label className="block text-xs font-medium text-muted-foreground mb-2 text-left">
                    {t("hero.dates", "Dates")}
                  </label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full h-12 justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formatDateRange() || t("hero.selectDates", "Sélectionner les dates")}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="range"
                        selected={dateRange}
                        onSelect={setDateRange}
                        numberOfMonths={2}
                        disabled={{ before: new Date() }}
                        locale={fr}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                
                {/* Travelers */}
                <div className="w-full md:w-32">
                  <label className="block text-xs font-medium text-muted-foreground mb-2 text-left">
                    {t("hero.travelers")}
                  </label>
                  <Input
                    type="number"
                    min="1"
                    max="10"
                    value={travelers}
                    onChange={(e) => setTravelers(parseInt(e.target.value) || 2)}
                    className="h-12 text-base font-medium"
                  />
                </div>

                {/* Search Button */}
                <div className="flex items-end">
                  <Button 
                    size="lg"
                    onClick={handleSearch}
                    className="w-full md:w-auto h-12 px-8 text-base font-semibold hover-glow group"
                  >
                    <Search className="h-5 w-5 mr-2" />
                    {t("common.search")}
                    <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Live Stats - Social Proof */}
          {liveStats && (liveStats.campervans > 0 || liveStats.completedTrips > 0) && (
            <div className="flex flex-wrap justify-center gap-6 mb-8 animate-fade-in stagger-3">
              <div className="flex items-center gap-2 text-sm">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-muted-foreground">
                  <strong className="text-foreground">{liveStats.campervans}</strong> {t("hero.vehiclesAvailable")}
                </span>
              </div>
              {liveStats.completedTrips > 0 && (
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">
                    <strong className="text-foreground">{liveStats.completedTrips}</strong> {t("hero.tripsCompleted")}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Scroll indicator - above trust indicators */}
          <div className="mb-6 animate-bounce">
            <div className="w-6 h-10 mx-auto rounded-full border-2 border-muted-foreground/30 flex justify-center pt-2">
              <div className="w-1 h-2 bg-muted-foreground/50 rounded-full" />
            </div>
          </div>

          {/* Trust Indicators - Compact */}
          <div className="flex flex-wrap justify-center gap-4 md:gap-8 animate-fade-in stagger-4">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-background/80 backdrop-blur-sm border border-border/50">
              <Shield className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">{t("hero.insuranceIncluded")}</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-background/80 backdrop-blur-sm border border-border/50">
              <Clock className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">{t("hero.freeCancellation")}</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-background/80 backdrop-blur-sm border border-border/50">
              <Star className="h-4 w-4 text-amber-500" />
              <span className="text-sm font-medium">{t("hero.verifiedVehicles")}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSearch;
