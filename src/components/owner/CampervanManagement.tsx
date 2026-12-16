import { AlertCircle, Plus, Edit, Eye, MapPin, CheckCircle2, Trash2, QrCode, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Campervan } from "@/hooks/useCampervans";
import { useNavigate } from "react-router-dom";
import { useCreateOwnerSubscription } from "@/hooks/useOwnerSubscription";
import { useDeleteCampervan, useUpdateCampervan } from "@/hooks/useOwnerCampervans";
import { Capacitor } from "@capacitor/core";
import { cn } from "@/lib/utils";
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
import { QRCodeModal } from "./QRCodeModal";
import { useState } from "react";

interface CampervanManagementProps {
  campervans: Campervan[];
}

const CampervanManagement = ({ campervans }: CampervanManagementProps) => {
  const navigate = useNavigate();
  const { mutate: createSubscription, isPending: isSubscribing } = useCreateOwnerSubscription();
  const { mutate: deleteCampervan, isPending: isDeleting } = useDeleteCampervan();
  const { mutate: updateCampervan, isPending: isUpdating } = useUpdateCampervan();
  const [selectedQR, setSelectedQR] = useState<{ id: string, name: string } | null>(null);

  const handleSubscribe = (campervanId: string) => {
    if (Capacitor.isNativePlatform()) {
      // Free activation on native platforms (iOS)
      updateCampervan({
        id: campervanId,
        updates: { subscription_status: "active" }
      });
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
          <CardContent className="py-12 text-center text-muted-foreground">
            <p className="mb-4">Vous n'avez pas encore de camping-car</p>
            <Button onClick={() => navigate("/add-campervan")}>
              <Plus className="w-4 h-4 mr-2" />
              Ajouter votre premier camping-car
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
          {campervans.map((campervan) => (
            <Card key={campervan.id} className="group relative overflow-hidden border-none shadow-md hover:shadow-xl transition-all duration-300 rounded-2xl bg-background">
              <div className="relative aspect-[4/3] overflow-hidden">
                {campervan.main_photo_url ? (
                  <img
                    src={campervan.main_photo_url}
                    alt={campervan.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    onError={(e) => {
                      e.currentTarget.src = "/placeholder.svg";
                    }}
                  />
                ) : (
                  <div className="w-full h-full bg-slate-50 flex flex-col items-center justify-center p-6 text-center space-y-3">
                    <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-100">
                      <ImageIcon className="w-8 h-8 text-slate-300" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Photo manquante</p>
                      <p className="text-[9px] text-slate-400 px-4 leading-tight">Éditez l'annonce pour définir une photo principale</p>
                    </div>
                  </div>
                )}
                {/* Badges Overlay */}
                <div className="absolute top-3 right-3 flex flex-col gap-2 items-end">
                  <Badge className={cn("backdrop-blur-md border-none px-3 py-1 shadow-sm", campervan.is_active ? "bg-emerald-500/80 text-white" : "bg-slate-500/80 text-white")}>
                    {campervan.is_active ? "Actif" : "Inactif"}
                  </Badge>
                  {campervan.subscription_status === "active" || campervan.subscription_status === "trialing" ? (
                    <Badge className="bg-white/90 backdrop-blur-sm text-emerald-600 border-none shadow-sm px-3 py-1 font-bold">
                      Abonné
                    </Badge>
                  ) : (
                    <Badge className="bg-destructive/90 backdrop-blur-sm text-white border-none shadow-sm px-3 py-1 flex gap-1 items-center font-medium">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Off
                    </Badge>
                  )}
                </div>

                {/* Delete Button Overlay (visible on hover) */}
                <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        size="icon"
                        variant="destructive"
                        className="h-8 w-8 rounded-full shadow-lg"
                        disabled={isDeleting}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="rounded-3xl">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Supprimer ce véhicule ?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Cette action est irréversible. Les photos et les données de l'annonce seront définitivement effacées de nos serveurs.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="rounded-xl">Annuler</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => deleteCampervan(campervan.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-xl"
                        >
                          Supprimer définitivement
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>

              <CardContent className="p-5 space-y-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold tracking-tight line-clamp-1">{campervan.name}</h3>
                  <p className="text-sm text-muted-foreground flex items-center gap-1 font-medium">
                    {campervan.brand} {campervan.model} <span className="opacity-50">•</span> {campervan.year}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center text-sm font-medium text-muted-foreground">
                    <MapPin className="w-3.5 h-3.5 mr-1 text-primary/60" />
                    {campervan.location_city}
                  </div>
                  <p className="text-xl font-black text-primary">{campervan.price_per_day}€<span className="text-xs font-normal text-muted-foreground">/j</span></p>
                </div>

                 {(!campervan.subscription_status || campervan.subscription_status === "inactive" || campervan.subscription_status === "canceled" || campervan.subscription_status === "expired") && (
                  <div className="bg-primary/5 rounded-2xl p-4 border border-primary/20 space-y-3">
                    <p className="text-xs text-muted-foreground font-medium">
                      {Capacitor.isNativePlatform() 
                        ? "Activez votre annonce instantanément :" 
                        : "Pour apparaître dans les résultats :"}
                    </p>
                    <Button
                      className="w-full relative overflow-hidden group/btn shadow-sm h-10 rounded-xl"
                      onClick={() => handleSubscribe(campervan.id)}
                      disabled={isSubscribing || isUpdating}
                    >
                      <span className="relative z-10 flex items-center justify-center font-bold text-sm">
                        {Capacitor.isNativePlatform() 
                          ? "Activer l'annonce gratuitement" 
                          : "Activer l'annonce - 39€"}
                      </span>
                      <div className="absolute inset-0 bg-white/20 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-300 ease-in-out" />
                    </Button>
                  </div>
                )}

                <div className="grid grid-cols-4 gap-2 mt-4 pt-4 border-t border-muted/50">
                  <Button
                    size="sm"
                    variant="outline"
                    className="col-span-1 p-0 rounded-xl hover:bg-primary/5 hover:text-primary transition-all border-muted"
                    onClick={() => navigate(`/campervans/${campervan.id}`)}
                    title="Voir l'annonce"
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    className="col-span-2 rounded-xl font-bold"
                    onClick={() => navigate(`/edit-campervan/${campervan.id}`)}
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Editer
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    className="col-span-1 p-0 rounded-xl border-emerald-100 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-all font-semibold"
                    onClick={() => setSelectedQR({ id: campervan.id, name: campervan.name })}
                    title="Générer Sticker QR"
                  >
                    <QrCode className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      <QRCodeModal
        isOpen={!!selectedQR}
        onClose={() => setSelectedQR(null)}
        campervanName={selectedQR?.name || ""}
        campervanId={selectedQR?.id || ""}
      />
    </div>
  );
};

export default CampervanManagement;