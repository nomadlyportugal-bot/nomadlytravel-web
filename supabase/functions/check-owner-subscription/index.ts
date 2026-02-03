import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const logStep = (step: string, details?: unknown) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CHECK-OWNER-SUBSCRIPTION] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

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

    // Get owner subscription from database
    const { data: subscription, error: subError } = await supabaseClient
      .from("owner_subscriptions")
      .select("*")
      .eq("owner_id", user.id)
      .single();

    if (subError && subError.code !== "PGRST116") {
      throw new Error("Error fetching subscription");
    }

    // No subscription record - user is not an owner
    if (!subscription) {
      logStep("No subscription found - not an owner");
      return new Response(JSON.stringify({
        isOwner: false,
        status: "none",
        canReceiveBookings: false,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    logStep("Subscription found", { status: subscription.status });

    // Check if in trial (no first booking completed yet)
    const inTrial = subscription.status === "trial" && !subscription.first_booking_completed_at;
    
    // Check if trial ended but no subscription
    const trialEnded = subscription.status === "trial" && subscription.first_booking_completed_at;

    // Check active subscription with Stripe if we have a subscription ID
    let stripeActive = false;
    let subscriptionEnd: string | null = null;

    if (subscription.stripe_subscription_id) {
      const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
      
      try {
        const stripeSub = await stripe.subscriptions.retrieve(subscription.stripe_subscription_id);
        stripeActive = stripeSub.status === "active";
        subscriptionEnd = new Date(stripeSub.current_period_end * 1000).toISOString();
        logStep("Stripe subscription checked", { active: stripeActive, status: stripeSub.status });

        // Update local status if needed
        if (stripeActive && subscription.status !== "active") {
          await supabaseAdmin
            .from("owner_subscriptions")
            .update({
              status: "active",
              subscription_ends_at: subscriptionEnd,
            })
            .eq("owner_id", user.id);
        } else if (!stripeActive && subscription.status === "active") {
          await supabaseAdmin
            .from("owner_subscriptions")
            .update({ status: "expired" })
            .eq("owner_id", user.id);
        }
      } catch (stripeError) {
        logStep("Stripe error", { error: stripeError });
      }
    }

    // Determine if owner can receive new bookings
    // Can receive if: in trial OR has active subscription
    const canReceiveBookings = inTrial || stripeActive;

    const response = {
      isOwner: true,
      status: inTrial ? "trial" : (stripeActive ? "active" : (trialEnded ? "trial_ended" : subscription.status)),
      canReceiveBookings,
      trialStartedAt: subscription.trial_started_at,
      firstBookingCompletedAt: subscription.first_booking_completed_at,
      subscriptionEndsAt: subscriptionEnd || subscription.subscription_ends_at,
      needsSubscription: trialEnded && !stripeActive,
    };

    logStep("Response prepared", response);

    return new Response(JSON.stringify(response), {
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
