import { Check, Info, Utensils, Zap, Shield, Bed, Droplets, Wind, Wifi, Tv } from "lucide-react";
import { Card } from "@/components/ui/card";

interface Amenity {
  id: string;
  name: string;
  category?: "kitchen" | "energy" | "security" | "sleeping" | "comfort" | "other";
  included: boolean;
}

interface AmenitiesListProps {
  features: { id: string; feature_name: string; feature_value: string }[];
}

export const AmenitiesList = ({ features }: AmenitiesListProps) => {
  // Mapping categories based on feature names
  const categories = [
    { title: "Cuisine", icon: Utensils, color: "text-orange-500", key: "kitchen" },
    { title: "Énergie & Eau", icon: Zap, color: "text-blue-500", key: "energy" },
    { title: "Couchage & Confort", icon: Bed, color: "text-purple-500", key: "comfort" },
    { title: "Sécurité & Technique", icon: Shield, color: "text-green-500", key: "security" },
  ];

  const getCategory = (name: string): string => {
    const n = name.toLowerCase();
    if (n.includes("cuisine") || n.includes("réfrigérateur") || n.includes("gaz") || n.includes("évier") || n.includes("vaisselle")) return "kitchen";
    if (n.includes("batterie") || n.includes("solaire") || n.includes("eau") || n.includes("douche") || n.includes("wc") || n.includes("toilette")) return "energy";
    if (n.includes("lit") || n.includes("chauffage") || n.includes("clim") || n.includes("siège") || n.includes("confort")) return "comfort";
    if (n.includes("assurance") || n.includes("sécu") || n.includes("gps") || n.includes("caméra")) return "security";
    return "other";
  };

  const groupedFeatures = features.reduce((acc, feature) => {
    const cat = getCategory(feature.feature_name);
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(feature);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <div className="space-y-8">
      {categories.map((cat) => {
        const catFeatures = groupedFeatures[cat.key];
        if (!catFeatures || catFeatures.length === 0) return null;

        return (
          <div key={cat.key} className="space-y-4">
            <div className="flex items-center gap-2 border-b pb-2">
              <cat.icon className={`h-5 w-5 ${cat.color}`} />
              <h3 className="font-bold text-lg">{cat.title}</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              {catFeatures.map((f) => (
                <div key={f.id} className="flex items-center gap-3 group">
                  <div className="flex-shrink-0 h-5 w-5 rounded-full bg-green-500/10 flex items-center justify-center">
                    <Check className="h-3 w-3 text-green-600" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-medium group-hover:text-primary transition-colors">{f.feature_name}</span>
                    {f.feature_value && !["per_rental", "per_day", "included"].includes(f.feature_value) && (
                      <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-tight">{f.feature_value}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
