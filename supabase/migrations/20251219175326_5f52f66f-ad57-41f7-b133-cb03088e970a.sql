-- Table pour stocker les modèles de contrat des propriétaires
CREATE TABLE public.owner_contract_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  template_name TEXT NOT NULL DEFAULT 'Mon modèle',
  owner_address TEXT,
  owner_nif TEXT,
  caution_amount NUMERIC DEFAULT 500,
  insurance_company TEXT,
  insurance_policy_number TEXT,
  custom_terms TEXT,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.owner_contract_templates ENABLE ROW LEVEL SECURITY;

-- Policies: owners can only see and manage their own templates
CREATE POLICY "Owners can view their own templates"
  ON public.owner_contract_templates FOR SELECT
  USING (auth.uid() = owner_id);

CREATE POLICY "Owners can create their own templates"
  ON public.owner_contract_templates FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners can update their own templates"
  ON public.owner_contract_templates FOR UPDATE
  USING (auth.uid() = owner_id);

CREATE POLICY "Owners can delete their own templates"
  ON public.owner_contract_templates FOR DELETE
  USING (auth.uid() = owner_id);

-- Trigger to ensure only one default template per owner
CREATE OR REPLACE FUNCTION public.ensure_single_default_template()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.is_default = true THEN
    UPDATE owner_contract_templates
    SET is_default = false
    WHERE owner_id = NEW.owner_id AND id != NEW.id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER ensure_single_default_template_trigger
  BEFORE INSERT OR UPDATE ON public.owner_contract_templates
  FOR EACH ROW
  EXECUTE FUNCTION public.ensure_single_default_template();