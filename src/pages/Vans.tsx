
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Van, VanFilter } from '@/types';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MapPin, BedDouble, Search, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from '@/components/ui/skeleton';

const VAN_TYPES = ["Compact", "Fourgon", "Intégral", "Capucine", "Profilé", "Van aménagé"];

const Vans: React.FC = () => {
  const [vans, setVans] = useState<Van[]>([]);
  const [loading, setLoading] = useState(true);
  const [vanImages, setVanImages] = useState<Record<string, string>>({});
  const { toast } = useToast();
  
  // États pour les filtres
  const [filters, setFilters] = useState<VanFilter>({});
  const [location, setLocation] = useState<string>('');
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [vanType, setVanType] = useState<string>('');
  const [sleeps, setSleeps] = useState<string>('');
  
  useEffect(() => {
    fetchVans();
  }, []);
  
  const fetchVans = async () => {
    setLoading(true);
    try {
      let query = supabase.from('vans').select('*');
      
      // Appliquer les filtres si présents
      if (filters.location) {
        query = query.ilike('location', `%${filters.location}%`);
      }
      
      if (filters.type) {
        query = query.eq('type', filters.type);
      }
      
      if (filters.sleeps) {
        query = query.gte('sleeps', filters.sleeps);
      }
      
      // Exécuter la requête
      const { data, error } = await query;
      
      if (error) throw error;
      
      setVans(data || []);
      
      // Récupérer les images principales pour chaque van
      if (data && data.length > 0) {
        const vanIds = data.map(van => van.id);
        await fetchVanImages(vanIds);
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des vans:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de charger les vans. Veuillez réessayer.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };
  
  const fetchVanImages = async (vanIds: string[]) => {
    try {
      const { data, error } = await supabase
        .from('van_images')
        .select('*')
        .in('van_id', vanIds)
        .order('is_primary', { ascending: false });
      
      if (error) throw error;
      
      // Créer un objet avec vanId -> première image URL (préférer l'image principale)
      const imageMap: Record<string, string> = {};
      
      if (data) {
        for (const vanId of vanIds) {
          const vanImages = data.filter(img => img.van_id === vanId);
          if (vanImages.length > 0) {
            // Trouver d'abord une image primaire si elle existe
            const primaryImage = vanImages.find(img => img.is_primary);
            imageMap[vanId] = primaryImage ? primaryImage.url : vanImages[0].url;
          }
        }
      }
      
      setVanImages(imageMap);
    } catch (error) {
      console.error('Erreur lors de la récupération des images:', error);
    }
  };
  
  const handleSearch = () => {
    const newFilters: VanFilter = {};
    
    if (location) newFilters.location = location;
    if (startDate) newFilters.startDate = startDate;
    if (endDate) newFilters.endDate = endDate;
    if (vanType) newFilters.type = vanType;
    if (sleeps) newFilters.sleeps = parseInt(sleeps);
    
    setFilters(newFilters);
    fetchVans();
  };

  // Rendu des skeltons pour l'état de chargement
  if (loading) {
    return (
      <div className="container mx-auto p-4 py-8">
        <h1 className="text-3xl font-bold mb-8 text-nomadly-text">Découvrez nos vans</h1>
        
        {/* Filtres skeleton */}
        <div className="bg-nomadly-light-beige p-6 rounded-lg shadow-sm mb-8">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
        
        {/* Vans skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="h-48 w-full" />
              <CardHeader>
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-3/4" />
              </CardContent>
              <CardFooter>
                <Skeleton className="h-10 w-full" />
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto p-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-nomadly-text">Découvrez nos vans</h1>
      
      {/* Filtres */}
      <div className="bg-nomadly-light-beige p-6 rounded-lg shadow-sm mb-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {/* Localisation */}
          <div className="relative">
            <MapPin className="absolute left-3 top-3 h-4 w-4 text-nomadly-text-light opacity-70" />
            <Input
              placeholder="Où allez-vous ?"
              className="pl-10"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          
          {/* Date de début */}
          <div>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-start text-left font-normal"
                >
                  <Calendar className="mr-2 h-4 w-4" />
                  {startDate ? (
                    format(startDate, "dd MMM yyyy", { locale: fr })
                  ) : (
                    <span className="text-muted-foreground">Date de début</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <CalendarComponent
                  mode="single"
                  selected={startDate}
                  onSelect={setStartDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          
          {/* Date de fin */}
          <div>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-start text-left font-normal"
                >
                  <Calendar className="mr-2 h-4 w-4" />
                  {endDate ? (
                    format(endDate, "dd MMM yyyy", { locale: fr })
                  ) : (
                    <span className="text-muted-foreground">Date de fin</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <CalendarComponent
                  mode="single"
                  selected={endDate}
                  onSelect={setEndDate}
                  initialFocus
                  disabled={(date) => startDate ? date < startDate : false}
                />
              </PopoverContent>
            </Popover>
          </div>
          
          {/* Type de van */}
          <Select value={vanType} onValueChange={setVanType}>
            <SelectTrigger>
              <SelectValue placeholder="Type de van" />
            </SelectTrigger>
            <SelectContent>
              {VAN_TYPES.map((type) => (
                <SelectItem key={type} value={type}>{type}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {/* Nombre de couchages */}
          <div className="flex items-center space-x-2">
            <div className="relative flex-grow">
              <BedDouble className="absolute left-3 top-3 h-4 w-4 text-nomadly-text-light opacity-70" />
              <Select value={sleeps} onValueChange={setSleeps}>
                <SelectTrigger className="pl-10">
                  <SelectValue placeholder="Couchages" />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5, 6].map((num) => (
                    <SelectItem key={num} value={String(num)}>{num}+ couchages</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {/* Bouton de recherche */}
            <Button onClick={handleSearch}>
              <Search className="h-4 w-4 mr-2" />
              Rechercher
            </Button>
          </div>
        </div>
      </div>
      
      {/* Liste des vans */}
      {vans.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-xl text-nomadly-text-light">Aucun van ne correspond à votre recherche</p>
          <Button
            variant="outline"
            onClick={() => {
              setLocation('');
              setStartDate(undefined);
              setEndDate(undefined);
              setVanType('');
              setSleeps('');
              setFilters({});
              fetchVans();
            }}
            className="mt-4"
          >
            Réinitialiser les filtres
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vans.map((van) => (
            <Card key={van.id} className="overflow-hidden hover:shadow-md transition-shadow">
              <div 
                className="h-48 bg-cover bg-center"
                style={{ backgroundImage: vanImages[van.id] ? `url(${vanImages[van.id]})` : 'url(/placeholder.svg)' }}
              ></div>
              <CardHeader>
                <CardTitle className="text-xl">{van.title}</CardTitle>
                <p className="text-nomadly-text-light flex items-center">
                  <MapPin className="h-4 w-4 mr-1" />
                  {van.location}
                </p>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <p className="text-lg font-semibold">{van.price_per_day}€ <span className="text-sm font-normal">/ jour</span></p>
                  <p className="text-nomadly-text-light flex items-center">
                    <BedDouble className="h-4 w-4 mr-1" />
                    {van.sleeps} couchages
                  </p>
                </div>
              </CardContent>
              <CardFooter>
                <Button asChild className="w-full">
                  <Link to={`/vans/${van.id}`}>Voir les détails</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Vans;
