import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Tables } from "@/integrations/supabase/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Eye,
  CheckCircle,
  XCircle,
  Search,
  MapPin,
  Users,
  Calendar,
  AlertCircle,
  Star,
  Zap,
  Gift
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

type CampervanWithOwner = Tables<"campervans"> & {
  subscription_status?: string | null;
  owner_profile?: {
    id: string;
    first_name: string | null;
    last_name: string | null;
  };
};

export const AdminCampervanModeration = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCampervan, setSelectedCampervan] = useState<CampervanWithOwner | null>(null);
  const [showPendingOnly, setShowPendingOnly] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: campervans, isLoading } = useQuery<CampervanWithOwner[]>({
    queryKey: ["admin-campervans"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("campervans")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Récupérer les profils des propriétaires
      if (data) {
        const ownerIds = [...new Set(data.map(c => c.owner_id))];
        const { data: profiles } = await supabase
          .from("profiles")
          .select("id, first_name, last_name")
          .in("id", ownerIds);

        // Fusionner les données
        return data.map(campervan => ({
          ...campervan,
          owner_profile: profiles?.find(p => p.id === campervan.owner_id)
        })) as CampervanWithOwner[];
      }

      return [] as CampervanWithOwner[];
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const { error } = await supabase
        .from("campervans")
        .update({ is_active: !isActive })
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-campervans"] });
      toast({
        title: "Statut modifié",
        description: "Le statut du camping-car a été mis à jour avec succès",
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de modifier le statut du camping-car",
      });
      console.error(error);
    },
  });

  const toggleVerifiedMutation = useMutation({
    mutationFn: async ({ id, ownerVerified }: { id: string; ownerVerified: boolean }) => {
      const { error } = await supabase
        .from("campervans")
        .update({ owner_verified: !ownerVerified })
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-campervans"] });
      toast({
        title: "Vérification modifiée",
        description: "Le statut de vérification a été mis à jour",
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de modifier la vérification",
      });
      console.error(error);
    },
  });

  const toggleFeaturedMutation = useMutation({
    mutationFn: async ({ id, isFeatured }: { id: string; isFeatured: boolean }) => {
      const { error } = await supabase
        .from("campervans")
        .update({ is_featured: !isFeatured })
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-campervans"] });
      queryClient.invalidateQueries({ queryKey: ["featured-campervans"] });
      toast({
        title: "Statut modifié",
        description: "Le véhicule a été ajouté/retiré des véhicules mis en avant",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Impossible de modifier le statut",
      });
      console.error(error);
    },
  });

  const toggleElectricMutation = useMutation({
    mutationFn: async ({ id, isElectric }: { id: string; isElectric: boolean }) => {
      const { error } = await supabase
        .from("campervans")
        .update({ is_electric: !isElectric })
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-campervans"] });
      toast({
        title: "Statut modifié",
        description: "Le statut électrique du véhicule a été mis à jour",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Impossible de modifier le statut électrique",
      });
      console.error(error);
    },
  });

  const toggleSubscriptionMutation = useMutation({
    mutationFn: async ({ id, newStatus }: { id: string; newStatus: string }) => {
      const { error } = await supabase
        .from("campervans")
        .update({ subscription_status: newStatus } as any)
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-campervans"] });
      toast({
        title: "Abonnement modifié",
        description: "L'abonnement du véhicule a été mis à jour avec succès",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Impossible de modifier l'abonnement",
      });
      console.error(error);
    },
  });

  const filteredCampervans = campervans?.filter((campervan) => {
    const matchesSearch = campervan.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      campervan.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      campervan.location_city.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesPendingFilter = !showPendingOnly || !campervan.owner_verified;

    return matchesSearch && matchesPendingFilter;
  });

  const pendingCount = campervans?.filter(c => !c.owner_verified).length || 0;

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Alerte pour les camping-cars en attente */}
      {pendingCount > 0 && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              <div className="flex-1">
                <p className="font-semibold text-yellow-900">
                  {pendingCount} camping-car{pendingCount > 1 ? 's' : ''} en attente de validation
                </p>
                <p className="text-sm text-yellow-700">
                  {pendingCount > 1 ? 'Ces annonces nécessitent' : 'Cette annonce nécessite'} votre validation avant d'être visible publiquement
                </p>
              </div>
              <Button
                variant={showPendingOnly ? "default" : "outline"}
                onClick={() => setShowPendingOnly(!showPendingOnly)}
                size="sm"
              >
                {showPendingOnly ? "Voir tout" : "Voir en attente"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par nom, marque ou ville..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Badge variant="secondary" className="px-3 py-2">
          {filteredCampervans?.length || 0} camping-cars
        </Badge>
      </div>

      <div className="space-y-3">
        {filteredCampervans?.map((campervan) => (
          <Card
            key={campervan.id}
            className={`hover:shadow-md transition-shadow ${!campervan.owner_verified ? 'border-yellow-300 bg-yellow-50/30' : ''}`}
          >
            <CardContent className="p-4">
              <div className="flex gap-4">
                {/* Image */}
                <div className="relative w-24 h-24 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                  {campervan.main_photo_url ? (
                    <img
                      src={campervan.main_photo_url}
                      alt={campervan.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <AlertCircle className="h-8 w-8 text-muted-foreground" />
                    </div>
                  )}
                </div>

                {/* Infos */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-lg truncate">
                        {campervan.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {campervan.brand} {campervan.model} ({campervan.year})
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Badge variant={campervan.is_active ? "default" : "secondary"}>
                        {campervan.is_active ? "Actif" : "Inactif"}
                      </Badge>
                      {campervan.owner_verified ? (
                        <Badge variant="default" className="bg-green-500">
                          Vérifié
                        </Badge>
                      ) : (
                        <Badge variant="destructive">
                          Non vérifié
                        </Badge>
                      )}
                      {campervan.is_featured && (
                        <Badge variant="default" className="bg-yellow-500 hover:bg-yellow-600">
                          ⭐ Mis en avant
                        </Badge>
                      )}
                      {campervan.is_electric && (
                        <Badge variant="default" className="bg-green-500 hover:bg-green-600">
                          ⚡ Électrique
                        </Badge>
                      )}
                      {campervan.subscription_status === 'active' || campervan.subscription_status === 'trialing' ? (
                        <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 border-none">
                          Abonné
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-muted-foreground border-dashed">
                          Non abonné
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="mt-2 grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {campervan.location_city}
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {campervan.capacity} places
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(campervan.created_at).toLocaleDateString()}
                    </div>
                    <div className="font-semibold text-primary">
                      {campervan.price_per_day}€/jour
                    </div>
                  </div>

                  {campervan.owner_profile && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Propriétaire: {campervan.owner_profile.first_name || ""} {campervan.owner_profile.last_name || "Utilisateur"}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedCampervan(campervan)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Voir les détails</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          size="sm"
                          variant={campervan.is_featured ? "default" : "outline"}
                          onClick={() =>
                            toggleFeaturedMutation.mutate({
                              id: campervan.id,
                              isFeatured: campervan.is_featured,
                            })
                          }
                          className={campervan.is_featured ? "bg-yellow-500 hover:bg-yellow-600" : ""}
                        >
                          <Star className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{campervan.is_featured ? "Retirer de la mise en avant" : "Mettre en avant sur l'accueil"}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          size="sm"
                          variant={campervan.is_electric ? "default" : "outline"}
                          onClick={() =>
                            toggleElectricMutation.mutate({
                              id: campervan.id,
                              isElectric: campervan.is_electric,
                            })
                          }
                          className={campervan.is_electric ? "bg-green-500 hover:bg-green-600" : ""}
                        >
                          <Zap className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{campervan.is_electric ? "Retirer le badge électrique" : "Marquer comme électrique"}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          size="sm"
                          variant={campervan.owner_verified ? "outline" : "default"}
                          onClick={() =>
                            toggleVerifiedMutation.mutate({
                              id: campervan.id,
                              ownerVerified: campervan.owner_verified,
                            })
                          }
                        >
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{campervan.owner_verified ? "Retirer la vérification" : "Valider ce camping-car"}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          size="sm"
                          variant={campervan.is_active ? "destructive" : "default"}
                          onClick={() =>
                            toggleActiveMutation.mutate({
                              id: campervan.id,
                              isActive: campervan.is_active,
                            })
                          }
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{campervan.is_active ? "Désactiver l'annonce" : "Activer l'annonce"}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          size="sm"
                          variant={(campervan.subscription_status === 'active' || campervan.subscription_status === 'trialing') ? "default" : "outline"}
                          onClick={() =>
                            toggleSubscriptionMutation.mutate({
                              id: campervan.id,
                              newStatus: (campervan.subscription_status === 'active' || campervan.subscription_status === 'trialing')
                                ? 'inactive'
                                : 'active',
                            })
                          }
                          className={(campervan.subscription_status === 'active' || campervan.subscription_status === 'trialing') ? "bg-blue-500 hover:bg-blue-600" : ""}
                        >
                          <Gift className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{(campervan.subscription_status === 'active' || campervan.subscription_status === 'trialing')
                          ? "Révoquer l'abonnement"
                          : "Offrir un abonnement (Passer Actif)"}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredCampervans?.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                Aucun camping-car trouvé
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Dialog détails */}
      <Dialog open={!!selectedCampervan} onOpenChange={() => setSelectedCampervan(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedCampervan?.name}</DialogTitle>
            <DialogDescription>
              Détails complets du camping-car
            </DialogDescription>
          </DialogHeader>

          {selectedCampervan && (
            <div className="space-y-4">
              {selectedCampervan.main_photo_url && (
                <img
                  src={selectedCampervan.main_photo_url}
                  alt={selectedCampervan.name}
                  className="w-full h-64 object-cover rounded-lg"
                />
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Marque & Modèle</p>
                  <p className="font-semibold">
                    {selectedCampervan.brand} {selectedCampervan.model}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Année</p>
                  <p className="font-semibold">{selectedCampervan.year}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Capacité</p>
                  <p className="font-semibold">{selectedCampervan.capacity} personnes</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Prix par jour</p>
                  <p className="font-semibold text-primary">{selectedCampervan.price_per_day}€</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Localisation</p>
                  <p className="font-semibold">{selectedCampervan.location_city}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Immatriculation</p>
                  <p className="font-semibold">{selectedCampervan.license_plate}</p>
                </div>
              </div>

              {selectedCampervan.description && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">Description</p>
                  <p className="text-sm">{selectedCampervan.description}</p>
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <Badge variant={selectedCampervan.is_active ? "default" : "secondary"}>
                  {selectedCampervan.is_active ? "Actif" : "Inactif"}
                </Badge>
                <Badge variant={selectedCampervan.owner_verified ? "default" : "destructive"}>
                  {selectedCampervan.owner_verified ? "Vérifié" : "Non vérifié"}
                </Badge>
                {selectedCampervan.contract_optional && (
                  <Badge variant="outline">Contrat optionnel</Badge>
                )}
                {selectedCampervan.is_electric && (
                  <Badge variant="default" className="bg-green-500 hover:bg-green-600">
                    ⚡ Électrique
                  </Badge>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
