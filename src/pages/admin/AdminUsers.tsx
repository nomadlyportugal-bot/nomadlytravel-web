
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from '@/components/ui/badge';
import { Pagination, PaginationContent, PaginationItem, PaginationLink } from '@/components/ui/pagination';
import { Search, SlidersHorizontal, UserCheck, UserMinus, Edit } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Profile } from '@/types';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

// Extend Profile type with user email, making created_at and updated_at optional to match Supabase data
interface ProfileWithEmail {
  id: string;
  created_at?: string;
  updated_at?: string;
  full_name?: string;
  avatar_url?: string;
  phone?: string;
  is_admin?: boolean;
  is_owner?: boolean;
  email?: string;
}

const AdminUsers = () => {
  const [profiles, setProfiles] = useState<ProfileWithEmail[]>([]);
  const [filteredProfiles, setFilteredProfiles] = useState<ProfileWithEmail[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [itemsPerPage] = useState(10);
  const [selectedUser, setSelectedUser] = useState<ProfileWithEmail | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  
  const { toast } = useToast();

  // Fetch users from Supabase
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        // Fetch profiles and join with auth users data
        const { data, error } = await supabase
          .from('profiles')
          .select('*');
        
        if (error) {
          throw error;
        }

        // Get emails from auth.users table (only available for admin/service_role)
        // In a real app, you'd use a server function or API endpoint
        // This is just a mockup for demonstration
        
        // For now, we'll create a mockup of user data
        const profilesWithEmails: ProfileWithEmail[] = data.map(profile => {
          // Simulate email based on full_name
          const email = profile.full_name 
            ? `${profile.full_name.toLowerCase().replace(' ', '.')}@example.com` 
            : `user-${profile.id.slice(0, 8)}@example.com`;
          
          return {
            ...profile,
            email,
            auth_created_at: profile.created_at
          };
        });
        
        setProfiles(profilesWithEmails);
        setFilteredProfiles(profilesWithEmails);
      } catch (error) {
        console.error('Error fetching users:', error);
        toast({
          title: "Erreur",
          description: "Impossible de charger les utilisateurs. Veuillez réessayer.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [toast]);

  // Apply filters and search
  useEffect(() => {
    let result = [...profiles];
    
    // Apply search query
    if (searchQuery) {
      result = result.filter(item => 
        (item.full_name && item.full_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.email && item.email.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    
    // Apply role filter
    if (filterRole !== 'all') {
      switch (filterRole) {
        case 'admin':
          result = result.filter(item => item.is_admin);
          break;
        case 'owner':
          result = result.filter(item => item.is_owner);
          break;
        case 'user':
          result = result.filter(item => !item.is_admin && !item.is_owner);
          break;
      }
    }
    
    setFilteredProfiles(result);
    setCurrentPage(1); // Reset to first page when filters change
  }, [searchQuery, filterRole, profiles]);

  // Calculate pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredProfiles.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredProfiles.length / itemsPerPage);

  // Update user role
  const handleUpdateUser = async () => {
    if (!selectedUser) return;
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          is_admin: selectedUser.is_admin,
          is_owner: selectedUser.is_owner,
        })
        .eq('id', selectedUser.id);
      
      if (error) throw error;
      
      // Update local state
      setProfiles(profiles.map(profile => 
        profile.id === selectedUser.id ? { ...profile, is_admin: selectedUser.is_admin, is_owner: selectedUser.is_owner } : profile
      ));
      setFilteredProfiles(filteredProfiles.map(profile => 
        profile.id === selectedUser.id ? { ...profile, is_admin: selectedUser.is_admin, is_owner: selectedUser.is_owner } : profile
      ));
      
      toast({
        title: "Utilisateur mis à jour",
        description: "Les rôles de l'utilisateur ont été mis à jour avec succès.",
      });
      
      setIsEditDialogOpen(false);
      setSelectedUser(null);
    } catch (error) {
      console.error('Error updating user:', error);
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour l'utilisateur. Veuillez réessayer.",
        variant: "destructive",
      });
    }
  };

  // Edit user roles
  const openEditDialog = (profile: ProfileWithEmail) => {
    setSelectedUser({ ...profile });
    setIsEditDialogOpen(true);
  };

  // Fix pagination button types to use regular buttons instead of PaginationLink
  const renderPaginationControls = () => (
    <div className="flex justify-between items-center mt-4">
      <div className="text-sm text-gray-700">
        Affichage de {(currentPage - 1) * itemsPerPage + 1} à {Math.min(currentPage * itemsPerPage, filteredProfiles.length)} sur {filteredProfiles.length} utilisateurs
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
          disabled={currentPage * itemsPerPage >= filteredProfiles.length}
        >
          Suivant
        </Button>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto p-4 py-8 bg-nomadly-light-beige">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Gestion des Utilisateurs</CardTitle>
          <CardDescription>
            Administrez les utilisateurs et leurs permissions sur Nomadly.
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6 items-end">
            <div className="relative flex-grow">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Rechercher un utilisateur par nom ou email..."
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
            <div className="mb-6">
              <div className="max-w-xs">
                <label className="text-sm font-medium mb-1 block">Rôle</label>
                <Select 
                  value={filterRole} 
                  onValueChange={setFilterRole}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Tous les rôles" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les rôles</SelectItem>
                    <SelectItem value="admin">Administrateurs</SelectItem>
                    <SelectItem value="owner">Propriétaires</SelectItem>
                    <SelectItem value="user">Utilisateurs standards</SelectItem>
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
                      <TableHead>Nom</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Date d'inscription</TableHead>
                      <TableHead>Rôles</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentItems.length > 0 ? (
                      currentItems.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">
                            {user.full_name || "Utilisateur sans nom"}
                          </TableCell>
                          <TableCell>{user.email}</TableCell>
                          <td className="px-4 py-2 text-sm text-gray-500">
                            {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                          </td>
                          <td className="px-4 py-2 text-sm text-gray-500">
                            {user.created_at ? new Date(user.created_at).toLocaleTimeString() : 'N/A'}
                          </td>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {user.is_admin && (
                                <Badge className="bg-red-500 hover:bg-red-600">Admin</Badge>
                              )}
                              {user.is_owner && (
                                <Badge className="bg-blue-500 hover:bg-blue-600">Propriétaire</Badge>
                              )}
                              {!user.is_admin && !user.is_owner && (
                                <Badge variant="outline">Utilisateur</Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button 
                                size="icon" 
                                variant="ghost" 
                                onClick={() => openEditDialog(user)}
                              >
                                <Edit className="h-4 w-4" />
                                <span className="sr-only">Modifier</span>
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-10">
                          Aucun utilisateur ne correspond à vos critères de recherche.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {filteredProfiles.length > 0 && (
                <div className="mt-6">
                  {renderPaginationControls()}
                </div>
              )}
            </>
          )}
          
          {/* Edit User Dialog */}
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Modifier les rôles de l'utilisateur</DialogTitle>
                <DialogDescription>
                  Mettez à jour les permissions de {selectedUser?.full_name || 'cet utilisateur'}.
                </DialogDescription>
              </DialogHeader>
              
              {selectedUser && (
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Switch 
                      id="admin-role"
                      checked={selectedUser.is_admin}
                      onCheckedChange={(checked) => setSelectedUser({...selectedUser, is_admin: checked})}
                    />
                    <label htmlFor="admin-role" className="text-sm font-medium">
                      Administrateur
                    </label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Switch 
                      id="owner-role"
                      checked={selectedUser.is_owner}
                      onCheckedChange={(checked) => setSelectedUser({...selectedUser, is_owner: checked})}
                    />
                    <label htmlFor="owner-role" className="text-sm font-medium">
                      Propriétaire
                    </label>
                  </div>
                </div>
              )}
              
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Annuler
                </Button>
                <Button onClick={handleUpdateUser}>
                  Enregistrer les modifications
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminUsers;
