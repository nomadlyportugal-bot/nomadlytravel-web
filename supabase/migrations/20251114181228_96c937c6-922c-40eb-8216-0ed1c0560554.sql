-- Create booking_options table to store selected options for each booking
CREATE TABLE IF NOT EXISTS public.booking_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  feature_id uuid NOT NULL REFERENCES public.campervan_features(id) ON DELETE CASCADE,
  price_per_day numeric NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Add contract_optional column to campervans
ALTER TABLE public.campervans 
ADD COLUMN IF NOT EXISTS contract_optional boolean DEFAULT true;

-- Enable RLS on booking_options
ALTER TABLE public.booking_options ENABLE ROW LEVEL SECURITY;

-- RLS Policies for booking_options
CREATE POLICY "Users can view options for their bookings"
ON public.booking_options
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.bookings b
    WHERE b.id = booking_options.booking_id
    AND (
      b.user_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.campervans c
        WHERE c.id = b.campervan_id
        AND c.owner_id = auth.uid()
      )
    )
  )
);

CREATE POLICY "System can create booking options"
ON public.booking_options
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.bookings b
    WHERE b.id = booking_options.booking_id
    AND b.user_id = auth.uid()
  )
);

-- Update contract_templates with new legal template
UPDATE public.contract_templates
SET 
  legal_clauses = jsonb_build_object(
    'preambule', 'Le présent contrat est conclu par l''intermédiaire de la plateforme Nomadly (www.nomadly.travel), exploitée par Nomadly Lda., société de droit portugais enregistrée au Registo Comercial de Faro, qui agit exclusivement en qualité d''intermédiaire technique entre le Loueur et le Locataire. Nomadly n''est pas partie au contrat et ne peut en aucun cas être tenue responsable d''un litige, dommage, retard, annulation, accident, ou non-conformité liés à la location.',
    'articles', jsonb_build_array(
      jsonb_build_object('number', 1, 'title', 'OBJET DU CONTRAT', 'content', 'Le présent contrat a pour objet la location temporaire d''un véhicule de loisirs (camping-car ou van aménagé) appartenant au Loueur, au bénéfice du Locataire, conformément aux termes, conditions et durées indiqués dans le formulaire de réservation validé sur la plateforme Nomadly.'),
      jsonb_build_object('number', 2, 'title', 'DURÉE DE LA LOCATION', 'content', 'La location débute à la date et heure de remise du véhicule au Locataire et prend fin à la date et heure convenues pour le retour du véhicule. Toute prolongation de la durée de location doit être expressément autorisée par le Loueur via la plateforme. À défaut, des pénalités journalières pourront être appliquées.'),
      jsonb_build_object('number', 3, 'title', 'ÉTAT DES LIEUX ET CONTRAT NUMÉRIQUE', 'content', 'Un état des lieux d''entrée et de sortie digital est établi par les deux Parties via la plateforme Nomadly. Cet état des lieux est annexé automatiquement au présent contrat et fait foi entre les Parties. Le présent contrat est signé électroniquement et archivé sur la plateforme. Une copie PDF horodatée est envoyée à chaque Partie.'),
      jsonb_build_object('number', 4, 'title', 'CONDITIONS FINANCIÈRES', 'content', 'Le prix total de la location est celui affiché sur la plateforme et accepté par les deux Parties. Les paiements sont sécurisés et gérés par un prestataire de services de paiement agréé (PSP) partenaire de Nomadly. Nomadly n''encaisse pas directement les montants dus entre Loueur et Locataire. Les éventuelles cautions, dépôts de garantie et remboursements sont gérés conformément aux modalités du PSP.'),
      jsonb_build_object('number', 5, 'title', 'UTILISATION DU VÉHICULE', 'content', 'Le Locataire s''engage à : Utiliser le véhicule avec diligence et prudence ; Ne pas le sous-louer, ni le prêter à un tiers ; Respecter les lois de circulation, douanes, et assurances du pays où il circule ; Assumer la responsabilité pleine et entière en cas de dommage, vol, ou accident, sauf vice caché démontré du véhicule. Le Loueur déclare : Être le propriétaire légal du véhicule ; Avoir souscrit une assurance valide couvrant la location à des tiers ; Mettre à disposition un véhicule en parfait état de marche, muni de tous les documents nécessaires.'),
      jsonb_build_object('number', 6, 'title', 'ASSURANCE ET SINISTRES', 'content', 'Le Loueur est responsable de la souscription d''une assurance adaptée à la location du véhicule. En cas de sinistre : Le Locataire doit déclarer immédiatement l''incident au Loueur et à la compagnie d''assurance ; Nomadly ne peut en aucun cas être tenue responsable d''un refus de couverture, d''un retard de traitement ou d''un différend entre les Parties.'),
      jsonb_build_object('number', 7, 'title', 'DÉPÔT DE GARANTIE', 'content', 'Le dépôt de garantie est défini sur la plateforme. Il peut être retenu partiellement ou totalement par le Loueur en cas de dommage, selon les conditions prévues. Nomadly n''intervient pas dans le calcul, la gestion ou le remboursement du dépôt de garantie.'),
      jsonb_build_object('number', 8, 'title', 'ANNULATION ET REMBOURSEMENT', 'content', 'Les conditions d''annulation et de remboursement sont celles prévues et validées sur la plateforme Nomadly. Nomadly ne peut être tenue responsable d''une annulation, d''un retard, d''un remboursement non accepté ou d''une perte financière découlant d''un litige entre Loueur et Locataire.'),
      jsonb_build_object('number', 9, 'title', 'RESPONSABILITÉ', 'content', '9.1. Entre Loueur et Locataire : Chaque Partie est responsable des dommages qu''elle cause à l''autre dans le cadre du présent contrat. 9.2. Exonération de responsabilité de Nomadly : Nomadly : N''est pas partie au contrat ; Ne garantit ni l''exactitude des annonces, ni l''état des véhicules ; Ne peut être tenue responsable d''un litige, d''un dommage matériel ou corporel, d''un vol, d''un accident, ou d''un vice caché ; Agit exclusivement comme intermédiaire technique (hébergement, signature, génération de contrat, mise en relation). Les Parties renoncent expressément à toute action directe ou indirecte contre Nomadly, ses dirigeants, employés ou partenaires.'),
      jsonb_build_object('number', 10, 'title', 'DONNÉES PERSONNELLES', 'content', 'Les données personnelles des Parties sont collectées conformément au RGPD (Règlement UE 2016/679). Nomadly agit en tant que sous-traitant technique au sens du RGPD.'),
      jsonb_build_object('number', 11, 'title', 'LOI APPLICABLE ET JURIDICTION', 'content', 'Le présent contrat est régi par le droit portugais. Tout litige entre le Loueur et le Locataire relève de la compétence exclusive des tribunaux portugais, sauf disposition impérative contraire. Nomadly n''intervient pas dans le règlement des litiges, mais peut fournir les éléments techniques nécessaires à la preuve.'),
      jsonb_build_object('number', 12, 'title', 'SIGNATURE ÉLECTRONIQUE', 'content', 'Le présent contrat est signé électroniquement par les Parties via la plateforme Nomadly. Cette signature a la même valeur légale qu''une signature manuscrite, conformément au règlement européen eIDAS (910/2014).')
    )
  ),
  mandatory_fields = ARRAY['owner_name', 'owner_address', 'owner_nif', 'renter_name', 'renter_address', 'renter_nif', 'campervan_name', 'license_plate', 'start_date', 'end_date', 'total_price', 'caution_amount']
WHERE country_code = 'PT';

-- If no template exists, insert one
INSERT INTO public.contract_templates (
  template_name,
  country_code,
  language,
  legal_clauses,
  mandatory_fields,
  is_active
)
SELECT 
  'Contrat de Location Standard Portugal',
  'PT',
  'fr',
  jsonb_build_object(
    'preambule', 'Le présent contrat est conclu par l''intermédiaire de la plateforme Nomadly (www.nomadly.travel), exploitée par Nomadly Lda., société de droit portugais enregistrée au Registo Comercial de Faro, qui agit exclusivement en qualité d''intermédiaire technique entre le Loueur et le Locataire. Nomadly n''est pas partie au contrat et ne peut en aucun cas être tenue responsable d''un litige, dommage, retard, annulation, accident, ou non-conformité liés à la location.',
    'articles', jsonb_build_array(
      jsonb_build_object('number', 1, 'title', 'OBJET DU CONTRAT', 'content', 'Le présent contrat a pour objet la location temporaire d''un véhicule de loisirs (camping-car ou van aménagé) appartenant au Loueur, au bénéfice du Locataire, conformément aux termes, conditions et durées indiqués dans le formulaire de réservation validé sur la plateforme Nomadly.'),
      jsonb_build_object('number', 2, 'title', 'DURÉE DE LA LOCATION', 'content', 'La location débute à la date et heure de remise du véhicule au Locataire et prend fin à la date et heure convenues pour le retour du véhicule. Toute prolongation de la durée de location doit être expressément autorisée par le Loueur via la plateforme. À défaut, des pénalités journalières pourront être appliquées.'),
      jsonb_build_object('number', 3, 'title', 'ÉTAT DES LIEUX ET CONTRAT NUMÉRIQUE', 'content', 'Un état des lieux d''entrée et de sortie digital est établi par les deux Parties via la plateforme Nomadly. Cet état des lieux est annexé automatiquement au présent contrat et fait foi entre les Parties. Le présent contrat est signé électroniquement et archivé sur la plateforme. Une copie PDF horodatée est envoyée à chaque Partie.'),
      jsonb_build_object('number', 4, 'title', 'CONDITIONS FINANCIÈRES', 'content', 'Le prix total de la location est celui affiché sur la plateforme et accepté par les deux Parties. Les paiements sont sécurisés et gérés par un prestataire de services de paiement agréé (PSP) partenaire de Nomadly. Nomadly n''encaisse pas directement les montants dus entre Loueur et Locataire. Les éventuelles cautions, dépôts de garantie et remboursements sont gérés conformément aux modalités du PSP.'),
      jsonb_build_object('number', 5, 'title', 'UTILISATION DU VÉHICULE', 'content', 'Le Locataire s''engage à : Utiliser le véhicule avec diligence et prudence ; Ne pas le sous-louer, ni le prêter à un tiers ; Respecter les lois de circulation, douanes, et assurances du pays où il circule ; Assumer la responsabilité pleine et entière en cas de dommage, vol, ou accident, sauf vice caché démontré du véhicule. Le Loueur déclare : Être le propriétaire légal du véhicule ; Avoir souscrit une assurance valide couvrant la location à des tiers ; Mettre à disposition un véhicule en parfait état de marche, muni de tous les documents nécessaires.'),
      jsonb_build_object('number', 6, 'title', 'ASSURANCE ET SINISTRES', 'content', 'Le Loueur est responsable de la souscription d''une assurance adaptée à la location du véhicule. En cas de sinistre : Le Locataire doit déclarer immédiatement l''incident au Loueur et à la compagnie d''assurance ; Nomadly ne peut en aucun cas être tenue responsable d''un refus de couverture, d''un retard de traitement ou d''un différend entre les Parties.'),
      jsonb_build_object('number', 7, 'title', 'DÉPÔT DE GARANTIE', 'content', 'Le dépôt de garantie est défini sur la plateforme. Il peut être retenu partiellement ou totalement par le Loueur en cas de dommage, selon les conditions prévues. Nomadly n''intervient pas dans le calcul, la gestion ou le remboursement du dépôt de garantie.'),
      jsonb_build_object('number', 8, 'title', 'ANNULATION ET REMBOURSEMENT', 'content', 'Les conditions d''annulation et de remboursement sont celles prévues et validées sur la plateforme Nomadly. Nomadly ne peut être tenue responsable d''une annulation, d''un retard, d''un remboursement non accepté ou d''une perte financière découlant d''un litige entre Loueur et Locataire.'),
      jsonb_build_object('number', 9, 'title', 'RESPONSABILITÉ', 'content', '9.1. Entre Loueur et Locataire : Chaque Partie est responsable des dommages qu''elle cause à l''autre dans le cadre du présent contrat. 9.2. Exonération de responsabilité de Nomadly : Nomadly : N''est pas partie au contrat ; Ne garantit ni l''exactitude des annonces, ni l''état des véhicules ; Ne peut être tenue responsable d''un litige, d''un dommage matériel ou corporel, d''un vol, d''un accident, ou d''un vice caché ; Agit exclusivement comme intermédiaire technique (hébergement, signature, génération de contrat, mise en relation). Les Parties renoncent expressément à toute action directe ou indirecte contre Nomadly, ses dirigeants, employés ou partenaires.'),
      jsonb_build_object('number', 10, 'title', 'DONNÉES PERSONNELLES', 'content', 'Les données personnelles des Parties sont collectées conformément au RGPD (Règlement UE 2016/679). Nomadly agit en tant que sous-traitant technique au sens du RGPD.'),
      jsonb_build_object('number', 11, 'title', 'LOI APPLICABLE ET JURIDICTION', 'content', 'Le présent contrat est régi par le droit portugais. Tout litige entre le Loueur et le Locataire relève de la compétence exclusive des tribunaux portugais, sauf disposition impérative contraire. Nomadly n''intervient pas dans le règlement des litiges, mais peut fournir les éléments techniques nécessaires à la preuve.'),
      jsonb_build_object('number', 12, 'title', 'SIGNATURE ÉLECTRONIQUE', 'content', 'Le présent contrat est signé électroniquement par les Parties via la plateforme Nomadly. Cette signature a la même valeur légale qu''une signature manuscrite, conformément au règlement européen eIDAS (910/2014).')
    )
  ),
  ARRAY['owner_name', 'owner_address', 'owner_nif', 'renter_name', 'renter_address', 'renter_nif', 'campervan_name', 'license_plate', 'start_date', 'end_date', 'total_price', 'caution_amount'],
  true
WHERE NOT EXISTS (
  SELECT 1 FROM public.contract_templates WHERE country_code = 'PT'
);