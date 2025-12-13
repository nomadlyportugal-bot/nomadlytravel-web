import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { MapPin, Calendar, Mountain, ArrowRight } from "lucide-react";
import { useInView } from "react-intersection-observer";

const LegendaryTrips = () => {
  const navigate = useNavigate();
  const { ref, inView } = useInView({
    threshold: 0.2,
    triggerOnce: true,
  });

  const trips = [
    {
      country: "Portugal",
      flag: "🇵🇹",
      title: "La Route de l'Atlantique",
      description: "De Porto à Lisbonne, longez l'océan à travers des villages de pêcheurs pittoresques.",
      duration: "7 jours",
      difficulty: "Facile",
      image: "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800&q=80",
      gradient: "from-blue-900/80 to-teal-900/80",
    },
    {
      country: "Espagne",
      flag: "🇪🇸",
      title: "L'Andalousie Authentique",
      description: "Découvrez les trésors maures, les plages secrètes et les villages blancs.",
      duration: "10 jours",
      difficulty: "Modéré",
      image: "https://images.unsplash.com/photo-1509840841025-9088ba78a826?w=800&q=80",
      gradient: "from-orange-900/80 to-red-900/80",
    },
    {
      country: "France",
      flag: "🇫🇷",
      title: "Les Alpes Secrètes",
      description: "Routes panoramiques, lacs cristallins et nuits étoilées en altitude.",
      duration: "5 jours",
      difficulty: "Difficile",
      image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80",
      gradient: "from-indigo-900/80 to-purple-900/80",
    },
  ];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Facile": return "bg-green-500/20 text-green-600 dark:text-green-400";
      case "Modéré": return "bg-amber-500/20 text-amber-600 dark:text-amber-400";
      case "Difficile": return "bg-red-500/20 text-red-600 dark:text-red-400";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <section ref={ref} className="py-24 bg-background">
      <div className="container">
        <div className={`text-center mb-12 ${inView ? "animate-slide-up" : "opacity-0"}`}>
          <span className="inline-block px-3 py-1 mb-4 text-sm font-medium bg-primary/10 text-primary rounded-full">
            Inspiration
          </span>
          <h2 className="mb-4">Itinéraires Légendaires</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Des parcours soigneusement conçus pour des aventures inoubliables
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
                    alt={`Itinéraire ${trip.title} - Road trip ${trip.country} en camping-car - ${trip.duration}, niveau ${trip.difficulty}`}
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
                    <div className="flex items-center justify-between mb-auto">
                      <div className="flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full">
                        <span className="text-lg">{trip.flag}</span>
                        <span className="font-medium text-sm">{trip.country}</span>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(trip.difficulty)}`}>
                        <Mountain className="inline h-3 w-3 mr-1" />
                        {trip.difficulty}
                      </div>
                    </div>

                    {/* Body */}
                    <div>
                      <h3 className="text-2xl font-bold mb-3">{trip.title}</h3>
                      <p className="text-white/80 text-sm mb-4 line-clamp-2">
                        {trip.description}
                      </p>
                      
                      <div className="flex items-center gap-4 text-sm text-white/70 mb-4">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {trip.duration}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          Multi-étapes
                        </span>
                      </div>

                      <div className="flex items-center text-sm font-medium group-hover:translate-x-2 transition-transform">
                        Voir l'itinéraire
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className={`text-center ${inView ? "animate-fade-in stagger-3" : "opacity-0"}`}>
          <Button 
            variant="outline"
            size="lg"
            onClick={() => navigate("/itineraries")}
            className="group"
          >
            Découvrir tous les itinéraires
            <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default LegendaryTrips;
