import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useNotificationPreferences, useUpdateNotificationPreferences } from "@/hooks/useNotificationPreferences";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { Skeleton } from "@/components/ui/skeleton";
import { Mail, Bell, Smartphone, Calendar, MessageSquare, Heart, UserPlus, AtSign, CreditCard, Loader2 } from "lucide-react";

interface PreferenceItemProps {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
}

const PreferenceItem = ({ id, label, description, icon, checked, onCheckedChange, disabled }: PreferenceItemProps) => (
  <div className="flex items-center justify-between py-4">
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-muted-foreground">{icon}</div>
      <div className="space-y-0.5">
        <Label htmlFor={id} className="text-sm font-medium cursor-pointer">{label}</Label>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
    </div>
    <Switch
      id={id}
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
    />
  </div>
);

export const NotificationPreferences = () => {
  const { data: preferences, isLoading } = useNotificationPreferences();
  const { mutate: updatePreferences, isPending } = useUpdateNotificationPreferences();
  const { 
    isSupported: pushSupported, 
    isSubscribed: pushSubscribed, 
    isLoading: pushLoading,
    permission: pushPermission,
    subscribe: subscribeToPush,
    unsubscribe: unsubscribeFromPush
  } = usePushNotifications();

  const handleToggle = (key: string, value: boolean) => {
    updatePreferences({ [key]: value });
  };

  const handlePushToggle = async (enabled: boolean) => {
    if (enabled) {
      const success = await subscribeToPush();
      if (!success) return;
    } else {
      const success = await unsubscribeFromPush();
      if (!success) return;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-[300px] w-full" />
        <Skeleton className="h-[300px] w-full" />
        <Skeleton className="h-[200px] w-full" />
      </div>
    );
  }

  if (!preferences) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          Connectez-vous pour gérer vos préférences de notification.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Email Notifications */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Notifications par email</CardTitle>
          </div>
          <CardDescription>
            Choisissez les emails que vous souhaitez recevoir
          </CardDescription>
        </CardHeader>
        <CardContent className="divide-y">
          <PreferenceItem
            id="email_new_booking"
            label="Nouvelles réservations"
            description="Recevoir un email lors d'une nouvelle demande de réservation"
            icon={<Calendar className="h-4 w-4" />}
            checked={preferences.email_new_booking}
            onCheckedChange={(v) => handleToggle('email_new_booking', v)}
            disabled={isPending}
          />
          <PreferenceItem
            id="email_booking_confirmed"
            label="Confirmation de réservation"
            description="Recevoir un email lorsqu'une réservation est confirmée"
            icon={<Calendar className="h-4 w-4" />}
            checked={preferences.email_booking_confirmed}
            onCheckedChange={(v) => handleToggle('email_booking_confirmed', v)}
            disabled={isPending}
          />
          <PreferenceItem
            id="email_booking_cancelled"
            label="Annulation de réservation"
            description="Recevoir un email lorsqu'une réservation est annulée"
            icon={<Calendar className="h-4 w-4" />}
            checked={preferences.email_booking_cancelled}
            onCheckedChange={(v) => handleToggle('email_booking_cancelled', v)}
            disabled={isPending}
          />
          <PreferenceItem
            id="email_payment_received"
            label="Paiements reçus"
            description="Recevoir un email lors de la réception d'un paiement"
            icon={<CreditCard className="h-4 w-4" />}
            checked={preferences.email_payment_received}
            onCheckedChange={(v) => handleToggle('email_payment_received', v)}
            disabled={isPending}
          />
          <PreferenceItem
            id="email_reminders"
            label="Rappels de réservation"
            description="Recevoir des rappels avant le début de vos locations"
            icon={<Bell className="h-4 w-4" />}
            checked={preferences.email_reminders}
            onCheckedChange={(v) => handleToggle('email_reminders', v)}
            disabled={isPending}
          />
          <PreferenceItem
            id="email_new_message"
            label="Nouveaux messages"
            description="Recevoir un email lors d'un nouveau message"
            icon={<MessageSquare className="h-4 w-4" />}
            checked={preferences.email_new_message}
            onCheckedChange={(v) => handleToggle('email_new_message', v)}
            disabled={isPending}
          />
        </CardContent>
      </Card>

      {/* In-App Notifications */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Notifications in-app</CardTitle>
          </div>
          <CardDescription>
            Gérez les notifications affichées dans l'application
          </CardDescription>
        </CardHeader>
        <CardContent className="divide-y">
          <PreferenceItem
            id="inapp_new_booking"
            label="Nouvelles réservations"
            description="Afficher une notification lors d'une nouvelle réservation"
            icon={<Calendar className="h-4 w-4" />}
            checked={preferences.inapp_new_booking}
            onCheckedChange={(v) => handleToggle('inapp_new_booking', v)}
            disabled={isPending}
          />
          <PreferenceItem
            id="inapp_booking_status"
            label="Statut des réservations"
            description="Notifications de changement de statut de réservation"
            icon={<Calendar className="h-4 w-4" />}
            checked={preferences.inapp_booking_status}
            onCheckedChange={(v) => handleToggle('inapp_booking_status', v)}
            disabled={isPending}
          />
          <PreferenceItem
            id="inapp_new_message"
            label="Nouveaux messages"
            description="Afficher une notification lors d'un nouveau message"
            icon={<MessageSquare className="h-4 w-4" />}
            checked={preferences.inapp_new_message}
            onCheckedChange={(v) => handleToggle('inapp_new_message', v)}
            disabled={isPending}
          />
          <PreferenceItem
            id="inapp_post_interactions"
            label="Interactions sur vos posts"
            description="Likes et commentaires sur vos publications"
            icon={<Heart className="h-4 w-4" />}
            checked={preferences.inapp_post_interactions}
            onCheckedChange={(v) => handleToggle('inapp_post_interactions', v)}
            disabled={isPending}
          />
          <PreferenceItem
            id="inapp_new_follower"
            label="Nouveaux followers"
            description="Notification quand quelqu'un vous suit"
            icon={<UserPlus className="h-4 w-4" />}
            checked={preferences.inapp_new_follower}
            onCheckedChange={(v) => handleToggle('inapp_new_follower', v)}
            disabled={isPending}
          />
          <PreferenceItem
            id="inapp_mentions"
            label="Mentions"
            description="Notification quand vous êtes mentionné"
            icon={<AtSign className="h-4 w-4" />}
            checked={preferences.inapp_mentions}
            onCheckedChange={(v) => handleToggle('inapp_mentions', v)}
            disabled={isPending}
          />
        </CardContent>
      </Card>

      {/* Push Notifications */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Smartphone className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Notifications push</CardTitle>
          </div>
          <CardDescription>
            Recevez des notifications même quand l'application n'est pas ouverte
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!pushSupported ? (
            <div className="text-sm text-muted-foreground bg-muted/50 p-4 rounded-lg">
              ⚠️ Les notifications push ne sont pas supportées par votre navigateur.
            </div>
          ) : pushPermission === 'denied' ? (
            <div className="text-sm text-destructive bg-destructive/10 p-4 rounded-lg">
              ❌ Vous avez bloqué les notifications. Veuillez les réactiver dans les paramètres de votre navigateur.
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between py-4 border-b">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 text-muted-foreground">
                    <Bell className="h-4 w-4" />
                  </div>
                  <div className="space-y-0.5">
                    <Label className="text-sm font-medium">Notifications push</Label>
                    <p className="text-xs text-muted-foreground">
                      {pushSubscribed 
                        ? "Les notifications push sont activées" 
                        : "Activez pour recevoir des notifications"}
                    </p>
                  </div>
                </div>
                <Button
                  variant={pushSubscribed ? "outline" : "default"}
                  size="sm"
                  onClick={() => handlePushToggle(!pushSubscribed)}
                  disabled={pushLoading}
                >
                  {pushLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {pushSubscribed ? "Désactiver" : "Activer"}
                </Button>
              </div>

              {pushSubscribed && (
                <div className="divide-y">
                  <PreferenceItem
                    id="push_new_booking"
                    label="Nouvelles réservations"
                    description="Notification push pour les nouvelles réservations"
                    icon={<Calendar className="h-4 w-4" />}
                    checked={preferences.push_new_booking}
                    onCheckedChange={(v) => handleToggle('push_new_booking', v)}
                    disabled={isPending}
                  />
                  <PreferenceItem
                    id="push_new_message"
                    label="Nouveaux messages"
                    description="Notification push pour les nouveaux messages"
                    icon={<MessageSquare className="h-4 w-4" />}
                    checked={preferences.push_new_message}
                    onCheckedChange={(v) => handleToggle('push_new_message', v)}
                    disabled={isPending}
                  />
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
