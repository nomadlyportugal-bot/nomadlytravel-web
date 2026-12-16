import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const NOMADLY_USER_AGENT = "NomadlyBackend/1.0 (contact@nomadly.app)";

// Initialize Supabase Client for database queries
const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, payload } = await req.json();

    console.log(`Processing GPS Gateway request: ${action}`);

    const fetchWithTimeout = async (url: string, options: any = {}, timeout = 8000) => {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), timeout);
      try {
        const response = await fetch(url, { ...options, signal: controller.signal });
        clearTimeout(id);
        return response;
      } catch (e: any) {
        clearTimeout(id);
        throw e;
      }
    };

    if (action === "search") {
      const { query } = payload;
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`;
      
      const res = await fetchWithTimeout(url, {
        headers: { "User-Agent": NOMADLY_USER_AGENT }
      });
      
      if (!res.ok) throw new Error("Nominatim API Error");
      const data = await res.json();
      return new Response(JSON.stringify(data), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "poi") {
      const { type, lat, lon, polyline } = payload;
      
      // PRIORITY : Local Database for Camper Stops (ASAs)
      if (type === 'camper_stop' && !polyline) {
        console.log("Fetching ASAs from local database...");
        // Basic proximity search using box (since PostGIS might not be available/configured)
        // 0.2 degrees is roughly 22km
        const { data: localAsas, error: dbError } = await supabase
          .from('asas')
          .select('*')
          .gte('latitude', lat - 0.25)
          .lte('latitude', lat + 0.25)
          .gte('longitude', lon - 0.25)
          .lte('longitude', lon + 0.25)
          .limit(50);

        if (!dbError && localAsas && localAsas.length >= 3) {
          console.log(`Found ${localAsas.length} ASAs in local DB.`);
          const elements = localAsas.map(asa => ({
            type: 'node',
            id: asa.id,
            lat: asa.latitude,
            lon: asa.longitude,
            tags: {
              name: asa.name,
              'addr:city': asa.city,
              'addr:street': asa.address,
              sanitary_dump_station: asa.services?.includes('Vidange') ? 'yes' : 'no',
              drinking_water: asa.services?.includes('Eau') ? 'yes' : 'no',
              power_supply: asa.services?.includes('Electricité') ? 'yes' : 'no',
              fee: asa.is_free ? 'no' : 'yes',
              description: asa.description,
              is_local: true
            }
          }));
          return new Response(JSON.stringify({ elements }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
        }
        console.log("Local DB insufficient or error, falling back to Overpass.");
      }

      let query: string;
      
      if (polyline) {
        // Search along a route (polyline)
        const radius = type === 'camper_stop' ? 3000 : 1000; // 3km buffer for camper stops, 1km for others
        if (type === 'camper_stop') {
          query = `
            [out:json];
            (
              node["tourism"="caravan_site"](around:${radius}, polyline:"${polyline}");
              way["tourism"="caravan_site"](around:${radius}, polyline:"${polyline}");
              node["amenity"="sanitary_dump_station"](around:${radius}, polyline:"${polyline}");
              way["amenity"="sanitary_dump_station"](around:${radius}, polyline:"${polyline}");
              node["tourism"="camp_site"]["caravans"="yes"](around:${radius}, polyline:"${polyline}");
              way["tourism"="camp_site"]["caravans"="yes"](around:${radius}, polyline:"${polyline}");
            );
            out center body;
          `;
        } else {
          query = `
            [out:json];
            node["amenity"="${type}"](around:${radius}, polyline:"${polyline}");
            out body;
          `;
        }
      } else {
        // Search around a point
        const radius = type === 'camper_stop' ? 25000 : 10000;
        if (type === 'camper_stop') {
          query = `
            [out:json];
            (
              node["tourism"="caravan_site"](around:${radius}, ${lat}, ${lon});
              way["tourism"="caravan_site"](around:${radius}, ${lat}, ${lon});
              node["amenity"="sanitary_dump_station"](around:${radius}, ${lat}, ${lon});
              way["amenity"="sanitary_dump_station"](around:${radius}, ${lat}, ${lon});
              node["tourism"="camp_site"]["caravans"="yes"](around:${radius}, ${lat}, ${lon});
              way["tourism"="camp_site"]["caravans"="yes"](around:${radius}, ${lat}, ${lon});
            );
            out center body;
          `;
        } else {
          query = `
            [out:json];
            node["amenity"="${type}"](around:${radius}, ${lat}, ${lon});
            out body;
          `;
        }
      }
      
      const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;
      
      const res = await fetchWithTimeout(url, {
        headers: { "User-Agent": NOMADLY_USER_AGENT }
      }, 12000); // Allow more time for complex queries
      
      if (!res.ok) throw new Error("Overpass API Error");
      const data = await res.json();
      
      // For ways, use the center coordinates
      if (data.elements) {
        data.elements = data.elements.map((el: any) => {
          if (el.type === 'way' && el.center) {
            return { ...el, lat: el.center.lat, lon: el.center.lon };
          }
          return el;
        });
      }
      
      return new Response(JSON.stringify(data), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (action === "route") {
      const { locations, useFallback, costing, costing_options } = payload;
      
      // Determine costing: use truck mode for campervans, auto as fallback
      const requestedCosting = costing || "auto";
      const requestedCostingOptions = costing_options || {};
      
      // Try Valhalla first (truck/campervan mode) unless fallback requested
      if (!useFallback) {
        const valhallaBody: any = {
          locations: locations,
          costing: requestedCosting,
          directions_options: { units: "kilometers", language: "fr-FR" }
        };
        
        // Add costing options (vehicle dimensions, toll avoidance) if provided
        if (Object.keys(requestedCostingOptions).length > 0) {
          valhallaBody.costing_options = requestedCostingOptions;
        }

        const valhallaUrl = 'https://valhalla1.openstreetmap.de/route';
        try {
          console.log(`Using Valhalla Primary with costing: ${requestedCosting}`, JSON.stringify(valhallaBody.costing_options || {}));
          const res = await fetchWithTimeout(valhallaUrl, { 
              method: 'POST', 
              headers: { 
                  "Content-Type": "application/json",
                  "User-Agent": NOMADLY_USER_AGENT
              }, 
              body: JSON.stringify(valhallaBody) 
          }, 4500);

          if (res.ok) {
            const data = await res.json();
            if (data.trip) {
              // Tag the response so the frontend knows which engine was used
              data._engine = "valhalla";
              data._costing = requestedCosting;
              return new Response(JSON.stringify(data), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
            }
          }
          
          // If truck mode failed, try again with auto before OSRM fallback
          if (requestedCosting === "truck") {
            console.warn("Valhalla truck mode failed, retrying with auto costing...");
            const autoBody = {
              locations: locations,
              costing: "auto",
              costing_options: requestedCostingOptions?.truck?.avoid_tolls 
                ? { auto: { use_tolls: 0 } } 
                : {},
              directions_options: { units: "kilometers", language: "fr-FR" }
            };
            
            const autoRes = await fetchWithTimeout(valhallaUrl, {
              method: 'POST',
              headers: { "Content-Type": "application/json", "User-Agent": NOMADLY_USER_AGENT },
              body: JSON.stringify(autoBody)
            }, 2500);
            
            if (autoRes.ok) {
              const autoData = await autoRes.json();
              if (autoData.trip) {
                autoData._engine = "valhalla";
                autoData._costing = "auto_fallback";
                return new Response(JSON.stringify(autoData), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
              }
            }
          }
          
          console.warn("Valhalla failed completely, trying OSRM fallback...");
        } catch (err) {
          console.warn("Valhalla timeout or error, trying fallback...", err);
        }
      }

      // Fallback: OSRM Public (no truck mode, but at least provides a route)
      const coordString = locations.map((l: any) => `${l.lon},${l.lat}`).join(';');
      const url = `https://router.project-osrm.org/route/v1/driving/${coordString}?overview=full&geometries=geojson&steps=true`;
      
      console.log("Using OSRM Fallback:", url);
      const res = await fetchWithTimeout(url, { headers: { "User-Agent": NOMADLY_USER_AGENT } }, 3500);
      const textData = await res.text();
      
      if (!res.ok) {
          console.error("OSRM Error:", textData);
          throw new Error("Routing Servers Unavailable (Valhalla & OSRM failed)");
      }
      
      // Parse and tag OSRM response
      try {
        const osrmData = JSON.parse(textData);
        osrmData._engine = "osrm";
        return new Response(JSON.stringify(osrmData), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      } catch {
        return new Response(textData, { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
    }

    if (action === "route_optimized") {
      const { locations, costing, costing_options } = payload;
      
      const requestedCosting = costing || "auto";
      
      const valhallaBody: any = {
        locations: locations,
        costing: requestedCosting,
        directions_options: { units: "kilometers", language: "fr-FR" }
      };
      
      if (costing_options && Object.keys(costing_options).length > 0) {
        valhallaBody.costing_options = costing_options;
      }

      const valhallaUrl = 'https://valhalla1.openstreetmap.de/optimized_route';
      console.log(`Using Valhalla Optimized Route with costing: ${requestedCosting}`);
      const res = await fetchWithTimeout(valhallaUrl, { 
          method: 'POST', 
          headers: { 
              "Content-Type": "application/json",
              "User-Agent": NOMADLY_USER_AGENT
          }, 
          body: JSON.stringify(valhallaBody) 
      }, 15000);

      const textData = await res.text();
      return new Response(textData, { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    throw new Error("Invalid Action Type requested on GPS Gateway");

  } catch (error: any) {
    console.error("GPS Gateway error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Erreur de connexion aux services GPS" }),
      {
        status: 200, // Return 200 to prevent supabase-js from throwing, handle error in frontend
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
