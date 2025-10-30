import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Camera, CheckCircle, Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";

const steps = [
  {
    number: 1,
    icon: Camera,
    title: "Créez votre annonce",
    duration: "10 min",
    items: [
      "Photos de votre camping-car",
      "Description et équipements",
      "Tarification (aide IA pour prix optimal)",
      "Calendrier de disponibilités",
    ],
  },
  {
    number: 2,
    icon: CheckCircle,
    title: "Validation",
    duration: "24h",
    items: [
      "Vérification des documents",
      "Validation des photos",
      "Activation de l'annonce",
    ],
  },
  {
    number: 3,
    icon: Bell,
    title: "Recevez des réservations",
    duration: "En continu",
    items: [
      "Notifications en temps réel",
      "Acceptation/refus en 1 clic",
      "États des lieux automatisés",
    ],
  },
];

const ProcessSteps = () => {
  const navigate = useNavigate();

  return (
    <section className="py-20 bg-background">
      <div className="container">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="mb-4">Comment ça marche ?</h2>
            <p className="text-lg text-muted-foreground">
              3 étapes simples pour commencer à gagner de l'argent
            </p>
          </div>

          <div className="relative mb-12">
            {/* Timeline line */}
            <div className="absolute left-1/2 top-0 hidden h-full w-0.5 -translate-x-1/2 bg-border lg:block" />

            <div className="space-y-12">
              {steps.map((step, index) => {
                const Icon = step.icon;
                const isEven = index % 2 === 0;
                
                return (
                  <div
                    key={step.number}
                    className={`relative flex items-center ${
                      isEven ? "lg:flex-row" : "lg:flex-row-reverse"
                    } flex-col gap-8`}
                  >
                    {/* Content */}
                    <div className={`w-full lg:w-5/12 ${isEven ? "lg:text-right" : ""}`}>
                      <Card className="transition-all hover:shadow-lg">
                        <CardContent className="p-6">
                          <div className="mb-4 flex items-center gap-3">
                            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                              <Icon className="h-6 w-6" />
                            </div>
                            <div className={isEven ? "lg:ml-auto" : ""}>
                              <h3 className="text-xl font-bold">{step.title}</h3>
                              <p className="text-sm text-muted-foreground">{step.duration}</p>
                            </div>
                          </div>
                          <ul className={`space-y-2 ${isEven ? "lg:text-right" : ""}`}>
                            {step.items.map((item, i) => (
                              <li key={i} className="text-sm text-muted-foreground">
                                • {item}
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Number badge */}
                    <div className="absolute left-1/2 hidden h-16 w-16 -translate-x-1/2 items-center justify-center rounded-full border-4 border-background bg-primary text-2xl font-bold text-primary-foreground lg:flex">
                      {step.number}
                    </div>

                    {/* Spacer */}
                    <div className="hidden w-5/12 lg:block" />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="text-center">
            <Button size="lg" onClick={() => navigate("/add-campervan")}>
              Commencer maintenant
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProcessSteps;
