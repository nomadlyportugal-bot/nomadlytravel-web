import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { MapPin, Calendar, Mountain, ArrowRight } from "lucide-react";
import { useInView } from "react-intersection-observer";
import { useTranslation } from "react-i18next";

const LegendaryTrips = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { ref, inView } = useInView({
    threshold: 0.2,
    triggerOnce: true,
  });

  const trips = [
    {
      country: "Portugal",
      flag: "🇵🇹",
      titleKey: "legendaryTrips.trip1Title",
      descKey: "legendaryTrips.trip1Desc",
      durationKey: "legendaryTrips.trip1Duration",
      difficultyKey: "itineraries.easy",
      image: "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800&q=80",
      gradient: "from-blue-900/80 to-teal-900/80",
    },
    {
      country: "Espagne",
      flag: "🇪🇸",
      titleKey: "legendaryTrips.trip2Title",
      descKey: "legendaryTrips.trip2Desc",
      durationKey: "legendaryTrips.trip2Duration",
      difficultyKey: "itineraries.moderate",
      image: "https://images.unsplash.com/photo-1509840841025-9088ba78a826?w=800&q=80",
      gradient: "from-orange-900/80 to-red-900/80",
    },
    {
      country: "France",
      flag: "🇫🇷",
      titleKey: "legendaryTrips.trip3Title",
      descKey: "legendaryTrips.trip3Desc",
      durationKey: "legendaryTrips.trip3Duration",
      difficultyKey: "itineraries.hard",
      image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80",
      gradient: "from-indigo-900/80 to-purple-900/80",
    },
  ];

  const getDifficultyColor = (difficultyKey: string) => {
    if (difficultyKey.includes("easy")) return "bg-green-500/20 text-green-600 dark:text-green-400";
    if (difficultyKey.includes("moderate")) return "bg-amber-500/20 text-amber-600 dark:text-amber-400";
    if (difficultyKey.includes("hard")) return "bg-red-500/20 text-red-600 dark:text-red-400";
    return "bg-muted text-muted-foreground";
  };

  return (
    <section ref={ref} className="py-12 md:py-24 bg-background">
      <div className="container">
        <div className={`text-center mb-12 ${inView ? "animate-slide-up" : "opacity-0"}`}>
          <span className="inline-block px-3 py-1 mb-4 text-sm font-medium bg-primary/10 text-primary rounded-full">
            {t("legendaryTrips.badge")}
          </span>
          <h2 className="mb-4">{t("itineraries.legendary")}</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            {t("itineraries.subtitle")}
          </p>
        </div>

        <div className={`grid md:grid-cols-3 gap-6 mb-12 ${inView ? "animate-fade-in stagger-2" : "opacity-0"}`}>
          {trips.map((trip, index) => (
            <Card
              key={index}
              className="group border-0 overflow-hidden cursor-pointer hover-lift"
              onClick={() => navigate("/itineraries")}
              style={{ animationDelay: `${index * 0.15}s` }}
            >
              <CardContent className="p-0 relative">
                <div className="relative h-96 overflow-hidden">
                  {/* Background image - Using img tag for SEO indexing */}
                  <img
                    src={trip.image}
                    alt={`${t(trip.titleKey)} - Road trip ${trip.country} - ${t(trip.durationKey)}`}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    loading="lazy"
                    decoding="async"
                    width={800}
                    height={600}
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${trip.gradient}`} />

                  {/* Content */}
                  <div className="absolute inset-0 p-6 flex flex-col text-white">
                    {/* Header */}
                    <div className="flex flex-wrap items-center justify-between gap-y-2 mb-auto">
                      <div className="flex items-center gap-2 px-2.5 py-1 bg-white/20 backdrop-blur-sm rounded-full">
                        <span className="text-base sm:text-lg">{trip.flag}</span>
                        <span className="font-bold text-[10px] sm:text-sm uppercase tracking-wide">{trip.country}</span>
                      </div>
                      <div className={`px-2.5 py-1 rounded-full text-[9px] sm:text-xs font-bold uppercase tracking-wide ${getDifficultyColor(trip.difficultyKey)}`}>
                        <Mountain className="inline h-3 w-3 mr-1" />
                        {t(trip.difficultyKey)}
                      </div>
                    </div>

                    {/* Body */}
                    <div>
                      <h3 className="text-xl sm:text-2xl font-bold mb-3 line-clamp-1">{t(trip.titleKey)}</h3>
                      <p className="text-white/80 text-sm mb-4 line-clamp-2">
                        {t(trip.descKey)}
                      </p>

                      <div className="flex items-center gap-4 text-sm text-white/70 mb-4">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {t(trip.durationKey)}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          {t("legendaryTrips.multiStops")}
                        </span>
                      </div>

                      <div className="flex items-center text-sm font-medium group-hover:translate-x-2 transition-transform">
                        {t("itineraries.viewItinerary")}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className={`text-center mt-8 ${inView ? "animate-fade-in stagger-3" : "opacity-0"}`}>
          <Button
            variant="outline"
            onClick={() => navigate("/itineraries")}
            className="group w-full max-w-[280px] sm:w-auto px-8 h-12 text-sm sm:text-base rounded-full shadow-sm hover:shadow-md transition-all"
          >
            {t("legendaryTrips.discoverAll")}
            <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default LegendaryTrips;
