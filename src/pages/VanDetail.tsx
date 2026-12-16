import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BedDoubleIcon, CalendarIcon, UserIcon, MapPinIcon, CheckIcon, WifiIcon } from 'lucide-react';
import { format, differenceInDays, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { VanWithDetails, VanAmenity, VanAvailability, VanImage, DateRange } from '@/types';

const VanDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [van, setVan] = useState<VanWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingDates, setBookingDates] = useState<DateRange>({
    from: undefined,
    to: undefined
  });
  const [totalPrice, setTotalPrice] = useState<number>(0);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  useEffect(() => {
    if (!id) return;
    fetchVan(id);
  }, [id]);
  
  useEffect(() => {
    if (van && bookingDates.from && bookingDates.to) {
      const days = differenceInDays(bookingDates.to, bookingDates.from) + 1;
      setTotalPrice(days * van.price_per_day);
    } else {
      setTotalPrice(0);
    }
  }, [bookingDates, van]);
  
  const fetchVan = async (vanId: string) => {
    setLoading(true);
    try {
      // Récupérer les détails du van
      const { data: vanData, error: vanError } = await supabase
        .from('vans')
        .select('*')
        .eq('id', vanId)
        .single();
      
      if (vanError) throw vanError;
      
      // Récupérer les images
      const { data: imagesData, error: imagesError } = await supabase
        .from('van_images')
        .select('*')
        .eq('van_id', vanId)
        .order('is_primary', { ascending: false });
      
      if (imagesError) throw imagesError;
      
      // Récupérer les équipements
      const { data: amenitiesData, error: amenitiesError } = await supabase
        .from('van_amenities')
        .select('*')
        .eq('van_id', vanId);
      
      if (amenitiesError) throw amenitiesError;
      
      // Récupérer les disponibilités
      const { data: availabilityData, error: availabilityError } = await supabase
        .from('van_availability')
        .select('*')
        .eq('van_id', vanId);
      
      if (availabilityError) throw availabilityError;
      
      // Combiner toutes les données
      setVan({
        ...vanData,
        images: imagesData || [],
        amenities: amenitiesData || [],
        availability: availabilityData || []
      });
    } catch (error) {
      console.error('Erreur lors du chargement du van:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de charger les détails du van',
        variant: 'destructive'
      });
      navigate('/vans');
    } finally {
      setLoading(false);
    }
  };
  
  const handleBooking = async () => {
    if (!user) {
      toast({
        title: 'Connexion requise',
        description: 'Veuillez vous connecter pour réserver ce van',
        variant: 'destructive'
      });
      navigate('/login');
      return;
    }
    
    if (!bookingDates.from || !bookingDates.to || !van) {
      toast({
        title: 'Dates invalides',
        description: 'Veuillez sélectionner des dates de début et de fin valides',
        variant: 'destructive'
      });
      return;
    }
    
    // Vérifier si les dates sont disponibles
    // Cette logique sera complétée plus tard avec l'intégration de Stripe
    toast({
      title: 'Réservation initiée',
      description: 'Redirection vers le paiement...',
    });
    
    // TODO: Intégrer Stripe et finaliser la réservation
  };
  
  // Déterminer les dates indisponibles
  const getDisabledDates = (availabilities: VanAvailability[]) => {
    // Logique simplifiée: tout est disponible à moins d'être marqué comme non disponible
    const bookedDates = new Set<string>();
    availabilities.forEach(availability => {
      if (!availability.is_available) {
        let current = parseISO(availability.start_date);
        const end = parseISO(availability.end_date);
        while (current <= end) {
          bookedDates.add(current.toISOString().split('T')[0]);
          current.setDate(current.getDate() + 1);
        }
      }
    });
    
    return (date: Date) => {
      return bookedDates.has(date.toISOString().split('T')[0]);
    };
  };
  
  // Rendu conditionnel pour le squelette de chargement
  if (loading) {
    return (
      <div className="container mx-auto p-4 py-8">
        <Skeleton className="h-8 w-1/2 mb-4" />
        <Skeleton className="h-6 w-1/3 mb-8" />
        
        {/* Image skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <div className="col-span-3">
            <Skeleton className="h-96 w-full rounded-lg" />
          </div>
          <div className="col-span-2">
            <Skeleton className="h-96 w-full rounded-lg" />
          </div>
        </div>
        
        {/* Details skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="col-span-2">
            <Skeleton className="h-64 w-full mb-6 rounded-lg" />
            <Skeleton className="h-64 w-full rounded-lg" />
          </div>
          <div>
            <Skeleton className="h-[400px] w-full rounded-lg" />
          </div>
        </div>
      </div>
    );
  }
  
  if (!van) {
    return <div className="container mx-auto p-4 py-8">Van non trouvé</div>;
  }
  
  return (
    <div className="container mx-auto p-4 py-8">
      <h1 className="text-3xl font-bold mb-2 text-nomadly-soft-gray">{van.title}</h1>
      <p className="text-nomadly-soft-gray flex items-center mb-6">
        <MapPinIcon className="h-5 w-5 mr-2" />
        {van.location}
      </p>
      
      {/* Carrousel d'images */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className="col-span-3">
          {van.images.length > 0 ? (
            <Carousel className="w-full">
              <CarouselContent>
                {van.images.map((image) => (
                  <CarouselItem key={image.id}>
                    <div className="h-96 bg-cover bg-center rounded-lg" style={{ backgroundImage: `url(${image.url})` }}></div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="left-4" />
              <CarouselNext className="right-4" />
            </Carousel>
          ) : (
            <div className="h-96 bg-nomadly-light-beige flex items-center justify-center rounded-lg">
              <p>Aucune image disponible</p>
            </div>
          )}
        </div>
        
        {/* Informations rapides */}
        <div className="col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl font-bold">
                {van.price_per_day}€ <span className="text-base font-normal">/ jour</span>
              </CardTitle>
              <CardDescription>{van.type}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <BedDoubleIcon className="h-5 w-5 mr-2 text-nomadly-green" />
                  <span>{van.sleeps} couchages</span>
                </div>
              </div>
              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">Équipements principaux</h4>
                <div className="grid grid-cols-2 gap-2">
                  {van.amenities.slice(0, 4).map((amenity) => (
                    <div key={amenity.id} className="flex items-center">
                      <CheckIcon className="h-4 w-4 mr-2 text-nomadly-green" />
                      <span className="text-sm">{amenity.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Détails et réservation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-2">
          <Tabs defaultValue="description">
            <TabsList className="mb-6">
              <TabsTrigger value="description">Description</TabsTrigger>
              <TabsTrigger value="amenities">Équipements</TabsTrigger>
              <TabsTrigger value="availability">Disponibilités</TabsTrigger>
            </TabsList>
            
            <TabsContent value="description">
              <Card>
                <CardHeader>
                  <CardTitle>À propos de ce van</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="whitespace-pre-wrap">{van.description}</p>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="amenities">
              <Card>
                <CardHeader>
                  <CardTitle>Équipements</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {van.amenities.map((amenity) => (
                      <div key={amenity.id} className="flex items-start">
                        <CheckIcon className="h-5 w-5 mr-3 text-nomadly-green shrink-0" />
                        <div>
                          <h4 className="font-medium">{amenity.name}</h4>
                          {amenity.description && (
                            <p className="text-sm text-nomadly-soft-gray">{amenity.description}</p>
                          )}
                        </div>
                      </div>
                    ))}
                    
                    {van.amenities.length === 0 && (
                      <p>Aucun équipement spécifié pour ce van.</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="availability">
              <Card>
                <CardHeader>
                  <CardTitle>Disponibilités</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="mb-4">
                    Le calendrier montre les dates disponibles pour ce van. Les dates grisées sont déjà réservées.
                  </p>
                  <Calendar
                    mode="single"
                    disabled={getDisabledDates(van.availability)}
                    className="rounded-md border"
                  />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
        
        {/* Formulaire de réservation */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Réserver ce van</CardTitle>
              <CardDescription>
                Vérifiez les dates et complétez votre réservation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Date de début</p>
                  <p>{bookingDates.from ? format(bookingDates.from, 'dd MMMM yyyy', { locale: fr }) : 'Non sélectionnée'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Date de fin</p>
                  <p>{bookingDates.to ? format(bookingDates.to, 'dd MMMM yyyy', { locale: fr }) : 'Non sélectionnée'}</p>
                </div>
              </div>
              
              <Calendar
                mode="range"
                selected={bookingDates}
                onSelect={(range) => setBookingDates(range as DateRange)}
                disabled={getDisabledDates(van.availability)}
                className="rounded-md border pointer-events-auto"
              />
              
              {bookingDates.from && bookingDates.to && (
                <div className="border-t pt-4">
                  <div className="flex justify-between mb-2">
                    <span>
                      {van.price_per_day}€ x {differenceInDays(bookingDates.to, bookingDates.from) + 1} jours
                    </span>
                    <span>{totalPrice}€</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>{totalPrice}€</span>
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button 
                onClick={handleBooking} 
                disabled={!bookingDates.from || !bookingDates.to}
                className="w-full"
              >
                Réserver maintenant
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default VanDetail;
