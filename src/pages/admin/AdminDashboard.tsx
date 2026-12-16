
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalendarDays, MapPin, Settings, TrendingUp, Truck, Users } from 'lucide-react';

const AdminDashboard = () => {
  const { profile } = useAuth();

  return (
    <div className="container mx-auto p-4 py-8 bg-nomadly-beige">
      <div className="flex flex-col space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Dashboard Administrateur</h1>
          <p className="text-nomadly-text-light">Bienvenue, {profile?.full_name || "Administrateur"}. Gérez votre plateforme Nomadly.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Itinéraires */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="bg-nomadly-blue/10 rounded-t-lg">
              <CardTitle className="flex items-center">
                <MapPin className="mr-2 h-5 w-5" />
                Itinéraires
              </CardTitle>
              <CardDescription>Gestion des itinéraires Nomadly</CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <p className="text-sm text-gray-600">
                Créez, modifiez, et gérez les itinéraires disponibles sur la plateforme.
              </p>
            </CardContent>
            <CardFooter className="flex justify-end bg-gray-50 rounded-b-lg">
              <Button variant="outline" className="mr-2" asChild>
                <Link to="/admin/itineraries">Voir tous</Link>
              </Button>
              <Button asChild>
                <Link to="/admin/itineraries/new">Ajouter</Link>
              </Button>
            </CardFooter>
          </Card>

          {/* Vans */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="bg-nomadly-blue/10 rounded-t-lg">
              <CardTitle className="flex items-center">
                <Truck className="mr-2 h-5 w-5" />
                Vans
              </CardTitle>
              <CardDescription>Gestion des camping-cars</CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <p className="text-sm text-gray-600">
                Gérez les annonces de vans, leurs propriétés, disponibilités et réservations.
              </p>
            </CardContent>
            <CardFooter className="flex justify-end bg-gray-50 rounded-b-lg">
              <Button variant="outline" className="mr-2" asChild>
                <Link to="/admin/vans">Voir tous</Link>
              </Button>
              <Button asChild>
                <Link to="/admin/vans/new">Ajouter</Link>
              </Button>
            </CardFooter>
          </Card>

          {/* Utilisateurs */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="bg-nomadly-blue/10 rounded-t-lg">
              <CardTitle className="flex items-center">
                <Users className="mr-2 h-5 w-5" />
                Utilisateurs
              </CardTitle>
              <CardDescription>Gestion des utilisateurs</CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <p className="text-sm text-gray-600">
                Consultez, modifiez et gérez les comptes des utilisateurs et propriétaires.
              </p>
            </CardContent>
            <CardFooter className="flex justify-end bg-gray-50 rounded-b-lg">
              <Button variant="outline" asChild>
                <Link to="/admin/users">Voir les utilisateurs</Link>
              </Button>
            </CardFooter>
          </Card>

          {/* Réservations */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="bg-nomadly-blue/10 rounded-t-lg">
              <CardTitle className="flex items-center">
                <CalendarDays className="mr-2 h-5 w-5" />
                Réservations
              </CardTitle>
              <CardDescription>Gestion du calendrier</CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <p className="text-sm text-gray-600">
                Consultez et gérez le calendrier des réservations et disponibilités.
              </p>
            </CardContent>
            <CardFooter className="flex justify-end bg-gray-50 rounded-b-lg">
              <Button variant="outline" asChild>
                <Link to="/admin/calendar">Voir le calendrier</Link>
              </Button>
            </CardFooter>
          </Card>

          {/* Statistiques */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="bg-nomadly-blue/10 rounded-t-lg">
              <CardTitle className="flex items-center">
                <TrendingUp className="mr-2 h-5 w-5" />
                Statistiques
              </CardTitle>
              <CardDescription>Analyse des données</CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <p className="text-sm text-gray-600">
                Accédez aux graphiques d'analyse, tendances et KPIs de la plateforme.
              </p>
            </CardContent>
            <CardFooter className="flex justify-end bg-gray-50 rounded-b-lg">
              <Button variant="outline" asChild>
                <Link to="/admin/stats">Voir les statistiques</Link>
              </Button>
            </CardFooter>
          </Card>

          {/* Paramètres */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="bg-nomadly-blue/10 rounded-t-lg">
              <CardTitle className="flex items-center">
                <Settings className="mr-2 h-5 w-5" />
                Paramètres
              </CardTitle>
              <CardDescription>Configuration de la plateforme</CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <p className="text-sm text-gray-600">
                Configurez les paramètres généraux, les rôles, et les permissions.
              </p>
            </CardContent>
            <CardFooter className="flex justify-end bg-gray-50 rounded-b-lg">
              <Button variant="outline" asChild>
                <Link to="/admin/settings">Voir les paramètres</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>

        <Tabs defaultValue="recent">
          <TabsList>
            <TabsTrigger value="recent">Activité récente</TabsTrigger>
            <TabsTrigger value="alerts">Alertes</TabsTrigger>
          </TabsList>
          <TabsContent value="recent" className="mt-4 p-4 bg-white rounded-lg shadow">
            <h3 className="font-medium mb-2">Journal des activités</h3>
            <div className="space-y-2">
              <div className="p-2 border-b border-gray-100">
                <p className="text-sm">Nouvel itinéraire ajouté: "Côte Atlantique en 7 jours"</p>
                <p className="text-xs text-gray-500">Il y a 2 heures</p>
              </div>
              <div className="p-2 border-b border-gray-100">
                <p className="text-sm">Nouveau van vérifié: "Volkswagen California Océan"</p>
                <p className="text-xs text-gray-500">Il y a 5 heures</p>
              </div>
              <div className="p-2">
                <p className="text-sm">3 nouvelles inscriptions d'utilisateurs</p>
                <p className="text-xs text-gray-500">Aujourd'hui</p>
              </div>
            </div>
          </TabsContent>
          <TabsContent value="alerts" className="mt-4 p-4 bg-white rounded-lg shadow">
            <h3 className="font-medium mb-2">Alertes système</h3>
            <div className="space-y-2">
              <div className="p-2 border-l-4 border-amber-500 bg-amber-50 rounded">
                <p className="text-sm font-medium">2 réservations sans confirmation</p>
                <p className="text-xs text-gray-600">En attente depuis plus de 24h</p>
              </div>
              <div className="p-2 border-l-4 border-green-500 bg-green-50 rounded">
                <p className="text-sm font-medium">Mise à jour de sécurité disponible</p>
                <p className="text-xs text-gray-600">Recommandé d'appliquer dans les 7 jours</p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;
