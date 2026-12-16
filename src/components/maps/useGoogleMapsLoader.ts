
import { useEffect, useState } from 'react';
import { Loader } from '@googlemaps/js-api-loader';

// Hook personnalisé pour charger l'API Google Maps
export const useGoogleMapsLoader = (apiKey: string, onError?: () => void) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    // Si pas de clé API, signaler une erreur
    if (!apiKey) {
      setHasError(true);
      if (onError) onError();
      return;
    }

    // Configuration du chargeur Google Maps
    const loader = new Loader({
      apiKey,
      version: 'weekly',
      libraries: ['places']
    });

    // Charger l'API Google Maps
    loader.load()
      .then(() => {
        setIsLoaded(true);
      })
      .catch((error) => {
        console.error('Erreur lors du chargement de l\'API Google Maps:', error);
        setHasError(true);
        if (onError) onError();
      });
  }, [apiKey, onError]);

  return { isLoaded, hasError };
};
