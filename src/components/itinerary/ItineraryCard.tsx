
import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Itinerary, ItineraryTag } from '@/types';
import { Calendar, Map, Clock, Users, Star } from 'lucide-react';

interface ItineraryCardProps {
  itinerary: Itinerary;
  tags?: ItineraryTag[];
  compact?: boolean;
}

const ItineraryCard: React.FC<ItineraryCardProps> = ({ 
  itinerary, 
  tags = [],
  compact = false 
}) => {
  return (
    <Card className={`overflow-hidden border-nomadly-warm-beige bg-nomadly-off-white hover:shadow-md transition-shadow duration-300 h-full flex flex-col ${compact ? 'max-w-sm' : ''}`}>
      <div className={`relative ${compact ? 'h-36' : 'h-48'}`}>
        {itinerary.thumbnail_url ? (
          <img 
            src={itinerary.thumbnail_url} 
            alt={itinerary.title} 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="h-full w-full bg-nomadly-warm-beige flex items-center justify-center">
            <Map className="h-16 w-16 text-nomadly-green/30" />
          </div>
        )}
        <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
          <Badge variant={itinerary.status === 'free' ? "secondary" : "default"}>
            {itinerary.status === 'free' ? 'Gratuit' : 'Premium'}
          </Badge>
        </div>
      </div>
      
      <CardHeader className="p-4 pb-2">
        <CardTitle className="text-lg font-semibold text-nomadly-soft-gray line-clamp-1">
          {itinerary.title}
        </CardTitle>
        <CardDescription className="flex items-center gap-2 flex-wrap">
          <span className="flex items-center">
            <Clock className="h-4 w-4 mr-1" /> {itinerary.duration} jours
          </span>
          <span className="flex items-center">
            <Users className="h-4 w-4 mr-1" /> {itinerary.type}
          </span>
          {!compact && (
            <span className="flex items-center">
              <Star className="h-4 w-4 mr-1" /> {itinerary.difficulty}
            </span>
          )}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="p-4 pt-0 pb-2 flex-grow">
        <p className={`text-nomadly-soft-gray/80 ${compact ? 'line-clamp-2' : 'line-clamp-3'}`}>
          {itinerary.short_description}
        </p>
        
        {!compact && tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {tags.slice(0, 3).map(tag => (
              <Badge key={tag.id} variant="outline" className="text-xs">
                {tag.name}
              </Badge>
            ))}
            {tags.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{tags.length - 3}
              </Badge>
            )}
          </div>
        )}
      </CardContent>
      
      <CardFooter className="p-4 pt-2">
        <Button asChild className="w-full" size={compact ? "sm" : "default"}>
          <Link to={`/itineraries/${itinerary.id}`}>
            {compact ? 'Voir' : 'Découvrir l\'itinéraire'}
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
};

export default ItineraryCard;
