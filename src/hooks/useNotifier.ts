
import { useToast } from "@/hooks/use-toast";
import { TOAST_MESSAGES } from "@/utils/toastMessages";

/**
 * Hook personnalisé qui encapsule useToast pour simplifier les notifications
 * et éviter la duplication de code
 */
export const useNotifier = () => {
  const { toast } = useToast();
  
  // Gestion de la protection contre les doublons (simple debounce basique)
  const toastDebounce = {
    timeouts: new Map<string, number>(),
    delay: 2000, // 2 secondes entre les toast identiques
  };

  // Fonction privée pour éviter les doublons
  const safeToast = (title: string, description: string, variant?: "default" | "destructive") => {
    const key = `${title}-${description}`;
    
    // Si un toast identique a été affiché récemment, on ne l'affiche pas à nouveau
    if (toastDebounce.timeouts.has(key)) {
      return;
    }
    
    // Afficher le toast
    toast({
      title,
      description,
      variant
    });
    
    // Stocker un timeout pour éviter les doublons
    const timeoutId = window.setTimeout(() => {
      toastDebounce.timeouts.delete(key);
    }, toastDebounce.delay);
    
    toastDebounce.timeouts.set(key, timeoutId);
  };

  return {
    // Notification de succès
    notifySuccess: (description: string, title: string = "Succès") => {
      safeToast(title, description);
    },
    
    // Notification d'erreur
    notifyError: (description: string, title: string = "Erreur") => {
      safeToast(title, description, "destructive");
    },
    
    // Notification d'information
    notifyInfo: (description: string, title: string = "Information") => {
      safeToast(title, description);
    },
    
    // Méthodes avec messages prédéfinis
    success: {
      itineraryCreated: () => safeToast("Succès", TOAST_MESSAGES.success.itineraryCreated),
      itineraryUpdated: () => safeToast("Succès", TOAST_MESSAGES.success.itineraryUpdated),
      itineraryDeleted: () => safeToast("Succès", TOAST_MESSAGES.success.itineraryDeleted),
      saved: () => safeToast("Succès", TOAST_MESSAGES.success.saved),
    },
    
    error: {
      fetchFailed: () => safeToast("Erreur", TOAST_MESSAGES.error.fetchFailed, "destructive"),
      saveFailed: () => safeToast("Erreur", TOAST_MESSAGES.error.saveFailed, "destructive"),
      deleteFailed: () => safeToast("Erreur", TOAST_MESSAGES.error.deleteFailed, "destructive"),
      updateFailed: () => safeToast("Erreur", TOAST_MESSAGES.error.updateFailed, "destructive"),
    },
    
    // Accès direct au toast de base si nécessaire
    toast
  };
};
