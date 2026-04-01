import { AlertCircle, Plus, Edit, Eye, MapPin, CheckCircle2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Campervan } from "@/hooks/useCampervans";
import { useNavigate } from "react-router-dom";
import { useCreateOwnerSubscription } from "@/hooks/useOwnerSubscription";
import { useDeleteCampervan } from "@/hooks/useOwnerCampervans";
import { Capacitor } from "@capacitor/core";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface CampervanManagementProps {
  campervans: Campervan[];
}

const CampervanManagement = ({ campervans }: CampervanManagementProps) => {
  const navigate = useNavigate();
  const { mutate: createSubscription, isPending: isSubscribing } = useCreateOwnerSubscription();
  const { mutate: deleteCampervan, isPending: isDeleting } = useDeleteCampervan();

  const handleSubscribe = (campervanId: string) => {
    if (Capacitor.isNativePlatform()) {
      // Future-proofing for RevenueCat
      console.log("RevenueCat IAP not yet implemented");
      alert("Achat intégré pour application mobile en cours de préparation (RevenueCat).");
    } else {
      createSubscription(campervanId);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold">Mes camping-cars</h2>
        <Button onClick={() => navigate("/add-campervan")} className="w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" />
          <span className="hidden xs:inline">Ajouter un camping-car</span>
          <span className="xs:hidden">Ajouter</span>
        </Button>
      </div>

      {campervans.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">
              Vous n'avez pas encore de camping-car
            </p>
            <Button onClick={() => navigate("/add-campervan")}>
              <Plus className="w-4 h-4 mr-2" />
              Ajouter votre premier camping-car
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {campervans.map((campervan) => (
            <Card key={campervan.id} className="overflow-hidden">
              <img
                src={campervan.main_photo_url || "/placeholder.svg"}
                alt={campervan.name}
                className="w-full h-48 object-cover"
                onError={(e) => {
                  e.currentTarget.src = "/placeholder.svg";
                }}
              />
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{campervan.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {campervan.brand} {campervan.model} ({campervan.year})
                    </p>
                  </div>
                  <div className="flex flex-col gap-1 items-end">
                    <Badge variant={campervan.is_active ? "default" : "secondary"}>
                      {campervan.is_active ? "Actif" : "Inactif"}
                    </Badge>
                    {campervan.subscription_status === "active" || campervan.subscription_status === "trialing" ? (
                      <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-none">
                        Abonné
                      </Badge>
                    ) : (
                      <Badge variant="destructive" className="flex gap-1 items-center">
                        <AlertCircle className="w-3 h-3" />
                        Non Diffusé
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4 mr-2" />
                  {campervan.location_city}, {campervan.location_country}
                </div>

                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-bold">{campervan.price_per_day}€/jour</p>
                  </div>

                  {(!campervan.subscription_status || campervan.subscription_status === "inactive" || campervan.subscription_status === "canceled" || campervan.subscription_status === "expired") && (
                    <div className="bg-primary/5 rounded-lg p-3 border border-primary/20 space-y-3">
                      <p className="text-xs text-muted-foreground">Pour apparaître dans les résultats :</p>
                      <Button
                        className="w-full relative overflow-hidden group"
                        onClick={() => handleSubscribe(campervan.id)}
                        disabled={isSubscribing}
                      >
                        <span className="relative z-10 flex items-center justify-center font-semibold">
                          Activer l'annonce - 39€/mois
                        </span>
                        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out" />
                      </Button>
                      <p className="text-[10px] text-center text-green-600 font-semibold uppercase flex items-center justify-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        6 Premiers Mois Offerts
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex py-2 gap-2 mt-2 border-t border-border">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => navigate(`/campervans/${campervan.id}`)}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Voir
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={() => navigate(`/edit-campervan/${campervan.id}`)}
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Modifier
                  </Button>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        disabled={isDeleting}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Supprimer ce véhicule ?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Cette action est irréversible. Les photos et les données de l'annonce seront définitivement effacées de nos serveurs.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => deleteCampervan(campervan.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Supprimer définitivement
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default CampervanManagement;