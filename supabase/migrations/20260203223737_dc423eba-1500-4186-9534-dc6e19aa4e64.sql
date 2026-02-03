-- Table pour gérer les abonnements propriétaires
CREATE TABLE public.owner_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'trial', -- 'trial', 'active', 'canceled', 'expired'
    stripe_customer_id TEXT,
    stripe_subscription_id TEXT,
    trial_started_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    first_booking_completed_at TIMESTAMP WITH TIME ZONE, -- Marque la fin de l'essai gratuit
    subscription_started_at TIMESTAMP WITH TIME ZONE,
    subscription_ends_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Index pour les requêtes fréquentes
CREATE INDEX idx_owner_subscriptions_owner_id ON public.owner_subscriptions(owner_id);
CREATE INDEX idx_owner_subscriptions_status ON public.owner_subscriptions(status);

-- Enable RLS
ALTER TABLE public.owner_subscriptions ENABLE ROW LEVEL SECURITY;

-- Les propriétaires peuvent voir leur propre abonnement
CREATE POLICY "Owners can view own subscription"
ON public.owner_subscriptions
FOR SELECT
USING (auth.uid() = owner_id);

-- Mise à jour automatique de updated_at
CREATE TRIGGER update_owner_subscriptions_updated_at
BEFORE UPDATE ON public.owner_subscriptions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Fonction pour créer automatiquement un abonnement trial quand un propriétaire ajoute un campervan
CREATE OR REPLACE FUNCTION public.create_owner_trial_subscription()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- Crée un abonnement trial si le propriétaire n'en a pas encore
    INSERT INTO public.owner_subscriptions (owner_id, status, trial_started_at)
    VALUES (NEW.owner_id, 'trial', now())
    ON CONFLICT (owner_id) DO NOTHING;
    
    RETURN NEW;
END;
$$;

-- Trigger sur l'ajout d'un campervan
CREATE TRIGGER create_trial_on_campervan_add
AFTER INSERT ON public.campervans
FOR EACH ROW
EXECUTE FUNCTION public.create_owner_trial_subscription();

-- Fonction pour marquer la fin de l'essai après première réservation confirmée
CREATE OR REPLACE FUNCTION public.mark_first_booking_completed()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_owner_id UUID;
BEGIN
    -- Seulement quand une réservation passe à 'confirmed'
    IF NEW.status = 'confirmed' AND (OLD.status IS NULL OR OLD.status != 'confirmed') THEN
        -- Récupère l'owner_id du campervan
        SELECT owner_id INTO v_owner_id
        FROM public.campervans
        WHERE id = NEW.campervan_id;
        
        -- Marque la première réservation si pas encore fait
        UPDATE public.owner_subscriptions
        SET first_booking_completed_at = now(),
            updated_at = now()
        WHERE owner_id = v_owner_id
          AND first_booking_completed_at IS NULL
          AND status = 'trial';
    END IF;
    
    RETURN NEW;
END;
$$;

-- Trigger sur les réservations
CREATE TRIGGER mark_first_booking_on_confirm
AFTER INSERT OR UPDATE ON public.bookings
FOR EACH ROW
EXECUTE FUNCTION public.mark_first_booking_completed();