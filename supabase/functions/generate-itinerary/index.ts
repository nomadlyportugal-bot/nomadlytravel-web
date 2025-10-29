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

    const systemPrompt = `Tu es un expert en voyages au Portugal spécialisé dans la création d'itinéraires de camping-car.
Ton objectif est de créer des itinéraires détaillés et personnalisés en fonction des préférences de l'utilisateur.

IMPORTANT: Tu dois retourner un itinéraire complet avec au moins 5 étapes détaillées.
Chaque étape doit avoir:
- Un nom de lieu spécifique et réel au Portugal
- Des coordonnées GPS précises
- Une description engageante (2-3 phrases)
- Des activités suggérées
- Une durée de visite recommandée

Assure-toi que:
- Les lieux sont dans un ordre géographique logique
- La distance entre les étapes est raisonnable pour du camping-car
- Les activités correspondent aux intérêts mentionnés`;

    const userPrompt = `Crée un itinéraire de ${preferences.duration_days} jours au Portugal avec les caractéristiques suivantes:
- Intérêts: ${preferences.interests.join(", ")}
- Difficulté: ${preferences.difficulty}
${preferences.budget ? `- Budget: ${preferences.budget}` : ""}

Inclus des lieux variés et authentiques, en privilégiant les régions moins touristiques si possible.`;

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
