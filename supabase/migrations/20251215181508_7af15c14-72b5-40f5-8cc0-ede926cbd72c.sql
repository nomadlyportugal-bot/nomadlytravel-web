-- Table pour stocker les traductions des camping-cars
CREATE TABLE public.campervan_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campervan_id UUID NOT NULL REFERENCES public.campervans(id) ON DELETE CASCADE,
  language TEXT NOT NULL CHECK (language IN ('en', 'pt', 'es')),
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(campervan_id, language)
);

-- Enable RLS
ALTER TABLE public.campervan_translations ENABLE ROW LEVEL SECURITY;

-- Tout le monde peut voir les traductions
CREATE POLICY "Translations viewable by everyone" ON public.campervan_translations
  FOR SELECT USING (true);

-- Les propriétaires peuvent gérer leurs traductions
CREATE POLICY "Owners can manage translations" ON public.campervan_translations
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.campervans
      WHERE campervans.id = campervan_translations.campervan_id
      AND campervans.owner_id = auth.uid()
    )
  );

-- Index pour les performances
CREATE INDEX idx_campervan_translations_campervan_id ON public.campervan_translations(campervan_id);
CREATE INDEX idx_campervan_translations_language ON public.campervan_translations(language);