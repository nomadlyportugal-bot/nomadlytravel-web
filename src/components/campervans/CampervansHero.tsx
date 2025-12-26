import { Badge } from "@/components/ui/badge";
import { Shield, CheckCircle, Calendar, Truck, Star, MapPin } from "lucide-react";
import { usePlatformStats } from "@/hooks/usePlatformStats";

const CampervansHero = () => {
  const { data: stats } = usePlatformStats();

  return (
    <section className="relative py-12 md:py-20 overflow-hidden">
      {/* Background with gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-accent/5 to-background" />
      <div className="absolute inset-0 bg-[url('/placeholder.svg')] bg-cover bg-center opacity-5" />
      
      {/* Decorative elements */}
      <div className="absolute top-10 left-10 w-32 h-32 bg-primary/20 rounded-full blur-3xl animate-pulse-glow" />
      <div className="absolute bottom-10 right-10 w-40 h-40 bg-accent/20 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: '1s' }} />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center max-w-4xl mx-auto">
          {/* Title */}
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold mb-4 md:mb-6 animate-fade-in">
            Trouvez le <span className="text-gradient">camping-car idéal</span> pour votre aventure
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground mb-8 md:mb-10 max-w-2xl mx-auto animate-fade-in" style={{ animationDelay: '0.1s' }}>
            Explorez notre flotte de véhicules vérifiés et partez à l'aventure en toute sérénité
          </p>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8 md:mb-10">
            <div className="glass-card rounded-xl p-4 md:p-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <Truck className="h-6 w-6 md:h-8 md:w-8 text-primary mx-auto mb-2" />
              <p className="text-2xl md:text-3xl font-bold text-foreground">{stats?.total_campervans || '50'}+</p>
              <p className="text-xs md:text-sm text-muted-foreground">Véhicules</p>
            </div>
            <div className="glass-card rounded-xl p-4 md:p-6 animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <Star className="h-6 w-6 md:h-8 md:w-8 text-warning mx-auto mb-2" />
              <p className="text-2xl md:text-3xl font-bold text-foreground">{stats?.average_owner_rating?.toFixed(1) || '4.8'}</p>
              <p className="text-xs md:text-sm text-muted-foreground">Note moyenne</p>
            </div>
            <div className="glass-card rounded-xl p-4 md:p-6 animate-slide-up" style={{ animationDelay: '0.4s' }}>
              <Calendar className="h-6 w-6 md:h-8 md:w-8 text-accent mx-auto mb-2" />
              <p className="text-2xl md:text-3xl font-bold text-foreground">{stats?.total_bookings || '200'}+</p>
              <p className="text-xs md:text-sm text-muted-foreground">Réservations</p>
            </div>
            <div className="glass-card rounded-xl p-4 md:p-6 animate-slide-up" style={{ animationDelay: '0.5s' }}>
              <MapPin className="h-6 w-6 md:h-8 md:w-8 text-destructive mx-auto mb-2" />
              <p className="text-2xl md:text-3xl font-bold text-foreground">15+</p>
              <p className="text-xs md:text-sm text-muted-foreground">Villes</p>
            </div>
          </div>

          {/* Trust Badges */}
          <div className="flex flex-wrap items-center justify-center gap-3 md:gap-4 animate-fade-in" style={{ animationDelay: '0.6s' }}>
            <Badge variant="secondary" className="px-3 py-2 text-sm flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-primary" />
              Véhicules vérifiés
            </Badge>
            <Badge variant="secondary" className="px-3 py-2 text-sm flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              Assurance incluse
            </Badge>
            <Badge variant="secondary" className="px-3 py-2 text-sm flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" />
              Annulation flexible
            </Badge>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CampervansHero;
