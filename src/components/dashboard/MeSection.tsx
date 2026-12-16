import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Camera, 
  Save, 
  Car, 
  FileText, 
  AlertCircle, 
  Check, 
  Mail, 
  Phone, 
  MapPin, 
  AtSign, 
  Globe,
  Trash2, 
  ShieldAlert 
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle,
  AlertDialogTrigger
} from "@/components/ui/alert-dialog";
import { SUPPORTED_LANGUAGES, LANGUAGE_NAMES, LANGUAGE_FLAGS, type SupportedLanguage } from "@/i18n/config";

export const MeSection = () => {
  const { user } = useAuth();
  const { profile, updateProfile, isUpdating } = useProfile(user?.id);
  const { i18n, t } = useTranslation();

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    username: "",
    bio: "",
    phone: "",
    address: "",
    preferred_language: "fr",
    // Permis de conduire
    driving_license_number: "",
    driving_license_expiry: "",
    driving_license_country: "",
    // Infos fiscales
    nif: "",
    date_of_birth: "",
    nationality: "",
  });
  
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();
  const { signOut } = useAuth();

  useEffect(() => {
    if (profile) {
      setFormData({
        first_name: profile.first_name || "",
        last_name: profile.last_name || "",
        username: profile.username || "",
        bio: profile.bio || "",
        phone: profile.phone || "",
        address: profile.address || "",
        preferred_language: profile.preferred_language || "fr",
        driving_license_number: profile.driving_license_number || "",
        driving_license_expiry: profile.driving_license_expiry || "",
        driving_license_country: profile.driving_license_country || "",
        nif: profile.nif || "",
        date_of_birth: profile.date_of_birth || "",
        nationality: profile.nationality || "",
      });
    }
  }, [profile]);

  // Handle language change immediately
  const handleLanguageChange = (lang: string) => {
    setFormData(prev => ({ ...prev, preferred_language: lang }));
    i18n.changeLanguage(lang);
    localStorage.setItem("i18n_language", lang);
    toast.success(t("common.languageChanged") || "Langue mise à jour");
  };

  // Check username availability with debounce
  useEffect(() => {
    const checkUsername = async () => {
      const username = formData.username.trim();
      
      if (!username || username.length < 3) {
        setUsernameError(username && username.length < 3 ? "Minimum 3 caractères" : null);
        return;
      }

      if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        setUsernameError("Lettres, chiffres et _ uniquement");
        return;
      }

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
          setUsernameError("Ce nom est déjà pris");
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
        toast.error("Erreur lors de l'upload de la photo");
        return;
      }
    }

    updateProfile({
      first_name: formData.first_name.trim() || null,
      last_name: formData.last_name.trim() || null,
      username: formData.username.trim() || null,
      bio: formData.bio.trim() || null,
      phone: formData.phone.trim() || null,
      address: formData.address.trim() || null,
      preferred_language: formData.preferred_language || "fr",
      driving_license_number: formData.driving_license_number.trim() || null,
      driving_license_expiry: formData.driving_license_expiry || null,
      driving_license_country: formData.driving_license_country.trim() || null,
      nif: formData.nif.trim() || null,
      date_of_birth: formData.date_of_birth || null,
      nationality: formData.nationality.trim() || null,
      avatar_url: avatarUrl,
    });
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    console.log("Initiating account deletion request to Edge Function: delete-user-data");
    
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error("Vous devez être connecté");
        return;
      }

      const { data, error } = await supabase.functions.invoke('delete-user-data', {
        body: { confirmDelete: true },
        headers: {
          Authorization: `Bearer ${session.access_token}`
        }
      });

      console.log("Edge Function Response Data:", data);
      
      if (error) {
        console.error("Edge Function Invocation Error:", error);
        throw error;
      }

      if (data && data.success) {
        toast.success("Votre compte a été supprimé. Au revoir !");
        await signOut();
        navigate("/");
      } else {
        const errorMsg = data?.error || "Erreur lors de la suppression (Réponse invalide)";
        console.error("Deletion Logic Error:", errorMsg);
        throw new Error(errorMsg);
      }
    } catch (error: any) {
      console.error('Full Deletion Process Error Object:', error);
      
      // Specifically handle common network/connectivity errors
      let errorMessage = error.message || "Erreur lors de la suppression du compte";
      
      if (error.message?.includes("Failed to send a request") || error.name === "FetchError") {
        errorMessage = "Impossible de contacter le serveur. La fonction est-elle déployée ?";
        console.warn("Connectivity issue detected. Please ensure 'supabase functions deploy delete-user-data' has been run.");
      }

      toast.error(errorMessage);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Avatar Section - Grande et centrale */}
        <Card className="overflow-hidden">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <Avatar className="h-28 w-28 border-4 border-primary/20">
                  <AvatarImage src={avatarPreview || profile?.avatar_url || undefined} />
                  <AvatarFallback className="text-3xl bg-primary/10 text-primary">
                    {formData.first_name?.[0]}{formData.last_name?.[0]}
                  </AvatarFallback>
                </Avatar>
                <label
                  htmlFor="avatar-upload"
                  className="absolute -bottom-2 -right-2 h-10 w-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center cursor-pointer hover:bg-primary/90 transition-colors shadow-lg"
                >
                  <Camera className="h-5 w-5" />
                </label>
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarChange}
                />
              </div>
              <p className="text-sm text-muted-foreground">
                Touche pour changer ta photo
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Informations principales */}
        <Card>
          <CardContent className="pt-6 space-y-4">
            {/* Prénom & Nom */}
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="first_name" className="text-base">Prénom</Label>
                <Input
                  id="first_name"
                  value={formData.first_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                  placeholder="Ton prénom"
                  className="h-12 text-base"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last_name" className="text-base">Nom</Label>
                <Input
                  id="last_name"
                  value={formData.last_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                  placeholder="Ton nom"
                  className="h-12 text-base"
                />
              </div>
            </div>

            {/* Username */}
            <div className="space-y-2">
              <Label htmlFor="username" className="text-base flex items-center gap-2">
                <AtSign className="h-4 w-4" />
                Pseudo
              </Label>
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
                  placeholder="ton_pseudo"
                  className="pl-8 h-12 text-base"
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
                <p className="text-sm text-green-600 flex items-center gap-1">
                  <Check className="h-3 w-3" />
                  Disponible
                </p>
              )}
            </div>

            {/* Email (lecture seule) */}
            <div className="space-y-2">
              <Label className="text-base flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Email
              </Label>
              <Input
                value={user?.email || ""}
                disabled
                className="h-12 text-base bg-muted"
              />
              <p className="text-xs text-muted-foreground">L'email ne peut pas être modifié</p>
            </div>

            {/* Téléphone */}
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-base flex items-center gap-2">
                <Phone className="h-4 w-4" />
                Téléphone
              </Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="+33 6 12 34 56 78"
                className="h-12 text-base"
              />
            </div>

            {/* Adresse */}
            <div className="space-y-2">
              <Label htmlFor="address" className="text-base flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Ville
              </Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                placeholder="Où habites-tu ?"
                className="h-12 text-base"
              />
            </div>

            {/* Language Selector */}
            <div className="space-y-2">
              <Label className="text-base flex items-center gap-2">
                <Globe className="h-4 w-4" />
                🌍 Langue
              </Label>
              <Select
                value={formData.preferred_language}
                onValueChange={handleLanguageChange}
              >
                <SelectTrigger className="h-12 text-base">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <SelectItem key={lang} value={lang} className="text-base">
                      <span className="flex items-center gap-2">
                        <span>{LANGUAGE_FLAGS[lang]}</span>
                        <span>{LANGUAGE_NAMES[lang]}</span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Bio */}
            <div className="space-y-2">
              <Label htmlFor="bio" className="text-base">📝 Parle-nous de toi</Label>
              <Textarea
                id="bio"
                value={formData.bio}
                onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                placeholder="J'adore voyager en camping-car..."
                className="min-h-[100px] text-base resize-none"
              />
            </div>
          </CardContent>
        </Card>

        {/* Accordéons pour infos avancées */}
        <Accordion type="single" collapsible className="space-y-2">
          {/* Permis de conduire */}
          <AccordionItem value="driving-license" className="border rounded-lg px-4">
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center gap-3 text-base">
                <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <Car className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <span>🚗 Mon permis de conduire</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-4 pt-2 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="driving_license_number">Numéro de permis</Label>
                <Input
                  id="driving_license_number"
                  value={formData.driving_license_number}
                  onChange={(e) => setFormData(prev => ({ ...prev, driving_license_number: e.target.value }))}
                  placeholder="123456789"
                  className="h-12"
                />
              </div>
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="driving_license_expiry">Date d'expiration</Label>
                  <Input
                    id="driving_license_expiry"
                    type="date"
                    value={formData.driving_license_expiry}
                    onChange={(e) => setFormData(prev => ({ ...prev, driving_license_expiry: e.target.value }))}
                    className="h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="driving_license_country">Pays</Label>
                  <Input
                    id="driving_license_country"
                    value={formData.driving_license_country}
                    onChange={(e) => setFormData(prev => ({ ...prev, driving_license_country: e.target.value }))}
                    placeholder="France"
                    className="h-12"
                  />
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Infos pour la location */}
          <AccordionItem value="rental-info" className="border rounded-lg px-4">
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center gap-3 text-base">
                <div className="h-10 w-10 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                </div>
                <span>📄 Infos pour la location</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-4 pt-2 space-y-4">
              <p className="text-sm text-muted-foreground">
                Ces informations sont nécessaires pour établir le contrat de location.
              </p>
              <div className="space-y-2">
                <Label htmlFor="date_of_birth">Date de naissance</Label>
                <Input
                  id="date_of_birth"
                  type="date"
                  value={formData.date_of_birth}
                  onChange={(e) => setFormData(prev => ({ ...prev, date_of_birth: e.target.value }))}
                  className="h-12"
                />
              </div>
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="nationality">Nationalité</Label>
                  <Input
                    id="nationality"
                    value={formData.nationality}
                    onChange={(e) => setFormData(prev => ({ ...prev, nationality: e.target.value }))}
                    placeholder="Française"
                    className="h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nif">NIF / Numéro fiscal</Label>
                  <Input
                    id="nif"
                    value={formData.nif}
                    onChange={(e) => setFormData(prev => ({ ...prev, nif: e.target.value }))}
                    placeholder="Optionnel"
                    className="h-12"
                  />
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* Bouton Enregistrer */}
        <Button 
          type="submit" 
          size="lg"
          className="w-full h-14 text-lg"
          disabled={isUpdating || !!usernameError || checkingUsername}
        >
          <Save className="h-5 w-5 mr-2" />
          {isUpdating ? "Enregistrement..." : "💾 Enregistrer"}
        </Button>
      </form>

      {/* Danger Zone */}
      <div className="mt-12 pt-8 border-t">
        <Card className="border-destructive/20 bg-destructive/5 overflow-hidden">
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-center gap-3 text-destructive">
              <ShieldAlert className="h-6 w-6" />
              <h3 className="text-lg font-bold">Zone de danger</h3>
            </div>
            
            <p className="text-sm text-muted-foreground">
              La suppression de votre compte est définitive. Toutes vos données personnelles seront anonymisées et vos contenus communautaires seront effacés conformément au RGPD.
            </p>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full h-12">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Supprimer mon compte définitivement
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Êtes-vous absolument sûr ?</AlertDialogTitle>
                  <AlertDialogDescription className="space-y-4">
                    <p>
                      Cette action est irréversible. Elle supprimera votre accès à Nomadly et anonymisera vos données personnelles.
                    </p>
                    <div className="space-y-2 pt-2">
                      <Label htmlFor="confirm-delete" className="text-xs font-bold uppercase text-muted-foreground tracking-widest">
                        Tapez "SUPPRIMER" ou "DELETE" pour confirmer / Type "DELETE" or "SUPPRIMER" to confirm
                      </Label>
                      <Input
                        id="confirm-delete"
                        value={deleteConfirmation}
                        onChange={(e) => setDeleteConfirmation(e.target.value)}
                        placeholder="SUPPRIMER / DELETE"
                        className="border-destructive/50 focus-visible:ring-destructive"
                      />
                    </div>
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel onClick={() => setDeleteConfirmation("")}>Annuler</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteAccount}
                    disabled={(deleteConfirmation.trim().toUpperCase() !== "SUPPRIMER" && deleteConfirmation.trim().toUpperCase() !== "DELETE") || isDeleting}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    {isDeleting ? "Suppression..." : "Confirmer la suppression"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
