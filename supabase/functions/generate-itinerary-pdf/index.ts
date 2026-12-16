
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight request
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: corsHeaders,
      status: 204,
    });
  }

  try {
    const { itineraryId, userId } = await req.json();

    if (!itineraryId) {
      return new Response(
        JSON.stringify({ error: 'ID d\'itinéraire manquant' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }

    // Créer le client Supabase avec les clés d'API
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Vérifier si l'utilisateur a accès à l'itinéraire
    let hasAccess = false;

    if (userId) {
      // Vérifier si l'utilisateur a acheté cet itinéraire
      const { data: userItinerary } = await supabase
        .from('user_itineraries')
        .select('*')
        .eq('user_id', userId)
        .eq('itinerary_id', itineraryId)
        .maybeSingle();

      if (userItinerary) {
        hasAccess = true;
      } else {
        // Vérifier si l'utilisateur a une réservation de van active
        const { data: bookings } = await supabase
          .from('bookings')
          .select('*')
          .eq('user_id', userId)
          .in('status', ['confirmed', 'pending'])
          .maybeSingle();

        if (bookings) {
          hasAccess = true;
        }
      }
    }

    // Récupérer les informations de l'itinéraire
    const { data: itineraryData, error: itineraryError } = await supabase
      .from('itineraries')
      .select('*')
      .eq('id', itineraryId)
      .single();

    if (itineraryError || !itineraryData) {
      return new Response(
        JSON.stringify({ error: 'Itinéraire non trouvé' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 404 }
      );
    }

    // Si l'itinéraire est premium et l'utilisateur n'a pas accès, retourner une erreur
    if (itineraryData.status === 'premium' && !hasAccess) {
      return new Response(
        JSON.stringify({ error: 'Accès non autorisé à cet itinéraire premium' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 403 }
      );
    }

    // Récupérer les étapes de l'itinéraire
    const { data: steps } = await supabase
      .from('itinerary_steps')
      .select('*')
      .eq('itinerary_id', itineraryId)
      .order('day_number');

    // Récupérer les POIs pour toutes les étapes
    let pois = [];
    if (steps && steps.length > 0) {
      const stepIds = steps.map(step => step.id);
      const { data: poisData } = await supabase
        .from('itinerary_pois')
        .select('*')
        .in('step_id', stepIds);

      pois = poisData || [];
    }

    // Récupérer les tags
    const { data: tagRelations } = await supabase
      .from('itinerary_tag_relations')
      .select('tag_id')
      .eq('itinerary_id', itineraryId);

    let tags = [];
    if (tagRelations && tagRelations.length > 0) {
      const tagIds = tagRelations.map(rel => rel.tag_id);
      const { data: tagsData } = await supabase
        .from('itinerary_tags')
        .select('*')
        .in('id', tagIds);

      tags = tagsData || [];
    }

    // Récupérer les suggestions approuvées
    const { data: suggestions } = await supabase
      .from('itinerary_suggestions')
      .select(`
        *,
        user_profile:profiles(full_name)
      `)
      .eq('itinerary_id', itineraryId)
      .eq('status', 'featured'); // Only get featured tips

    // Générer le HTML pour le PDF
    // Note: dans une implémentation réelle, nous utiliserions un moteur de rendu HTML comme Puppeteer
    // Mais pour cette démonstration, nous allons simplement générer un fichier PDF statique
    
    // Dans une vraie implémentation, nous générerions un PDF et le stockerions dans Supabase Storage
    // Puis nous retournerions son URL de téléchargement
    
    // Simuler une URL de téléchargement de PDF
    const dummyPdfUrl = `${supabaseUrl}/storage/v1/object/public/itinerary-files/itinerary-${itineraryId}.pdf`;

    return new Response(
      JSON.stringify({
        message: "PDF généré avec succès",
        url: dummyPdfUrl,
        data: {
          itinerary: itineraryData,
          steps,
          pois,
          tags,
          suggestions
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
