import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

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

        // 🚀 Gemini-Only Migration (Replacing Lovable)
        const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
        if (!GEMINI_API_KEY) {
            console.error("GEMINI_API_KEY is not set in Supabase secrets.");
            throw new Error("Clé Gemini non configurée sur le serveur.");
        }

        const systemPrompt = `Tu es un expert en voyages (Nomadly). Ton rôle est de traduire un titre et une description d'annonce de camping-car.
- Langues cibles : ${target_languages.join(", ")}
- Ton : Professionnel, inspirant, axé sur l'aventure.
- IMPORTANT : Réponds EXCLUSIVEMENT sous la forme d'un objet JSON pur.

{
  "translations": [
    {
      "language": "en",
      "name": "...",
      "description": "..."
    }
  ]
}`;

        const userPrompt = `Traduis ce contenu :
Titre : ${name}
Description : ${description}`;

        console.log(`Translating with Gemini 1.5 into: ${target_languages.join(", ")}`);

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                systemInstruction: {
                    parts: [{ text: systemPrompt }]
                },
                contents: [
                    {
                        parts: [{ text: userPrompt }]
                    }
                ],
                generationConfig: {
                    responseMimeType: "application/json",
                    temperature: 0.2
                }
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error(`Gemini Error (${response.status}):`, errorText);
            throw new Error(`Erreur Gemini (${response.status})`);
        }

        const data = await response.json();
        const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (!content) {
            throw new Error("Réponse vide de l'IA Gemini");
        }

        // Clean potentially returned markdown code blocks
        const sanitizedContent = content.replace(/^```json\s*/, '').replace(/^```\s*/, '').replace(/\s*```$/, '').trim();
        const result = JSON.parse(sanitizedContent);

        return new Response(JSON.stringify(result), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });

    } catch (error: any) {
        console.error("Critical error in translate-campervan:", error);
        return new Response(
            JSON.stringify({ 
                error: error.message || "Erreur inconnue",
                details: "Vérifiez que la clé GEMINI_API_KEY est bien configurée dans Supabase."
            }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }
});
