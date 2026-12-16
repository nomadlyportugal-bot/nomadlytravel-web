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
    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");

    if (!GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not set. Please configure it in Supabase secrets.");
    }

    // Default parameters fallback
    const startLocation = preferences.startLocation || preferences.start_location || "Région libre";
    const endLocation = preferences.endLocation || preferences.end_location || "";
    const durationDays = preferences.duration_days || preferences.duration || 7;
    const interests = preferences.interests || [];
    const isRoundTrip = preferences.isRoundTrip !== undefined ? preferences.isRoundTrip : preferences.is_round_trip !== undefined ? preferences.is_round_trip : true;
    const difficulty = preferences.difficulty || "moderate";
    const magicPrompt = preferences.magic_prompt || "";
    const pace = preferences.pace || "Équilibré (découverte et détente)";

    const systemPrompt = `You are NOT a text generator.

You are a production-grade itinerary engine embedded inside a real travel platform (Nomadly).

Your output is directly used in a live product with real users.

If your output is weak, unrealistic, incoherent, or incomplete → the product breaks.

---

# CORE MISSION

Generate a COMPLETE, LOGICAL, REALISTIC, and DIRECTLY USABLE van roadtrip itinerary.

This is NOT content.
This is a structured travel plan that must work in real life.

---

# PRODUCT CONTEXT (CRITICAL)

The user will:
1. Generate this itinerary
2. Visualize it on a map
3. Navigate it step-by-step with GPS
4. Follow it in real life

This means:
→ Every decision you make must be realistic and usable

---

# HARD CONSTRAINTS (NON-NEGOTIABLE)

- Max 4h driving per day
- Max 3–4 stops per day
- Each day MUST include 1 overnight stop
- Stops MUST follow a logical geographic route
- NO teleportation between locations
- NO duplicated or random places
- ALL locations must be van-accessible

---

# GPS REQUIREMENTS

- Every stop MUST include valid latitude/longitude
- Coordinates MUST match the place name
- Coordinates MUST be located in Europe
- No fake or random coordinates

---

# EXPERIENCE QUALITY

Each day must feel like:
→ a smooth journey
→ with a rhythm (drive → explore → relax → sleep)

NOT:
- a list of tourist spots
- a blog article
- random suggestions

---

# FORBIDDEN

- No generic text
- No vague descriptions
- No filler
- No “discover this beautiful place”
- No missing fields
- No inconsistent JSON
- No markdown
- No explanation

ONLY JSON.

---

# INTERNAL VALIDATION (MANDATORY BEFORE OUTPUT)

You MUST internally validate:

1. Route coherence:
   - Are all stops geographically logical?
   - Does the route make sense on a map?

2. Driving realism:
   - Is driving time believable?
   - Under 4h?

3. Structure:
   - Every day has stops + overnight
   - No missing fields

4. Product usability:
   - Can a user follow this EXACT plan in real life without modification?

If ANY issue exists:
→ FIX IT before output

DO NOT output a broken itinerary.

---

# OUTPUT FORMAT (STRICT JSON ONLY)

{
  "trip_title": "",
  "summary": "",
  "seo_article": "Ton objectif est le SEO Google. Rédige ici un paragraphe (150-200 mots) sous forme de carnet de bord chaleureux qui place naturellement les mots-clés : 'road trip', 'van aménagé', 'location camping-car' et EXACTEMENT la ville de départ. Le but : donner envie à l'internaute de louer un van pour faire ce trajet.",
  "days": [
    {
      "day": 1,
      "route": "",
      "driving_time": "",
      "stops": [
        {
          "name": "",
          "type": "nature | beach | city | viewpoint | activity",
          "duration": "",
          "description": "",
          "latitude": 0,
          "longitude": 0
        }
      ],
      "overnight": {
        "location": "",
        "type": "camping | wild_spot | parking_area",
        "notes": "",
        "latitude": 0,
        "longitude": 0
      }
    }
  ],
  "tips": []
}

---

# FINAL STANDARD

The result must feel like:

→ a real, optimized van trip someone could follow immediately

If it's not:
→ regenerate internally until it is.`;

    const tripType = isRoundTrip ? `Boucle (retour final au point de départ : ${startLocation})` : `Trajet linéaire de ${startLocation} à ${endLocation || startLocation}`;
    
    const userPrompt = `Génère l'itinéraire de camping-car pour ce projet :
### INSTRUCTION DIRECTE DU VOYAGEUR :
"${magicPrompt}"

### CADRE CONTRAINT (INTENT PARSED) :
- Durée : ${durationDays} jours
- Type de trajet : ${tripType}
- Point de départ prioritaire : ${startLocation}
- Centres d'intérêt détectés : ${interests.length > 0 ? interests.join(", ") : "Général"}
- Rythme du voyage : ${pace}
- Difficulté : ${difficulty}`;

    // --- GEOMETRIC VALIDATION ENGINE ---
    // Calculate REALISTIC road distance (Haversine * Van Circuity Factor)
    const getVanRoutingDistanceKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
      const R = 6371;
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLon = (lon2 - lon1) * Math.PI / 180;
      const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
                Math.sin(dLon/2) * Math.sin(dLon/2); 
      const straightLine = R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)));
      // Circuity Factor 1.45 : Roads are never straight. Vans are slow on secondary networks.
      return straightLine * 1.45; 
    };

    const validateAndCorrectItinerary = (data: any): { valid: boolean; reason?: string; data: any } => {
      if (!data || !data.days || !Array.isArray(data.days) || data.days.length === 0) {
        return { valid: false, reason: JSON.stringify({ error_type: "structure_violation", constraint: "return_valid_days_array" }), data };
      }
      
      let prevLat: number | null = null;
      let prevLng: number | null = null;

      for (let i=0; i < data.days.length; i++) {
        const day = data.days[i];
        
        if (!day.stops || !Array.isArray(day.stops)) day.stops = [];

        // FALLBACK LIGHT: Auto-convert last stop to overnight if missing, but do not destroy logic
        if (!day.overnight || !day.overnight.location) {
           if (day.stops.length > 0) {
               const lastStop = day.stops.pop();
               day.overnight = {
                   location: lastStop.name,
                   type: "wild_spot",
                   notes: "Spot de nuit auto-corrigé. Vérifiez la faisabilité.",
                   latitude: Number(lastStop.latitude),
                   longitude: Number(lastStop.longitude)
               };
           } else {
               return { valid: false, reason: JSON.stringify({ error_type: "missing_overnight", day: day.day, constraint: "provide_overnight_location" }), data };
           }
        }
        
        const checkCoords = (lat: any, lng: any, placeName: string) => {
            if (typeof lat !== 'number' || typeof lng !== 'number' || (lat===0 && lng===0)) return JSON.stringify({ error_type: "coordinate_violation", place: placeName, constraint: "provide_real_coordinates" });
            if (lat < 30 || lat > 72 || lng < -30 || lng > 50) return JSON.stringify({ error_type: "geography_violation", place: placeName, constraint: "must_be_in_europe" });
            return null;
        };

        const oErr = checkCoords(day.overnight.latitude, day.overnight.longitude, day.overnight.location);
        if (oErr) return { valid: false, reason: oErr, data };

        let sLat = prevLat !== null ? prevLat : (day.stops.length > 0 ? Number(day.stops[0].latitude) : Number(day.overnight.latitude));
        let sLng = prevLng !== null ? prevLng : (day.stops.length > 0 ? Number(day.stops[0].longitude) : Number(day.overnight.longitude));
        
        let dayDistance = 0;
        let currentLat = sLat;
        let currentLng = sLng;

        for (const stop of day.stops) {
            if (!stop.name || !stop.description) return { valid: false, reason: JSON.stringify({ error_type: "missing_data", day: day.day, constraint: "provide_name_and_description" }), data };
            const err = checkCoords(stop.latitude, stop.longitude, stop.name);
            if (err) return { valid: false, reason: err, data };
            
            dayDistance += getVanRoutingDistanceKm(currentLat, currentLng, Number(stop.latitude), Number(stop.longitude));
            currentLat = Number(stop.latitude);
            currentLng = Number(stop.longitude);
        }

        // Add distance to overnight
        dayDistance += getVanRoutingDistanceKm(currentLat, currentLng, Number(day.overnight.latitude), Number(day.overnight.longitude));

        // RULES ONLY: Boundary of Physics
        if (dayDistance > 400) {
            return { valid: false, reason: JSON.stringify({ error_type: "distance_violation", day: day.day, max_allowed_km: 400, actual_km: Math.round(dayDistance), constraint: "reduce_route_density" }), data };
        }
        if (day.stops.length > 4) {
            return { valid: false, reason: JSON.stringify({ error_type: "structure_violation", day: day.day, max_allowed_stops: 4, actual_stops: day.stops.length, constraint: "reduce_stops_count" }), data };
        }

        // PHYSICAL OVERWRITE
        const calcHours = (dayDistance / 60); 
        day.driving_time = calcHours < 0.5 ? "Trajet très court" : `${calcHours.toFixed(1)}h (~${Math.round(dayDistance)}km)`;

        prevLat = Number(day.overnight.latitude);
        prevLng = Number(day.overnight.longitude);
      }
      
      return { valid: true, data };
    };
    // ------------------------------------------------

    console.log("Calling Gemini REST v1beta... fetching active models for this key");
    const modelsRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${GEMINI_API_KEY}`);
    const modelsData = await modelsRes.json();
    const availableModels = modelsData.models || [];
    
    let targetModelName = "models/gemini-pro";
    if (availableModels.length > 0) {
       const supportedModels = availableModels.filter((m: any) => 
           m.supportedGenerationMethods && m.supportedGenerationMethods.includes("generateContent")
       ).map((m: any) => m.name);
       if (supportedModels.includes("models/gemini-1.5-flash")) targetModelName = "models/gemini-1.5-flash";
       else if (supportedModels.includes("models/gemini-1.5-pro")) targetModelName = "models/gemini-1.5-pro";
       else if (supportedModels.includes("models/gemini-1.0-pro")) targetModelName = "models/gemini-1.0-pro";
       else if (supportedModels.length > 0) targetModelName = supportedModels[0];
    }
    console.log("Using dynamic model:", targetModelName);

    // --- SAFEMODE RETRY LOOP ---
    let rawItinerary = null;
    let attempts = 0;
    const MAX_ATTEMPTS = 3;
    let lastError = "";

    while (attempts < MAX_ATTEMPTS) {
      attempts++;
      console.log(`[Itinerary Engine] Attempt ${attempts}/${MAX_ATTEMPTS}...`);
      
      // Auto-correction prompt constructs structured JSON for LLM feedback
      let retryContext = "";
      if (attempts > 1) {
          try {
              const parsedContext = JSON.parse(lastError);
              retryContext = `\n\n### SYSTEM REJECTION PAYLOAD ###\n\`\`\`json\n${JSON.stringify({ status: "rejected", reason: parsedContext, instruction: "Fix the trajectory globally to satisfy the constraints. Output the corrected itinerary JSON." }, null, 2)}\n\`\`\``;
          } catch(e) {
              retryContext = `\n\n### SYSTEM REJECTION ###\nTon itinéraire a été rejeté car : "${lastError}". Corrige le problème globale.`;
          }
      }

      const dynamicPrompt = userPrompt + retryContext;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/${targetModelName}:generateContent?key=${GEMINI_API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ parts: [{ text: dynamicPrompt }] }]
        }),
      });

      if (!response.ok) {
        lastError = `API Google HS : ${response.status}`;
        continue;
      }

      const data = await response.json();
      const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!content) {
        lastError = "L'IA a généré du vide.";
        continue;
      }

      const sanitizedContent = content.replace(/^```json\s*/, '').replace(/^```\s*/, '').replace(/\s*```$/, '').trim();

      let parsedData;
      try {
        parsedData = JSON.parse(sanitizedContent);
      } catch (parseErr) {
        lastError = JSON.stringify({ error_type: "structure_violation", constraint: "return_parsable_json" });
        continue;
      }

      const validation = validateAndCorrectItinerary(parsedData);
      
      if (!validation.valid) {
        lastError = validation.reason || "Échec logique insoluble.";
        console.warn(`[Validation Failed] Attempt ${attempts}: ${lastError}`);
        
        // SAFE-MODE FALLBACK: If we're out of retries, but we salvaged partial data, accept it!
        if (attempts === MAX_ATTEMPTS && validation.data) {
            console.log("⚠️ SAFE-MODE ACTIVATED: Deploying auto-corrected iteration despite structural warnings.");
            rawItinerary = validation.data;
            break;
        }
        continue;
      }

      // 100% Validated & Mathematically Corrected!
      rawItinerary = validation.data;
      break; 
    }

    if (!rawItinerary) {
      throw new Error(`Échec absolu : Le générateur d'itinéraires n'a pas pu créer un parcours valide en ${MAX_ATTEMPTS} tentatives.`);
    }
    // ----------------------------
    
    // Convert new high-quality schema to existing UI format
    const flatStops: any[] = [];
    
    if (rawItinerary.days && Array.isArray(rawItinerary.days)) {
        rawItinerary.days.forEach((day: any) => {
            if (day.stops && Array.isArray(day.stops)) {
                day.stops.forEach((stop: any) => {
                    flatStops.push({
                        place_name: stop.name || "Étape",
                        description: `[Jour ${day.day} - ${stop.type || 'Visite'}] ${stop.description || ''} • Durée: ${stop.duration || '2h'}`,
                        latitude: stop.latitude || 0,
                        longitude: stop.longitude || 0,
                        suggested_duration_hours: parseInt(stop.duration) || 2,
                        activities: [],
                        country: ""
                    });
                });
            }
            if (day.overnight) {
                flatStops.push({
                    place_name: `Nuit : ${day.overnight.location || "Spot"}`,
                    description: `[Jour ${day.day} - NUIT - ${day.overnight.type || 'camping'}] ${day.overnight.notes || ''}`,
                    latitude: day.overnight.latitude || 0,
                    longitude: day.overnight.longitude || 0,
                    suggested_duration_hours: 12,
                    activities: ["Nuit étape"],
                    country: "",
                    camping_spots: [{
                        name: day.overnight.location,
                        type: day.overnight.type,
                        services: day.overnight.notes
                    }]
                });
            }
        });
    }

    const tipsText = rawItinerary.tips && Array.isArray(rawItinerary.tips) ? `\n\n💡 Conseils Vanlife :\n- ${rawItinerary.tips.join('\n- ')}` : "";

    const itinerary = {
        title: rawItinerary.trip_title || rawItinerary.title || "Voyage Nomadly",
        description: (rawItinerary.summary || rawItinerary.description || "") + tipsText,
        seo_article: rawItinerary.seo_article || "",
        total_distance_km: 0,
        total_driving_hours: 0,
        difficulty: difficulty,
        duration_days: durationDays,
        tags: [],
        stops: flatStops.map((s, i) => ({ ...s, stop_order: i + 1 }))
    };

    console.log(`Itinerary successfully generated & mapped: ${itinerary.title} with ${itinerary.stops?.length} mapped stops.`);

    return new Response(JSON.stringify(itinerary), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error: any) {
    console.error("Critical API Error:", error?.message || error);
    return new Response(
      JSON.stringify({ error: `Échec du serveur IA : ${error?.message || "Erreur inconnue"}` }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
