import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, MapPin, Euro } from "lucide-react";
import interiorImage from "@/assets/campervan-interior.jpg";

const campervans = [
  {
    id: 1,
    name: "VW California Ocean",
    location: "Lisbonne, Portugal",
    capacity: 4,
    price: 85,
    rating: 4.9,
    reviews: 127,
    image: interiorImage,
    features: ["Cuisine équipée", "Douche", "Chauffage"],
  },
  {
    id: 2,
    name: "Fiat Ducato Compact",
    location: "Porto, Portugal",
    capacity: 2,
    price: 65,
    rating: 4.8,
    reviews: 94,
    image: interiorImage,
    features: ["Lit queen", "Réfrigérateur", "Panneaux solaires"],
  },
  {
    id: 3,
    name: "Mercedes Sprinter Luxe",
    location: "Algarve, Portugal",
    capacity: 6,
    price: 120,
    rating: 5.0,
    reviews: 203,
    image: interiorImage,
    features: ["Spacieux", "Douche", "WC", "Cuisine complète"],
  },
];

const CampervanSection = () => {
  return (
    <section id="campervans" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="mb-4 text-balance">Notre Flotte de Camping-Cars</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
            Des véhicules soigneusement sélectionnés pour garantir confort et aventure lors de vos voyages.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {campervans.map((van, index) => (
            <Card 
              key={van.id} 
              className="overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="relative h-64 overflow-hidden">
                <img
                  src={van.image}
                  alt={`Intérieur du ${van.name}`}
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                />
                <Badge className="absolute top-4 right-4 bg-primary text-primary-foreground">
                  ⭐ {van.rating} ({van.reviews})
                </Badge>
              </div>
              <CardContent className="p-6">
                <h3 className="text-xl font-bold mb-2">{van.name}</h3>
                <div className="flex items-center text-muted-foreground mb-4">
                  <MapPin size={16} className="mr-1" />
                  <span className="text-sm">{van.location}</span>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  {van.features.map((feature) => (
                    <Badge key={feature} variant="secondary">
                      {feature}
                    </Badge>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center">
                      <Users size={16} className="mr-1" />
                      {van.capacity}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary flex items-center">
                      <Euro size={20} />
                      {van.price}
                    </p>
                    <p className="text-xs text-muted-foreground">par jour</p>
                  </div>
                </div>

                <Button className="w-full mt-4">Réserver</Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center">
          <Button size="lg" variant="outline">
            Voir tous les camping-cars
          </Button>
        </div>
      </div>
    </section>
  );
};

export default CampervanSection;
