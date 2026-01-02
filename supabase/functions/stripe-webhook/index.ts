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
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) {
      throw new Error("Stripe secret key not configured");
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });
    const body = await req.text();

    // For production, you should verify the webhook signature
    // const sig = req.headers.get("stripe-signature");
    // const event = stripe.webhooks.constructEvent(body, sig, webhookSecret);

    const event = JSON.parse(body);
    console.log("Received Stripe webhook:", event.type);

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    switch (event.type) {
      case "payment_intent.succeeded": {
        const paymentIntent = event.data.object;
        console.log("Payment succeeded:", paymentIntent.id);

        // Update payment status
        const { data: paymentData } = await supabaseAdmin
          .from("booking_payments")
          .update({
            status: "succeeded",
            stripe_charge_id: paymentIntent.latest_charge,
          })
          .eq("stripe_payment_intent_id", paymentIntent.id)
          .select("id, booking_id")
          .single();

        if (paymentData?.booking_id) {
          // Generate invoice automatically
          console.log("Triggering invoice generation for booking:", paymentData.booking_id);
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
            console.log("Invoice generation result:", invoiceResult);
          } catch (invoiceError) {
            console.error("Failed to generate invoice:", invoiceError);
          }

          // Send payment confirmation email
          console.log("Sending payment confirmation email for booking:", paymentData.booking_id);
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
            console.log("Email send result:", emailResult);
          } catch (emailError) {
            console.error("Failed to send booking email:", emailError);
          }
        }
        break;
      }

      case "payment_intent.payment_failed": {
        const paymentIntent = event.data.object;
        console.log("Payment failed:", paymentIntent.id);

        const { data: paymentData } = await supabaseAdmin
          .from("booking_payments")
          .update({ status: "failed" })
          .eq("stripe_payment_intent_id", paymentIntent.id)
          .select("booking_id")
          .single();

        // Send payment failed email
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
            console.error("Failed to send payment failed email:", emailError);
          }
        }
        break;
      }

      case "payment_intent.canceled": {
        const paymentIntent = event.data.object;
        console.log("Payment canceled:", paymentIntent.id);

        await supabaseAdmin
          .from("booking_payments")
          .update({ status: "cancelled" })
          .eq("stripe_payment_intent_id", paymentIntent.id);
        break;
      }

      case "account.updated": {
        const account = event.data.object;
        console.log("Account updated:", account.id);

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
        const transfer = event.data.object;
        console.log("Transfer created:", transfer.id);
        break;
      }

      case "charge.refunded": {
        const charge = event.data.object;
        console.log("Charge refunded:", charge.id);

        await supabaseAdmin
          .from("booking_payments")
          .update({ status: "refunded" })
          .eq("stripe_charge_id", charge.id);
        break;
      }

      default:
        console.log("Unhandled event type:", event.type);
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
    console.error("Error in stripe-webhook:", error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      }
    );
  }
});
