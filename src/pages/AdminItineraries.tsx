import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Itinerary } from '@/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Search, MapPin, Clock, Calendar, User } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { parseItineraries } from '@/utils/dataParser';
import { useNotifier } from '@/hooks/useNotifier';

const AdminItineraries = () => {
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, profile } = useAuth();
  const { notifyError } = useNotifier();

  useEffect(() => {
    if (profile?.is_admin) {
      fetchItineraries();
    }
  }, [profile]);

  const fetchItineraries = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('itineraries')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      // Utilisation de notre fonction de parsing pour garantir le typage correct
      if (data) {
        const parsedItineraries = parseItineraries(data);
        setItineraries(parsedItineraries);
      }
    } catch (error: any) {
      console.error('Erreur lors du chargement des itinéraires:', error.message);
      notifyError("Impossible de charger les itinéraires");
    } finally {
      setLoading(false);
    }
  };

  const filteredItineraries = itineraries.filter(itinerary => 
    itinerary.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    itinerary.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (itinerary.short_description && itinerary.short_description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="container mx-auto p-4 py-8">
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0">
          <div className="space-y-1.5">
            <CardTitle className="text-2xl font-bold">Administration des Itinéraires</CardTitle>
          </div>
          <div className="flex-1 sm:ml-auto flex flex-col sm:flex-row gap-2 sm:items-center">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button asChild className="bg-nomadly-green hover:bg-nomadly-green/90">
              <Link to="/admin/itineraries/new">
                <Plus className="h-4 w-4 mr-2" />
                Nouvel itinéraire
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-nomadly-green"></div>
            </div>
          ) : filteredItineraries.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredItineraries.map(itinerary => (
                <Card 
                  key={itinerary.id} 
                  className="overflow-hidden hover:shadow-md transition-shadow duration-300"
                >
                  <div className="aspect-video relative overflow-hidden bg-slate-100">
                    {itinerary.thumbnail_url ? (
                      <img 
                        src={itinerary.thumbnail_url} 
                        alt={itinerary.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-200">
                        <MapPin className="h-12 w-12 text-slate-400" />
                      </div>
                    )}
                    <div className="absolute top-2 right-2 flex gap-1">
                      {itinerary.is_premium && (
                        <Badge className="bg-amber-500">Premium</Badge>
                      )}
                      {itinerary.status === 'premium' ? (
                        <Badge className="bg-amber-500">Premium</Badge>
                      ) : (
                        <Badge className="bg-emerald-500">Gratuit</Badge>
                      )}
                    </div>
                  </div>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">{itinerary.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="pb-2">
                    <p className="text-muted-foreground line-clamp-2 text-sm">
                      {itinerary.short_description}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <div className="flex items-center">
                        <Clock className="h-3 w-3 mr-1" />
                        <span>{itinerary.duration} jours</span>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="h-3 w-3 mr-1" />
                        <span>{formatDistanceToNow(new Date(itinerary.created_at), { addSuffix: true, locale: fr })}</span>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="pt-2">
                    <Button asChild variant="outline" className="w-full">
                      <Link to={`/admin/itineraries/${itinerary.id}`}>
                        <Edit className="h-4 w-4 mr-2" />
                        Modifier
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">Aucun itinéraire trouvé</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery 
                  ? `Aucun résultat pour "${searchQuery}"` 
                  : "Créez votre premier itinéraire pour commencer"}
              </p>
              {!searchQuery && (
                <Button asChild className="bg-nomadly-green hover:bg-nomadly-green/90">
                  <Link to="/admin/itineraries/new">
                    <Plus className="h-4 w-4 mr-2" />
                    Créer un itinéraire
                  </Link>
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminItineraries;
