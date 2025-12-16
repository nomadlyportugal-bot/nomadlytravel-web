import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Copy, Plus, RefreshCw, Trash2, ExternalLink, Check, AlertCircle, Clock, Link } from "lucide-react";
import { toast } from "sonner";
import { 
  useCalendarSyncs, 
  useCampervanExportToken, 
  useCreateCalendarSync, 
  useDeleteCalendarSync, 
  useToggleCalendarSync,
  useTriggerCalendarImport,
  CalendarSync 
} from "@/hooks/useCalendarSync";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

interface CalendarSyncManagerProps {
  campervanId: string;
  campervanName: string;
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

export function CalendarSyncManager({ campervanId, campervanName }: CalendarSyncManagerProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newSyncName, setNewSyncName] = useState("");
  const [newSyncUrl, setNewSyncUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const { data: syncs, isLoading: syncsLoading } = useCalendarSyncs(campervanId);
  const { data: exportToken } = useCampervanExportToken(campervanId);
  const createSync = useCreateCalendarSync();
  const deleteSync = useDeleteCalendarSync();
  const toggleSync = useToggleCalendarSync();
  const triggerImport = useTriggerCalendarImport();

  const exportUrl = exportToken 
    ? `${SUPABASE_URL}/functions/v1/calendar-export?campervan_id=${campervanId}&token=${exportToken}`
    : '';

  const handleCopyExportUrl = async () => {
    try {
      await navigator.clipboard.writeText(exportUrl);
      setCopied(true);
      toast.success('URL copiée dans le presse-papiers');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Erreur lors de la copie');
    }
  };

  const handleAddSync = () => {
    if (!newSyncName.trim() || !newSyncUrl.trim()) {
      toast.error('Veuillez remplir tous les champs');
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
        return <Badge variant="default" className="bg-green-500"><Check className="w-3 h-3 mr-1" /> Synchronisé</Badge>;
      case 'error':
        return <Badge variant="destructive"><AlertCircle className="w-3 h-3 mr-1" /> Erreur</Badge>;
      default:
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" /> En attente</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Export Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <ExternalLink className="w-5 h-5" />
            Exporter votre calendrier Nomadly
          </CardTitle>
          <CardDescription>
            Copiez cette URL et collez-la dans Airbnb, Google Calendar, Outlook, Booking.com, etc.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input 
              value={exportUrl} 
              readOnly 
              className="font-mono text-xs"
            />
            <Button onClick={handleCopyExportUrl} variant="outline">
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Les réservations et blocages de {campervanName} seront visibles sur vos autres plateformes.
          </p>
        </CardContent>
      </Card>

      {/* Import Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Link className="w-5 h-5" />
                Importer des calendriers externes
              </CardTitle>
              <CardDescription>
                Synchronisez automatiquement les réservations de vos autres plateformes
              </CardDescription>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="w-4 h-4 mr-1" /> Ajouter
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Ajouter un calendrier externe</DialogTitle>
                  <DialogDescription>
                    Entrez l'URL iCal de votre calendrier externe (Airbnb, Booking, Google, etc.)
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="sync-name">Nom du calendrier</Label>
                    <Input
                      id="sync-name"
                      placeholder="Ex: Airbnb, Booking.com, Google Calendar"
                      value={newSyncName}
                      onChange={(e) => setNewSyncName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sync-url">URL iCal</Label>
                    <Input
                      id="sync-url"
                      placeholder="https://..."
                      value={newSyncUrl}
                      onChange={(e) => setNewSyncUrl(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Trouvez cette URL dans les paramètres de synchronisation de votre plateforme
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
          </div>
        </CardHeader>
        <CardContent>
          {syncsLoading ? (
            <div className="text-center py-4 text-muted-foreground">Chargement...</div>
          ) : !syncs || syncs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Link className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Aucun calendrier externe connecté</p>
              <p className="text-sm">Ajoutez vos calendriers Airbnb, Booking, etc. pour éviter les doubles réservations</p>
            </div>
          ) : (
            <div className="space-y-3">
              {syncs.map((sync) => (
                <div 
                  key={sync.id} 
                  className="flex items-center justify-between p-3 rounded-lg border bg-card"
                >
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={sync.is_active}
                      onCheckedChange={(checked) => 
                        toggleSync.mutate({ syncId: sync.id, campervanId, isActive: checked })
                      }
                    />
                    <div>
                      <p className="font-medium">{sync.name}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {sync.last_synced_at ? (
                          <span>
                            Dernière sync: {formatDistanceToNow(new Date(sync.last_synced_at), { 
                              addSuffix: true, 
                              locale: fr 
                            })}
                          </span>
                        ) : (
                          <span>Jamais synchronisé</span>
                        )}
                      </div>
                      {sync.error_message && (
                        <p className="text-xs text-destructive mt-1">{sync.error_message}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(sync)}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => triggerImport.mutate({ syncId: sync.id, campervanId })}
                      disabled={triggerImport.isPending}
                    >
                      <RefreshCw className={`w-4 h-4 ${triggerImport.isPending ? 'animate-spin' : ''}`} />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon">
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
          )}

          <div className="mt-4 p-3 rounded-lg bg-muted/50 text-sm">
            <p className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>Synchronisation automatique toutes les 15 minutes</span>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
