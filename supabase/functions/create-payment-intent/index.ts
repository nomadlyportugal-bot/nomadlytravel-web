import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const PLATFORM_FEE_PERCENT = 0; // 0% platform commission as per Nomadly concept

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

    const { bookingId } = await req.json();
    if (!bookingId) {
      throw new Error("Booking ID is required");
    }

    console.log("Creating payment intent for booking:", bookingId);

    // Get booking details
    const { data: booking, error: bookingError } = await supabase
      .from("bookings")
      .select(`
        *,
        campervan:campervans(
          id,
          name,
          owner_id
        )
      `)
      .eq("id", bookingId)
      .single();

    if (bookingError || !booking) {
      throw new Error("Booking not found");
    }

    // Verify user is the booking owner
    if (booking.user_id !== user.id) {
      throw new Error("Unauthorized to pay for this booking");
    }

    // Get owner's Stripe account
    const { data: ownerPaymentSettings } = await supabase
      .from("owner_payment_settings")
      .select("*")
      .eq("owner_id", booking.campervan.owner_id)
      .single();

    if (!ownerPaymentSettings || !ownerPaymentSettings.charges_enabled) {
      throw new Error("Owner has not set up payment receiving. Please contact them.");
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });

    // Calculate amounts in cents
    const totalAmountCents = Math.round(booking.total_price * 100);
    const platformFeeCents = Math.round(totalAmountCents * (PLATFORM_FEE_PERCENT / 100));
    const ownerAmountCents = totalAmountCents - platformFeeCents;

    console.log("Payment breakdown:", {
      total: totalAmountCents,
      platformFee: platformFeeCents,
      ownerAmount: ownerAmountCents,
    });

    // Create payment intent with transfer_data for Stripe Connect
    // Using manual capture to delay payment until check-in confirmation
    const paymentIntent = await stripe.paymentIntents.create({
      amount: totalAmountCents,
      currency: "eur",
      capture_method: "automatic", // [STABILISATION] Automatically capture funds for simplicity
      application_fee_amount: platformFeeCents,
      transfer_data: {
        destination: ownerPaymentSettings.stripe_account_id,
      },
      metadata: {
        booking_id: bookingId,
        user_id: user.id,
        owner_id: booking.campervan.owner_id,
        campervan_name: booking.campervan.name,
      },
      description: `Réservation ${booking.campervan.name} - ${booking.start_date} au ${booking.end_date}`,
    });

    console.log("Created payment intent:", paymentIntent.id);

    // Save payment record
    const supabaseAdmin = createClient(
      supabaseUrl,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { error: paymentError } = await supabaseAdmin
      .from("booking_payments")
      .insert({
        booking_id: bookingId,
        stripe_payment_intent_id: paymentIntent.id,
        amount: totalAmountCents,
        platform_fee: platformFeeCents,
        owner_amount: ownerAmountCents,
        currency: "eur",
        status: "pending",
      });

    if (paymentError) {
      console.error("Error saving payment record:", paymentError);
      // Don't throw - payment can still proceed
    }

    return new Response(
      JSON.stringify({
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
        amount: totalAmountCents,
        platformFee: platformFeeCents,
        ownerAmount: ownerAmountCents,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in create-payment-intent:", error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      }
    );
  }
});
