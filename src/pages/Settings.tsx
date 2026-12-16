import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, User, AtSign, Save, Camera, AlertCircle, Bell, Shield } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { NotificationPreferences } from "@/components/settings/NotificationPreferences";
import { DataPrivacySection } from "@/components/settings/DataPrivacySection";
import { edlDb } from "@/lib/edlDb";
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle 
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Trash2, AlertTriangle, Loader2 } from "lucide-react";
import SEOHead from "@/components/SEOHead";

const Settings = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { profile, isLoading, updateProfile, isUpdating } = useProfile(user?.id);

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    username: "",
    bio: "",
    phone: "",
    address: "",
  });
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormData({
        first_name: profile.first_name || "",
        last_name: profile.last_name || "",
        username: profile.username || "",
        bio: profile.bio || "",
        phone: profile.phone || "",
        address: profile.address || "",
      });
    }
  }, [profile]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  // Check username availability with debounce
  useEffect(() => {
    const checkUsername = async () => {
      const username = formData.username.trim();
      
      if (!username || username.length < 3) {
        setUsernameError(username && username.length < 3 ? "Minimum 3 caractères" : null);
        return;
      }

      // Check format
      if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        setUsernameError("Lettres, chiffres et _ uniquement");
        return;
      }

      // Skip if same as current
      if (profile?.username === username) {
        setUsernameError(null);
        return;
      }

      setCheckingUsername(true);
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('id')
          .eq('username', username)
          .neq('id', user?.id || '')
          .maybeSingle();

        if (error) throw error;
        
        if (data) {
          setUsernameError("Ce nom d'utilisateur est déjà pris");
        } else {
          setUsernameError(null);
        }
      } catch (error) {
        console.error('Error checking username:', error);
      } finally {
        setCheckingUsername(false);
      }
    };

    const timeoutId = setTimeout(checkUsername, 500);
    return () => clearTimeout(timeoutId);
  }, [formData.username, profile?.username, user?.id]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onload = () => setAvatarPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (usernameError || checkingUsername) return;

    let avatarUrl = profile?.avatar_url;

    // Upload new avatar if selected
    if (avatarFile && user) {
      try {
        const fileExt = avatarFile.name.split('.').pop();
        const filePath = `${user.id}/avatar.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('community-photos')
          .upload(filePath, avatarFile, { upsert: true });

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('community-photos')
          .getPublicUrl(filePath);

        avatarUrl = publicUrl;
      } catch (error) {
        console.error('Error uploading avatar:', error);
        toast.error("Erreur lors de l'upload de l'avatar");
      }
    }

    updateProfile({
      first_name: formData.first_name.trim() || null,
      last_name: formData.last_name.trim() || null,
      username: formData.username.trim() || null,
      bio: formData.bio.trim() || null,
      phone: formData.phone.trim() || null,
      address: formData.address.trim() || null,
      avatar_url: avatarUrl,
    });
  };
  
  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error("Vous devez être connecté");
        return;
      }

      const response = await supabase.functions.invoke("delete-user-data", {
        body: { confirmDelete: true },
        headers: {
          Authorization: `Bearer ${session.access_token}`
        }
      });

      if (response.error) {
        throw response.error;
      }

      // Nettoyage complet des données locales pour RGPD & conformité Apple App Review
      localStorage.clear();
      sessionStorage.clear();
      try {
        window.indexedDB.deleteDatabase('edl_universal_db');
      } catch (err) {
        console.error("Error deleting offline IndexedDB database:", err);
      }

      toast.success("Votre compte a été supprimé");
      await supabase.auth.signOut();
      navigate("/");
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Erreur lors de la suppression du compte");
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <SEOHead title="Chargement des paramètres..." noIndex={true} />
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8 pt-[calc(6rem+env(safe-area-inset-top,0px))] md:pt-[calc(7rem+env(safe-area-inset-top,0px))]">
          <Skeleton className="h-8 w-48 mb-6" />
          <Skeleton className="h-96 w-full max-w-2xl" />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEOHead title="Paramètres du profil | Nomadly" description="Gérez votre compte et vos préférences sur Nomadly." noIndex={true} />
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8 pt-[calc(6rem+env(safe-area-inset-top,0px))] md:pt-[calc(7rem+env(safe-area-inset-top,0px))]">
        <Button
          variant="ghost"
          className="mb-6"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>

        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">Paramètres du profil</h1>
          <p className="text-muted-foreground mb-8">
            Gérez vos informations personnelles et votre identité sur Nomadly
          </p>

          <Tabs defaultValue="account" className="space-y-6">
            <TabsList className="w-full sm:w-auto overflow-x-auto flex">
              <TabsTrigger value="account">
                <Trash2 className="h-4 w-4 mr-2" />
                Compte
              </TabsTrigger>
              <TabsTrigger value="profile">
                <User className="h-4 w-4 mr-2" />
                Profil
              </TabsTrigger>
              <TabsTrigger value="username">
                <AtSign className="h-4 w-4 mr-2" />
                Nom d'utilisateur
              </TabsTrigger>
            <TabsTrigger value="notifications">
                <Bell className="h-4 w-4 mr-2" />
                Notifications
              </TabsTrigger>
              <TabsTrigger value="privacy">
                <Shield className="h-4 w-4 mr-2" />
                Données
              </TabsTrigger>
            </TabsList>

            <TabsContent value="profile">
              <Card>
                <CardHeader>
                  <CardTitle>Informations personnelles</CardTitle>
                  <CardDescription>
                    Ces informations seront visibles sur votre profil communautaire
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Avatar */}
                    <div className="flex items-center gap-6">
                      <div className="relative">
                        <Avatar className="h-20 w-20">
                          <AvatarImage src={avatarPreview || profile?.avatar_url || undefined} />
                          <AvatarFallback className="text-xl bg-primary/10 text-primary">
                            {formData.first_name?.[0]}{formData.last_name?.[0]}
                          </AvatarFallback>
                        </Avatar>
                        <label
                          htmlFor="avatar-upload"
                          className="absolute -bottom-1 -right-1 h-8 w-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center cursor-pointer hover:bg-primary/90 transition-colors"
                        >
                          <Camera className="h-4 w-4" />
                        </label>
                        <input
                          id="avatar-upload"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleAvatarChange}
                        />
                      </div>
                      <div>
                        <p className="font-medium">Photo de profil</p>
                        <p className="text-sm text-muted-foreground">
                          JPG, PNG ou GIF. Max 2MB.
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="first_name">Prénom</Label>
                        <Input
                          id="first_name"
                          value={formData.first_name}
                          onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                          placeholder="Votre prénom"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="last_name">Nom</Label>
                        <Input
                          id="last_name"
                          value={formData.last_name}
                          onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                          placeholder="Votre nom"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        value={formData.bio}
                        onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                        placeholder="Parlez-nous de vous..."
                        className="min-h-[100px]"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="phone">Téléphone</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                          placeholder="+33 6 12 34 56 78"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="address">Adresse</Label>
                        <Input
                          id="address"
                          value={formData.address}
                          onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                          placeholder="Votre ville"
                        />
                      </div>
                    </div>

                    <Button type="submit" disabled={isUpdating || !!usernameError}>
                      <Save className="h-4 w-4 mr-2" />
                      {isUpdating ? "Enregistrement..." : "Enregistrer"}
                    </Button>
                  </form>

                  {/* Danger Zone */}
                  <div className="mt-12 pt-8 border-t border-destructive/20">
                    <h3 className="text-sm font-semibold text-destructive uppercase tracking-wider mb-4">
                      Zone de danger
                    </h3>
                    <Card className="border-destructive/30 bg-destructive/5">
                      <CardHeader className="pb-4">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-5 w-5 text-destructive" />
                          <CardTitle className="text-lg text-destructive">Supprimer le compte</CardTitle>
                        </div>
                        <CardDescription>
                          Cette action est irréversible. Toutes vos données seront définitivement effacées.
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Button 
                          variant="destructive" 
                          onClick={() => setShowDeleteDialog(true)}
                          className="w-full sm:w-auto"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Supprimer mon compte Nomadly
                        </Button>
                      </CardContent>
                    </Card>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ===== COMPTE TAB — Account Deletion (Apple requirement 5.1.1v) ===== */}
            <TabsContent value="account">
              <div className="space-y-6">
                <Alert className="border-destructive/50 bg-destructive/5">
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                  <AlertDescription className="text-destructive font-medium">
                    La suppression de compte est définitive et irréversible. Toutes vos données personnelles seront effacées.
                  </AlertDescription>
                </Alert>

                <Card className="border-destructive/30">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-destructive" />
                      <CardTitle className="text-destructive">Supprimer mon compte</CardTitle>
                    </div>
                    <CardDescription>
                      En supprimant votre compte Nomadly, vous perdrez définitivement accès à tous vos services, annonces et données.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ul className="text-sm text-muted-foreground space-y-2 list-disc pl-4">
                      <li>Vos données personnelles seront supprimées</li>
                      <li>Vos publications et commentaires seront effacés</li>
                      <li>Vos réservations passées seront anonymisées</li>
                      <li>Vous ne pourrez plus récupérer votre compte</li>
                      <li>Les données financières (factures) sont conservées 5 ans conformément à la loi</li>
                    </ul>
                    <Button
                      id="delete-account-btn"
                      variant="destructive"
                      onClick={() => setShowDeleteDialog(true)}
                      className="w-full"
                      style={{ touchAction: 'manipulation' }}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Supprimer définitivement mon compte Nomadly
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="username">
              <Card>
                <CardHeader>
                  <CardTitle>Nom d'utilisateur</CardTitle>
                  <CardDescription>
                    Votre @username unique permet aux autres de vous mentionner dans les commentaires
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="username">Nom d'utilisateur</Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                          @
                        </span>
                        <Input
                          id="username"
                          value={formData.username}
                          onChange={(e) => setFormData(prev => ({ 
                            ...prev, 
                            username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '')
                          }))}
                          placeholder="votre_username"
                          className="pl-8"
                          maxLength={30}
                        />
                      </div>
                      {usernameError && (
                        <p className="text-sm text-destructive flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />
                          {usernameError}
                        </p>
                      )}
                      {checkingUsername && (
                        <p className="text-sm text-muted-foreground">Vérification...</p>
                      )}
                      {!usernameError && !checkingUsername && formData.username && formData.username.length >= 3 && (
                        <p className="text-sm text-green-600">Nom d'utilisateur disponible</p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        3-30 caractères. Lettres, chiffres et underscores uniquement.
                      </p>
                    </div>

                    <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                      <p className="text-sm font-medium">Comment utiliser les mentions</p>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Tapez @ suivi d'un nom d'utilisateur dans un commentaire</li>
                        <li>• La personne recevra une notification</li>
                        <li>• Exemple: @{formData.username || "username"} je t'ai mentionné !</li>
                      </ul>
                    </div>

                    <Button 
                      type="submit" 
                      disabled={isUpdating || !!usernameError || checkingUsername}
                    >
                      <Save className="h-4 w-4 mr-2" />
                      {isUpdating ? "Enregistrement..." : "Enregistrer"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notifications">
              <NotificationPreferences />
            </TabsContent>

            <TabsContent value="privacy">
              {user && <DataPrivacySection userId={user.id} />}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Confirmer la suppression du compte
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3">
              <p>
                Cette action est <strong>définitive et irréversible</strong>. En supprimant votre compte :
              </p>
              <ul className="list-disc pl-4 space-y-1 text-sm">
                <li>Vos données personnelles seront supprimées</li>
                <li>Vos publications et commentaires seront effacés</li>
                <li>Vos réservations passées seront anonymisées</li>
                <li>Vous ne pourrez plus récupérer votre compte</li>
              </ul>
              <p className="text-sm">
                Les données financières (factures, paiements) sont conservées 5 ans conformément à la loi portugaise.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAccount}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Suppression...
                </>
              ) : (
                "Supprimer définitivement"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Footer />
    </div>
  );
};

export default Settings;
