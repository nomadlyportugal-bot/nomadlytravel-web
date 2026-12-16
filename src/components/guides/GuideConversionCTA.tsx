import { useCampervans } from "@/hooks/useCampervans";
import CampervanCard from "@/components/CampervanCard";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { ShoppingCart, ArrowRight } from "lucide-react";

interface GuideConversionCTAProps {
  city?: string;
  tags?: string[];
  title?: string;
  subtitle?: string;
  maxItems?: number;
}

export const GuideConversionCTA = ({ 
  city, 
  tags, 
  title = "Prêt à partir ?", 
  subtitle = "Découvrez nos véhicules disponibles pour votre road trip",
  maxItems = 2
}: GuideConversionCTAProps) => {
  const { data: campervans, isLoading } = useCampervans();

  // Simple filtering logic: matching city or sharing some tags (capacity, type, etc.)
  const recommendedVans = campervans?.filter(van => {
    if (city && van.location_city?.toLowerCase().includes(city.toLowerCase())) return true;
    // Fallback to featured or just random top vans if no city match
    return van.is_featured;
  }).slice(0, maxItems) || [];

  if (isLoading) {
    return (
      <div className="my-12 p-6 rounded-2xl bg-muted/30 border border-muted/50">
        <Skeleton className="h-6 w-48 mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    );
  }

  if (recommendedVans.length === 0) return null;

  return (
    <div className="my-12 p-6 md:p-8 rounded-3xl bg-slate-900 text-white overflow-hidden relative group">
      {/* Decorative background element */}
      <div className="absolute top-0 right-0 -mt-20 -mr-20 w-64 h-64 bg-primary/20 rounded-full blur-3xl group-hover:bg-primary/30 transition-colors duration-700" />
      
      <div className="relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <h3 className="text-2xl md:text-3xl font-bold mb-2">{title}</h3>
            <p className="text-slate-400 max-w-xl">{subtitle}</p>
          </div>
          <Button asChild className="bg-white text-slate-900 hover:bg-slate-100 group">
            <Link to="/campervans" className="flex items-center gap-2">
              Voir tout <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {recommendedVans.map(van => (
            <div key={van.id} className="text-slate-900 scale-95 hover:scale-100 transition-transform duration-500">
               <CampervanCard campervan={van} />
            </div>
          ))}
        </div>

        <div className="mt-8 flex items-center gap-3 text-xs text-slate-500 font-medium uppercase tracking-widest">
          <ShoppingCart className="h-4 w-4" />
          <span>Location en direct - 0% Commission plateforme</span>
        </div>
      </div>
    </div>
  );
};
