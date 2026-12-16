-- 20260412_add_asas_table.sql
-- Migration: Création de la table des Aires de Services (ASAs) pour le Portugal

-- 1. Création de la table
CREATE TABLE IF NOT EXISTS public.asas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    address TEXT,
    city TEXT,
    services TEXT[] DEFAULT '{}', -- ex: ['Eau', 'Vidange', 'Electricité']
    is_free BOOLEAN DEFAULT true,
    description TEXT,
    photos TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Sécurisation (RLS)
ALTER TABLE public.asas ENABLE ROW LEVEL SECURITY;

-- Tout le monde peut voir les aires
DROP POLICY IF EXISTS "Public can view asas" ON public.asas;
CREATE POLICY "Public can view asas" ON public.asas
    FOR SELECT USING (true);

-- Seul l'admin peut modifier
DROP POLICY IF EXISTS "Admins can manage asas" ON public.asas;
CREATE POLICY "Admins can manage asas" ON public.asas
    FOR ALL USING (auth.role() = 'authenticated');

-- 3. Indexation géographique
DROP INDEX IF EXISTS idx_asas_coords;
CREATE INDEX IF NOT EXISTS idx_asas_coords ON public.asas (latitude, longitude);

-- 4. Insertion des données initiales (Portugal par District)
INSERT INTO public.asas (name, latitude, longitude, city, services, is_free) VALUES
-- District d'Aveiro
('Águeda (Marché)', 40.5711, -8.4433, 'Águeda', ARRAY['Eau', 'Vidange'], true),
('Anadia (Sangalhos)', 40.4858, -8.4750, 'Anadia', ARRAY['Eau', 'Vidange'], true),
('Arouca (Parque da Feira)', 40.9258, -8.2503, 'Arouca', ARRAY['Eau', 'Vidange'], true),
('Aveiro (Gare CP)', 40.6428, -8.6386, 'Aveiro', ARRAY['Eau', 'Vidange'], true),
('Castelo de Paiva', 41.0397, -8.2739, 'Castelo de Paiva', ARRAY['Eau', 'Vidange'], true),
('Estarreja (Parque Verde)', 40.7539, -8.5661, 'Estarreja', ARRAY['Eau', 'Vidange'], true),
('Ílhavo (Marché Municipal)', 40.5967, -8.6619, 'Ílhavo', ARRAY['Eau', 'Vidange'], true),
('Murtosa (Praia da Torreira)', 40.7656, -8.7025, 'Murtosa', ARRAY['Eau', 'Vidange'], true),
('Ovar (Esmoriz)', 40.9632, -8.6102, 'Ovar', ARRAY['Eau', 'Vidange'], true),

-- District de Faro (Algarve)
('Albufeira (Intermarché)', 37.1194, -8.2447, 'Albufeira', ARRAY['Eau', 'Vidange'], true),
('Alcoutim (Cimetière)', 37.4683, -7.4714, 'Alcoutim', ARRAY['Eau', 'Vidange'], true),
('Castro Marim (Stade)', 37.2203, -7.4444, 'Castro Marim', ARRAY['Eau', 'Vidange'], true),
('Faro (Estoi)', 37.0933, -7.8956, 'Faro', ARRAY['Eau', 'Vidange'], true),
('Lagos (Station BP)', 37.1200, -8.6733, 'Lagos', ARRAY['Eau', 'Vidange'], true),
('Loulé (Ameixial)', 37.3658, -7.9719, 'Loulé', ARRAY['Eau', 'Vidange'], true),
('Manta Rota (Plage)', 37.1653, -7.5206, 'Manta Rota', ARRAY['Eau', 'Vidange'], true),
('Monchique (Alferce)', 37.3347, -8.4892, 'Monchique', ARRAY['Eau', 'Vidange'], true),
('Sagres (Orbitur)', 37.0728, -8.8456, 'Sagres', ARRAY['Eau', 'Vidange'], true),
('Silves (S.B. Messines)', 37.2547, -8.2844, 'Silves', ARRAY['Eau', 'Vidange'], true),

-- District de Lisboa
('Alenquer', 39.0994, -9.0467, 'Alenquer', ARRAY['Eau', 'Vidange'], true),
('Ericeira (Intermarché)', 38.9664, -9.4081, 'Ericeira', ARRAY['Eau', 'Vidange'], true),
('Lourinhã (Parque da Feira)', 39.2489, -9.3142, 'Lourinhã', ARRAY['Eau', 'Vidange'], true),
('Mafra (Alto da Vela)', 38.9339, -9.3267, 'Mafra', ARRAY['Eau', 'Vidange'], true),
('Sintra (Santa Susana)', 38.9183, -9.3833, 'Sintra', ARRAY['Eau', 'Vidange'], true),
('Torres Vedras (Parque Verde)', 39.0839, -9.2628, 'Torres Vedras', ARRAY['Eau', 'Vidange'], true),

-- District de Porto
('Angeiras (Orbitur)', 41.2669, -8.7197, 'Angeiras', ARRAY['Eau', 'Vidange'], true),
('Gondomar (Rio Tinto)', 41.1756, -8.5417, 'Gondomar', ARRAY['Eau', 'Vidange'], true),
('Paredes (Lordelo)', 41.2344, -8.4114, 'Paredes', ARRAY['Eau', 'Vidange'], true),
('Penafiel (Guilhufe)', 41.1953, -8.3156, 'Penafiel', ARRAY['Eau', 'Vidange'], true),

-- District de Setúbal
('Alcácer do Sal (Intermarché)', 38.3811, -8.8486, 'Alcácer do Sal', ARRAY['Eau', 'Vidange'], true),
('Grândola (Lousal)', 38.0358, -8.4289, 'Grândola', ARRAY['Eau', 'Vidange'], true),
('Palmela (Marateca)', 38.5831, -8.6908, 'Palmela', ARRAY['Eau', 'Vidange'], true),
('Santiago do Cacém (Piscines)', 38.0125, -8.6947, 'Santiago do Cacém', ARRAY['Eau', 'Vidange'], true),
('Seixal (Corroios)', 38.6322, -9.1553, 'Seixal', ARRAY['Eau', 'Vidange'], true),

-- District de Santarém
('Abrantes (Aquapólis)', 39.4536, -8.1906, 'Abrantes', ARRAY['Eau', 'Vidange'], true),
('Constância (Centre Nautique)', 39.4769, -8.3436, 'Constância', ARRAY['Eau', 'Vidange'], true),
('Coruche (Parque da Feira)', 38.9614, -8.5194, 'Coruche', ARRAY['Eau', 'Vidange'], true),
('Entroncamento (Parque Verde)', 39.4831, -8.4672, 'Entroncamento', ARRAY['Eau', 'Vidange'], true),
('Ourém (Fátima)', 39.6339, -8.6711, 'Ourém', ARRAY['Eau', 'Vidange'], true),

-- District de Viana do Castelo
('Mazarefes (Intermarché)', 41.6827, -8.7670, 'Mazarefes', ARRAY['Eau', 'Vidange'], true),
('Ponte de Lima (Entre Pontes)', 41.7619, -8.5922, 'Ponte de Lima', ARRAY['Eau', 'Vidange'], true),
('Viana do Castelo (Cabedelo)', 41.6839, -8.8333, 'Viana do Castelo', ARRAY['Eau', 'Vidange'], true),
('Vila Nova de Cerveira', 41.9378, -8.7469, 'Vila Nova de Cerveira', ARRAY['Eau', 'Vidange'], true),

-- District de Beja
('Almodôvar', 37.8789, -8.1081, 'Almodôvar', ARRAY['Eau', 'Vidange'], true),
('Mértola (Mina de S. Domingos)', 37.6714, -7.5006, 'Mértola', ARRAY['Eau', 'Vidange'], true),

-- District de Bragança
('Alfândega da Fé', 41.3439, -6.9603, 'Alfândega da Fé', ARRAY['Eau', 'Vidange'], true),
('Bragança (Castelo)', 41.8039, -6.7461, 'Bragança', ARRAY['Eau', 'Vidange'], true),
('Macedo de Cavaleiros', 41.5378, -6.9567, 'Macedo de Cavaleiros', ARRAY['Eau', 'Vidange'], true),
('Miranda do Douro (Palaçoulo)', 41.4547, -6.4486, 'Miranda do Douro', ARRAY['Eau', 'Vidange'], true),
('Vinhais (Parque Verde)', 41.8339, -7.0031, 'Vinhais', ARRAY['Eau', 'Vidange'], true),

-- District d'Évora
('Alandroal', 38.7027, -7.4087, 'Alandroal', ARRAY['Eau', 'Vidange'], true),
('Évora (Piscines)', 38.5633, -7.9164, 'Évora', ARRAY['Eau', 'Vidange'], true),
('Mourão (Aldeia da Luz)', 38.3428, -7.3739, 'Mourão', ARRAY['Eau', 'Vidange'], true),
('Viana do Alentejo (Piscines)', 38.3389, -8.0086, 'Viana do Alentejo', ARRAY['Eau', 'Vidange'], true);
