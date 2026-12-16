import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, X, AlertCircle } from "lucide-react";
import { Capacitor } from "@capacitor/core";

const getIcon = (value: string) => {
  if (value === "✅") return <Check className="h-5 w-5 text-primary" />;
  if (value === "❌") return <X className="h-5 w-5 text-destructive" />;
  if (value === "⚠️") return <AlertCircle className="h-5 w-5 text-amber-500" />;
  return <span className="text-sm">{value}</span>;
};

const CompetitorComparison = () => {
  const isIOS = Capacitor.getPlatform() === "ios";

  const features = [
    { name: "Modèle tarifaire", nomadly: isIOS ? "39€/mois via App Store" : "39€/mois via Stripe", yescapa: "20%", goboony: "18%", indie: "25%" },
    { name: "Commission sur location", nomadly: "0%", yescapa: "20%", goboony: "18%", indie: "25%" },
    { name: "Paiement direct propriétaire", nomadly: "✅", yescapa: "❌", goboony: "❌", indie: "❌" },
    { name: "Assurance incluse", nomadly: "✅", yescapa: "✅", goboony: "✅", indie: "✅" },
    { name: "Contrats auto-générés + e-signature", nomadly: "✅", yescapa: "⚠️", goboony: "⚠️", indie: "❌" },
    { name: "États des lieux digital", nomadly: "✅", yescapa: "⚠️", goboony: "❌", indie: "⚠️" },
    { name: "Support 7j/7", nomadly: "✅", yescapa: "⚠️", goboony: "⚠️", indie: "✅" },
    { name: "Dashboard analytics", nomadly: "✅", yescapa: "⚠️", goboony: "❌", indie: "✅" },
    { name: "Délai versement revenus", nomadly: "Immédiat", yescapa: "7j", goboony: "5j", indie: "10j" },
  ];
  return (
    <section className="py-20 bg-muted/30">
      <div className="container">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <h2 className="mb-4">Pourquoi nous choisir ?</h2>
            <p className="text-lg text-muted-foreground">
              Comparez Nomadly avec les autres plateformes
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Comparaison des plateformes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="p-4 text-left font-semibold">Fonctionnalité</th>
                      <th className="p-4 text-center font-semibold bg-primary/5">
                        <span className="text-primary">Nomadly</span>
                      </th>
                      <th className="p-4 text-center font-semibold">Yescapa</th>
                      <th className="p-4 text-center font-semibold">Goboony</th>
                      <th className="p-4 text-center font-semibold">Indie Campers</th>
                    </tr>
                  </thead>
                  <tbody>
                    {features.map((feature, index) => (
                      <tr key={index} className="border-b hover:bg-muted/50">
                        <td className="p-4 font-medium">{feature.name}</td>
                        <td className="p-4 bg-primary/5">
                          <div className="flex justify-center">
                            {getIcon(feature.nomadly)}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex justify-center">
                            {getIcon(feature.yescapa)}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex justify-center">
                            {getIcon(feature.goboony)}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex justify-center">
                            {getIcon(feature.indie)}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 flex items-start gap-2 rounded-lg bg-primary/5 p-4">
                <div className="flex gap-4 text-sm">
                  <span className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary" /> Oui
                  </span>
                  <span className="flex items-center gap-2">
                    <X className="h-4 w-4 text-destructive" /> Non
                  </span>
                  <span className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-amber-500" /> Basique
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default CompetitorComparison;
