import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { getStripeClient, verifyStripeSignature } from "../../lib/stripe.ts";
import { MoloniClient } from "../../lib/moloni.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, stripe-signature",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
  const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!stripeKey || !webhookSecret || !supabaseUrl || !supabaseServiceKey) {
    return new Response(
      JSON.stringify({ error: "Missing configuration" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  try {
    const stripe = getStripeClient();
    const moloni = new MoloniClient();
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const event = await verifyStripeSignature(req, webhookSecret);
    console.log(`[BILLING] Received event: ${event.type}`);

    switch (event.type) {
      case "invoice.paid": {
        const invoice = event.data.object as any;
        const customerEmail = invoice.customer_email;
        const amount = invoice.amount_paid / 100; // Original amount in euros
        const stripeInvoiceId = invoice.id;
        const customerName = invoice.customer_name || customerEmail;
        const countryCode = invoice.customer_address?.country || 'PT'; // Default to PT if not provided
        const taxIds = invoice.customer_tax_ids || [];
        const isB2B = taxIds.length > 0;
        const vatNumber = isB2B ? taxIds[0].value : '';

        console.log(`[BILLING] Processing invoice.paid for ${customerEmail} (${countryCode}) - B2B: ${isB2B}`);

        // 1. Prevent double billing
        const { data: existing } = await supabase
          .from("saas_billing_logs")
          .select("moloni_document_id")
          .eq("stripe_invoice_id", stripeInvoiceId)
          .single();

        if (existing) {
          console.log(`[BILLING] Invoice ${stripeInvoiceId} already processed.`);
          break;
        }

        // 2. Sync Customer to Moloni
        const moloniCustomer = await moloni.upsertCustomer({
          email: customerEmail,
          name: customerName,
          vat: vatNumber,
          address: invoice.customer_address?.line1 || '',
          city: invoice.customer_address?.city || '',
          zipCode: invoice.customer_address?.postal_code || '',
          countryId: countryCode === 'PT' ? 1 : 2, // Simplified: 1=PT, 2=Other (Needs real mapping)
        });

        // 3. Create & Finalize Invoice in Moloni
        const moloniInvoice = await moloni.createSubscriptionInvoice(
          moloniCustomer.customer_id,
          amount,
          stripeInvoiceId,
          { countryCode, isB2B }
        );

        // 4. Log success in database
        await supabase.from("saas_billing_logs").insert({
          user_id: invoice.subscription_details?.metadata?.user_id,
          stripe_invoice_id: stripeInvoiceId,
          moloni_document_id: moloniInvoice.document_id,
          amount: amount,
          status: "completed"
        });

        console.log(`[BILLING] Moloni invoice ${moloniInvoice.document_id} created and sent.`);
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const subscription = event.data.object as any;
        console.log(`[BILLING] Subscription ${subscription.id} status: ${subscription.status}`);
        // Handle subscription status sync if needed
        break;
      }

      default:
        console.log(`[BILLING] Unhandled event type: ${event.type}`);
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error(`[BILLING] ERROR: ${error.message}`);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
