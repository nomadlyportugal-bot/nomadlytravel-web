-- Table pour stocker les documents des propriétaires
CREATE TABLE public.owner_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN ('carte_grise', 'identity', 'insurance')),
  document_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  rejection_reason TEXT,
  uploaded_at TIMESTAMPTZ DEFAULT now(),
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES auth.users(id),
  UNIQUE(owner_id, document_type)
);

-- RLS sur owner_documents
ALTER TABLE public.owner_documents ENABLE ROW LEVEL SECURITY;

-- Les propriétaires peuvent voir leurs propres documents
CREATE POLICY "Owners can view own documents"
ON public.owner_documents
FOR SELECT
USING (auth.uid() = owner_id);

-- Les propriétaires peuvent uploader leurs documents
CREATE POLICY "Owners can upload documents"
ON public.owner_documents
FOR INSERT
WITH CHECK (auth.uid() = owner_id);

-- Seuls les admins peuvent approuver/rejeter
CREATE POLICY "Admins can update documents"
ON public.owner_documents
FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Table pour l'acceptation des CGU
CREATE TABLE public.terms_acceptance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  terms_version TEXT NOT NULL DEFAULT 'v1.0',
  accepted_at TIMESTAMPTZ DEFAULT now(),
  ip_address INET,
  user_agent TEXT,
  UNIQUE(user_id, terms_version)
);

ALTER TABLE public.terms_acceptance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own acceptances"
ON public.terms_acceptance
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can accept terms"
ON public.terms_acceptance
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Ajouter des colonnes de vérification dans campervans
ALTER TABLE public.campervans
ADD COLUMN IF NOT EXISTS owner_verified BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMPTZ;

-- Modifier la policy pour empêcher la publication si non vérifié
DROP POLICY IF EXISTS "Public can view active campervans basic info" ON public.campervans;

CREATE POLICY "Public can view verified active campervans"
ON public.campervans
FOR SELECT
TO authenticated, anon
USING (
  is_active = true 
  AND owner_verified = true 
  AND terms_accepted_at IS NOT NULL
);