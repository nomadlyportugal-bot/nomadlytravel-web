
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, ArrowRight } from 'lucide-react';

interface ItineraryPreviewProps {
  itinerary: {
    id: string;
    title: string;
    image: string;
    duration: string;
    description: string;
    highlights: string[];
  };
}

const ItineraryPreview = ({ itinerary }: ItineraryPreviewProps) => {
  return (
    <Card className="overflow-hidden border-nomadly-warm-beige bg-nomadly-off-white hover:shadow-md transition-shadow duration-300 h-full flex flex-col">
      <div className="relative h-48">
        <img 
          src={itinerary.image} 
          alt={itinerary.title} 
          className="w-full h-full object-cover"
        />
        <div className="absolute top-3 right-3">
          <Badge className="bg-nomadly-green text-nomadly-off-white">
            <Calendar className="h-3 w-3 mr-1" />
            {itinerary.duration}
          </Badge>
        </div>
      </div>
      
      <CardContent className="p-5 flex-grow flex flex-col">
        <h3 className="text-xl font-medium text-nomadly-soft-gray mb-2">{itinerary.title}</h3>
        <p className="text-nomadly-soft-gray/80 mb-4 flex-grow">{itinerary.description}</p>
        
        <div className="mb-4">
          <h4 className="text-sm font-medium text-nomadly-soft-gray mb-2">Points forts :</h4>
          <ul className="space-y-1">
            {itinerary.highlights.map((highlight, index) => (
              <li key={index} className="text-nomadly-soft-gray/80 text-sm flex items-start">
                <div className="text-nomadly-green mr-2 mt-0.5">•</div>
                {highlight}
              </li>
            ))}
          </ul>
        </div>
        
        <Button className="w-full gap-2 mt-auto" asChild>
          <Link to={`/itineraries/${itinerary.id}`}>
            Débloquez l'itinéraire complet
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
};

export default ItineraryPreview;
