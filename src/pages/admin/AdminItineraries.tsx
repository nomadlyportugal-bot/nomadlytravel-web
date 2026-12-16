import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCaption, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from '@/components/ui/badge';
import { Pagination, PaginationContent, PaginationItem, PaginationLink } from '@/components/ui/pagination';
import { Pencil, Plus, Search, SlidersHorizontal, Trash2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Itinerary } from '@/types';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

const AdminItineraries = () => {
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);
  const [filteredItineraries, setFilteredItineraries] = useState<Itinerary[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterDifficulty, setFilterDifficulty] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [itemsPerPage] = useState(10);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  
  const { toast } = useToast();

  // Fetch itineraries from Supabase
  useEffect(() => {
    const fetchItineraries = async () => {
      try {
        const { data, error } = await supabase
          .from('itineraries')
          .select('*')
          .order('updated_at', { ascending: false });
        
        if (error) {
          throw error;
        }
        
        // Use type assertion to ensure the data matches our Itinerary type
        const typedData = (data || []).map(item => ({
          ...item,
          // Ensure status is either "free" or "premium"
          status: (item.status === 'free' || item.status === 'premium') ? item.status : 'free'
        })) as Itinerary[];
        
        setItineraries(typedData);
        setFilteredItineraries(typedData);
      } catch (error) {
        console.error('Error fetching itineraries:', error);
        toast({
          title: "Erreur",
          description: "Impossible de charger les itinéraires. Veuillez réessayer.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchItineraries();
  }, [toast]);

  // Apply filters and search
  useEffect(() => {
    let result = [...itineraries];
    
    // Apply search query
    if (searchQuery) {
      result = result.filter(item => 
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        (item.short_description && item.short_description.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    
    // Apply status filter
    if (filterStatus !== 'all') {
      result = result.filter(item => item.status === filterStatus);
    }
    
    // Apply type filter
    if (filterType !== 'all') {
      result = result.filter(item => item.type === filterType);
    }
    
    // Apply difficulty filter
    if (filterDifficulty !== 'all') {
      result = result.filter(item => item.difficulty === filterDifficulty);
    }
    
    setFilteredItineraries(result);
    setCurrentPage(1); // Reset to first page when filters change
  }, [searchQuery, filterStatus, filterType, filterDifficulty, itineraries]);

  // Calculate pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredItineraries.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredItineraries.length / itemsPerPage);

  // Delete itinerary
  const handleDeleteItinerary = async () => {
    if (!itemToDelete) return;
    
    try {
      const { error } = await supabase
        .from('itineraries')
        .delete()
        .eq('id', itemToDelete);
      
      if (error) throw error;
      
      setItineraries(itineraries.filter(item => item.id !== itemToDelete));
      setFilteredItineraries(filteredItineraries.filter(item => item.id !== itemToDelete));
      
      toast({
        title: "Itinéraire supprimé",
        description: "L'itinéraire a été supprimé avec succès.",
      });
    } catch (error) {
      console.error('Error deleting itinerary:', error);
      toast({
        title: "Erreur",
        description: "Impossible de supprimer l'itinéraire. Veuillez réessayer.",
        variant: "destructive",
      });
    } finally {
      setItemToDelete(null);
      setIsDeleteDialogOpen(false);
    }
  };

  // Unique filter options based on available data
  const typeOptions = Array.from(new Set(itineraries.map(item => item.type))).filter(Boolean);
  const difficultyOptions = Array.from(new Set(itineraries.map(item => item.difficulty))).filter(Boolean);

  return (
    <div className="container mx-auto p-4 py-8 bg-nomadly-light-beige">
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-2xl font-bold">Gestion des Itinéraires</CardTitle>
            <CardDescription>
              Administrez les itinéraires disponibles sur Nomadly.
            </CardDescription>
          </div>
          <Button className="mt-4 sm:mt-0" asChild>
            <Link to="/admin/itineraries/new">
              <Plus className="mr-2 h-4 w-4" />
              Nouvel itinéraire
            </Link>
          </Button>
        </CardHeader>
        
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6 items-end">
            <div className="relative flex-grow">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Rechercher un itinéraire..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>
            <Button 
              variant="outline" 
              onClick={() => setShowFilters(!showFilters)}
              className="md:w-auto w-full"
            >
              <SlidersHorizontal className="mr-2 h-4 w-4" />
              Filtres {showFilters ? 'masquer' : 'afficher'}
            </Button>
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="text-sm font-medium mb-1 block">Statut</label>
                <Select 
                  value={filterStatus} 
                  onValueChange={setFilterStatus}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Tous les statuts" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    <SelectItem value="free">Gratuit</SelectItem>
                    <SelectItem value="premium">Premium</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Type</label>
                <Select 
                  value={filterType} 
                  onValueChange={setFilterType}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Tous les types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les types</SelectItem>
                    {typeOptions.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Difficulté</label>
                <Select 
                  value={filterDifficulty} 
                  onValueChange={setFilterDifficulty}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Toutes les difficultés" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les difficultés</SelectItem>
                    {difficultyOptions.map((difficulty) => (
                      <SelectItem key={difficulty} value={difficulty}>{difficulty}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {loading ? (
            <div className="flex justify-center items-center py-10">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-nomadly-green"></div>
            </div>
          ) : (
            <>
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Titre</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Durée</TableHead>
                      <TableHead>Difficulté</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentItems.length > 0 ? (
                      currentItems.map((itinerary) => (
                        <TableRow key={itinerary.id}>
                          <TableCell className="font-medium">
                            <div className="flex flex-col">
                              <span>{itinerary.title}</span>
                              <span className="text-xs text-gray-500 truncate max-w-xs">
                                {itinerary.short_description}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>{itinerary.type}</TableCell>
                          <TableCell>{itinerary.duration} jours</TableCell>
                          <TableCell>{itinerary.difficulty}</TableCell>
                          <TableCell>
                            <Badge 
                              variant={itinerary.status === 'premium' ? 'default' : 'outline'}
                              className={itinerary.status === 'premium' ? 'bg-amber-500 hover:bg-amber-600' : ''}
                            >
                              {itinerary.status === 'premium' ? 'Premium' : 'Gratuit'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button size="icon" variant="ghost" asChild>
                                <Link to={`/admin/itineraries/${itinerary.id}`}>
                                  <Pencil className="h-4 w-4" />
                                  <span className="sr-only">Modifier</span>
                                </Link>
                              </Button>
                              <Dialog 
                                open={isDeleteDialogOpen && itemToDelete === itinerary.id} 
                                onOpenChange={(open) => {
                                  setIsDeleteDialogOpen(open);
                                  if (!open) setItemToDelete(null);
                                }}
                              >
                                <DialogTrigger asChild>
                                  <Button 
                                    size="icon" 
                                    variant="ghost" 
                                    className="text-red-500 hover:text-red-700"
                                    onClick={() => setItemToDelete(itinerary.id)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                    <span className="sr-only">Supprimer</span>
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Confirmer la suppression</DialogTitle>
                                    <DialogDescription>
                                      Êtes-vous sûr de vouloir supprimer l'itinéraire "{itinerary.title}" ? 
                                      Cette action ne peut pas être annulée.
                                    </DialogDescription>
                                  </DialogHeader>
                                  <DialogFooter>
                                    <Button variant="outline" onClick={() => {
                                      setIsDeleteDialogOpen(false);
                                      setItemToDelete(null);
                                    }}>
                                      Annuler
                                    </Button>
                                    <Button 
                                      variant="destructive" 
                                      onClick={handleDeleteItinerary}
                                    >
                                      Supprimer définitivement
                                    </Button>
                                  </DialogFooter>
                                </DialogContent>
                              </Dialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-10">
                          Aucun itinéraire ne correspond à vos critères de recherche.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {filteredItineraries.length > 0 && (
                <div className="mt-6">
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        {currentPage === 1 ? (
                          <Button variant="outline" size="sm" disabled>
                            Précédent
                          </Button>
                        ) : (
                          <PaginationLink onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}>
                            Précédent
                          </PaginationLink>
                        )}
                      </PaginationItem>
                      
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        // Show at most 5 page links centered around the current page
                        const pageOffset = Math.min(Math.max(0, currentPage - 3), Math.max(0, totalPages - 5));
                        const pageNum = i + 1 + pageOffset;
                        
                        return (
                          <PaginationItem key={i}>
                            <PaginationLink
                              isActive={currentPage === pageNum}
                              onClick={() => setCurrentPage(pageNum)}
                            >
                              {pageNum}
                            </PaginationLink>
                          </PaginationItem>
                        );
                      })}
                      
                      <PaginationItem>
                        {currentPage === totalPages ? (
                          <Button variant="outline" size="sm" disabled>
                            Suivant
                          </Button>
                        ) : (
                          <PaginationLink onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}>
                            Suivant
                          </PaginationLink>
                        )}
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminItineraries;
