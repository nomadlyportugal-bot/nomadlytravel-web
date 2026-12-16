
import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Calendar, MapPin, Truck, Users, Search, ArrowRight, Star, MessageSquare, Award } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from '@/hooks/use-toast';

const Home = () => {
  const [scrollY, setScrollY] = useState(0);
  const heroRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  
  // Effet de parallaxe pour la hero section
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Featured company vans (Nomadly fleet)
  const companyVans = [
    {
      id: 'cv-1',
      name: 'Aventurier Deluxe',
      image: 'https://images.unsplash.com/photo-1565863459771-56342e9a2b56',
      price: 120,
      location: 'Faro, Portugal',
      sleeps: 4,
      type: 'Fourgon aménagé'
    },
    {
      id: 'cv-2',
      name: 'Voyageur Premium',
      image: 'https://images.unsplash.com/photo-1627666259356-c5c442f0f157',
      price: 150,
      location: 'Lagos, Portugal',
      sleeps: 6,
      type: 'Profilé'
    },
    {
      id: 'cv-3',
      name: 'Explorer Compact',
      image: 'https://images.unsplash.com/photo-1520707918534-4ea583008f86',
      price: 95,
      location: 'Sagres, Portugal',
      sleeps: 2,
      type: 'Van aménagé'
    }
  ];

  // Featured marketplace vans (other owners)
  const marketplaceVans = [
    {
      id: 'mv-1',
      name: 'Horizon Capucine',
      image: 'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7',
      price: 110,
      location: 'Albufeira, Portugal',
      sleeps: 5,
      type: 'Capucine',
      owner: 'Marco S.'
    },
    {
      id: 'mv-2',
      name: 'Étoile des Routes',
      image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a',
      price: 85,
      location: 'Portimão, Portugal',
      sleeps: 3,
      type: 'Fourgon aménagé',
      owner: 'Luisa F.'
    }
  ];

  // Available van types for search
  const vanTypes = [
    "Tous les types",
    "Van aménagé",
    "Fourgon",
    "Profilé",
    "Intégral",
    "Capucine"
  ];

  return (
    <div className="flex flex-col min-h-screen overflow-hidden bg-white">
      {/* Hero Section avec formulaire de recherche */}
      <div 
        ref={heroRef}
        className="relative flex flex-col items-center justify-center min-h-[80vh] text-center px-4 overflow-hidden"
      >
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat z-0"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1517971053567-8bde93bc6a58)',
            transform: `translateY(${scrollY * 0.4}px)`,
            filter: 'brightness(0.6)'
          }}
        />
        
        <div className="relative z-10 max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
            Nomadly - Location de camping-cars
            <span className="block mt-2">Pour votre aventure en liberté</span>
          </h1>
          <p className="text-xl md:text-2xl text-white mb-12 max-w-2xl mx-auto">
            Découvrez notre flotte exclusive ou réservez auprès de propriétaires particuliers. 
            Votre road trip en Algarve commence ici.
          </p>
          
          {/* Formulaire de recherche */}
          <Card className="bg-white/95 backdrop-blur-sm p-4 md:p-6 mb-8">
            <CardContent className="p-0">
              <form className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                  <Input
                    type="text"
                    placeholder="Destination"
                    className="w-full pl-10 pr-4 py-2 border rounded-md"
                  />
                </div>
                
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                  <Input
                    type="date"
                    placeholder="Date de départ"
                    className="w-full pl-10 pr-4 py-2 border rounded-md"
                  />
                </div>
                
                <div className="relative">
                  <Users className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                  <Select>
                    <SelectTrigger className="w-full pl-10">
                      <SelectValue placeholder="Type de véhicule" />
                    </SelectTrigger>
                    <SelectContent>
                      {vanTypes.map(type => (
                        <SelectItem key={type} value={type.toLowerCase()}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <Button 
                  onClick={() => {
                    toast({
                      title: "Recherche en cours",
                      description: "Cette fonctionnalité sera disponible prochainement"
                    })
                  }}
                  className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700"
                >
                  <Search className="h-4 w-4" />
                  Rechercher
                </Button>
              </form>
            </CardContent>
          </Card>
          
          <div className="flex flex-wrap justify-center gap-4">
            <Button 
              size="lg" 
              className="bg-blue-600 hover:bg-blue-700 text-white gap-2 px-6"
              asChild
            >
              <Link to="/vans">
                Réserver un camping-car
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
            
            <Button 
              size="lg" 
              variant="outline" 
              className="border-2 border-white bg-transparent text-white hover:bg-white/20 gap-2 px-6"
              asChild
            >
              <Link to="/my-dashboard">
                Mettre mon camping-car en location
                <Truck className="h-5 w-5" />
              </Link>
            </Button>
            
            <Button 
              size="lg" 
              variant="outline" 
              className="border-2 border-white bg-transparent text-white hover:bg-white/20 gap-2 px-6"
              asChild
            >
              <Link to="/itineraries">
                Organiser mon road trip
                <MapPin className="h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
        
        <div className="absolute bottom-0 left-0 w-full h-16 bg-gradient-to-t from-white to-transparent z-10" />
      </div>

      {/* Section "Notre flotte Nomadly" */}
      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto">
          <div className="flex justify-between items-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800">
              Notre flotte Nomadly
            </h2>
            <Button asChild variant="outline" className="gap-2">
              <Link to="/vans">
                Voir toute la flotte
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {companyVans.map((van) => (
              <Card key={van.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div 
                  className="h-56 bg-cover bg-center"
                  style={{ backgroundImage: `url(${van.image})` }}
                >
                  <div className="bg-blue-600 text-white px-3 py-1 inline-block mt-4 ml-4 rounded-md">
                    Flotte Nomadly
                  </div>
                </div>
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold mb-2">{van.name}</h3>
                  <div className="flex justify-between items-center mb-4">
                    <p className="text-blue-600 font-bold text-lg">{van.price}€ <span className="text-sm font-normal text-gray-500">/ jour</span></p>
                    <div className="flex items-center text-gray-600">
                      <Users className="h-4 w-4 mr-1" />
                      <span>{van.sleeps} pers.</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center text-gray-600">
                      <MapPin className="h-4 w-4 mr-1" />
                      <span>{van.location}</span>
                    </div>
                    <span className="text-gray-600 text-sm">{van.type}</span>
                  </div>
                  <Button className="w-full mt-4 bg-blue-600 hover:bg-blue-700" asChild>
                    <Link to={`/vans/${van.id}`}>
                      Voir les détails
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Section "Marketplace" */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="container mx-auto">
          <div className="flex justify-between items-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800">
              Marketplace des propriétaires
            </h2>
            <Button asChild variant="outline" className="gap-2">
              <Link to="/vans">
                Explorer la marketplace
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
            {marketplaceVans.map((van) => (
              <Card key={van.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="md:flex">
                  <div 
                    className="md:w-2/5 h-56 md:h-auto bg-cover bg-center"
                    style={{ backgroundImage: `url(${van.image})` }}
                  />
                  <CardContent className="p-6 md:w-3/5">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-bold">{van.name}</h3>
                      <div className="flex items-center bg-gray-100 px-2 py-1 rounded-md">
                        <Star className="h-4 w-4 text-amber-500 mr-1" />
                        <span className="text-sm font-medium">4.9</span>
                      </div>
                    </div>
                    
                    <p className="text-gray-600 mb-4 flex items-center">
                      <span className="font-medium mr-2">Propriétaire:</span> {van.owner}
                    </p>
                    
                    <div className="flex justify-between items-center mb-4">
                      <p className="text-blue-600 font-bold text-lg">{van.price}€ <span className="text-sm font-normal text-gray-500">/ jour</span></p>
                      <div className="flex items-center text-gray-600">
                        <Users className="h-4 w-4 mr-1" />
                        <span>{van.sleeps} pers.</span>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center text-gray-600">
                        <MapPin className="h-4 w-4 mr-1" />
                        <span>{van.location}</span>
                      </div>
                      <span className="text-gray-600 text-sm">{van.type}</span>
                    </div>
                    
                    <Button className="w-full mt-2 bg-blue-600 hover:bg-blue-700" asChild>
                      <Link to={`/vans/${van.id}`}>
                        Voir les détails
                      </Link>
                    </Button>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
          
          <div className="mt-12 text-center">
            <Button 
              size="lg" 
              variant="outline" 
              className="gap-2 border-blue-600 text-blue-600 hover:bg-blue-50"
              asChild
            >
              <Link to="/my-dashboard">
                Mettre mon camping-car en location
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Section "Road Trips" */}
      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto">
          <div className="flex justify-between items-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800">
              Road Trips en Algarve
            </h2>
            <Button asChild variant="outline" className="gap-2">
              <Link to="/itineraries">
                Tous les itinéraires
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="overflow-hidden hover:shadow-lg transition-shadow">
              <div 
                className="h-48 bg-cover bg-center"
                style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1499678329028-101435549a4e)' }}
              >
                <div className="bg-blue-600 text-white px-3 py-1 inline-block mt-4 ml-4 rounded-md">
                  Populaire
                </div>
              </div>
              <CardContent className="p-6">
                <h3 className="text-xl font-bold mb-2">Côte d'Algarve - 7 jours</h3>
                <p className="text-gray-600 mb-4">
                  Un parcours complet le long des plus belles plages et falaises de l'Algarve, avec des arrêts dans les villages historiques.
                </p>
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center text-gray-600">
                    <Calendar className="h-4 w-4 mr-1" />
                    <span>7 jours</span>
                  </div>
                  <div className="flex items-center">
                    <Star className="h-4 w-4 text-amber-500 mr-1" />
                    <span className="font-medium">4.8</span>
                    <span className="text-gray-500 text-sm ml-1">(124)</span>
                  </div>
                </div>
                <Button className="w-full mt-2 bg-blue-600 hover:bg-blue-700" asChild>
                  <Link to={`/itineraries/1`}>
                    Voir l'itinéraire
                  </Link>
                </Button>
              </CardContent>
            </Card>
            
            <Card className="overflow-hidden hover:shadow-lg transition-shadow">
              <div 
                className="h-48 bg-cover bg-center"
                style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1506197603052-3cc9c3a201bd)' }}
              >
                <div className="bg-green-600 text-white px-3 py-1 inline-block mt-4 ml-4 rounded-md">
                  Nouveau
                </div>
              </div>
              <CardContent className="p-6">
                <h3 className="text-xl font-bold mb-2">Villages de l'Algarve - 5 jours</h3>
                <p className="text-gray-600 mb-4">
                  Découvrez l'authenticité de l'Algarve à travers ses villages traditionnels, marchés locaux et gastronomie.
                </p>
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center text-gray-600">
                    <Calendar className="h-4 w-4 mr-1" />
                    <span>5 jours</span>
                  </div>
                  <div className="flex items-center">
                    <Star className="h-4 w-4 text-amber-500 mr-1" />
                    <span className="font-medium">4.7</span>
                    <span className="text-gray-500 text-sm ml-1">(89)</span>
                  </div>
                </div>
                <Button className="w-full mt-2 bg-blue-600 hover:bg-blue-700" asChild>
                  <Link to={`/itineraries/2`}>
                    Voir l'itinéraire
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
          
          <div className="mt-12 text-center">
            <Button 
              size="lg" 
              className="gap-2 bg-blue-600 hover:bg-blue-700 text-white"
              asChild
            >
              <Link to="/itineraries">
                Organiser mon road trip
                <MapPin className="h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Section "Avantages" */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="container mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-800 mb-16">
            Pourquoi choisir Nomadly?
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <div className="mx-auto w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mb-6">
                <Truck className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold mb-3">Flotte de qualité</h3>
              <p className="text-gray-600">
                Des véhicules récents, parfaitement entretenus et équipés pour tous vos besoins d'aventure.
              </p>
            </Card>
            
            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <div className="mx-auto w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mb-6">
                <MapPin className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold mb-3">Itinéraires exclusifs</h3>
              <p className="text-gray-600">
                Accédez à des parcours créés par des experts locaux pour vivre une expérience unique en Algarve.
              </p>
            </Card>
            
            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <div className="mx-auto w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mb-6">
                <MessageSquare className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold mb-3">Support 24/7</h3>
              <p className="text-gray-600">
                Notre équipe est disponible en permanence pour vous assister tout au long de votre voyage.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Témoignages clients */}
      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-800 mb-10">
            Ce que disent nos clients
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="p-6">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 rounded-full bg-gray-200 mr-4"></div>
                <div>
                  <h4 className="font-bold">Jean-Pierre M.</h4>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 text-amber-500" />
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-gray-600">
                "Service impeccable! Le camping-car était en parfait état et le parcours suggéré nous a permis de découvrir des coins magnifiques de l'Algarve."
              </p>
            </Card>
            
            <Card className="p-6">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 rounded-full bg-gray-200 mr-4"></div>
                <div>
                  <h4 className="font-bold">Sarah L.</h4>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 text-amber-500" />
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-gray-600">
                "Notre première expérience en camping-car et ce fut un succès total! Nomadly nous a fourni toutes les informations nécessaires et le véhicule était parfait."
              </p>
            </Card>
            
            <Card className="p-6">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 rounded-full bg-gray-200 mr-4"></div>
                <div>
                  <h4 className="font-bold">Miguel C.</h4>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 text-amber-500" />
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-gray-600">
                "La mise en location de mon camping-car a été simple et rentable. L'équipe de Nomadly gère tout de manière professionnelle."
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 px-4 bg-blue-600 text-white">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Prêt à partir à l'aventure?
          </h2>
          <p className="text-xl md:text-2xl mb-10 max-w-2xl mx-auto">
            Réservez dès maintenant votre camping-car et découvrez l'Algarve en toute liberté.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button 
              size="lg" 
              variant="secondary"
              className="bg-white text-blue-600 hover:bg-gray-100 gap-2 px-6"
              asChild
            >
              <Link to="/vans">
                Voir les camping-cars disponibles
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
            
            <Button 
              size="lg" 
              variant="outline"
              className="border-white text-white hover:bg-blue-700 gap-2 px-6"
              asChild
            >
              <Link to="/itineraries">
                Explorer les road trips
                <MapPin className="h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
