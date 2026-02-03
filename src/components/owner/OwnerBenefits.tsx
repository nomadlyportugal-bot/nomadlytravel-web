import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, Shield, FileText, CreditCard, Headphones, BarChart } from "lucide-react";

const benefits = [
  {
    icon: DollarSign,
    title: "100% de vos revenus",
    description: "Gardez l'intégralité de vos revenus locatifs",
    highlight: "Seulement 29€/mois • Zéro commission sur vos locations",
  },
  {
    icon: Shield,
    title: "Assurance tous risques",
    description: "Votre véhicule est couvert à 100%",
    highlight: "Franchise : 500€ seulement • Assistance 24h/24",
  },
  {
    icon: FileText,
    title: "Contrats légaux automatiques",
    description: "Contrats conformes aux lois européennes",
    highlight: "États des lieux digitaux avec photos • Signatures électroniques",
  },
  {
    icon: CreditCard,
    title: "Paiements sécurisés",
    description: "Paiement garanti avant chaque location",
    highlight: "Caution bloquée automatiquement • Virement sous 48h",
  },
  {
    icon: Headphones,
    title: "Support dédié",
    description: "Équipe disponible 7j/7",
    highlight: "Aide à la tarification • Conseils pour maximiser vos revenus",
  },
  {
    icon: BarChart,
    title: "Dashboard pro",
    description: "Statistiques en temps réel",
    highlight: "Calendrier de disponibilités • Export comptable automatique",
  },
];

const OwnerBenefits = () => {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="mb-4">Pourquoi choisir Nomadly ?</h2>
            <p className="text-lg text-muted-foreground">
              Tout ce dont vous avez besoin pour louer en toute sérénité
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <Card key={index} className="transition-all hover:shadow-lg">
                  <CardHeader>
                    <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle>{benefit.title}</CardTitle>
                    <CardDescription>{benefit.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm font-medium text-primary">{benefit.highlight}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default OwnerBenefits;
