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

    const { bookingId } = await req.json();
    if (!bookingId) {
      throw new Error("Booking ID is required");
    }

    console.log("Capturing payment for booking:", bookingId);

    // Get booking and verify owner
    const { data: booking, error: bookingError } = await supabase
      .from("bookings")
      .select(`
        *,
        campervan:campervans(
          id,
          owner_id
        )
      `)
      .eq("id", bookingId)
      .single();

    if (bookingError || !booking) {
      throw new Error("Booking not found");
    }

    // Verify user is the owner
    if (booking.campervan.owner_id !== user.id) {
      throw new Error("Only the owner can capture payment");
    }

    // Verify check-in exists
    const { data: checkIn } = await supabase
      .from("check_ins")
      .select("id")
      .eq("booking_id", bookingId)
      .single();

    if (!checkIn) {
      throw new Error("Check-in must be completed before capturing payment");
    }

    const supabaseAdmin = createClient(
      supabaseUrl,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Get payment record
    const { data: payment, error: paymentError } = await supabaseAdmin
      .from("booking_payments")
      .select("*")
      .eq("booking_id", bookingId)
      .single();

    if (paymentError || !payment) {
      throw new Error("Payment record not found");
    }

    if (payment.status === "succeeded") {
      return new Response(
        JSON.stringify({ message: "Payment already captured" }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });

    // Capture the payment
    const paymentIntent = await stripe.paymentIntents.capture(
      payment.stripe_payment_intent_id
    );

    console.log("Payment captured:", paymentIntent.id, paymentIntent.status);

    // Update payment record
    await supabaseAdmin
      .from("booking_payments")
      .update({
        status: "succeeded",
        stripe_charge_id: paymentIntent.latest_charge as string,
        captured_at: new Date().toISOString(),
      })
      .eq("id", payment.id);

    // Create transfer record - transfer is automatic with transfer_data
    await supabaseAdmin
      .from("owner_transfers")
      .insert({
        booking_payment_id: payment.id,
        owner_id: booking.campervan.owner_id,
        amount: payment.owner_amount,
        currency: payment.currency,
        status: "completed",
        transferred_at: new Date().toISOString(),
      });

    // Update booking status
    await supabaseAdmin
      .from("bookings")
      .update({ status: "in_progress" })
      .eq("id", bookingId);

    return new Response(
      JSON.stringify({
        success: true,
        message: "Payment captured successfully",
        paymentIntentId: paymentIntent.id,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in capture-payment:", error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      }
    );
  }
});
