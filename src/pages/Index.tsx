
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { MapPin, Calendar, Users, Search, ArrowRight, Truck, Compass, Map, Star, Award, ThumbsUp, Heart } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { COLORS } from '@/utils/constants';
import VanShowcase from '@/components/home/VanShowcase';

const Index = () => {
  const { toast } = useToast();
  const [destinationSearch, setDestinationSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [vanType, setVanType] = useState('');

  // Types de véhicules disponibles
  const vanTypes = [
    "Tous les types",
    "Van aménagé",
    "Fourgon",
    "Camping-car",
    "4x4"
  ];

  // Avantages de service inspirés de Campanda
  const advantages = [
    {
      icon: <Award className="h-12 w-12 text-campanda-primary" />,
      title: "Véhicules vérifiés",
      description: "Tous nos vans et camping-cars sont contrôlés pour votre sécurité"
    },
    {
      icon: <ThumbsUp className="h-12 w-12 text-campanda-primary" />,
      title: "Service client 7j/7",
      description: "Notre équipe est disponible pour vous assister tout au long de votre voyage"
    },
    {
      icon: <Heart className="h-12 w-12 text-campanda-primary" />,
      title: "Réservation sans risque",
      description: "Annulation gratuite jusqu'à 48h avant le départ"
    }
  ];

  // Destinations populaires avec images
  const destinations = [
    { name: "Côte d'Azur", image: "https://images.unsplash.com/photo-1533591380348-14193f1de18f" },
    { name: "Bretagne", image: "https://images.unsplash.com/photo-1612468727264-6650d1a04d66" },
    { name: "Alpes", image: "https://images.unsplash.com/photo-1520303032051-f37f43773b05" },
    { name: "Pyrénées", image: "https://images.unsplash.com/photo-1542295669297-4d352b042bca" }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section inspiré de Campanda */}
      <section className="relative h-[600px] flex items-center">
        <div className="absolute inset-0 bg-black/35 z-0"></div>
        <div 
          className="absolute inset-0 bg-cover bg-center z-[-1]" 
          style={{ 
            backgroundImage: "url('https://images.unsplash.com/photo-1531722569936-825d3dd91b15?q=80&w=2070&auto=format&fit=crop')"
          }}
        ></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6 text-white drop-shadow-sm">
              Trouvez le van parfait pour votre prochaine aventure
            </h1>
            <p className="text-xl md:text-2xl mb-10 text-white/95 drop-shadow-sm">
              Des milliers de vans et camping-cars à louer entre particuliers
            </p>

            {/* Barre de recherche style Campanda */}
            <Card className="bg-white shadow-lg rounded-xl overflow-hidden mt-8">
              <CardContent className="p-0">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
                  <div className="relative col-span-4 border-b md:border-b-0 md:border-r border-gray-200">
                    <div className="p-1.5">
                      <label className="block text-sm font-medium text-campanda-text-light px-3 pt-2">Destination</label>
                      <div className="flex items-center px-3 pb-2">
                        <MapPin className="h-5 w-5 text-campanda-primary mr-2" />
                        <Input
                          type="text"
                          placeholder="Où voulez-vous aller ?"
                          className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 p-0"
                          value={destinationSearch}
                          onChange={(e) => setDestinationSearch(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="relative col-span-5 border-b md:border-b-0 md:border-r border-gray-200">
                    <div className="p-1.5">
                      <label className="block text-sm font-medium text-campanda-text-light px-3 pt-2">Dates</label>
                      <div className="flex items-center justify-between px-3 pb-2">
                        <div className="flex items-center grow">
                          <Calendar className="h-5 w-5 text-campanda-primary mr-2" />
                          <Input
                            type="date"
                            placeholder="Départ"
                            className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 p-0"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                          />
                        </div>
                        <span className="text-campanda-text-light mx-2">→</span>
                        <div className="flex items-center grow">
                          <Calendar className="h-5 w-5 text-campanda-primary mr-2" />
                          <Input
                            type="date"
                            placeholder="Retour"
                            className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 p-0"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="col-span-3 flex items-center">
                    <Button 
                      variant="default"
                      size="lg"
                      className="w-full h-full rounded-none"
                      onClick={() => {
                        toast({
                          title: "Recherche en cours",
                          description: "Nous recherchons les meilleurs véhicules disponibles"
                        });
                      }}
                    >
                      <Search className="h-5 w-5 mr-2" />
                      Rechercher
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Section des avantages style Campanda */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {advantages.map((advantage, index) => (
                <div key={index} className="flex flex-col items-center text-center">
                  <div className="mb-4 rounded-full p-4 bg-campanda-primary-light">
                    {advantage.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-2">{advantage.title}</h3>
                  <p className="text-campanda-text-light">{advantage.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section des véhicules populaires */}
      <section className="py-16 bg-campanda-gray">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Nos véhicules disponibles</h2>
            <p className="text-campanda-text-light max-w-2xl mx-auto">
              Des centaines de vans et camping-cars vérifiés et assurés pour tous les budgets et toutes les aventures.
            </p>
          </div>
          
          <VanShowcase />
          
          <div className="text-center mt-10">
            <Button variant="default" size="lg" asChild>
              <Link to="/vans">
                Découvrir tous nos véhicules
                <ArrowRight className="ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Section des destinations populaires */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Destinations populaires</h2>
            <p className="text-campanda-text-light max-w-2xl mx-auto">
              Explorez les régions les plus prisées de France pour vos roadtrips en van ou camping-car.
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {destinations.map((destination, index) => (
              <div key={index} className="relative rounded-xl overflow-hidden h-60 group cursor-pointer">
                <div 
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                  style={{ backgroundImage: `url(${destination.image})` }}
                ></div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                <div className="absolute bottom-0 left-0 p-5 w-full">
                  <h3 className="text-white font-bold text-xl">{destination.name}</h3>
                  <p className="text-white/90 text-sm flex items-center">
                    Découvrir les véhicules
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section Comment ça marche - inspiré de Campanda */}
      <section className="py-16 bg-campanda-primary-light">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Comment ça marche</h2>
            <p className="text-campanda-text-light max-w-2xl mx-auto">
              Louer un van ou un camping-car n'a jamais été aussi simple.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="bg-white p-8 rounded-xl shadow-sm flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-campanda-primary text-white rounded-full flex items-center justify-center text-xl font-bold mb-4">1</div>
              <h3 className="text-xl font-bold mb-2">Trouvez votre véhicule</h3>
              <p className="text-campanda-text-light">Parcourez notre sélection et choisissez le van ou camping-car qui correspond à vos besoins.</p>
            </div>
            
            <div className="bg-white p-8 rounded-xl shadow-sm flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-campanda-primary text-white rounded-full flex items-center justify-center text-xl font-bold mb-4">2</div>
              <h3 className="text-xl font-bold mb-2">Réservez en ligne</h3>
              <p className="text-campanda-text-light">Effectuez votre réservation et paiement sécurisé directement sur notre plateforme.</p>
            </div>
            
            <div className="bg-white p-8 rounded-xl shadow-sm flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-campanda-primary text-white rounded-full flex items-center justify-center text-xl font-bold mb-4">3</div>
              <h3 className="text-xl font-bold mb-2">Partez à l'aventure</h3>
              <p className="text-campanda-text-light">Récupérez votre véhicule et commencez votre voyage en toute liberté.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section témoignage - inspiré de Campanda */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto bg-campanda-gray rounded-xl p-8 md:p-12 relative">
            <div className="text-5xl font-serif text-campanda-primary absolute top-6 left-6 opacity-30">"</div>
            <div className="relative z-10 text-center">
              <p className="text-xl italic mb-6">
                Notre première expérience avec un van aménagé a été inoubliable grâce à ce site. Le véhicule était exactement comme décrit et le propriétaire a été très accueillant. Nous prévoyons déjà notre prochain voyage !
              </p>
              <div className="flex items-center justify-center">
                <div className="w-14 h-14 rounded-full bg-gray-300 flex items-center justify-center text-lg font-bold text-white mr-3">
                  ML
                </div>
                <div className="text-left">
                  <p className="font-bold">Marie et Laurent</p>
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((_, i) => (
                      <Star key={i} className="h-4 w-4 text-campanda-secondary fill-current" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section - inspiré de Campanda */}
      <section className="py-16 bg-campanda-primary text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Prêt à commencer l'aventure ?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
            Rejoignez des milliers de voyageurs qui ont choisi notre plateforme pour leurs voyages.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button 
              variant="secondary"
              size="lg"
              asChild
            >
              <Link to="/vans">Trouver un véhicule</Link>
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="border-white text-white hover:bg-white/10"
              asChild
            >
              <Link to="/register">Devenir propriétaire</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
