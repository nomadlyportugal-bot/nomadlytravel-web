import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface TranslateRequest {
    name: string;
    description: string;
    target_languages: string[];
}

serve(async (req) => {
    if (req.method === "OPTIONS") {
        return new Response(null, { headers: corsHeaders });
    }

    try {
        const { name, description, target_languages }: TranslateRequest = await req.json();

        const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
        if (!LOVABLE_API_KEY) {
            throw new Error("LOVABLE_API_KEY not configured");
        }

        const systemPrompt = `Tu es un expert en traduction et en marketing touristique spécialisé dans la location de camping-cars.
Ton rôle est de traduire le titre et la description d'une annonce de camping-car du français vers d'autres langues.
- Les traductions doivent être naturelles, vendeuses et adaptées au marché du voyage.
- Respecte le ton original (amical, professionnel, aventureux).
- Pour chaque langue demandée, fournis le titre et la description.
- IMPORTANT: Si le contenu original contient des détails techniques (modèle, équipements), assure-toi qu'ils sont traduits ou conservés de manière appropriée dans la langue cible.`;

        const userPrompt = `Traduis l'annonce suivante dans les langues suivantes : ${target_languages.join(", ")}
    
Titre original : ${name}
Description originale : ${description}

Format de réponse : Renvoie UNIQUEMENT un objet JSON valide avec la structure suivante :
{
  "translations": [
    {
      "language": "en",
      "name": "Translated Title",
      "description": "Translated Description"
    },
    ...
  ]
}`;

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
            const errorText = await response.text();
            throw new Error(`AI Gateway error: ${response.status} - ${errorText}`);
        }

        const aiResponse = await response.json();
        const content = aiResponse.choices[0]?.message?.content;
        const result = JSON.parse(content);

        return new Response(JSON.stringify(result), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });

    } catch (error) {
        console.error("Error in translate-campervan:", error);
        return new Response(
            JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }
});
