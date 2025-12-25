import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface InvoiceItem {
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { bookingId, paymentId } = await req.json();
    
    if (!bookingId) {
      throw new Error("Booking ID is required");
    }

    console.log("Generating invoice for booking:", bookingId);

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Get booking details with campervan
    const { data: booking, error: bookingError } = await supabaseAdmin
      .from("bookings")
      .select(`
        *,
        campervan:campervans(*)
      `)
      .eq("id", bookingId)
      .single();

    if (bookingError || !booking) {
      throw new Error(`Booking not found: ${bookingError?.message}`);
    }

    console.log("Booking found:", booking.id);

    // Get user profile
    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("*")
      .eq("id", booking.user_id)
      .single();

    if (profileError) {
      console.error("Profile error:", profileError);
    }

    // Get booking options
    const { data: bookingOptions } = await supabaseAdmin
      .from("booking_options")
      .select(`
        *,
        feature:campervan_features(feature_name)
      `)
      .eq("booking_id", bookingId);

    // Get payment details if available
    let paymentInfo = null;
    if (paymentId) {
      const { data: payment } = await supabaseAdmin
        .from("booking_payments")
        .select("*")
        .eq("id", paymentId)
        .single();
      paymentInfo = payment;
    } else {
      const { data: payment } = await supabaseAdmin
        .from("booking_payments")
        .select("*")
        .eq("booking_id", bookingId)
        .eq("status", "succeeded")
        .single();
      paymentInfo = payment;
    }

    // Calculate days
    const startDate = new Date(booking.start_date);
    const endDate = new Date(booking.end_date);
    const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

    // Build invoice items
    const items: InvoiceItem[] = [];
    
    // Main rental item
    const campervan = booking.campervan;
    const dailyRate = Number(campervan.price_per_day);
    const rentalTotal = dailyRate * days;
    
    items.push({
      description: `Location ${campervan.name} - ${campervan.brand} ${campervan.model} (${days} jour${days > 1 ? 's' : ''})`,
      quantity: days,
      unit_price: dailyRate,
      total: rentalTotal
    });

    // Add options
    if (bookingOptions && bookingOptions.length > 0) {
      for (const option of bookingOptions) {
        const optionTotal = Number(option.price_per_day) * days;
        items.push({
          description: `Option: ${option.feature?.feature_name || 'Option'}`,
          quantity: days,
          unit_price: Number(option.price_per_day),
          total: optionTotal
        });
      }
    }

    // Calculate totals
    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const taxRate = 23; // Portugal IVA
    const taxAmount = Math.round(subtotal * taxRate) / 100;
    const total = subtotal + taxAmount;

    // Generate invoice number
    const { data: invoiceNumber, error: invoiceNumError } = await supabaseAdmin
      .rpc('generate_invoice_number');

    if (invoiceNumError) {
      throw new Error(`Failed to generate invoice number: ${invoiceNumError.message}`);
    }

    console.log("Generated invoice number:", invoiceNumber);

    // Build customer info
    const customerName = profile 
      ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'Client'
      : 'Client';

    // Create invoice record
    const { data: invoice, error: invoiceError } = await supabaseAdmin
      .from("invoices")
      .insert({
        invoice_number: invoiceNumber,
        booking_id: bookingId,
        user_id: booking.user_id,
        invoice_type: 'rental',
        customer_name: customerName,
        customer_email: profile?.email || null,
        customer_address: profile?.address || null,
        customer_nif: profile?.nif || null,
        subtotal: subtotal,
        tax_rate: taxRate,
        tax_amount: taxAmount,
        total: total,
        currency: 'EUR',
        items: items,
        status: 'issued'
      })
      .select()
      .single();

    if (invoiceError) {
      throw new Error(`Failed to create invoice: ${invoiceError.message}`);
    }

    console.log("Invoice created:", invoice.id);

    // Create notification for user
    await supabaseAdmin
      .from("notifications")
      .insert({
        user_id: booking.user_id,
        type: 'invoice_ready',
        title: 'Facture disponible',
        content: `Votre facture ${invoiceNumber} pour la réservation du ${campervan.name} est disponible.`,
        link: `/dashboard?tab=invoices`
      });

    console.log("Notification sent to user");

    return new Response(
      JSON.stringify({ 
        success: true, 
        invoice: {
          id: invoice.id,
          invoice_number: invoice.invoice_number,
          total: invoice.total,
          items: invoice.items
        }
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in generate-invoice:", error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      }
    );
  }
});
