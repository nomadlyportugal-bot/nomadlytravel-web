import { Gauge, Fuel, Ruler, Scale, Cog, Calendar, Users } from "lucide-react";

interface TechnicalSpecsProps {
  campervan: any;
}

export const TechnicalSpecs = ({ campervan }: TechnicalSpecsProps) => {
  const specs = [
    { label: "Année", value: campervan.year, icon: Calendar },
    { label: "Type", value: campervan.vehicle_type || "Van", icon: Users },
    { label: "Transmission", value: campervan.transmission || "Manuelle", icon: Cog },
    { label: "Énergie", value: campervan.fuel_type || "Diesel", icon: Fuel },
    { 
      label: "Kilométrage", 
      value: campervan.mileage_policy === 'unlimited' 
        ? "Illimité" 
        : `${campervan.mileage_included_daily || campervan.kilometers_included || 200} km/jour`, 
      icon: Gauge 
    },
    { label: "Dimensions", value: `${campervan.length || "6.5"}m x ${campervan.height || "2.8"}m`, icon: Ruler },
    { label: "Poids (PTAC)", value: campervan.weight || "3500 kg", icon: Scale },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {specs.map((spec, i) => (
        <div key={i} className="flex flex-col p-4 rounded-xl bg-muted/20 border border-muted/30 group hover:bg-muted/40 transition-colors">
          <div className="flex items-center gap-2 mb-2">
            <spec.icon className="h-4 w-4 text-primary" />
            <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">{spec.label}</span>
          </div>
          <span className="text-sm font-bold text-foreground">{spec.value}</span>
        </div>
      ))}
    </div>
  );
};
