import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { Download, Trash2, Shield, FileDown, AlertTriangle, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

interface DataPrivacySectionProps {
  userId: string;
}

export const DataPrivacySection = ({ userId }: DataPrivacySectionProps) => {
  const navigate = useNavigate();
  const [isExporting, setIsExporting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const handleExportData = async () => {
    setIsExporting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error("Vous devez être connecté");
        return;
      }

      const response = await supabase.functions.invoke("export-user-data", {
        headers: {
          Authorization: `Bearer ${session.access_token}`
        }
      });

      if (response.error) {
        throw response.error;
      }

      // Create downloadable file
      const blob = new Blob([JSON.stringify(response.data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nomadly-data-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success("Vos données ont été exportées avec succès");
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Erreur lors de l'export des données");
    } finally {
      setIsExporting(false);
    }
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

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <CardTitle>Données personnelles</CardTitle>
          </div>
          <CardDescription>
            Gérez vos données conformément au RGPD (Règlement Général sur la Protection des Données)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* GDPR Rights Info */}
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription className="text-sm">
              Conformément aux articles 15 à 22 du RGPD, vous disposez de droits sur vos données personnelles : 
              accès, rectification, effacement, portabilité et opposition.
            </AlertDescription>
          </Alert>

          {/* Export Data Section */}
          <div className="p-4 border border-border rounded-lg space-y-3">
            <div className="flex items-start gap-3">
              <FileDown className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <h3 className="font-medium">Télécharger mes données</h3>
                <p className="text-sm text-muted-foreground">
                  Recevez une copie de toutes vos données personnelles au format JSON. 
                  Inclut votre profil, réservations, avis, messages et activité communautaire.
                </p>
              </div>
            </div>
            <Button 
              variant="outline" 
              onClick={handleExportData}
              disabled={isExporting}
              className="w-full sm:w-auto"
            >
              {isExporting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Export en cours...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Télécharger mes données
                </>
              )}
            </Button>
          </div>

          {/* Delete Account Section */}
          <div className="p-4 border border-destructive/30 bg-destructive/5 rounded-lg space-y-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-destructive mt-0.5" />
              <div className="flex-1">
                <h3 className="font-medium text-destructive">Supprimer mon compte</h3>
                <p className="text-sm text-muted-foreground">
                  Cette action est irréversible. Vos données personnelles seront supprimées conformément à l'article 17 du RGPD.
                  Les données financières sont conservées 5 ans pour les obligations légales.
                </p>
              </div>
            </div>
            <Button 
              variant="destructive" 
              onClick={() => setShowDeleteDialog(true)}
              className="w-full sm:w-auto"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Supprimer mon compte
            </Button>
          </div>

          {/* Legal Contact */}
          <div className="text-xs text-muted-foreground space-y-1">
            <p><strong>Délégué à la protection des données :</strong> nomadly.portugal@gmail.com</p>
            <p><strong>Base légale :</strong> Contrat (Art. 6.1.b) et consentement (Art. 6.1.a) du RGPD</p>
            <p>
              <strong>Réclamation :</strong> Vous pouvez contacter la CNPD (Portugal) ou l'autorité de protection des données de votre pays.
            </p>
          </div>
        </CardContent>
      </Card>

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
    </>
  );
};
