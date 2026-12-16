import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import LocationSearch from "@/components/LocationSearch";
import { Search, Shield, Star, Clock, CalendarIcon, Users, MapPin } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { DateRange } from "react-day-picker";
import { useIsMobile } from "@/hooks/use-mobile";
import heroImage from "@/assets/hero-campervan.png";

const HeroSearch = () => {
  const { t } = useTranslation();
  const isMobile = useIsMobile();
  const [location, setLocation] = useState("");
  const [travelers, setTravelers] = useState(2);
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const navigate = useNavigate();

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
    if (dateRange?.from) return format(dateRange.from, "d MMM yyyy", { locale: fr });
    return null;
  };

  return (
    <section className="relative min-h-[95vh] flex items-start md:items-center justify-center overflow-hidden pt-[calc(9rem+env(safe-area-inset-top,0px))] pb-16 md:py-24 bg-slate-900">
      <div className="absolute inset-0 z-0">
        <img
          src={heroImage}
          alt="Nomadly Experience"
          className="w-full h-full object-cover opacity-80"
          width={1920}
          height={1080}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-slate-900" />
      </div>

      <div className="container relative z-10 px-6">
        <div className="max-w-5xl mx-auto text-center space-y-10">
          {/* ✨ RESTORED SLOGAN - Authentic Identity */}
          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl md:text-8xl font-black tracking-tighter text-white leading-[1.1] drop-shadow-lg">
              {t("hero.title")}<br/>
              <span className="text-white">{t("hero.titleHighlight")}</span>
            </h1>
            <p className="text-base md:text-xl text-white/90 font-bold max-w-xl mx-auto leading-normal uppercase tracking-[0.1em] px-4">
                {t("hero.subtitle")}
            </p>
          </div>

          {/* 🔍 Unified Search Capsule - High-Density Design */}
          <div className="bg-white/95 backdrop-blur-2xl p-2 md:p-1.5 rounded-[2rem] md:rounded-full shadow-[0_30px_60px_rgba(0,0,0,0.4)] flex flex-col md:flex-row items-stretch md:items-center animate-in fade-in zoom-in-95 duration-700 overflow-hidden mx-auto max-w-[95%] sm:max-w-none">
            
            {/* 1. Destination */}
            <div className="flex-[1.5] px-6 md:px-8 py-3 md:py-3 text-left hover:bg-slate-50 transition-colors rounded-[1.5rem] md:rounded-full cursor-pointer group border-b md:border-b-0 border-slate-100">
              <div className="flex items-center gap-2 mb-0.5">
                <MapPin className="w-3 h-3 text-slate-400 group-hover:text-slate-900 transition-colors" />
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest group-hover:text-slate-900 transition-colors">Destination</span>
              </div>
              <LocationSearch
                value={location}
                onChange={(value) => setLocation(value)}
                placeholder="Où partez-vous ?"
                isHero
              />
            </div>

            <div className="hidden md:block w-[1px] h-10 bg-slate-100" />

            {/* 2. Dates */}
            <div className="flex-1 px-6 md:px-8 py-3 md:py-3 text-left hover:bg-slate-50 transition-colors rounded-[1.5rem] md:rounded-full group border-b md:border-b-0 border-slate-100">
              <Popover>
                <PopoverTrigger asChild>
                  <button className="w-full text-left bg-transparent border-none p-0 outline-none">
                    <div className="flex items-center gap-2 mb-0.5">
                      <CalendarIcon className="w-3 h-3 text-slate-400 group-hover:text-slate-900 transition-colors" />
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest group-hover:text-slate-900 transition-colors">Dates</span>
                    </div>
                    <div className="text-base md:text-lg font-bold text-slate-900 truncate">
                        {formatDateRange() || "Sélectionner séjour"}
                    </div>
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 rounded-3xl border-none shadow-2xl" align="center">
                  <Calendar mode="range" selected={dateRange} onSelect={setDateRange} numberOfMonths={isMobile ? 1 : 2} locale={fr} />
                </PopoverContent>
              </Popover>
            </div>

            <div className="hidden md:block w-[1px] h-10 bg-slate-100" />

            {/* 3. Travelers */}
            <div className="flex-1 px-6 md:px-8 py-3 md:py-3 text-left hover:bg-slate-50 transition-colors rounded-[1.5rem] md:rounded-full group mb-1 md:mb-0">
              <div className="flex items-center gap-2 mb-0.5">
                <Users className="w-3 h-3 text-slate-400 group-hover:text-slate-900 transition-colors" />
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest group-hover:text-slate-900 transition-colors">Voyageurs</span>
              </div>
              <div className="flex items-center">
                <input
                    type="number"
                    min="1"
                    max="10"
                    value={travelers}
                    onChange={(e) => setTravelers(parseInt(e.target.value) || 2)}
                    className="w-full bg-transparent border-none text-slate-900 font-bold text-base md:text-lg focus:ring-0 p-0"
                />
              </div>
            </div>

            {/* 4. Search Button - High Impact Integrated */}
            <Button
              onClick={handleSearch}
              className="h-12 md:h-16 px-8 md:px-10 rounded-2xl md:rounded-full bg-slate-900 hover:bg-slate-800 text-white font-black text-sm md:text-base transition-all hover:scale-[1.01] active:scale-95 shadow-xl mt-1 md:mt-0"
            >
              <Search className="w-4 h-4 md:w-5 md:h-5 mr-2 md:mr-3 stroke-[3]" />
              Rechercher
            </Button>
          </div>

          {/* Social Proof Strip - Discreet & Precise */}
          <div className="flex flex-wrap justify-center gap-6 md:gap-10 pt-4 opacity-70">
            {[
              { icon: Shield, text: t("hero.insuranceIncluded") },
              { icon: Star, text: t("hero.verifiedVehicles") },
              { icon: Clock, text: t("hero.freeCancellation") }
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-white">
                <item.icon className="w-3 h-3" />
                <span className="text-[9px] font-black uppercase tracking-[0.15em]">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSearch;
