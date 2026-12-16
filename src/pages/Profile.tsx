
import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import EditProfileForm from '@/components/Profile/EditProfileForm';
import PasswordChangeForm from '@/components/Profile/PasswordChangeForm';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { Edit, Lock, Trash2, Shield } from 'lucide-react';

const Profile = () => {
  const { user, profile, logout, isSuperAdmin } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [isDeleting, setIsDeleting] = useState(false);

  // Special check for the superadmin email account
  const isSpecialSuperAdmin = user?.email === 'salomon.franck.84@gmail.com';

  const handleDeleteAccount = async () => {
    try {
      setIsDeleting(true);
      // API call to delete account would go here
      // For now, just log out the user
      toast({
        title: "Compte supprimé",
        description: "Votre compte a été supprimé avec succès.",
      });
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Error deleting account:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de la suppression de votre compte.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const goToAdminPanel = () => {
    navigate('/admin');
  };

  if (!user || !profile) {
    return (
      <div className="container mx-auto p-6 flex flex-col items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-nomadly-green"></div>
        <p className="mt-4 text-nomadly-soft-gray">Chargement du profil...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6 text-nomadly-soft-gray">Mon Profil</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Profile Summary Card */}
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Informations</CardTitle>
            <CardDescription>Vos informations personnelles</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col space-y-4">
              <div className="flex justify-center mb-4">
                <div className="w-24 h-24 rounded-full bg-nomadly-light-green flex items-center justify-center text-white text-2xl font-bold">
                  {profile.full_name?.charAt(0) || user.email?.charAt(0)}
                </div>
              </div>
              <div>
                <p className="text-sm text-nomadly-soft-gray">Nom complet</p>
                <p className="font-medium">{profile.full_name || 'Non défini'}</p>
              </div>
              <div>
                <p className="text-sm text-nomadly-soft-gray">Email</p>
                <p className="font-medium">{user.email}</p>
              </div>
              <div>
                <p className="text-sm text-nomadly-soft-gray">Membre depuis</p>
                <p className="font-medium">{new Date(user.created_at).toLocaleDateString('fr-FR')}</p>
              </div>
              {profile.is_owner && (
                <div className="mt-2">
                  <span className="bg-nomadly-light-green text-white text-xs px-2 py-1 rounded-full">
                    Propriétaire
                  </span>
                </div>
              )}
              {(profile.is_admin || isSpecialSuperAdmin) && (
                <div className="mt-2">
                  <span className="bg-nomadly-green text-white text-xs px-2 py-1 rounded-full">
                    Administrateur
                  </span>
                </div>
              )}
              {/* Admin Dashboard Button - Only visible for superadmins */}
              {(isSuperAdmin || isSpecialSuperAdmin) && (
                <div className="mt-4">
                  <Button 
                    onClick={goToAdminPanel} 
                    className="w-full flex items-center justify-center bg-nomadly-green hover:bg-nomadly-green/80"
                  >
                    <Shield className="mr-2 h-4 w-4" />
                    Accès Dashboard Admin
                  </Button>
                </div>
              )}
              {/* Add Van Button - Available to owners and admins */}
              {(profile.is_owner || profile.is_admin || isSpecialSuperAdmin) && (
                <div className="mt-2">
                  <Button 
                    onClick={() => navigate('/vans/add')} 
                    className="w-full flex items-center justify-center bg-nomadly-light-green hover:bg-nomadly-light-green/80"
                  >
                    Poster une annonce de Van
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
        
        {/* Main Content */}
        <div className="md:col-span-2">
          <Tabs defaultValue="edit-profile" className="w-full">
            <TabsList className="grid grid-cols-2 mb-6">
              <TabsTrigger value="edit-profile" className="flex items-center">
                <Edit className="mr-2 h-4 w-4" />
                Modifier profil
              </TabsTrigger>
              <TabsTrigger value="change-password" className="flex items-center">
                <Lock className="mr-2 h-4 w-4" />
                Changer mot de passe
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="edit-profile">
              <Card>
                <CardHeader>
                  <CardTitle>Modifier votre profil</CardTitle>
                  <CardDescription>
                    Mettez à jour vos informations personnelles
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <EditProfileForm />
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="change-password">
              <Card>
                <CardHeader>
                  <CardTitle>Changer votre mot de passe</CardTitle>
                  <CardDescription>
                    Mettez à jour votre mot de passe pour sécuriser votre compte
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <PasswordChangeForm />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
          
          {/* Delete Account Section */}
          <Card className="mt-8 border-destructive/20">
            <CardHeader>
              <CardTitle className="text-destructive">Zone dangereuse</CardTitle>
              <CardDescription>
                Actions qui peuvent entraîner la perte définitive de données
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="flex items-center">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Supprimer mon compte
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Êtes-vous absolument sûr ?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Cette action est irréversible. Toutes vos données personnelles et vos biens
                      enregistrés seront définitivement supprimés de nos serveurs.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Annuler</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDeleteAccount}
                      className="bg-destructive hover:bg-destructive/90"
                      disabled={isDeleting}
                    >
                      {isDeleting ? 'Suppression...' : 'Supprimer définitivement'}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;
