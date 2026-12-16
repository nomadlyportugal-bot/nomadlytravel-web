import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { CalendarOff, CalendarCheck, Loader2, Trash2, ChevronDown, Copy, Check, RefreshCw, Plus, Link2, ExternalLink, AlertCircle, Clock } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { toast as sonnerToast } from "sonner";
import { format, parseISO, eachDayOfInterval, isSameDay, formatDistanceToNow, addYears } from "date-fns";
import { fr } from "date-fns/locale";
import { DateRange } from "react-day-picker";
import { 
  useExternalBlockedDates,
  useCalendarSyncs, 
  useCampervanExportToken, 
  useCreateCalendarSync, 
  useDeleteCalendarSync, 
  useToggleCalendarSync,
  useTriggerCalendarImport,
  CalendarSync 
} from "@/hooks/useCalendarSync";

interface AvailabilityCalendarProps {
  campervanId: string;
  campervanName: string;
}

interface AvailabilityPeriod {
  id: string;
  start_date: string;
  end_date: string;
  is_available: boolean;
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

const AvailabilityCalendar = ({ campervanId, campervanName }: AvailabilityCalendarProps) => {
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>();
  const [isSyncOpen, setIsSyncOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newSyncName, setNewSyncName] = useState("");
  const [newSyncUrl, setNewSyncUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const queryClient = useQueryClient();

  // Fetch availability periods
  const { data: availabilityPeriods = [], isLoading } = useQuery({
    queryKey: ["campervan-availability", campervanId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("campervan_availability")
        .select("*")
        .eq("campervan_id", campervanId)
        .order("start_date", { ascending: true });

      if (error) throw error;
      return data as AvailabilityPeriod[];
    },
  });

  // Fetch bookings to show occupied dates
  const { data: bookings = [] } = useQuery({
    queryKey: ["campervan-bookings", campervanId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select("id, start_date, end_date, status")
        .eq("campervan_id", campervanId)
        .in("status", ["pending", "confirmed", "in_progress"]);

      if (error) throw error;
      return data;
    },
  });

  // Fetch external blocked dates
  const { data: externalBlockedDates = [] } = useExternalBlockedDates(campervanId);

  // Calendar sync hooks
  const { data: syncs = [], isLoading: syncsLoading } = useCalendarSyncs(campervanId);
  const { data: exportToken } = useCampervanExportToken(campervanId);
  const createSync = useCreateCalendarSync();
  const deleteSync = useDeleteCalendarSync();
  const toggleSync = useToggleCalendarSync();
  const triggerImport = useTriggerCalendarImport();

  const exportUrl = exportToken 
    ? `${SUPABASE_URL}/functions/v1/calendar-export?campervan_id=${campervanId}&token=${exportToken}`
    : '';

  // Block dates mutation
  const blockDatesMutation = useMutation({
    mutationFn: async ({ startDate, endDate }: { startDate: Date; endDate: Date }) => {
      const { error } = await supabase.from("campervan_availability").insert({
        campervan_id: campervanId,
        start_date: format(startDate, "yyyy-MM-dd"),
        end_date: format(endDate, "yyyy-MM-dd"),
        is_available: false,
      });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campervan-availability", campervanId] });
      setSelectedRange(undefined);
      toast({
        title: "Dates bloquées",
        description: "Les dates sélectionnées sont maintenant indisponibles",
      });
    },
    onError: (error) => {
      console.error("Error blocking dates:", error);
      toast({
        title: "Erreur",
        description: "Impossible de bloquer ces dates",
        variant: "destructive",
      });
    },
  });

  // Unblock dates mutation
  const unblockDatesMutation = useMutation({
    mutationFn: async (periodId: string) => {
      const { error } = await supabase
        .from("campervan_availability")
        .delete()
        .eq("id", periodId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campervan-availability", campervanId] });
      toast({
        title: "Dates débloquées",
        description: "Les dates sont maintenant disponibles",
      });
    },
    onError: (error) => {
      console.error("Error unblocking dates:", error);
      toast({
        title: "Erreur",
        description: "Impossible de débloquer ces dates",
        variant: "destructive",
      });
    },
  });

  // Get all blocked dates for styling
  const getBlockedDates = (): Date[] => {
    const dates: Date[] = [];
    
    availabilityPeriods
      .filter(p => !p.is_available)
      .forEach(period => {
        const start = parseISO(period.start_date);
        const end = parseISO(period.end_date);
        const days = eachDayOfInterval({ start, end });
        dates.push(...days);
      });

    return dates;
  };

  // Get all booked dates
  const getBookedDates = (): Date[] => {
    const dates: Date[] = [];
    
    bookings.forEach(booking => {
      const start = parseISO(booking.start_date);
      const end = parseISO(booking.end_date);
      const days = eachDayOfInterval({ start, end });
      dates.push(...days);
    });

    return dates;
  };

  // Get external blocked dates
  const getExternalDates = (): Date[] => {
    const dates: Date[] = [];
    
    externalBlockedDates.forEach(ext => {
      const start = parseISO(ext.start_date);
      const end = parseISO(ext.end_date);
      const days = eachDayOfInterval({ start, end });
      dates.push(...days);
    });

    return dates;
  };

  const blockedDates = getBlockedDates();
  const bookedDates = getBookedDates();
  const externalDates = getExternalDates();

  const handleBlockDates = () => {
    if (selectedRange?.from && selectedRange?.to) {
      blockDatesMutation.mutate({
        startDate: selectedRange.from,
        endDate: selectedRange.to,
      });
    }
  };

  const handleBlockAll = () => {
    const today = new Date();
    const twoYearsLater = addYears(today, 2);
    blockDatesMutation.mutate({
      startDate: today,
      endDate: twoYearsLater,
    });
  };

  const handleCopyExportUrl = async () => {
    try {
      await navigator.clipboard.writeText(exportUrl);
      setCopied(true);
      sonnerToast.success('Lien copié !');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      sonnerToast.error('Erreur lors de la copie');
    }
  };

  const handleAddSync = () => {
    if (!newSyncName.trim() || !newSyncUrl.trim()) {
      sonnerToast.error('Veuillez remplir tous les champs');
      return;
    }

    createSync.mutate({
      campervan_id: campervanId,
      name: newSyncName.trim(),
      ical_url: newSyncUrl.trim(),
    }, {
      onSuccess: () => {
        setIsAddDialogOpen(false);
        setNewSyncName('');
        setNewSyncUrl('');
      },
    });
  };

  const getStatusBadge = (sync: CalendarSync) => {
    switch (sync.sync_status) {
      case 'success':
        return <Badge variant="default" className="bg-green-500 text-xs"><Check className="w-3 h-3 mr-1" /> OK</Badge>;
      case 'error':
        return <Badge variant="destructive" className="text-xs"><AlertCircle className="w-3 h-3 mr-1" /> Erreur</Badge>;
      default:
        return <Badge variant="secondary" className="text-xs"><Clock className="w-3 h-3 mr-1" /> En attente</Badge>;
    }
  };

  // Custom day styling
  const modifiers = {
    blocked: blockedDates,
    booked: bookedDates,
    external: externalDates,
  };

  const modifiersStyles = {
    blocked: {
      backgroundColor: "hsl(var(--destructive) / 0.2)",
      color: "hsl(var(--destructive))",
      textDecoration: "line-through",
    },
    booked: {
      backgroundColor: "hsl(var(--primary) / 0.2)",
      color: "hsl(var(--primary))",
    },
    external: {
      backgroundColor: "hsl(var(--warning) / 0.2)",
      color: "hsl(var(--warning))",
      textDecoration: "line-through",
    },
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Calendrier principal */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2 text-lg">
                📅 Calendrier et disponibilités
              </CardTitle>
              <CardDescription>
                Sélectionnez des dates pour les bloquer ou les rendre indisponibles
              </CardDescription>
            </div>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                  <CalendarOff className="mr-2 h-4 w-4" />
                  Tout bloquer
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Bloquer tout le calendrier ?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Cette action marquera votre véhicule comme **indisponible pour les 2 prochaines années**. 
                    Cela empêchera toute nouvelle réservation pendant cette période.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleBlockAll}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Confirmer le blocage total
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Légende */}
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 rounded bg-destructive/20 border border-destructive/30" />
              <span>Bloqué par vous</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 rounded bg-primary/20 border border-primary/30" />
              <span>Réservé</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 rounded bg-warning/20 border border-warning/30" />
              <span>Autre plateforme</span>
            </div>
          </div>

          {/* Calendrier */}
          <div className="flex justify-center overflow-x-auto">
            <Calendar
              mode="range"
              selected={selectedRange}
              onSelect={setSelectedRange}
              numberOfMonths={2}
              locale={fr}
              modifiers={modifiers}
              modifiersStyles={modifiersStyles}
              disabled={(date) => {
                return date < new Date() || bookedDates.some(d => isSameDay(d, date));
              }}
              className="rounded-md border"
            />
          </div>

          {/* Action de blocage */}
          {selectedRange?.from && selectedRange?.to && (
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-muted rounded-lg">
              <div>
                <p className="font-medium">
                  {format(selectedRange.from, "d MMMM yyyy", { locale: fr })} → {format(selectedRange.to, "d MMMM yyyy", { locale: fr })}
                </p>
                <p className="text-sm text-muted-foreground">
                  {Math.ceil((selectedRange.to.getTime() - selectedRange.from.getTime()) / (1000 * 60 * 60 * 24)) + 1} jours sélectionnés
                </p>
              </div>
              <Button 
                onClick={handleBlockDates}
                disabled={blockDatesMutation.isPending}
                variant="destructive"
                size="lg"
              >
                {blockDatesMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <CalendarOff className="mr-2 h-4 w-4" />
                )}
                Bloquer ces dates
              </Button>
            </div>
          )}

          {/* Périodes bloquées */}
          {availabilityPeriods.filter(p => !p.is_available).length > 0 && (
            <div className="space-y-3">
              <h4 className="font-medium text-sm text-muted-foreground">Vos dates bloquées</h4>
              <div className="grid gap-2">
                {availabilityPeriods
                  .filter(p => !p.is_available)
                  .map((period) => (
                    <div
                      key={period.id}
                      className="flex items-center justify-between p-3 bg-destructive/5 rounded-lg border border-destructive/10"
                    >
                      <div className="flex items-center gap-3">
                        <CalendarOff className="h-4 w-4 text-destructive shrink-0" />
                        <span className="text-sm">
                          {format(parseISO(period.start_date), "d MMM", { locale: fr })} → {format(parseISO(period.end_date), "d MMM yyyy", { locale: fr })}
                        </span>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => unblockDatesMutation.mutate(period.id)}
                        disabled={unblockDatesMutation.isPending}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Réservations en cours */}
          {bookings.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-medium text-sm text-muted-foreground">Réservations confirmées</h4>
              <div className="grid gap-2">
                {bookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="flex items-center justify-between p-3 bg-primary/5 rounded-lg border border-primary/10"
                  >
                    <div className="flex items-center gap-3">
                      <CalendarCheck className="h-4 w-4 text-primary shrink-0" />
                      <span className="text-sm">
                        {format(parseISO(booking.start_date), "d MMM", { locale: fr })} → {format(parseISO(booking.end_date), "d MMM yyyy", { locale: fr })}
                      </span>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {booking.status === "pending" && "En attente"}
                      {booking.status === "confirmed" && "Confirmé"}
                      {booking.status === "in_progress" && "En cours"}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Section synchronisation - Collapsible */}
      <Collapsible open={isSyncOpen} onOpenChange={setIsSyncOpen}>
        <Card>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors rounded-t-lg">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    🔗 Connecter mes autres calendriers
                  </CardTitle>
                  <CardDescription className="mt-1">
                    Évitez les doubles réservations avec Airbnb, Booking, Google...
                  </CardDescription>
                </div>
                <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform ${isSyncOpen ? 'rotate-180' : ''}`} />
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          
          <CollapsibleContent>
            <CardContent className="space-y-6 pt-0">
              {/* Partager mon calendrier Nomadly */}
              <div className="p-4 bg-muted/50 rounded-lg space-y-3">
                <div className="flex items-start gap-3">
                  <ExternalLink className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium">Partager mon calendrier Nomadly</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Copiez ce lien et collez-le dans vos autres plateformes (Airbnb, Booking.com, Google Calendar...)
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Input 
                    value={exportUrl} 
                    readOnly 
                    className="font-mono text-xs bg-background"
                  />
                  <Button onClick={handleCopyExportUrl} variant="outline" className="shrink-0">
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              {/* Importer des calendriers externes */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-start gap-3">
                    <Link2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-medium">Recevoir les réservations de mes autres sites</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        Les dates bloquées sur vos autres plateformes apparaîtront automatiquement ici
                      </p>
                    </div>
                  </div>
                </div>

                {/* Liste des syncs existantes */}
                {syncsLoading ? (
                  <div className="text-center py-4 text-muted-foreground">
                    <Loader2 className="h-5 w-5 animate-spin mx-auto" />
                  </div>
                ) : syncs.length > 0 ? (
                  <div className="space-y-2">
                    {syncs.map((sync) => (
                      <div 
                        key={sync.id} 
                        className="flex items-center justify-between p-3 rounded-lg border bg-background"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Switch
                            checked={sync.is_active}
                            onCheckedChange={(checked) => 
                              toggleSync.mutate({ syncId: sync.id, campervanId, isActive: checked })
                            }
                          />
                          <div className="min-w-0">
                            <p className="font-medium truncate">{sync.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {sync.last_synced_at ? (
                                <>Mis à jour {formatDistanceToNow(new Date(sync.last_synced_at), { addSuffix: true, locale: fr })}</>
                              ) : (
                                "Jamais synchronisé"
                              )}
                            </p>
                            {sync.error_message && (
                              <p className="text-xs text-destructive mt-1 truncate">{sync.error_message}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {getStatusBadge(sync)}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => triggerImport.mutate({ syncId: sync.id, campervanId })}
                            disabled={triggerImport.isPending}
                          >
                            <RefreshCw className={`w-4 h-4 ${triggerImport.isPending ? 'animate-spin' : ''}`} />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <Trash2 className="w-4 h-4 text-destructive" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Supprimer ce calendrier ?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Les dates bloquées importées depuis "{sync.name}" seront également supprimées.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Annuler</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteSync.mutate({ syncId: sync.id, campervanId })}
                                >
                                  Supprimer
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}

                {/* Bouton ajouter */}
                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full">
                      <Plus className="w-4 h-4 mr-2" />
                      Ajouter un calendrier externe
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Ajouter un calendrier</DialogTitle>
                      <DialogDescription>
                        Entrez le lien de synchronisation de votre calendrier externe (vous le trouverez dans les paramètres de votre autre plateforme)
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="sync-name">Nom (pour vous y retrouver)</Label>
                        <Input
                          id="sync-name"
                          placeholder="Ex: Mon Airbnb, Booking, Google..."
                          value={newSyncName}
                          onChange={(e) => setNewSyncName(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="sync-url">Lien de synchronisation</Label>
                        <Input
                          id="sync-url"
                          placeholder="https://..."
                          value={newSyncUrl}
                          onChange={(e) => setNewSyncUrl(e.target.value)}
                        />
                        <p className="text-xs text-muted-foreground">
                          Ce lien commence généralement par https:// et contient .ics ou /ical
                        </p>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                        Annuler
                      </Button>
                      <Button onClick={handleAddSync} disabled={createSync.isPending}>
                        {createSync.isPending ? 'Ajout...' : 'Ajouter'}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                {/* Note de synchronisation automatique */}
                <p className="text-xs text-muted-foreground text-center flex items-center justify-center gap-1">
                  <Clock className="w-3 h-3" />
                  Mise à jour automatique toutes les 15 minutes
                </p>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>
    </div>
  );
};

export default AvailabilityCalendar;
