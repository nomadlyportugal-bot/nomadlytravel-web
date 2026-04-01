import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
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

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");

    if (!stripeKey) {
      throw new Error("Stripe secret key not configured");
    }

    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      throw new Error("Unauthorized");
    }

    console.log("Creating Stripe Connect account for user:", user.id);

    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });

    // Check if user already has a Stripe account
    const { data: existingAccount } = await supabase
      .from("owner_payment_settings")
      .select("*")
      .eq("owner_id", user.id)
      .single();

    let stripeAccountId: string;

    if (existingAccount?.stripe_account_id) {
      stripeAccountId = existingAccount.stripe_account_id;
      console.log("Using existing Stripe account:", stripeAccountId);
    } else {
      // Create new Stripe Connect account
      const account = await stripe.accounts.create({
        type: "express",
        email: user.email,
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true },
        },
        business_type: "individual",
        metadata: {
          user_id: user.id,
        },
      });

      stripeAccountId = account.id;
      console.log("Created new Stripe account:", stripeAccountId);

      // Save to database using service role to bypass RLS
      const supabaseAdmin = createClient(
        supabaseUrl,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
      );

      const { error: insertError } = await supabaseAdmin
        .from("owner_payment_settings")
        .insert({
          owner_id: user.id,
          stripe_account_id: stripeAccountId,
          account_status: "pending",
        });

      if (insertError) {
        console.error("Error saving Stripe account:", insertError);
        throw new Error("Failed to save Stripe account");
      }
    }

    // Get the request body for return URL
    const { returnUrl } = await req.json();
    const baseUrl = returnUrl || "https://abjzdbmysdekduuckbbk.lovableproject.com";

    // Create account link for onboarding
    const accountLink = await stripe.accountLinks.create({
      account: stripeAccountId,
      refresh_url: `${baseUrl}/dashboard?stripe_refresh=true`,
      return_url: `${baseUrl}/dashboard?stripe_onboarding=complete`,
      type: "account_onboarding",
    });

    console.log("Created account link:", accountLink.url);

    return new Response(
      JSON.stringify({
        success: true,
        onboardingUrl: accountLink.url,
        stripeAccountId,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in stripe-connect-onboarding:", error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      }
    );
  }
});
