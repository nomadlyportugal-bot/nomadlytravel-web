-- Ajouter la colonne pour marquer les véhicules mis en avant
ALTER TABLE public.campervans 
ADD COLUMN is_featured BOOLEAN DEFAULT FALSE;

-- Créer un index pour optimiser les requêtes
CREATE INDEX idx_campervans_is_featured ON public.campervans(is_featured);

-- Fonction trigger pour limiter le nombre de véhicules featured à 6
CREATE OR REPLACE FUNCTION public.limit_featured_campervans()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_featured = TRUE THEN
    -- Compter les véhicules déjà featured
    IF (SELECT COUNT(*) FROM public.campervans WHERE is_featured = TRUE AND id != NEW.id) >= 6 THEN
      RAISE EXCEPTION 'Maximum 6 camping-cars peuvent être mis en avant simultanément';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Créer le trigger
CREATE TRIGGER check_featured_limit
BEFORE UPDATE OR INSERT ON public.campervans
FOR EACH ROW
EXECUTE FUNCTION public.limit_featured_campervans();