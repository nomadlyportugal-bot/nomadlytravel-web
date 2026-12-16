import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const logStep = (step: string, details?: unknown) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CREATE-APPLE-SUBSCRIPTION] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Supabase configuration missing");
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { persistSession: false },
    });

    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const supabaseClient = createClient(supabaseUrl, supabaseAnonKey!);

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);

    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated");
    logStep("User authenticated", { userId: user.id });

    const { campervan_id, transaction_id } = await req.json();
    if (!campervan_id) throw new Error("campervan_id est requis");
    if (!transaction_id) throw new Error("transaction_id est requis");

    // Verify campervan ownership
    const { data: campervan, error: campervanError } = await supabaseAdmin
      .from("campervans")
      .select("id, name")
      .eq("id", campervan_id)
      .eq("owner_id", user.id)
      .single();

    if (campervanError || !campervan) {
      throw new Error("Camping-car introuvable ou vous n'en êtes pas le propriétaire");
    }
    logStep("Campervan ownership verified", { campervan_id });

    // Calculate billing end date (1 month from now)
    const subscriptionEndsAt = new Date();
    subscriptionEndsAt.setMonth(subscriptionEndsAt.getMonth() + 1);

    // 1. Update or Insert Owner Subscription
    const { error: subUpdateError } = await supabaseAdmin
      .from("owner_subscriptions")
      .upsert({
        owner_id: user.id,
        status: "active",
        stripe_subscription_id: `apple_iap_${transaction_id}`,
        subscription_started_at: new Date().toISOString(),
        subscription_ends_at: subscriptionEndsAt.toISOString(),
        updated_at: new Date().toISOString(),
      }, { onConflict: "owner_id" });

    if (subUpdateError) {
      logStep("Subscription upsert failed", subUpdateError);
      throw new Error("Erreur de mise à jour de la souscription");
    }

    // 2. Update Campervan Status
    const { error: campervanUpdateError } = await supabaseAdmin
      .from("campervans")
      .update({
        subscription_status: "active",
        updated_at: new Date().toISOString(),
      })
      .eq("id", campervan_id);

    if (campervanUpdateError) {
      logStep("Campervan update failed", campervanUpdateError);
      throw new Error("Erreur de mise à jour du statut du camping-car");
    }

    logStep("Subscription and campervan updated successfully", {
      owner_id: user.id,
      campervan_id,
      transaction_id,
      ends_at: subscriptionEndsAt.toISOString()
    });

    return new Response(JSON.stringify({ success: true, ends_at: subscriptionEndsAt.toISOString() }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
