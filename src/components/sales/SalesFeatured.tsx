import { motion } from "framer-motion";
import { Campervan } from "@/hooks/useCampervans";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Users, Calendar, ArrowRight, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface SalesFeaturedProps {
  vehicles: Campervan[];
}

export const SalesFeatured = ({ vehicles }: SalesFeaturedProps) => {
  const navigate = useNavigate();

  if (!vehicles || vehicles.length === 0) return null;

  return (
    <section className="py-12 md:py-24 bg-slate-900 text-white overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-bold uppercase tracking-widest mb-6"
            >
              <ShieldCheck className="w-4 h-4" />
              Flotte Officielle Nomadly
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-3xl md:text-5xl font-black mb-6"
            >
              La crème de la <span className="text-primary italic">Liberté.</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-slate-400 text-lg"
            >
              Véhicules entretenus par nos experts, certifiés Nomadly, avec historique complet et garantie de sérénité.
            </motion.p>
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <Button variant="outline" className="border-slate-700 hover:bg-slate-800 text-white transition-all group">
              Voir toute la flotte
              <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {vehicles.slice(0, 3).map((vehicle, index) => (
            <motion.div
              key={vehicle.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group cursor-pointer"
              onClick={() => navigate(`/campervans/${vehicle.id}`)}
            >
              <div className="relative aspect-[4/5] rounded-[2rem] overflow-hidden mb-6">
                <img
                  src={vehicle.main_photo_url || "/placeholder.svg"}
                  alt={vehicle.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
                
                <div className="absolute top-6 left-6">
                  <Badge className="bg-primary text-white border-none px-4 py-1 rounded-full text-xs font-bold shadow-lg">
                    CERTIFIÉ NOMADLY
                  </Badge>
                </div>

                <div className="absolute bottom-8 left-8 right-8">
                  <div className="flex items-center gap-2 text-primary text-xs font-bold tracking-widest uppercase mb-2">
                    <MapPin className="w-3 h-3" />
                    {vehicle.location_city}
                  </div>
                  <h3 className="text-2xl font-bold mb-4">{vehicle.name}</h3>
                  <div className="flex items-center justify-between">
                    <div className="text-3xl font-black">
                      {vehicle.sale_price?.toLocaleString()}€
                    </div>
                    <div className="p-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 group-hover:bg-primary transition-colors">
                      <ArrowRight className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-4 px-4 text-sm text-slate-400 font-medium">
                <div className="flex items-center gap-1.5">
                  <Users className="w-4 h-4" />
                  {vehicle.capacity} places
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  {vehicle.year}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
