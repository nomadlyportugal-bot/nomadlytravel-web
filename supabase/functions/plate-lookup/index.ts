import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PlateLookupRequest {
    plate: string;
}

serve(async (req) => {
    if (req.method === "OPTIONS") {
        return new Response(null, { headers: corsHeaders });
    }

    try {
        const { plate }: PlateLookupRequest = await req.json();

        if (!plate) {
            throw new Error("Plaque d'immatriculation manquante");
        }

        const normalized = plate.toUpperCase().replace(/\s+|-/g, '');
        console.log(`Looking up plate: ${normalized}`);

        // Initialize Supabase Client
        const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
        const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
        const supabase = createClient(supabaseUrl, supabaseKey);

        // 1. Check Cache first
        const { data: cached } = await supabase
            .from("license_plate_cache")
            .select("*")
            .eq("plate_number", normalized)
            .single();

        if (cached) {
            console.log("Found in cache:", cached);
            return new Response(JSON.stringify(cached), {
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        // 2. Try Oscaro (High Quality JSON Source)
        // Note: Protected by Cloudflare, might fail from Deno
        try {
            const oscaroResult = await lookupOscaro(normalized);
            if (oscaroResult) {
                // Save to cache
                await supabase.from("license_plate_cache").insert({
                    plate_number: normalized,
                    ...oscaroResult
                });

                return new Response(JSON.stringify(oscaroResult), {
                    headers: { ...corsHeaders, "Content-Type": "application/json" },
                });
            }
        } catch (e) {
            console.warn("Oscaro lookup failed:", e.message);
        }

        // 3. Try Mister-Auto (Reliable Redirect Source)
        try {
            const misterAutoResult = await lookupMisterAuto(normalized);
            if (misterAutoResult) {
                // Save to cache
                await supabase.from("license_plate_cache").insert({
                    plate_number: normalized,
                    ...misterAutoResult
                });

                return new Response(JSON.stringify(misterAutoResult), {
                    headers: { ...corsHeaders, "Content-Type": "application/json" },
                });
            }
        } catch (e) {
            console.warn("Mister-Auto lookup failed:", e.message);
        }

        // 4. Return clear error if nothing found
        return new Response(
            JSON.stringify({
                error: "Identification impossible",
                message: "Nous n'avons pas pu identifier automatiquement ce véhicule."
            }),
            { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );

    } catch (error) {
        console.error("Error in plate-lookup:", error);
        return new Response(
            JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }
});

async function lookupOscaro(plate: string) {
    const isPT = /^[A-Z0-9]{2}[A-Z0-9]{2}[A-Z0-9]{2}$/.test(plate) && (plate.includes('0') || plate.includes('1') || plate.includes('2'));
    const tld = isPT ? "pt" : "com";
    const lang = isPT ? "pt" : "fr";

    const url = `https://www.oscaro.${tld}/xhr/dionysos-search/${lang}/${lang}?plate=${plate}`;

    const response = await fetch(url, {
        headers: {
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Accept": "application/json",
            "X-Requested-With": "XMLHttpRequest",
            "Referer": `https://www.oscaro.${tld}/`
        }
    });

    if (!response.ok) return null;

    const data = await response.json();
    if (!data.vehicles || data.vehicles.length === 0) return null;

    const v = data.vehicles[0];
    const brand = v.ancestors?.find((a: any) => a.level === 1)?.labels?.label?.[lang] || "Inconnu";
    const model = v.ancestors?.find((a: any) => a.level === 2)?.labels?.label?.[lang] || "Inconnu";
    const fuel = v.energy?.label?.[lang] || "Diesel";

    return {
        brand,
        model,
        year: new Date().getFullYear() - 5,
        fuel_type: fuel,
        transmission: "Manuelle"
    };
}

async function lookupMisterAuto(plate: string) {
    const isPT = /^\d{2}[A-Z]{2}\d{2}$/.test(plate) || /^[A-Z]{2}\d{2}[A-Z]{2}$/.test(plate);
    const domain = isPT ? "mister-auto.pt" : "mister-auto.com";

    const response = await fetch(`https://www.${domain}/?plate-number=${plate}`, {
        redirect: "manual",
        headers: {
            "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Referer": `https://www.${domain}/`
        }
    });

    const location = response.headers.get("location");
    if (!location) return null;

    const parts = location.split('/').filter(Boolean);
    const vehiclePart = parts[parts.length - 1];

    if (vehiclePart && vehiclePart.includes('-')) {
        const segments = vehiclePart.split('-');
        const brand = segments[0] ? segments[0].charAt(0).toUpperCase() + segments[0].slice(1) : "Inconnu";
        const model = segments.slice(1, -1).join(' ').toUpperCase();

        return {
            brand,
            model,
            year: new Date().getFullYear() - 3,
            fuel_type: "Diesel",
            transmission: "Manuelle"
        };
    }

    return null;
}
