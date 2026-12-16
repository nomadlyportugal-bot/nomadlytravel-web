
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MapPin, Users, ArrowRight, Star } from 'lucide-react';

// Données fictives pour la démonstration
const vansByType = {
  all: [
    {
      id: '1',
      title: 'Mercedes Sprinter Aménagé',
      location: 'Paris, France',
      price: 120,
      sleeps: 4,
      rating: 4.8,
      reviews: 24,
      image: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=300&ixid=MnwxfDB8MXxyYW5kb218MHx8dmFufHx8fHx8MTY4NDY5Nzc4NA&ixlib=rb-4.0.3&q=80&utm_campaign=api-credit&utm_medium=referral&utm_source=unsplash_source&w=500',
    },
    {
      id: '2',
      title: 'Volkswagen California T6',
      location: 'Lyon, France',
      price: 90,
      sleeps: 2,
      rating: 4.9,
      reviews: 36,
      image: 'https://images.unsplash.com/photo-1482938289607-e9573fc25ebb?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=300&ixid=MnwxfDB8MXxyYW5kb218MHx8dmFufHx8fHx8MTY4NDY5Nzc4NA&ixlib=rb-4.0.3&q=80&utm_campaign=api-credit&utm_medium=referral&utm_source=unsplash_source&w=500',
    },
    {
      id: '3',
      title: 'Fiat Ducato Panorama',
      location: 'Bordeaux, France',
      price: 110,
      sleeps: 3,
      rating: 4.7,
      reviews: 18,
      image: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=300&ixid=MnwxfDB8MXxyYW5kb218MHx8dmFufHx8fHx8MTY4NDY5Nzc4NA&ixlib=rb-4.0.3&q=80&utm_campaign=api-credit&utm_medium=referral&utm_source=unsplash_source&w=500',
    }
  ],
  compact: [
    {
      id: '2',
      title: 'Volkswagen California T6',
      location: 'Lyon, France',
      price: 90,
      sleeps: 2,
      rating: 4.9,
      reviews: 36,
      image: 'https://images.unsplash.com/photo-1482938289607-e9573fc25ebb?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=300&ixid=MnwxfDB8MXxyYW5kb218MHx8dmFufHx8fHx8MTY4NDY5Nzc4NA&ixlib=rb-4.0.3&q=80&utm_campaign=api-credit&utm_medium=referral&utm_source=unsplash_source&w=500',
    }
  ],
  family: [
    {
      id: '1',
      title: 'Mercedes Sprinter Aménagé',
      location: 'Paris, France',
      price: 120,
      sleeps: 4,
      rating: 4.8,
      reviews: 24,
      image: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=300&ixid=MnwxfDB8MXxyYW5kb218MHx8dmFufHx8fHx8MTY4NDY5Nzc4NA&ixlib=rb-4.0.3&q=80&utm_campaign=api-credit&utm_medium=referral&utm_source=unsplash_source&w=500',
    }
  ],
  luxury: [
    {
      id: '3',
      title: 'Fiat Ducato Panorama',
      location: 'Bordeaux, France',
      price: 110,
      sleeps: 3,
      rating: 4.7,
      reviews: 18,
      image: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=300&ixid=MnwxfDB8MXxyYW5kb218MHx8dmFufHx8fHx8MTY4NDY5Nzc4NA&ixlib=rb-4.0.3&q=80&utm_campaign=api-credit&utm_medium=referral&utm_source=unsplash_source&w=500',
    }
  ]
};

const VanShowcase: React.FC = () => {
  const [activeTab, setActiveTab] = useState('all');
  
  // Fonction pour générer des étoiles de notation
  const renderRatingStars = (rating: number) => {
    return (
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star 
            key={star} 
            className={`h-3.5 w-3.5 ${star <= Math.floor(rating) ? 'text-campanda-secondary fill-current' : 'text-campanda-gray-medium'}`} 
          />
        ))}
      </div>
    );
  };
  
  return (
    <Tabs defaultValue="all" className="w-full" onValueChange={setActiveTab}>
      <div className="flex justify-center mb-6">
        <TabsList className="bg-campanda-gray h-12 rounded-full">
          <TabsTrigger value="all" className="rounded-full px-6">Tous les véhicules</TabsTrigger>
          <TabsTrigger value="compact" className="rounded-full px-6">Vans</TabsTrigger>
          <TabsTrigger value="family" className="rounded-full px-6">Familiaux</TabsTrigger>
          <TabsTrigger value="luxury" className="rounded-full px-6">Premium</TabsTrigger>
        </TabsList>
      </div>
      
      {Object.keys(vansByType).map((type) => (
        <TabsContent key={type} value={type} className="mt-0">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vansByType[type as keyof typeof vansByType].map((van) => (
              <Card key={van.id} className="overflow-hidden border-transparent bg-white shadow-sm hover:shadow-md transition-shadow duration-300 h-full flex flex-col">
                <div className="relative h-60 overflow-hidden">
                  <img 
                    src={van.image} 
                    alt={van.title} 
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                  />
                  <div className="absolute top-3 right-3">
                    <Badge className="bg-white text-campanda-primary font-bold px-3 py-1.5">
                      {van.price}€ / jour
                    </Badge>
                  </div>
                </div>
                
                <CardContent className="p-5 flex-grow flex flex-col">
                  <h3 className="text-lg font-bold text-campanda-text mb-2">{van.title}</h3>
                  
                  <div className="space-y-3 mb-4 flex-grow">
                    <div className="flex items-center text-campanda-text-light text-sm">
                      <MapPin className="h-4 w-4 mr-1 text-campanda-primary" />
                      {van.location}
                    </div>
                    <div className="flex items-center text-campanda-text-light text-sm">
                      <Users className="h-4 w-4 mr-1 text-campanda-primary" />
                      {van.sleeps} personnes
                    </div>
                    <div className="flex items-center justify-between">
                      {renderRatingStars(van.rating)}
                      <span className="text-sm text-campanda-text-light">
                        {van.rating} ({van.reviews} avis)
                      </span>
                    </div>
                  </div>
                  
                  <Button className="w-full mt-auto" variant="default" asChild>
                    <Link to={`/vans/${van.id}`}>
                      Voir ce véhicule
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
};

export default VanShowcase;
