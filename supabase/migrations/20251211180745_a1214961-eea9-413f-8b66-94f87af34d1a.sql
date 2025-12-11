-- Supprimer l'ancienne politique restrictive
DROP POLICY IF EXISTS "Posts are viewable by everyone" ON public.community_posts;

-- Créer une politique vraiment publique (accessible à tous, connectés ou non)
CREATE POLICY "Posts are viewable by everyone" 
  ON public.community_posts 
  FOR SELECT 
  TO public
  USING (true);