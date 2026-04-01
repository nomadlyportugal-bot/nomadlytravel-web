import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, stripe-signature",
};

const logStep = (step: string, details?: unknown) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[OWNER-SUBSCRIPTION-WEBHOOK] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!stripeKey || !webhookSecret || !supabaseUrl || !supabaseServiceKey) {
      throw new Error("Missing configuration");
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const signature = req.headers.get("stripe-signature");
    if (!signature) throw new Error("No signature");

    const body = await req.text();
    const event = stripe.webhooks.constructEvent(body, signature, webhookSecret);

    logStep("Event received", { type: event.type });

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;

        if (session.mode === "subscription" && session.metadata?.subscription_type === "campervan_monthly") {
          const userId = session.metadata.user_id;
          const campervanId = session.metadata.campervan_id;
          const subscriptionId = session.subscription as string;
          const customerId = session.customer as string;

          if (!campervanId) {
            logStep("Error: No campervan_id in session metadata");
            break;
          }

          logStep("Processing campervan subscription", { userId, campervanId, subscriptionId });

          // Get subscription details from Stripe
          const subscription = await stripe.subscriptions.retrieve(subscriptionId);
          let subscriptionEnd = new Date(subscription.current_period_end * 1000).toISOString();
          let trialEnd = null;
          let status = subscription.status;

          if (subscription.trial_end) {
            trialEnd = new Date(subscription.trial_end * 1000).toISOString();
            status = "trialing";
          }

          // Update campervans table
          const { error } = await supabase
            .from("campervans")
            .update({
              subscription_status: status,
              stripe_subscription_id: subscriptionId,
              trial_ends_at: trialEnd,
              subscription_ends_at: subscriptionEnd,
            })
            .eq("id", campervanId)
            .eq("owner_id", userId);

          if (error) {
            logStep("Error updating campervan subscription", { error });
          } else {
            logStep("Campervan subscription activated", { campervanId });
          }
        }
        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        const campervanId = subscription.metadata?.campervan_id;

        if (campervanId) {
          const subscriptionEnd = new Date(subscription.current_period_end * 1000).toISOString();
          let status = subscription.status === "active" ? "active" :
            subscription.status === "trialing" ? "trialing" :
              subscription.status === "canceled" ? "canceled" : "expired";

          let trialEnd = subscription.trial_end ? new Date(subscription.trial_end * 1000).toISOString() : null;

          await supabase
            .from("campervans")
            .update({
              subscription_status: status,
              subscription_ends_at: subscriptionEnd,
              trial_ends_at: trialEnd,
            })
            .eq("id", campervanId);

          logStep("Campervan Subscription updated", { campervanId, status });
        }
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        const campervanId = subscription.metadata?.campervan_id;

        if (campervanId) {
          await supabase
            .from("campervans")
            .update({
              subscription_status: "canceled",
            })
            .eq("id", campervanId);

          logStep("Campervan Subscription canceled", { campervanId });
        }
        break;
      }

      default:
        logStep("Unhandled event type", { type: event.type });
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
