import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { preferences } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not set. Please configure it in Supabase secrets.");
    }

    // Handle both camelCase (frontend) and snake_case field names
    const startLocation = preferences.startLocation || preferences.start_location || "Non spécifié";
    const endLocation = preferences.endLocation || preferences.end_location || "";
    const durationDays = preferences.duration_days || preferences.duration || 7;
    const interests = preferences.interests || [];
    const isRoundTrip = preferences.isRoundTrip !== undefined ? preferences.isRoundTrip : true;
    const difficulty = preferences.difficulty || "moderate";

    console.log("Generating itinerary:", { startLocation, endLocation, durationDays, interests, isRoundTrip });

    const systemPrompt = `Tu es un expert en voyages en camping-car en Europe. Tu génères UNIQUEMENT du JSON valide, sans texte avant ni après.
Structure JSON OBLIGATOIRE (respecte exactement ces clés) :
{
  "title": "Titre accrocheur du voyage",
  "description": "Description détaillée en 2-3 phrases",
  "total_distance_km": 500,
  "total_driving_hours": 8,
  "difficulty": "moderate",
  "tags": ["nature", "culture"],
  "stops": [
    {
      "place_name": "Ville, Pays",
      "description": "Pourquoi visiter cet endroit",
      "country": "Pays",
      "latitude": 45.123456,
      "longitude": 5.123456,
      "suggested_duration_hours": 4,
      "activities": ["visite du centre historique", "dégustation locale"],
      "camping_spots": [{"name": "Aire de camping", "type": "aire de service", "services": "eau, électricité"}]
    }
  ]
}
RÈGLES :
- Les coordonnées (latitude/longitude) doivent être des nombres décimaux RÉELS et PRÉCIS pour les villes mentionnées.
- Chaque étape doit avoir une description unique.
- Génère entre 3 et 10 étapes selon la durée du voyage.
- Réponds UNIQUEMENT avec le JSON, sans markdown ni backticks.`;

    const tripType = isRoundTrip ? `Aller-retour (retour au point de départ : ${startLocation})` : `Trajet linéaire de ${startLocation} à ${endLocation || startLocation}`;
    const userPrompt = `Génère un itinéraire camping-car de ${durationDays} jours. Type : ${tripType}. Départ : ${startLocation}. Centres d'intérêt : ${interests.length > 0 ? interests.join(", ") : "découverte générale"}. Difficulté souhaitée : ${difficulty}.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.0-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" }
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error("AI Gateway error:", response.status, errorBody);
      throw new Error(`AI Gateway returned ${response.status}: ${errorBody.substring(0, 200)}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    if (!content) {
      console.error("Empty AI response. Full data:", JSON.stringify(data).substring(0, 500));
      throw new Error("Réponse vide de l'IA. Veuillez réessayer.");
    }

    let itinerary;
    try {
      itinerary = JSON.parse(content);
    } catch (parseErr) {
      console.error("JSON parse error. Raw content:", content.substring(0, 500));
      throw new Error("L'IA a renvoyé une réponse mal formatée. Veuillez réessayer.");
    }
    
    // Enriching data with unified variables
    itinerary.duration_days = durationDays;
    itinerary.difficulty = difficulty;
    itinerary.stops = (itinerary.stops || []).map((s: any, i: number) => ({
      ...s,
      stop_order: i + 1,
      description: s.description || `Étape ${i + 1} de votre voyage`
    }));

    console.log("Itinerary generated successfully:", itinerary.title, `- ${itinerary.stops.length} stops`);

    return new Response(JSON.stringify(itinerary), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error: any) {
    console.error("Critical error:", error?.message || error);
    return new Response(
      JSON.stringify({ error: error?.message || "Erreur interne du serveur" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
