import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Van } from '@/types';
import { useNotifier } from '@/hooks/useNotifier';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Edit, Trash, Search, Plus, MapPin } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const AdminVans = () => {
  const [vans, setVans] = useState<Van[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [deleteVanId, setDeleteVanId] = useState<string | null>(null);
  const { user, profile } = useAuth();
  const { notifySuccess, notifyError } = useNotifier();

  useEffect(() => {
    if (profile?.is_admin) {
      fetchVans();
    }
  }, [profile]);

  const fetchVans = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('vans')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      // Make sure data coming from the database matches our Van type
      if (data) {
        setVans(data as Van[]);
      }
    } catch (error: any) {
      console.error('Erreur lors du chargement des vans:', error.message);
      notifyError("Impossible de charger les camping-cars");
    } finally {
      setLoading(false);
    }
  };

  const confirmDeleteVan = (vanId: string) => {
    setDeleteVanId(vanId);
  };

  const cancelDeleteVan = () => {
    setDeleteVanId(null);
  };

  const deleteVan = async () => {
    if (!deleteVanId) return;

    try {
      const { error } = await supabase
        .from('vans')
        .delete()
        .eq('id', deleteVanId);

      if (error) throw error;

      setVans(vans.filter(van => van.id !== deleteVanId));
      setDeleteVanId(null);
      notifySuccess("Camping-car supprimé avec succès");
    } catch (error: any) {
      console.error('Erreur lors de la suppression du van:', error.message);
      notifyError("Impossible de supprimer le camping-car");
    }
  };

  const filteredVans = vans.filter(van =>
    van.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    van.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    van.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const paginatedVans = filteredVans.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const renderTableRow = (van: Van, index: number) => (
    <tr key={van.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
        {van.title}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {van.type}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {van.location}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        €{van.price_per_day}/jour
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {van.sleeps} personnes
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
        <Button asChild variant="ghost" className="p-0 h-8 w-8">
          <Link to={`/admin/vans/${van.id}`}>
            <Edit className="h-4 w-4" />
          </Link>
        </Button>
        <Button variant="ghost" className="p-0 h-8 w-8 text-destructive" onClick={() => confirmDeleteVan(van.id)}>
          <Trash className="h-4 w-4" />
        </Button>
      </td>
    </tr>
  );

  const renderPaginationControls = () => (
    <div className="flex justify-between items-center mt-4">
      <div className="text-sm text-gray-700">
        Affichage de {(currentPage - 1) * itemsPerPage + 1} à {Math.min(currentPage * itemsPerPage, filteredVans.length)} sur {filteredVans.length} camping-cars
      </div>
      <div className="flex space-x-2">
        <Button 
          variant="outline" 
          onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
          disabled={currentPage === 1}
        >
          Précédent
        </Button>
        <Button 
          variant="outline"
          onClick={() => setCurrentPage(p => p + 1)}
          disabled={currentPage * itemsPerPage >= filteredVans.length}
        >
          Suivant
        </Button>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto p-4 py-8">
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0">
          <div className="space-y-1.5">
            <CardTitle className="text-2xl font-bold">Administration des Camping-cars</CardTitle>
            <CardDescription>Gérez les camping-cars disponibles sur la plateforme.</CardDescription>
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
              <Link to="/admin/vans/new">
                <Plus className="h-4 w-4 mr-2" />
                Nouveau Van
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-nomadly-green"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[200px]">Titre</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Prix/Jour</TableHead>
                    <TableHead>Couchages</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedVans.map((van, index) => renderTableRow(van, index))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
        <CardFooter>
          {renderPaginationControls()}
        </CardFooter>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteVanId !== null} onOpenChange={(open) => { if (!open) cancelDeleteVan(); }}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Supprimer le camping-car</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer ce camping-car ? Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="title" className="text-right">
                Titre
              </Label>
              <Input id="title" value={vans.find(van => van.id === deleteVanId)?.title} className="col-span-3" disabled />
            </div>
          </div>
          <CardFooter>
            <Button variant="secondary" onClick={cancelDeleteVan}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={deleteVan}>
              Supprimer
            </Button>
          </CardFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminVans;
