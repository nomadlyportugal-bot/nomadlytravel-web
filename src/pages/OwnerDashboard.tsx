import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { CalendarIcon, CheckCircleIcon, ClockIcon, AlertTriangleIcon, MapPinIcon, UsersIcon, EyeIcon, EditIcon, PlusCircleIcon } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Van, Booking } from '@/types';

interface BookingWithDetails extends Omit<Booking, 'status'> {
  status: string;
  van: {
    title: string;
    location: string;
    image_url?: string;
  };
}

const OwnerDashboard = () => {
  const { user, profile, isOwner } = useAuth();
  const [vans, setVans] = useState<Van[]>([]);
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [vanImages, setVanImages] = useState<Record<string, string>>({});
  const { toast } = useToast();
  
  useEffect(() => {
    if (user) {
      fetchUserData();
    }
  }, [user]);
  
  const fetchUserData = async () => {
    setLoading(true);
    try {
      // Récupérer les vans de l'utilisateur (si propriétaire)
      if (isOwner) {
        const { data: vanData, error: vanError } = await supabase
          .from('vans')
          .select('*')
          .eq('owner_id', user?.id);
        
        if (vanError) throw vanError;
        
        setVans(vanData || []);
        
        // Récupérer les images principales
        if (vanData && vanData.length > 0) {
          await fetchVanImages(vanData.map(van => van.id));
        }
        
        // Récupérer les réservations pour ces vans
        if (vanData && vanData.length > 0) {
          const vanIds = vanData.map(van => van.id);
          const { data: bookingData, error: bookingError } = await supabase
            .from('bookings')
            .select(`
              *,
              van:van_id (
                title,
                location
              )
            `)
            .in('van_id', vanIds)
            .order('start_date', { ascending: false });
          
          if (bookingError) throw bookingError;
          
          setBookings(bookingData as BookingWithDetails[] || []);
        }
      } else {
        // Récupérer les réservations de l'utilisateur (tous les utilisateurs)
        const { data: bookingData, error: bookingError } = await supabase
          .from('bookings')
          .select(`
            *,
            van:van_id (
              title,
              location
            )
          `)
          .eq('user_id', user?.id)
          .order('start_date', { ascending: false });
        
        if (bookingError) throw bookingError;
        
        setBookings(bookingData as BookingWithDetails[] || []);
        
        // Récupérer les images des vans réservés
        if (bookingData && bookingData.length > 0) {
          const vanIds = [...new Set(bookingData.map(booking => booking.van_id))];
          await fetchVanImages(vanIds);
        }
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des données:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de charger vos données',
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
      
      // Créer un objet avec vanId -> URL de la première image (préférer l'image principale)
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
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">En attente</Badge>;
      case 'confirmed':
        return <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300">Confirmée</Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="bg-red-100 text-red-800 border-red-300">Annulée</Badge>;
      case 'completed':
        return <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-300">Terminée</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };
  
  // Afficher le squelette de chargement
  if (loading) {
    return (
      <div className="container mx-auto p-4 py-8">
        <h1 className="text-3xl font-bold mb-6 text-nomadly-soft-gray">Tableau de bord</h1>
        
        <Tabs defaultValue="bookings" className="w-full">
          <TabsList className="mb-8">
            <TabsTrigger value="bookings">Mes réservations</TabsTrigger>
            {isOwner && <TabsTrigger value="vans">Mes vans</TabsTrigger>}
          </TabsList>
          
          <TabsContent value="bookings">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i} className="overflow-hidden">
                  <div className="h-40">
                    <Skeleton className="h-full w-full" />
                  </div>
                  <CardHeader>
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-4 w-full mb-3" />
                    <Skeleton className="h-4 w-3/4 mb-3" />
                    <Skeleton className="h-4 w-1/2" />
                  </CardContent>
                  <CardFooter>
                    <Skeleton className="h-10 w-full" />
                  </CardFooter>
                </Card>
              ))}
            </div>
          </TabsContent>
          
          {isOwner && (
            <TabsContent value="vans">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="overflow-hidden">
                    <div className="h-40">
                      <Skeleton className="h-full w-full" />
                    </div>
                    <CardHeader>
                      <Skeleton className="h-6 w-3/4 mb-2" />
                      <Skeleton className="h-4 w-1/2" />
                    </CardHeader>
                    <CardContent>
                      <Skeleton className="h-4 w-full mb-3" />
                      <Skeleton className="h-4 w-3/4" />
                    </CardContent>
                    <CardFooter>
                      <Skeleton className="h-10 w-full" />
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </TabsContent>
          )}
        </Tabs>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto p-4 py-8">
      <h1 className="text-3xl font-bold mb-6 text-nomadly-soft-gray">
        Tableau de bord {profile && `de ${profile.full_name}`}
      </h1>
      
      <Tabs defaultValue="bookings" className="w-full">
        <TabsList className="mb-8">
          <TabsTrigger value="bookings">Mes réservations</TabsTrigger>
          {isOwner && <TabsTrigger value="vans">Mes vans</TabsTrigger>}
        </TabsList>
        
        <TabsContent value="bookings">
          {bookings.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <div className="flex flex-col items-center">
                  <CalendarIcon className="h-16 w-16 text-nomadly-soft-gray/30 mb-4" />
                  <h3 className="text-xl font-semibold text-nomadly-soft-gray mb-2">Aucune réservation</h3>
                  <p className="text-nomadly-soft-gray/80 mb-6">
                    Vous n'avez pas encore effectué de réservation
                  </p>
                  <Button asChild>
                    <Link to="/vans">Découvrir des vans</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {bookings.map((booking) => (
                <Card key={booking.id} className="overflow-hidden">
                  <div 
                    className="h-40 bg-cover bg-center"
                    style={{ 
                      backgroundImage: vanImages[booking.van_id] 
                        ? `url(${vanImages[booking.van_id]})` 
                        : 'url(/placeholder.svg)' 
                    }}
                  ></div>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>{booking.van.title}</CardTitle>
                        <CardDescription className="flex items-center">
                          <MapPinIcon className="h-4 w-4 mr-1" />
                          {booking.van.location}
                        </CardDescription>
                      </div>
                      {getStatusBadge(booking.status)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center text-nomadly-soft-gray">
                        <CalendarIcon className="h-4 w-4 mr-2" />
                        <span>
                          Du {format(parseISO(booking.start_date), 'dd MMMM yyyy', { locale: fr })} au {format(parseISO(booking.end_date), 'dd MMMM yyyy', { locale: fr })}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-nomadly-soft-gray">Total payé</span>
                        <span className="font-semibold">{booking.total_amount}€</span>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button asChild variant="outline" className="w-full">
                      <Link to={`/vans/${booking.van_id}`}>
                        <EyeIcon className="h-4 w-4 mr-2" />
                        Voir le van
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
        
        {isOwner && (
          <TabsContent value="vans">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Carte pour ajouter un van */}
              <Card className="border-dashed border-2 border-nomadly-green/30 bg-nomadly-light-beige">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <PlusCircleIcon className="h-12 w-12 text-nomadly-green/60 mb-4" />
                  <h3 className="text-xl font-semibold text-nomadly-soft-gray mb-2">Ajouter un van</h3>
                  <p className="text-nomadly-soft-gray/80 mb-6 text-center">
                    Partagez votre van et commencez à gagner de l'argent
                  </p>
                  <Button asChild>
                    <Link to="/vans/add">Ajouter un van</Link>
                  </Button>
                </CardContent>
              </Card>
              
              {/* Afficher les vans de l'utilisateur */}
              {vans.map((van) => (
                <Card key={van.id} className="overflow-hidden">
                  <div 
                    className="h-40 bg-cover bg-center"
                    style={{ 
                      backgroundImage: vanImages[van.id] 
                        ? `url(${vanImages[van.id]})` 
                        : 'url(/placeholder.svg)' 
                    }}
                  ></div>
                  <CardHeader>
                    <CardTitle>{van.title}</CardTitle>
                    <CardDescription className="flex items-center">
                      <MapPinIcon className="h-4 w-4 mr-1" />
                      {van.location}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-nomadly-soft-gray">Prix par jour</span>
                        <span className="font-semibold">{van.price_per_day}€</span>
                      </div>
                      <div className="flex items-center text-nomadly-soft-gray">
                        <UsersIcon className="h-4 w-4 mr-2" />
                        <span>{van.sleeps} couchages</span>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="flex gap-2">
                    <Button asChild variant="outline" className="flex-1">
                      <Link to={`/vans/${van.id}`}>
                        <EyeIcon className="h-4 w-4 mr-2" />
                        Voir
                      </Link>
                    </Button>
                    <Button asChild variant="outline" className="flex-1">
                      <Link to={`/vans/${van.id}/edit`}>
                        <EditIcon className="h-4 w-4 mr-2" />
                        Modifier
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              ))}
              
              {vans.length === 0 && (
                <Card className="col-span-2">
                  <CardContent className="flex flex-col items-center py-12">
                    <h3 className="text-xl font-semibold text-nomadly-soft-gray mb-2">Aucun van ajouté</h3>
                    <p className="text-nomadly-soft-gray/80 mb-6 text-center">
                      Vous n'avez pas encore ajouté de van à louer
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
};

export default OwnerDashboard;
