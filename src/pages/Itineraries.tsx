import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Itinerary, ItineraryTag } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Map, Clock, Users } from 'lucide-react';
import { useNotifier } from '@/hooks/useNotifier';
import { Skeleton } from '@/components/ui/skeleton';
import { parseItineraries, parseItineraryTags } from '@/utils/dataParser';

const Itineraries = () => {
  const { user } = useAuth();
  const { notifyError } = useNotifier();
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);
  const [filteredItineraries, setFilteredItineraries] = useState<Itinerary[]>([]);
  const [tags, setTags] = useState<ItineraryTag[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [userItineraries, setUserItineraries] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('tous');

  useEffect(() => {
    fetchItineraries();
    fetchTags();
    if (user) {
      fetchUserItineraries();
    }
  }, [user]);

  useEffect(() => {
    applyFilters();
  }, [itineraries, searchTerm, selectedTags, activeTab]);

  const fetchItineraries = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('itineraries')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      if (data) {
        // Utilisation de notre fonction de parsing pour garantir le typage correct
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

  const fetchTags = async () => {
    try {
      const { data, error } = await supabase
        .from('itinerary_tags')
        .select('*')
        .order('name');
      
      if (error) throw error;
      
      // Use parseItineraryTags to ensure type safety
      setTags(parseItineraryTags(data || []));
    } catch (error: any) {
      console.error('Erreur lors du chargement des tags:', error.message);
    }
  };

  const fetchUserItineraries = async () => {
    try {
      const { data, error } = await supabase
        .from('user_itineraries')
        .select('itinerary_id')
        .eq('user_id', user?.id);
      
      if (error) throw error;
      
      setUserItineraries((data || []).map(item => item.itinerary_id));
    } catch (error: any) {
      console.error('Erreur lors du chargement des itinéraires de l\'utilisateur:', error.message);
    }
  };

  const applyFilters = () => {
    let filtered = [...itineraries];

    // Filtre par recherche
    if (searchTerm) {
      filtered = filtered.filter(
        itinerary => 
          itinerary.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          itinerary.short_description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filtre par tags
    if (selectedTags.length > 0) {
      // Note: ici on devrait idéalement filtrer par les tags, mais on n'a pas encore les relations
      // Pour une implémentation complète, il faudrait faire une requête join avec itinerary_tag_relations
    }

    // Filtre par onglet
    if (activeTab === 'mes-itineraires' && user) {
      filtered = filtered.filter(itinerary => userItineraries.includes(itinerary.id));
    }

    setFilteredItineraries(filtered);
  };

  const toggleTag = (tagName: string) => {
    setSelectedTags(prev => 
      prev.includes(tagName) 
        ? prev.filter(t => t !== tagName) 
        : [...prev, tagName]
    );
  };

  return (
    <div className="container mx-auto p-4 py-8 bg-nomadly-light-beige">
      <h1 className="text-3xl font-bold mb-6 text-nomadly-soft-gray">Découvrir des itinéraires</h1>
      
      <div className="mb-8 grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-3">
          <Input 
            placeholder="Rechercher un itinéraire..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full"
          />
        </div>
        <div>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="w-full">
              <TabsTrigger value="tous" className="flex-1">Tous</TabsTrigger>
              {user && (
                <TabsTrigger value="mes-itineraires" className="flex-1">Mes itinéraires</TabsTrigger>
              )}
            </TabsList>
          </Tabs>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {tags.map(tag => (
          <Badge 
            key={tag.id}
            variant={selectedTags.includes(tag.name) ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => toggleTag(tag.name)}
          >
            {tag.name}
          </Badge>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <Card key={item} className="overflow-hidden bg-nomadly-off-white">
              <Skeleton className="h-48 w-full" />
              <CardHeader>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-5/6" />
              </CardContent>
              <CardFooter>
                <Skeleton className="h-9 w-full" />
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : filteredItineraries.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItineraries.map((itinerary) => (
            <Card key={itinerary.id} className="overflow-hidden bg-nomadly-off-white">
              {itinerary.thumbnail_url ? (
                <img 
                  src={itinerary.thumbnail_url} 
                  alt={itinerary.title} 
                  className="h-48 w-full object-cover"
                />
              ) : (
                <div className="h-48 w-full bg-nomadly-warm-beige flex items-center justify-center">
                  <Map className="h-16 w-16 text-nomadly-green/30" />
                </div>
              )}
              
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg font-semibold text-nomadly-soft-gray">
                    {itinerary.title}
                  </CardTitle>
                  <Badge variant={itinerary.status === 'free' ? "secondary" : "default"}>
                    {itinerary.status === 'free' ? 'Gratuit' : 'Premium'}
                  </Badge>
                </div>
                <CardDescription className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />{itinerary.duration} jours
                  <Users className="h-4 w-4 ml-2" />{itinerary.type}
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <p className="text-nomadly-soft-gray/80 line-clamp-3">
                  {itinerary.short_description}
                </p>
              </CardContent>
              
              <CardFooter>
                <Button asChild className="w-full">
                  <Link to={`/itineraries/${itinerary.id}`}>
                    Découvrir l'itinéraire
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <h3 className="text-xl font-semibold mb-2 text-nomadly-soft-gray">
            Aucun itinéraire trouvé
          </h3>
          <p className="text-nomadly-soft-gray/80">
            Essayez de modifier vos critères de recherche
          </p>
        </div>
      )}
    </div>
  );
};

export default Itineraries;
