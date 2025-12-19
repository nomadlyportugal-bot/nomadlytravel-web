-- Créer la table guides
CREATE TABLE public.guides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  category TEXT NOT NULL,
  read_time TEXT DEFAULT '5 min',
  image_url TEXT,
  content TEXT[] NOT NULL DEFAULT '{}',
  is_published BOOLEAN DEFAULT false,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Activer RLS
ALTER TABLE public.guides ENABLE ROW LEVEL SECURITY;

-- Politique : tout le monde peut voir les guides publiés
CREATE POLICY "Guides publiés visibles par tous" 
ON public.guides FOR SELECT 
USING (is_published = true);

-- Politique : admins peuvent tout voir (y compris brouillons)
CREATE POLICY "Admins peuvent voir tous les guides" 
ON public.guides FOR SELECT 
TO authenticated 
USING (public.has_role(auth.uid(), 'admin'));

-- Politique : admins peuvent créer des guides
CREATE POLICY "Admins peuvent créer des guides" 
ON public.guides FOR INSERT 
TO authenticated 
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Politique : admins peuvent modifier des guides
CREATE POLICY "Admins peuvent modifier des guides" 
ON public.guides FOR UPDATE 
TO authenticated 
USING (public.has_role(auth.uid(), 'admin'));

-- Politique : admins peuvent supprimer des guides
CREATE POLICY "Admins peuvent supprimer des guides" 
ON public.guides FOR DELETE 
TO authenticated 
USING (public.has_role(auth.uid(), 'admin'));