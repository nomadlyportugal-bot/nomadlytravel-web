import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface GenerateItineraryRequest {
  preferences: {
    duration_days: number;
    interests: string[];
    difficulty: string;
    budget?: string;
    start_location?: string;
    end_location?: string;
    is_round_trip?: boolean;
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { preferences }: GenerateItineraryRequest = await req.json();
    console.log("Generating itinerary with preferences:", preferences);

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY not configured");
    }

    const systemPrompt = `Tu es un expert en voyages au Portugal, spécialisé dans la création d'itinéraires de road trip en camping-car.
Ton rôle est de générer des itinéraires détaillés avec des étapes précises, des coordonnées GPS exactes, et des recommandations d'activités.

RÈGLES IMPORTANTES:
- Toutes les coordonnées GPS doivent être AU PORTUGAL uniquement (latitude entre 37° et 42°N, longitude entre -9.5° et -6°W)
- Chaque étape doit avoir un nom de lieu réel et précis
- Les distances entre étapes doivent être raisonnables (max 200km par jour en général)
- Priorise des lieux adaptés aux camping-cars
- Suggère des durées réalistes pour chaque étape (en heures)
- Les activités doivent être concrètes et réalisables
- Si un point de départ est spécifié, la première étape DOIT être proche de ce lieu (dans un rayon de 20km)
- Si un point d'arrivée est spécifié, la dernière étape DOIT être proche de ce lieu
- Si c'est un aller-retour, la dernière étape doit être proche du point de départ
- Assure-toi que le trajet suit une logique géographique cohérente entre le départ et l'arrivée

Format de réponse: Utilise UNIQUEMENT l'outil create_itinerary pour structurer ta réponse.`;

    const userPrompt = `Crée un itinéraire de ${preferences.duration_days} jours au Portugal avec les caractéristiques suivantes:
- Intérêts: ${preferences.interests.join(", ")}
- Difficulté: ${preferences.difficulty}
${preferences.start_location ? `- Point de départ: ${preferences.start_location}` : ""}
${preferences.end_location ? `- Point d'arrivée: ${preferences.end_location}` : ""}
${preferences.is_round_trip ? "- Type: Aller-retour (boucle)" : "- Type: Trajet linéaire"}
${preferences.budget ? `- Budget: ${preferences.budget}` : ""}

IMPORTANT: 
- La première étape doit être à proximité de ${preferences.start_location || "n'importe où au Portugal"}
${
  preferences.is_round_trip
    ? `- La dernière étape doit ramener vers ${preferences.start_location}`
    : `- La dernière étape doit être proche de ${preferences.end_location || "n'importe où"}`
}

Crée un trajet logique et fluide entre ces points.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "create_itinerary",
              description: "Créer un itinéraire détaillé avec des étapes",
              parameters: {
                type: "object",
                properties: {
                  title: {
                    type: "string",
                    description: "Titre accrocheur de l'itinéraire",
                  },
                  description: {
                    type: "string",
                    description: "Description complète de l'itinéraire (2-3 phrases)",
                  },
                  total_distance_km: {
                    type: "number",
                    description: "Distance totale estimée en km",
                  },
                  tags: {
                    type: "array",
                    items: { type: "string" },
                    description: "Tags décrivant l'itinéraire",
                  },
                  stops: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        place_name: {
                          type: "string",
                          description: "Nom du lieu",
                        },
                        description: {
                          type: "string",
                          description: "Description de l'étape",
                        },
                        latitude: {
                          type: "number",
                          description: "Latitude GPS",
                        },
                        longitude: {
                          type: "number",
                          description: "Longitude GPS",
                        },
                        suggested_duration_hours: {
                          type: "number",
                          description: "Durée suggérée en heures",
                        },
                        activities: {
                          type: "array",
                          items: { type: "string" },
                          description: "Activités suggérées",
                        },
                      },
                      required: ["place_name", "description", "latitude", "longitude", "suggested_duration_hours", "activities"],
                    },
                    description: "Liste des étapes de l'itinéraire (minimum 5)",
                  },
                },
                required: ["title", "description", "total_distance_km", "tags", "stops"],
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "create_itinerary" } },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI Gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Trop de requêtes. Veuillez réessayer dans quelques instants." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Crédit insuffisant. Veuillez ajouter des crédits à votre compte." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const aiResponse = await response.json();
    console.log("AI Response:", JSON.stringify(aiResponse, null, 2));

    const toolCall = aiResponse.choices[0]?.message?.tool_calls?.[0];
    if (!toolCall) {
      throw new Error("No tool call in AI response");
    }

    const itineraryData = JSON.parse(toolCall.function.arguments);
    console.log("Generated itinerary:", itineraryData);

    // Add stop_order to each stop
    const stopsWithOrder = itineraryData.stops.map((stop: any, index: number) => ({
      ...stop,
      stop_order: index + 1,
    }));

    const result = {
      ...itineraryData,
      duration_days: preferences.duration_days,
      difficulty: preferences.difficulty,
      stops: stopsWithOrder,
    };

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error generating itinerary:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
