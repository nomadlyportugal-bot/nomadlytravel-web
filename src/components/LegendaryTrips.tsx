import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { MapPin, Calendar, TrendingUp } from "lucide-react";

const LegendaryTrips = () => {
  const navigate = useNavigate();

  const trips = [
    {
      title: "La Route Panoramique des Côtes Portugaises",
      country: "🇵🇹 Portugal",
      duration: "7-10 jours",
      difficulty: "Facile",
      description: "De Porto à l'Algarve, découvrez les plus belles plages d'Europe",
      gradient: "from-blue-600/90 to-cyan-500/90",
    },
    {
      title: "Les Merveilles de l'Andalousie",
      country: "🇪🇸 Espagne",
      duration: "10-14 jours",
      difficulty: "Modéré",
      description: "Culture, gastronomie et paysages époustouflants du sud de l'Espagne",
      gradient: "from-amber-600/90 to-orange-500/90",
    },
    {
      title: "La Côte d'Azur en Liberté",
      country: "🇫🇷 France",
      duration: "5-7 jours",
      difficulty: "Facile",
      description: "Glamour méditerranéen entre Nice, Cannes et Monaco",
      gradient: "from-indigo-600/90 to-purple-500/90",
    },
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-primary/5 via-background to-accent/5">
      <div className="container">
        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center gap-2 bg-accent/10 text-accent-foreground px-4 py-2 rounded-full mb-4 text-sm font-semibold">
            <TrendingUp className="h-4 w-4" />
            Nouveauté
          </div>
          <h2 className="mb-4">Voyages Légendaires</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Des itinéraires premium pour des aventures inoubliables
          </p>
        </div>

        <div className="max-w-5xl mx-auto space-y-6">
          {trips.map((trip, index) => (
            <Card
              key={index}
              className="overflow-hidden border-border/50 hover:shadow-2xl transition-all duration-500 group animate-fade-in"
            >
              <CardContent className="p-0">
                <div className="flex flex-col md:flex-row">
                  {/* Image section */}
                  <div className={`relative w-full md:w-2/5 h-64 md:h-auto bg-gradient-to-br ${trip.gradient} flex items-center justify-center overflow-hidden`}>
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-all duration-300" />
                    <div className="relative z-10 text-center text-white p-6">
                      <div className="text-6xl mb-4">{trip.country.split(' ')[0]}</div>
                      <div className="text-lg font-semibold">{trip.country.split(' ')[1]}</div>
                    </div>
                  </div>

                  {/* Content section */}
                  <div className="flex-1 p-6 md:p-8 flex flex-col justify-between">
                    <div>
                      <h3 className="text-2xl font-bold mb-3 group-hover:text-primary transition-colors">
                        {trip.title}
                      </h3>
                      <p className="text-muted-foreground mb-4">
                        {trip.description}
                      </p>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-6">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          <span>{trip.duration}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          <span>Difficulté: {trip.difficulty}</span>
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="default"
                      onClick={() => navigate("/itineraries")}
                      className="w-full md:w-auto"
                    >
                      Voir l'Itinéraire Complet
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-12">
          <Button
            size="lg"
            variant="outline"
            onClick={() => navigate("/itineraries")}
          >
            Découvrir tous les itinéraires
          </Button>
        </div>
      </div>
    </section>
  );
};

export default LegendaryTrips;
