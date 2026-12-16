import { serve } from "https://deno.land/std@0.208.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, stripe-signature",
};

const logStep = (step: string, details?: Record<string, unknown>) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[STRIPE-WEBHOOK] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
    
    if (!stripeKey) {
      throw new Error("Stripe secret key not configured");
    }

    // SECURITY: Require webhook signature verification in production
    if (!webhookSecret) {
      logStep("CRITICAL: STRIPE_WEBHOOK_SECRET not configured - rejecting request for security");
      return new Response(
        JSON.stringify({ error: "Webhook signature verification required but not configured" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
      );
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2024-11-20.acacia" });
    const body = await req.text();
    const signature = req.headers.get("stripe-signature");

    if (!signature) {
      logStep("Missing stripe-signature header");
      return new Response(
        JSON.stringify({ error: "Missing stripe-signature header" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
      logStep("Webhook signature verified successfully");
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      logStep("Webhook signature verification failed", { error: errorMessage });
      return new Response(
        JSON.stringify({ error: `Webhook signature verification failed: ${errorMessage}` }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    logStep("Received event", { type: event.type, id: event.id });

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Supabase configuration missing");
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    switch (event.type) {
      case "payment_intent.succeeded": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        logStep("Payment succeeded", { paymentIntentId: paymentIntent.id });

        // Update payment status
        const { data: paymentData, error: updateError } = await supabaseAdmin
          .from("booking_payments")
          .update({
            status: "succeeded",
            stripe_charge_id: paymentIntent.latest_charge as string,
          })
          .eq("stripe_payment_intent_id", paymentIntent.id)
          .select("id, booking_id")
          .single();

        if (updateError) {
          logStep("Failed to update payment", { error: updateError.message });
        }

        if (paymentData?.booking_id) {
          // [STABILISATION] CRITICAL: Update the booking status to confirmed
          logStep("Updating booking status to confirmed", { bookingId: paymentData.booking_id });
          const { error: bookingUpdateError } = await supabaseAdmin
            .from("bookings")
            .update({ status: "confirmed" })
            .eq("id", paymentData.booking_id);

          if (bookingUpdateError) {
            logStep("Failed to update booking status", { error: bookingUpdateError.message });
          }
          // Generate invoice automatically
          logStep("Triggering invoice generation", { bookingId: paymentData.booking_id });
          try {
            const invoiceResponse = await fetch(
              `${Deno.env.get("SUPABASE_URL")}/functions/v1/generate-invoice`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "Authorization": `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
                },
                body: JSON.stringify({
                  bookingId: paymentData.booking_id,
                  paymentId: paymentData.id
                }),
              }
            );
            const invoiceResult = await invoiceResponse.json();
            logStep("Invoice generation result", invoiceResult);
          } catch (invoiceError) {
            logStep("Failed to generate invoice", { error: invoiceError });
          }

          // Send payment confirmation email
          logStep("Sending payment confirmation email", { bookingId: paymentData.booking_id });
          try {
            const emailResponse = await fetch(
              `${Deno.env.get("SUPABASE_URL")}/functions/v1/send-booking-email`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "Authorization": `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
                },
                body: JSON.stringify({
                  bookingId: paymentData.booking_id,
                  emailType: "payment_received"
                }),
              }
            );
            const emailResult = await emailResponse.json();
            logStep("Email send result", emailResult);
          } catch (emailError) {
            logStep("Failed to send booking email", { error: emailError });
          }
        }
        break;
      }

      case "payment_intent.payment_failed": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        logStep("Payment failed", { paymentIntentId: paymentIntent.id });

        const { data: paymentData } = await supabaseAdmin
          .from("booking_payments")
          .update({ status: "failed" })
          .eq("stripe_payment_intent_id", paymentIntent.id)
          .select("booking_id")
          .single();

        if (paymentData?.booking_id) {
          try {
            await fetch(
              `${Deno.env.get("SUPABASE_URL")}/functions/v1/send-booking-email`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "Authorization": `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
                },
                body: JSON.stringify({
                  bookingId: paymentData.booking_id,
                  emailType: "payment_failed"
                }),
              }
            );
          } catch (emailError) {
            logStep("Failed to send payment failed email", { error: emailError });
          }
        }
        break;
      }

      case "payment_intent.canceled": {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        logStep("Payment canceled", { paymentIntentId: paymentIntent.id });

        await supabaseAdmin
          .from("booking_payments")
          .update({ status: "cancelled" })
          .eq("stripe_payment_intent_id", paymentIntent.id);
        break;
      }

      case "account.updated": {
        const account = event.data.object as Stripe.Account;
        logStep("Account updated", { accountId: account.id });

        let accountStatus = "pending";
        if (account.charges_enabled && account.payouts_enabled) {
          accountStatus = "active";
        } else if (account.requirements?.disabled_reason) {
          accountStatus = "restricted";
        }

        await supabaseAdmin
          .from("owner_stripe_accounts")
          .update({
            charges_enabled: account.charges_enabled,
            payouts_enabled: account.payouts_enabled,
            onboarding_completed: account.details_submitted,
            account_status: accountStatus,
          })
          .eq("stripe_account_id", account.id);
        break;
      }

      case "transfer.created": {
        const transfer = event.data.object as Stripe.Transfer;
        logStep("Transfer created", { transferId: transfer.id });
        break;
      }

      case "charge.refunded": {
        const charge = event.data.object as Stripe.Charge;
        logStep("Charge refunded", { chargeId: charge.id });

        await supabaseAdmin
          .from("booking_payments")
          .update({ status: "refunded" })
          .eq("stripe_charge_id", charge.id);
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        logStep("Subscription created or updated", { subscriptionId: subscription.id });
        
        const { user_id, campervan_id } = subscription.metadata;
        if (!user_id) break;

        const { error: subUpdateError } = await supabaseAdmin
          .from("owner_subscriptions")
          .upsert({
            owner_id: user_id,
            campervan_id: campervan_id, // If provided in metadata
            stripe_subscription_id: subscription.id,
            status: subscription.status === "active" ? "active" : (subscription.status === "trialing" ? "trial" : "expired"),
            subscription_ends_at: new Date(subscription.current_period_end * 1000).toISOString(),
          }, { onConflict: "stripe_subscription_id" });

        if (subUpdateError) {
          logStep("Failed to update owner subscription", { error: subUpdateError.message });
        }
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        logStep("Subscription deleted", { subscriptionId: subscription.id });

        await supabaseAdmin
          .from("owner_subscriptions")
          .update({ status: "canceled" })
          .eq("stripe_subscription_id", subscription.id);
        break;
      }

      default:
        logStep("Unhandled event type", { type: event.type });
    }

    return new Response(
      JSON.stringify({ received: true }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    logStep("ERROR", { message: errorMessage });
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      }
    );
  }
});
