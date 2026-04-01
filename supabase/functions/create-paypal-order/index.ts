import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("No authorization header");
    }

    const { bookingId } = await req.json();
    if (!bookingId) {
      throw new Error("Booking ID is required");
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: authHeader } },
    });

    // 1. Get booking and owner info
    const { data: booking, error: bookingError } = await supabase
      .from("bookings")
      .select("*, campervan:campervans(owner_id, name)")
      .eq("id", bookingId)
      .single();

    if (bookingError || !booking) {
      throw new Error("Réservation non trouvée");
    }

    // 2. Get owner's PayPal email from the new settings table
    const { data: ownerSettings, error: settingsError } = await supabase
      .from("owner_payment_settings")
      .select("paypal_email")
      .eq("owner_id", booking.campervan.owner_id)
      .single();

    if (settingsError || !ownerSettings?.paypal_email) {
      throw new Error("Ce propriétaire n'a pas configuré son compte PayPal pour l'encaissement direct.");
    }

    // 3. Return the payload for the frontend PayPal button
    // The frontend will use the standard PayPal SDK but with the owner's email as the beneficiary
    return new Response(
      JSON.stringify({
        success: true,
        paypalEmail: ownerSettings.paypal_email,
        amount: booking.total_price,
        currency: "EUR",
        bookingId: booking.id,
        merchantName: booking.campervan.name,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error: any) {
    const errorMessage = error.message || "Erreur lors de la création de l'ordre PayPal";
    console.error("PayPal Function Error:", error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      }
    );
  }
});
