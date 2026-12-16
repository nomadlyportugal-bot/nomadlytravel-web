import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Navigation, Star, ArrowRight, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface TribuItineraryConversionCTAProps {
  itineraryId: string;
}

export const TribuItineraryConversionCTA: React.FC<TribuItineraryConversionCTAProps> = ({ itineraryId }) => {
  const [vans, setVans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchVans = async () => {
      try {
        // Fetch 3 random campervans with instant booking
        const { data, error } = await supabase
          .from('campervans')
          .select('*')
          .eq('is_public', true)
          .order('instant_booking', { ascending: false })
          .limit(3);
          
        if (error) throw error;
        setVans(data || []);
      } catch (err) {
        console.error("Error fetching conversion vans:", err);
      } finally {
        setLoading(false);
      }
    };
    
    if (itineraryId) fetchVans();
  }, [itineraryId]);

  if (loading) return null;
  
  if (vans.length === 0) {
    return (
      <div className="mt-8 mb-2 p-6 bg-gradient-to-br from-zinc-900 via-slate-900 to-black rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden">
        <h3 className="text-xl font-black tracking-tight text-white mb-2">
          Prêt à prendre la route ? 🚐
        </h3>
        <p className="text-sm text-zinc-400">La Tribu Nomadly arrive bientôt ici ! Aucun véhicule de location n'est encore disponible sur ce secteur. Devenez le premier propriétaire à proposer le vôtre !</p>
        <Button onClick={() => navigate('/owner')} className="mt-4 bg-white/10 hover:bg-white/20 text-white font-bold w-full rounded-2xl h-12">
          Louer mon propre van
        </Button>
      </div>
    );
  }

  return (
    <div className="mt-8 mb-2 p-6 bg-gradient-to-br from-zinc-900 via-slate-900 to-black rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 blur-[80px] rounded-full pointer-events-none -translate-y-1/2 translate-x-1/3"></div>
      
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-6 relative z-10">
        <div>
           <Badge className="bg-emerald-500/20 text-emerald-400 border-none px-3 py-1 text-xs font-black tracking-widest uppercase mb-3">
             <Star className="w-3 h-3 mr-1.5 inline fill-current" />
             Recommandé pour vous
           </Badge>
           <h3 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
             Prêt à prendre la route ? 🚐
           </h3>
           <p className="text-sm text-zinc-400 font-medium mt-1">Découvrez notre sélection de vans disponibles autour de ce trajet.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6 relative z-10">
        {vans.map((van) => (
          <Card 
             key={van.id} 
             className="overflow-hidden group cursor-pointer bg-white/5 border-white/10 hover:border-emerald-500/50 hover:bg-white/10 hover:-translate-y-1.5 shadow-lg transition-all duration-300 rounded-2xl flex flex-col"
             onClick={() => navigate(`/campervans/${van.id}`)}
          >
            <div className="h-36 relative overflow-hidden bg-black/50">
              {van.cover_image ? (
                <img 
                  src={van.cover_image} 
                  alt={van.name} 
                  className="w-full h-full object-cover group-hover:scale-110 group-hover:rotate-1 transition-transform duration-700 opacity-90 group-hover:opacity-100" 
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                   <Navigation className="w-10 h-10 text-white/20" />
                </div>
              )}
              {van.instant_booking && (
                 <div className="absolute top-3 right-3 bg-emerald-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-[0_0_15px_rgba(16,185,129,0.5)]">
                   <Zap className="w-3 h-3 fill-current" />
                   Dispo
                 </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
            </div>
            
            <div className="p-4 flex-1 flex flex-col justify-between relative z-10 backdrop-blur-md">
              <div>
                 <h4 className="font-bold text-white text-base truncate group-hover:text-emerald-400 transition-colors">{van.name}</h4>
                 <div className="flex items-center gap-1.5 text-zinc-400 text-xs mt-1.5">
                   <MapPin className="w-3 h-3 text-emerald-500" />
                   <span className="truncate">{van.location_city || "Europe"}</span>
                 </div>
              </div>
              
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                <div className="text-emerald-400 font-black text-lg">
                  {van.price_per_day}€ <span className="text-zinc-500 font-medium text-[10px] uppercase">/ nuit</span>
                </div>
                {van.rating && (
                   <div className="flex items-center gap-1.5 text-[11px] font-bold text-white bg-black/30 px-2 py-1 rounded-lg">
                     <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                     {van.rating}
                   </div>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
      
      <Button 
         className="w-full h-14 bg-emerald-500 text-emerald-950 hover:bg-emerald-400 font-black text-sm uppercase tracking-wide rounded-2xl shadow-[0_0_20px_-5px_rgba(16,185,129,0.5)] hover:shadow-[0_0_30px_-5px_rgba(16,185,129,0.8)] transition-all duration-300 group relative z-10"
         onClick={() => navigate('/campervans')}
      >
        Voir tous les véhicules compatibles
        <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1.5 transition-transform" />
      </Button>
    </div>
  );
};
