-- Migration 1: Ajouter le rôle "owner" et enrichir les tables

-- Ajouter le rôle owner
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
    CREATE TYPE app_role AS ENUM ('user', 'admin');
  END IF;
  
  -- Ajouter 'owner' si pas déjà présent
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum e
    JOIN pg_type t ON e.enumtypid = t.oid
    WHERE t.typname = 'app_role' AND e.enumlabel = 'owner'
  ) THEN
    ALTER TYPE app_role ADD VALUE 'owner';
  END IF;
END $$;

-- Enrichir la table check_ins
ALTER TABLE public.check_ins
ADD COLUMN IF NOT EXISTS exterior_condition JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS interior_condition JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS equipment_checklist JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS signature_url TEXT;

-- Enrichir la table check_outs
ALTER TABLE public.check_outs
ADD COLUMN IF NOT EXISTS exterior_condition JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS interior_condition JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS equipment_checklist JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS signature_url TEXT,
ADD COLUMN IF NOT EXISTS damage_reported BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS damage_description TEXT;

-- Créer la table contract_templates
CREATE TABLE IF NOT EXISTS public.contract_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'fr',
  template_name TEXT NOT NULL,
  legal_clauses JSONB NOT NULL DEFAULT '{}',
  mandatory_fields TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  is_active BOOLEAN DEFAULT true,
  UNIQUE(country_code, language, is_active)
);

-- Enable RLS
ALTER TABLE public.contract_templates ENABLE ROW LEVEL SECURITY;

-- Policy: Tout le monde peut lire les templates actifs
CREATE POLICY "Everyone can read active contract templates"
ON public.contract_templates FOR SELECT
TO authenticated
USING (is_active = true);

-- Function: Auto-assign owner role
CREATE OR REPLACE FUNCTION public.auto_assign_owner_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_id = NEW.owner_id AND role = 'owner'
  ) THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.owner_id, 'owner')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

-- Trigger: Assign owner role on campervan creation
DROP TRIGGER IF EXISTS on_campervan_created ON public.campervans;
CREATE TRIGGER on_campervan_created
AFTER INSERT ON public.campervans
FOR EACH ROW
EXECUTE FUNCTION public.auto_assign_owner_role();

-- RLS policies pour les propriétaires sur bookings
DROP POLICY IF EXISTS "Owners can view bookings for their campervans" ON public.bookings;
CREATE POLICY "Owners can view bookings for their campervans"
ON public.bookings FOR SELECT
TO authenticated
USING (
  user_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM public.campervans 
    WHERE campervans.id = bookings.campervan_id 
    AND campervans.owner_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Owners can update bookings for their campervans" ON public.bookings;
CREATE POLICY "Owners can update bookings for their campervans"
ON public.bookings FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.campervans 
    WHERE campervans.id = bookings.campervan_id 
    AND campervans.owner_id = auth.uid()
  )
);

-- Insérer des templates de contrats pour les principaux pays européens
INSERT INTO public.contract_templates (country_code, language, template_name, legal_clauses, mandatory_fields)
VALUES 
(
  'FR',
  'fr',
  'Contrat de location France',
  '{"general_conditions": "CONTRAT DE LOCATION DE CAMPING-CAR\n\nEntre les soussignés :\n\nLE LOUEUR :\nNom : [OWNER_NAME]\nAdresse : [OWNER_ADDRESS]\nEmail : [OWNER_EMAIL]\n\nLE LOCATAIRE :\nNom : [RENTER_NAME]\nPermis de conduire : [RENTER_LICENSE]\nEmail : [RENTER_EMAIL]\n\nVÉHICULE :\nMarque et modèle : [VEHICLE_BRAND] [VEHICLE_MODEL]\nImmatriculation : [VEHICLE_PLATE]\n\nDURÉE DE LOCATION :\nDébut : [START_DATE]\nFin : [END_DATE]\nDurée : [DURATION_DAYS] jours\n\nPRIX :\nPrix par jour : [PRICE_PER_DAY]€\nPrix total : [TOTAL_PRICE]€ TTC\nCaution : [CAUTION_AMOUNT]€\n\nCONDITIONS GÉNÉRALES :\n1. Le locataire s''engage à restituer le véhicule dans l''état dans lequel il lui a été remis.\n2. Le locataire est responsable de tous les dommages causés au véhicule pendant la durée de location.\n3. L''assurance tous risques est incluse avec une franchise de [FRANCHISE_AMOUNT]€.\n4. Le kilométrage illimité est inclus.\n5. Le locataire s''engage à ne pas sous-louer le véhicule.\n6. Le locataire s''engage à respecter le code de la route et les limitations de poids.\n\nANNULATION :\n- Plus de 30 jours avant : remboursement intégral\n- 15 à 30 jours avant : 50% du montant\n- Moins de 15 jours : aucun remboursement\n\nPROTECTION DES DONNÉES :\nConformément au RGPD, vos données personnelles sont collectées uniquement dans le cadre de cette location et conservées pendant 10 ans à des fins légales.\n\nFait en double exemplaire\n\nSignature du loueur :                 Signature du locataire :\n[OWNER_SIGNATURE_DATE]               [RENTER_SIGNATURE_DATE]", "insurance": "Assurance tous risques incluse", "liability": "Le locataire est responsable des dommages", "cancellation": "Conditions d''annulation selon le délai", "data_protection": "Conformité RGPD - Conservation 10 ans"}',
  ARRAY['owner_name', 'owner_address', 'owner_email', 'renter_name', 'renter_license', 'renter_email', 'vehicle_brand', 'vehicle_model', 'vehicle_plate', 'start_date', 'end_date', 'duration_days', 'price_per_day', 'total_price', 'caution_amount', 'franchise_amount']
),
(
  'ES',
  'es',
  'Contrato de alquiler España',
  '{"general_conditions": "CONTRATO DE ALQUILER DE AUTOCARAVANA\n\nEntre los firmantes:\n\nEL ARRENDADOR:\nNombre: [OWNER_NAME]\nDirección: [OWNER_ADDRESS]\nEmail: [OWNER_EMAIL]\n\nEL ARRENDATARIO:\nNombre: [RENTER_NAME]\nPermiso de conducir: [RENTER_LICENSE]\nNIE/DNI: [RENTER_ID]\nEmail: [RENTER_EMAIL]\n\nVEHÍCULO:\nMarca y modelo: [VEHICLE_BRAND] [VEHICLE_MODEL]\nMatrícula: [VEHICLE_PLATE]\n\nDURACIÓN DEL ALQUILER:\nInicio: [START_DATE]\nFin: [END_DATE]\nDuración: [DURATION_DAYS] días\n\nPRECIO:\nPrecio por día: [PRICE_PER_DAY]€\nPrecio total: [TOTAL_PRICE]€ IVA incluido\nFianza: [CAUTION_AMOUNT]€\n\nCONDICIONES GENERALES:\n1. El arrendatario se compromete a devolver el vehículo en el mismo estado en que le fue entregado.\n2. El seguro a todo riesgo está incluido con una franquicia de [FRANCHISE_AMOUNT]€.\n3. Los peajes de autopista son por cuenta del arrendatario.\n4. El kilometraje ilimitado está incluido.\n\nCANCELACIÓN:\n- Más de 30 días antes: reembolso completo\n- 15 a 30 días antes: 50% del importe\n- Menos de 15 días: sin reembolso\n\nPROTECCIÓN DE DATOS:\nDe conformidad con el RGPD, sus datos personales se recogen únicamente en el marco de este alquiler.\n\nFirmado en doble ejemplar\n\nFirma del arrendador:              Firma del arrendatario:\n[OWNER_SIGNATURE_DATE]            [RENTER_SIGNATURE_DATE]", "insurance": "Seguro a todo riesgo incluido", "liability": "Responsabilidad del arrendatario", "cancellation": "Condiciones de cancelación", "data_protection": "Protección de datos RGPD"}',
  ARRAY['owner_name', 'owner_address', 'owner_email', 'renter_name', 'renter_license', 'renter_id', 'renter_email', 'vehicle_brand', 'vehicle_model', 'vehicle_plate', 'start_date', 'end_date', 'duration_days', 'price_per_day', 'total_price', 'caution_amount', 'franchise_amount']
),
(
  'PT',
  'pt',
  'Contrato de aluguer Portugal',
  '{"general_conditions": "CONTRATO DE ALUGUER DE AUTOCARAVANA\n\nEntre os subscritores:\n\nO LOCADOR:\nNome: [OWNER_NAME]\nMorada: [OWNER_ADDRESS]\nEmail: [OWNER_EMAIL]\nNIF: [OWNER_NIF]\n\nO LOCATÁRIO:\nNome: [RENTER_NAME]\nCarta de condução: [RENTER_LICENSE]\nNIF: [RENTER_NIF]\nEmail: [RENTER_EMAIL]\n\nVEÍCULO:\nMarca e modelo: [VEHICLE_BRAND] [VEHICLE_MODEL]\nMatrícula: [VEHICLE_PLATE]\n\nDURAÇÃO DO ALUGUER:\nInício: [START_DATE]\nFim: [END_DATE]\nDuração: [DURATION_DAYS] dias\n\nPREÇO:\nPreço por dia: [PRICE_PER_DAY]€\nPreço total: [TOTAL_PRICE]€ IVA incluído\nCaução: [CAUTION_AMOUNT]€\n\nCONDIÇÕES GERAIS:\n1. O locatário compromete-se a devolver o veículo no estado em que lhe foi entregue.\n2. O seguro contra todos os riscos está incluído com uma franquia de [FRANCHISE_AMOUNT]€.\n3. As portagens Via Verde são por conta do locatário.\n4. A quilometragem ilimitada está incluída.\n\nCANCELAMENTO:\n- Mais de 30 dias antes: reembolso total\n- 15 a 30 dias antes: 50% do valor\n- Menos de 15 dias: sem reembolso\n\nPROTEÇÃO DE DADOS:\nEm conformidade com o RGPD, os seus dados pessoais são recolhidos apenas no âmbito deste aluguer.\n\nFeito em duplicado\n\nAssinatura do locador:            Assinatura do locatário:\n[OWNER_SIGNATURE_DATE]           [RENTER_SIGNATURE_DATE]", "insurance": "Seguro contra todos os riscos incluído", "liability": "Responsabilidade do locatário", "cancellation": "Condições de cancelamento", "data_protection": "Proteção de dados RGPD"}',
  ARRAY['owner_name', 'owner_address', 'owner_email', 'owner_nif', 'renter_name', 'renter_license', 'renter_nif', 'renter_email', 'vehicle_brand', 'vehicle_model', 'vehicle_plate', 'start_date', 'end_date', 'duration_days', 'price_per_day', 'total_price', 'caution_amount', 'franchise_amount']
)
ON CONFLICT (country_code, language, is_active) 
WHERE is_active = true 
DO UPDATE SET 
  legal_clauses = EXCLUDED.legal_clauses,
  mandatory_fields = EXCLUDED.mandatory_fields,
  updated_at = now();