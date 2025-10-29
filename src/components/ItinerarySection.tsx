import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, Leaf } from "lucide-react";
import roadTripImage from "@/assets/road-trip.jpg";

const itineraries = [
  {
    id: 1,
    title: "Côte Atlantique Sauvage",
    description: "De Lisbonne à Porto, explorez les plages secrètes et villages de pêcheurs authentiques.",
    duration: "7 jours",
    distance: "320 km",
    difficulty: "Facile",
    image: roadTripImage,
    highlights: ["Plages", "Villages", "Gastronomie"],
    ecoScore: 95,
  },
  {
    id: 2,
    title: "Montagnes du Nord",
    description: "Découvrez les paysages montagneux du Parc National de Peneda-Gerês.",
    duration: "5 jours",
    distance: "180 km",
    difficulty: "Modéré",
    image: roadTripImage,
    highlights: ["Nature", "Randonnée", "Patrimoine"],
    ecoScore: 98,
  },
  {
    id: 3,
    title: "Algarve Écotouristique",
    description: "Les plus belles criques de l'Algarve en respectant l'environnement local.",
    duration: "10 jours",
    distance: "450 km",
    difficulty: "Facile",
    image: roadTripImage,
    highlights: ["Plages", "Nature", "Culture"],
    ecoScore: 92,
  },
];

const ItinerarySection = () => {
  return (
    <section id="itineraries" className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="mb-4 text-balance">Itinéraires Thématiques</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
            Des parcours conçus avec passion pour vous faire découvrir les plus beaux endroits en respectant la nature.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {itineraries.map((itinerary, index) => (
            <Card 
              key={itinerary.id}
              className="overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={itinerary.image}
                  alt={`Paysage de l'itinéraire ${itinerary.title}`}
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute top-4 right-4 bg-primary text-primary-foreground px-3 py-1 rounded-full flex items-center gap-1">
                  <Leaf size={16} />
                  <span className="font-bold">{itinerary.ecoScore}%</span>
                </div>
              </div>
              <CardContent className="p-6">
                <h3 className="text-xl font-bold mb-2">{itinerary.title}</h3>
                <p className="text-muted-foreground mb-4 line-clamp-2">
                  {itinerary.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-4">
                  {itinerary.highlights.map((highlight) => (
                    <Badge key={highlight} variant="secondary">
                      {highlight}
                    </Badge>
                  ))}
                </div>

                <div className="space-y-2 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center">
                    <Clock size={16} className="mr-2" />
                    <span>{itinerary.duration} • {itinerary.distance}</span>
                  </div>
                  <div className="flex items-center">
                    <MapPin size={16} className="mr-2" />
                    <span>Difficulté: {itinerary.difficulty}</span>
                  </div>
                </div>

                <Button className="w-full">Voir l'itinéraire</Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center">
          <Button size="lg" variant="outline">
            Explorer tous les itinéraires
          </Button>
        </div>
      </div>
    </section>
  );
};

export default ItinerarySection;
