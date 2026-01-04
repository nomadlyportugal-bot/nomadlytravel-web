import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface NotificationPreferences {
  id: string;
  user_id: string;
  // Email
  email_new_booking: boolean;
  email_booking_confirmed: boolean;
  email_booking_cancelled: boolean;
  email_payment_received: boolean;
  email_reminders: boolean;
  email_new_message: boolean;
  // In-app
  inapp_new_booking: boolean;
  inapp_booking_status: boolean;
  inapp_new_message: boolean;
  inapp_post_interactions: boolean;
  inapp_new_follower: boolean;
  inapp_mentions: boolean;
  // Push
  push_enabled: boolean;
  push_new_booking: boolean;
  push_new_message: boolean;
}

export const useNotificationPreferences = () => {
  return useQuery({
    queryKey: ['notification-preferences'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      // Try to get existing preferences
      let { data, error } = await supabase
        .from('notification_preferences')
        .select('*')
        .eq('user_id', user.id)
        .single();

      // If no preferences exist, create default ones
      if (error && error.code === 'PGRST116') {
        const { data: newData, error: insertError } = await supabase
          .from('notification_preferences')
          .insert({ user_id: user.id })
          .select()
          .single();
        
        if (insertError) throw insertError;
        return newData as NotificationPreferences;
      }

      if (error) throw error;
      return data as NotificationPreferences;
    }
  });
};

export const useUpdateNotificationPreferences = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updates: Partial<NotificationPreferences>) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non authentifié");

      const { error } = await supabase
        .from('notification_preferences')
        .update(updates)
        .eq('user_id', user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-preferences'] });
      toast.success("Préférences enregistrées");
    },
    onError: (error) => {
      console.error('Error updating preferences:', error);
      toast.error("Erreur lors de la sauvegarde");
    }
  });
};
