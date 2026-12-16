
/**
 * Messages standardisés pour les notifications toast
 * Centralise les messages pour une meilleure cohérence dans l'application
 */
export const TOAST_MESSAGES = {
  // Succès
  success: {
    itineraryCreated: "Itinéraire créé avec succès.",
    itineraryUpdated: "Itinéraire mis à jour avec succès.",
    itineraryDeleted: "Itinéraire supprimé avec succès.",
    saved: "Enregistré avec succès.",
  },
  
  // Erreurs
  error: {
    fetchFailed: "Erreur lors de la récupération des données.",
    saveFailed: "Erreur lors de l'enregistrement des données.",
    deleteFailed: "Erreur lors de la suppression.",
    updateFailed: "Erreur lors de la mise à jour.",
    unauthorized: "Accès non autorisé.",
    validation: "Veuillez vérifier les données saisies.",
  },
  
  // Infos
  info: {
    loading: "Chargement en cours...",
    processing: "Traitement en cours...",
  }
};
