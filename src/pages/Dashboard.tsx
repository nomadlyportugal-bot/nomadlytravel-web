
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { sampleItinerary, sampleItineraryTags, sampleItinerarySteps } from '@/data/sampleItineraries';
import ItineraryCard from '@/components/itinerary/ItineraryCard';
import ItineraryMap from '@/components/itinerary/ItineraryMap';
import { MapPin, Calendar, User, CalendarRange, BookOpen, Bookmark, Map, Route } from 'lucide-react';

const Dashboard = () => {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-nomadly-light-beige p-4">
        <h1 className="text-2xl font-bold mb-4 text-nomadly-soft-gray">Accès restreint</h1>
        <p className="mb-6 text-nomadly-soft-gray">Vous devez être connecté pour accéder à cette page.</p>
        <Button asChild>
          <Link to="/login">Se connecter</Link>
        </Button>
      </div>
    );
  }

  // Pour la démo, on utilise l'itinéraire d'exemple
  const userItineraries = [sampleItinerary];
  const upcomingTrip = {
    startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Dans 7 jours
    endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // Dans 14 jours
    destination: "Provence",
    vanModel: "California T6",
    bookingId: "NOMAD-2345"
  };

  return (
    <div className="container mx-auto p-4 py-8 bg-nomadly-light-beige">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-nomadly-soft-gray">Tableau de bord</h1>
          <p className="text-nomadly-soft-gray/70 mt-1">Bienvenue, {profile?.full_name || 'voyageur'}!</p>
        </div>
        <div className="flex gap-3">
          <Button asChild variant="outline" className="gap-2">
            <Link to="/profile">
              <User size={18} />
              Mon profil
            </Link>
          </Button>
          <Button asChild className="gap-2 bg-nomadly-green hover:bg-nomadly-light-green">
            <Link to="/vans">
              <Route size={18} />
              Réserver un van
            </Link>
          </Button>
        </div>
      </div>
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-3 mb-8 w-full max-w-md bg-nomadly-warm-beige/40">
          <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
          <TabsTrigger value="trips">Mes voyages</TabsTrigger>
          <TabsTrigger value="itineraries">Mes itinéraires</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-8">
          {/* Prochains voyages */}
          <Card className="bg-nomadly-off-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-xl flex items-center gap-2 text-nomadly-soft-gray">
                <CalendarRange className="h-5 w-5 text-nomadly-green" />
                Votre prochain voyage
              </CardTitle>
            </CardHeader>
            <CardContent>
              {upcomingTrip ? (
                <div className="rounded-lg border border-nomadly-warm-beige p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-lg text-nomadly-soft-gray">
                        {upcomingTrip.destination}
                      </h3>
                      <div className="flex items-center mt-1 text-nomadly-soft-gray/70">
                        <Calendar className="h-4 w-4 mr-1" />
                        <span>
                          {upcomingTrip.startDate.toLocaleDateString()} - {upcomingTrip.endDate.toLocaleDateString()}
                        </span>
                      </div>
                      <div className="mt-2 text-sm text-nomadly-soft-gray">
                        <p>Van réservé: <span className="font-medium">{upcomingTrip.vanModel}</span></p>
                        <p className="mt-1">Réservation: <span className="font-medium">{upcomingTrip.bookingId}</span></p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link to={`/bookings/${upcomingTrip.bookingId}`}>Détails</Link>
                      </Button>
                      <Button size="sm" asChild>
                        <Link to="/itineraries">Trouver un itinéraire</Link>
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-nomadly-soft-gray mb-4">Vous n'avez pas de voyage à venir</p>
                  <Button asChild>
                    <Link to="/vans">Réserver un van</Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
          
          {/* Carte avec les itinéraires favoris */}
          <Card className="bg-nomadly-off-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-xl flex items-center gap-2 text-nomadly-soft-gray">
                <Map className="h-5 w-5 text-nomadly-green" />
                Itinéraires recommandés
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <ItineraryMap steps={sampleItinerarySteps} height="300px" />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                <ItineraryCard 
                  itinerary={sampleItinerary} 
                  tags={sampleItineraryTags}
                  compact={true}
                />
              </div>
            </CardContent>
          </Card>
          
          {/* Statistiques */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="bg-nomadly-off-white">
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="bg-nomadly-green/10 p-3 rounded-full mb-3">
                    <Route className="h-7 w-7 text-nomadly-green" />
                  </div>
                  <h3 className="text-2xl font-bold text-nomadly-soft-gray">4</h3>
                  <p className="text-nomadly-soft-gray/80">Itinéraires explorés</p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-nomadly-off-white">
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="bg-nomadly-green/10 p-3 rounded-full mb-3">
                    <Calendar className="h-7 w-7 text-nomadly-green" />
                  </div>
                  <h3 className="text-2xl font-bold text-nomadly-soft-gray">12</h3>
                  <p className="text-nomadly-soft-gray/80">Jours de voyage</p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-nomadly-off-white">
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="bg-nomadly-green/10 p-3 rounded-full mb-3">
                    <MapPin className="h-7 w-7 text-nomadly-green" />
                  </div>
                  <h3 className="text-2xl font-bold text-nomadly-soft-gray">28</h3>
                  <p className="text-nomadly-soft-gray/80">Lieux visités</p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-nomadly-off-white">
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="bg-nomadly-green/10 p-3 rounded-full mb-3">
                    <BookOpen className="h-7 w-7 text-nomadly-green" />
                  </div>
                  <h3 className="text-2xl font-bold text-nomadly-soft-gray">3</h3>
                  <p className="text-nomadly-soft-gray/80">Badges gagnés</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="trips" className="space-y-6">
          <Card className="bg-nomadly-off-white">
            <CardHeader>
              <CardTitle className="text-xl text-nomadly-soft-gray">Vos réservations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="rounded-lg border border-nomadly-warm-beige p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-lg text-nomadly-soft-gray">
                        {upcomingTrip.destination}
                      </h3>
                      <div className="flex items-center mt-1 text-nomadly-soft-gray/70">
                        <Calendar className="h-4 w-4 mr-1" />
                        <span>
                          {upcomingTrip.startDate.toLocaleDateString()} - {upcomingTrip.endDate.toLocaleDateString()}
                        </span>
                      </div>
                      <div className="mt-2 text-sm text-nomadly-soft-gray">
                        <p>Statut: <span className="font-medium text-green-600">Confirmé</span></p>
                        <p className="mt-1">Van: <span className="font-medium">{upcomingTrip.vanModel}</span></p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link to={`/bookings/${upcomingTrip.bookingId}`}>Détails</Link>
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className="rounded-lg border border-nomadly-warm-beige p-4 opacity-70">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-lg text-nomadly-soft-gray">Côte d'Azur</h3>
                      <div className="flex items-center mt-1 text-nomadly-soft-gray/70">
                        <Calendar className="h-4 w-4 mr-1" />
                        <span>
                          12/04/2023 - 18/04/2023
                        </span>
                      </div>
                      <div className="mt-2 text-sm text-nomadly-soft-gray">
                        <p>Statut: <span className="font-medium text-blue-600">Terminé</span></p>
                        <p className="mt-1">Van: <span className="font-medium">Volkswagen Combi</span></p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link to="/bookings/NOMAD-1234">Détails</Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="itineraries" className="space-y-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-nomadly-soft-gray">Vos itinéraires sauvegardés</h2>
            <Button asChild>
              <Link to="/itineraries">Tous les itinéraires</Link>
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ItineraryCard 
              itinerary={sampleItinerary} 
              tags={sampleItineraryTags} 
            />
            
            {/* Carte "Découvrir plus" */}
            <Card className="flex flex-col justify-center items-center p-8 bg-nomadly-warm-beige/30 border-dashed border-2 border-nomadly-warm-beige">
              <Bookmark className="h-12 w-12 text-nomadly-green mb-4" />
              <h3 className="text-lg font-medium text-nomadly-soft-gray mb-2 text-center">
                Découvrir plus d'itinéraires
              </h3>
              <p className="text-nomadly-soft-gray/80 mb-4 text-center">
                Explorez notre collection d'itinéraires pour votre prochaine aventure.
              </p>
              <Button asChild>
                <Link to="/itineraries">Explorer</Link>
              </Button>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Dashboard;
