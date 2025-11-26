import { Shield, RotateCcw, CheckCircle, Headphones } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const TrustBadges = () => {
  const badges = [
    {
      icon: Shield,
      title: "Assurance tous risques",
      description: "Tous nos véhicules sont assurés pour votre tranquillité",
    },
    {
      icon: RotateCcw,
      title: "Annulation gratuite",
      description: "Annulez gratuitement jusqu'à 48h avant le départ",
    },
    {
      icon: CheckCircle,
      title: "Véhicules vérifiés",
      description: "Chaque camping-car est inspecté avant chaque location",
    },
    {
      icon: Headphones,
      title: "Support 7j/7",
      description: "Notre équipe est disponible pour vous accompagner",
    },
  ];

  return (
    <section className="py-16 bg-muted/30">
      <div className="container">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {badges.map((badge, index) => (
            <Card
              key={index}
              className="border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-md"
            >
              <CardContent className="p-6 text-center">
                <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <badge.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{badge.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {badge.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustBadges;
