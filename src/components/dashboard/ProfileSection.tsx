import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { User, Mail, Phone, MapPin, FileText, Calendar, IdCard } from "lucide-react";

interface ProfileData {
  first_name: string;
  last_name: string;
  phone: string;
  bio: string;
  address: string;
  nif: string;
  date_of_birth: string;
  nationality: string;
  driving_license_number: string;
  driving_license_expiry: string;
  driving_license_country: string;
}

interface ProfileSectionProps {
  formData: ProfileData;
  setFormData: (data: ProfileData) => void;
  handleProfileUpdate: (e: React.FormEvent) => void;
  isUpdating: boolean;
  userEmail?: string;
}

export const ProfileSection = ({ 
  formData, 
  setFormData, 
  handleProfileUpdate, 
  isUpdating,
  userEmail 
}: ProfileSectionProps) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Mon profil</h2>
        <p className="text-muted-foreground">Gérez vos informations personnelles</p>
      </div>

      <Card className="border-border/50 bg-gradient-to-br from-card to-muted/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            Informations personnelles
          </CardTitle>
          <CardDescription>
            Mettez à jour vos informations de profil
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleProfileUpdate} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="first_name">Prénom</Label>
                <Input
                  id="first_name"
                  placeholder="Votre prénom"
                  value={formData.first_name}
                  onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                  className="border-border/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last_name">Nom</Label>
                <Input
                  id="last_name"
                  placeholder="Votre nom"
                  value={formData.last_name}
                  onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                  className="border-border/50"
                />
              </div>
            </div>

            {userEmail && (
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="flex items-center gap-2 px-3 py-2 bg-muted/50 rounded-lg border border-border/50">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{userEmail}</span>
                </div>
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="phone">Téléphone</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+351 XXX XXX XXX"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="pl-10 border-border/50"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                placeholder="Parlez-nous de vous et de votre passion pour les voyages..."
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                rows={4}
                className="border-border/50 resize-none"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Adresse complète</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Textarea
                  id="address"
                  placeholder="Rue, Ville, Code postal, Pays"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  rows={2}
                  className="pl-10 border-border/50 resize-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nif">NIF / Numéro fiscal</Label>
                <div className="relative">
                  <FileText className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="nif"
                    placeholder="123456789"
                    value={formData.nif}
                    onChange={(e) => setFormData({ ...formData, nif: e.target.value })}
                    className="pl-10 border-border/50"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="date_of_birth">Date de naissance</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="date_of_birth"
                    type="date"
                    value={formData.date_of_birth}
                    onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                    className="pl-10 border-border/50"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="nationality">Nationalité</Label>
              <Select
                value={formData.nationality}
                onValueChange={(value) => setFormData({ ...formData, nationality: value })}
              >
                <SelectTrigger className="border-border/50">
                  <SelectValue placeholder="Sélectionnez votre nationalité" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PT">Portugal</SelectItem>
                  <SelectItem value="FR">France</SelectItem>
                  <SelectItem value="ES">Espagne</SelectItem>
                  <SelectItem value="IT">Italie</SelectItem>
                  <SelectItem value="DE">Allemagne</SelectItem>
                  <SelectItem value="UK">Royaume-Uni</SelectItem>
                  <SelectItem value="NL">Pays-Bas</SelectItem>
                  <SelectItem value="BE">Belgique</SelectItem>
                  <SelectItem value="other">Autre</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Button
              type="submit" 
              disabled={isUpdating}
              size="lg"
              className="w-full md:w-auto"
            >
              {isUpdating ? "Enregistrement..." : "Enregistrer les modifications"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-border/50 bg-gradient-to-br from-card to-muted/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IdCard className="h-5 w-5 text-primary" />
            Permis de conduire
          </CardTitle>
          <CardDescription>
            Informations nécessaires pour la location de véhicules
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleProfileUpdate} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="driving_license_number">Numéro de permis</Label>
                <Input
                  id="driving_license_number"
                  placeholder="ABC123456"
                  value={formData.driving_license_number}
                  onChange={(e) => setFormData({ ...formData, driving_license_number: e.target.value })}
                  className="border-border/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="driving_license_expiry">Date d'expiration</Label>
                <Input
                  id="driving_license_expiry"
                  type="date"
                  value={formData.driving_license_expiry}
                  onChange={(e) => setFormData({ ...formData, driving_license_expiry: e.target.value })}
                  className="border-border/50"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="driving_license_country">Pays de délivrance</Label>
              <Select
                value={formData.driving_license_country}
                onValueChange={(value) => setFormData({ ...formData, driving_license_country: value })}
              >
                <SelectTrigger className="border-border/50">
                  <SelectValue placeholder="Sélectionnez le pays" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PT">Portugal</SelectItem>
                  <SelectItem value="FR">France</SelectItem>
                  <SelectItem value="ES">Espagne</SelectItem>
                  <SelectItem value="IT">Italie</SelectItem>
                  <SelectItem value="DE">Allemagne</SelectItem>
                  <SelectItem value="UK">Royaume-Uni</SelectItem>
                  <SelectItem value="NL">Pays-Bas</SelectItem>
                  <SelectItem value="BE">Belgique</SelectItem>
                  <SelectItem value="other">Autre</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button 
              type="submit" 
              disabled={isUpdating}
              size="lg"
              className="w-full md:w-auto"
            >
              {isUpdating ? "Enregistrement..." : "Enregistrer les modifications"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
