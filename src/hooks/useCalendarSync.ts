import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface CalendarSync {
  id: string;
  campervan_id: string;
  name: string;
  ical_url: string;
  last_synced_at: string | null;
  sync_status: string;
  error_message: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ExternalBlockedDate {
  id: string;
  campervan_id: string;
  calendar_sync_id: string | null;
  start_date: string;
  end_date: string;
  event_uid: string | null;
  event_summary: string | null;
  created_at: string;
}

export function useCalendarSyncs(campervanId: string | undefined) {
  return useQuery({
    queryKey: ['calendar-syncs', campervanId],
    queryFn: async () => {
      if (!campervanId) return [];
      
      const { data, error } = await supabase
        .from('campervan_calendar_syncs')
        .select('*')
        .eq('campervan_id', campervanId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as CalendarSync[];
    },
    enabled: !!campervanId,
  });
}

export function useExternalBlockedDates(campervanId: string | undefined) {
  return useQuery({
    queryKey: ['external-blocked-dates', campervanId],
    queryFn: async () => {
      if (!campervanId) return [];
      
      const { data, error } = await supabase
        .from('external_blocked_dates')
        .select('*')
        .eq('campervan_id', campervanId)
        .order('start_date', { ascending: true });

      if (error) throw error;
      return data as ExternalBlockedDate[];
    },
    enabled: !!campervanId,
  });
}

export function useCampervanExportToken(campervanId: string | undefined) {
  return useQuery({
    queryKey: ['campervan-export-token', campervanId],
    queryFn: async () => {
      if (!campervanId) return null;
      
      const { data, error } = await supabase
        .from('campervans')
        .select('ical_export_token')
        .eq('id', campervanId)
        .single();

      if (error) throw error;
      return data?.ical_export_token as string | null;
    },
    enabled: !!campervanId,
  });
}

export function useCreateCalendarSync() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (sync: { campervan_id: string; name: string; ical_url: string }) => {
      const { data, error } = await supabase
        .from('campervan_calendar_syncs')
        .insert(sync)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['calendar-syncs', data.campervan_id] });
      toast.success('Calendrier ajouté avec succès');
    },
    onError: (error) => {
      console.error('Error creating calendar sync:', error);
      toast.error('Erreur lors de l\'ajout du calendrier');
    },
  });
}

export function useDeleteCalendarSync() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ syncId, campervanId }: { syncId: string; campervanId: string }) => {
      const { error } = await supabase
        .from('campervan_calendar_syncs')
        .delete()
        .eq('id', syncId);

      if (error) throw error;
      return { syncId, campervanId };
    },
    onSuccess: ({ campervanId }) => {
      queryClient.invalidateQueries({ queryKey: ['calendar-syncs', campervanId] });
      queryClient.invalidateQueries({ queryKey: ['external-blocked-dates', campervanId] });
      toast.success('Calendrier supprimé');
    },
    onError: (error) => {
      console.error('Error deleting calendar sync:', error);
      toast.error('Erreur lors de la suppression');
    },
  });
}

export function useToggleCalendarSync() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ syncId, campervanId, isActive }: { syncId: string; campervanId: string; isActive: boolean }) => {
      const { error } = await supabase
        .from('campervan_calendar_syncs')
        .update({ is_active: isActive, updated_at: new Date().toISOString() })
        .eq('id', syncId);

      if (error) throw error;
      return { syncId, campervanId };
    },
    onSuccess: ({ campervanId }) => {
      queryClient.invalidateQueries({ queryKey: ['calendar-syncs', campervanId] });
      toast.success('Calendrier mis à jour');
    },
    onError: (error) => {
      console.error('Error toggling calendar sync:', error);
      toast.error('Erreur lors de la mise à jour');
    },
  });
}

export function useTriggerCalendarImport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ syncId, campervanId }: { syncId: string; campervanId: string }) => {
      const { data, error } = await supabase.functions.invoke('calendar-import', {
        body: { sync_id: syncId },
      });

      if (error) throw error;
      return { data, campervanId };
    },
    onSuccess: ({ campervanId }) => {
      queryClient.invalidateQueries({ queryKey: ['calendar-syncs', campervanId] });
      queryClient.invalidateQueries({ queryKey: ['external-blocked-dates', campervanId] });
      toast.success('Synchronisation effectuée');
    },
    onError: (error) => {
      console.error('Error triggering calendar import:', error);
      toast.error('Erreur lors de la synchronisation');
    },
  });
}
