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

    // Validation des lieux
    if (!preferences.start_location) {
      console.warn("⚠️ No start location provided - AI will choose freely");
    }
    if (!preferences.is_round_trip && !preferences.end_location) {
      console.warn("⚠️ No end location provided for linear trip - AI will choose freely");
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY not configured");
    }

    const systemPrompt = `Tu es un expert en voyages en EUROPE, spécialisé dans la création d'itinéraires de road trip en camping-car à travers tous les pays européens.
Ton rôle est de générer des itinéraires détaillés avec des étapes précises, des coordonnées GPS exactes, et des recommandations d'activités.

RÈGLES IMPORTANTES:
- Les coordonnées GPS doivent être EN EUROPE (latitude entre 35° et 71°N, longitude entre -10° et 40°E)
- Chaque étape doit avoir un nom de lieu réel et précis avec le PAYS clairement indiqué
- Les distances entre étapes doivent être raisonnables pour un camping-car (max 300km par jour)
- Priorise des lieux adaptés aux camping-cars et aux aires de stationnement autorisées
- Suggère des durées réalistes pour chaque étape (en heures)
- Les activités doivent être concrètes et réalisables
- IMPORTANT: Considère les règles de circulation transfrontalières (Schengen, autoroutes à péage, vignettes, etc.)
- Si un point de départ est spécifié, la première étape DOIT être proche de ce lieu (dans un rayon de 30km)
- Si un point d'arrivée est spécifié, la dernière étape DOIT être proche de ce lieu
- Si c'est un aller-retour, la dernière étape doit être proche du point de départ
- Assure-toi que le trajet suit une logique géographique cohérente entre le départ et l'arrivée
- Pour les trajets transfrontaliers, mentionne les formalités et conseils pratiques

CENTRES D'INTÉRÊT:
- Nature: Parcs nationaux, réserves naturelles, lacs, montagnes
- Culture: Monuments historiques, musées, sites UNESCO, centres historiques
- Plage: Côtes, plages, activités nautiques (Méditerranée, Atlantique, Mer du Nord, etc.)
- Montagne: Alpes, Pyrénées, Dolomites, massifs montagneux
- Gastronomie: Spécialités locales, marchés, restaurants typiques
- Aventure: Randonnées, sports outdoor, via ferrata
- Route des vins: Régions viticoles (Bordeaux, Toscane, Douro, Moselle, Rioja, etc.)
- En famille: Activités pour enfants, parcs d'attractions, zoos, plages familiales

CONSEILS TRANSFRONTALIERS:
- Schengen: Pas de contrôle entre la plupart des pays européens
- Vignettes autoroutières: Suisse, Autriche, Slovénie, République Tchèque
- Péages: France, Italie, Espagne, Portugal
- Limitations camping-car: Certains centres-villes interdits aux véhicules >3.5T
- Aires de camping-car: Mentionne les applications utiles (Park4Night, Campercontact)

TEMPS DE CONDUITE:
- Calcule le temps de conduite total en heures (vitesse moyenne camping-car: 70-80 km/h)
- Considère les arrêts, les pauses, et la fatigue du conducteur
- Ajoute des marges pour les passages frontaliers et péages

AIRES DE CAMPING-CAR:
- Pour chaque étape, suggère 2-3 aires de camping-car ou parkings adaptés
- Mentionne le nom, le type (gratuit/payant), et les services disponibles (eau, électricité, vidange)
- Privilégie les aires officielles et sécurisées

Format de réponse: Utilise UNIQUEMENT l'outil create_itinerary pour structurer ta réponse.`;

    const userPrompt = `Crée un itinéraire de ${preferences.duration_days} jours en EUROPE avec les caractéristiques suivantes:
- Intérêts: ${preferences.interests.join(", ")}
- Difficulté: ${preferences.difficulty}
${preferences.start_location ? `- Point de départ: ${preferences.start_location}` : ""}
${preferences.end_location ? `- Point d'arrivée: ${preferences.end_location}` : ""}
${preferences.is_round_trip ? "- Type: Aller-retour (boucle)" : "- Type: Trajet linéaire"}
${preferences.budget ? `- Budget: ${preferences.budget}` : ""}

⚠️ CONTRAINTES GÉOGRAPHIQUES ABSOLUES ⚠️
${preferences.start_location ? `- Tu DOIS ABSOLUMENT commencer l'itinéraire à ou très près de: ${preferences.start_location}` : ""}
${preferences.start_location ? `- La première étape DOIT être dans un rayon maximum de 30km de ${preferences.start_location}` : ""}
${
  preferences.is_round_trip && preferences.start_location
    ? `- Tu DOIS terminer l'itinéraire en revenant vers ${preferences.start_location}`
    : preferences.end_location
    ? `- Tu DOIS ABSOLUMENT terminer l'itinéraire à ou très près de: ${preferences.end_location}\n- La dernière étape DOIT être dans un rayon maximum de 30km de ${preferences.end_location}`
    : ""
}
- NE GÉNÈRE PAS un itinéraire dans une région complètement différente!
- Le trajet doit suivre une progression géographique logique entre le départ et l'arrivée
- Si le trajet traverse plusieurs pays, mentionne-le dans la description
- Pour chaque étape, indique clairement le PAYS et la région

Crée un trajet logique et fluide entre ces points, en considérant les distances réalistes pour un camping-car.`;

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
                  total_driving_hours: {
                    type: "number",
                    description: "Temps de conduite total estimé en heures (vitesse moyenne 70-80 km/h)",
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
                          description: "Nom du lieu avec le pays (ex: Lyon, France)",
                        },
                        country: {
                          type: "string",
                          description: "Pays de l'étape (ex: France, Espagne, Italie)",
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
                        camping_spots: {
                          type: "array",
                          items: {
                            type: "object",
                            properties: {
                              name: { type: "string", description: "Nom de l'aire de camping-car" },
                              type: { type: "string", description: "Type: gratuit, payant, camping" },
                              services: { type: "string", description: "Services disponibles: eau, électricité, vidange, wifi" },
                            },
                          },
                          description: "2-3 aires de camping-car recommandées pour cette étape",
                        },
                      },
                      required: ["place_name", "country", "description", "latitude", "longitude", "suggested_duration_hours", "activities", "camping_spots"],
                    },
                    description: "Liste des étapes de l'itinéraire (minimum 5)",
                  },
                },
                required: ["title", "description", "total_distance_km", "total_driving_hours", "tags", "stops"],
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

    // Map difficulty: AI might return "medium" but DB expects "moderate"
    let mappedDifficulty = preferences.difficulty;
    if (mappedDifficulty === "medium") {
      mappedDifficulty = "moderate";
    }

    const result = {
      ...itineraryData,
      duration_days: preferences.duration_days,
      difficulty: mappedDifficulty,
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
