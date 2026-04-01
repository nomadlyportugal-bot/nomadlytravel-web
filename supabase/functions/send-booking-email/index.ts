import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface BookingEmailRequest {
  bookingId: string;
  emailType: "confirmation" | "status_update" | "reminder" | "payment_received" | "payment_failed";
  additionalData?: Record<string, string>;
}

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString("fr-FR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const formatPrice = (price: number): string => {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(price);
};

const getEmailSubject = (emailType: string, campervanName: string): string => {
  const subjects: Record<string, string> = {
    confirmation: `🎉 Votre réservation pour ${campervanName} est confirmée !`,
    status_update: `📋 Mise à jour de votre réservation - ${campervanName}`,
    reminder: `⏰ Rappel : Votre aventure en ${campervanName} approche !`,
    payment_received: `✅ Paiement reçu pour ${campervanName}`,
    payment_failed: `❌ Échec du paiement pour ${campervanName}`,
  };
  return subjects[emailType] || `Mise à jour réservation - ${campervanName}`;
};

const generateEmailHtml = (
  emailType: string,
  booking: any,
  renter: any,
  campervan: any,
  owner: any
): string => {
  const baseStyle = `
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    max-width: 600px;
    margin: 0 auto;
    background: #ffffff;
  `;

  const headerStyle = `
    background: linear-gradient(135deg, #2563eb 0%, #7c3aed 100%);
    color: white;
    padding: 40px 30px;
    text-align: center;
    border-radius: 12px 12px 0 0;
  `;

  const contentStyle = `
    padding: 30px;
    background: #f8fafc;
  `;

  const cardStyle = `
    background: white;
    border-radius: 12px;
    padding: 24px;
    margin-bottom: 20px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  `;

  const buttonStyle = `
    display: inline-block;
    background: linear-gradient(135deg, #2563eb 0%, #7c3aed 100%);
    color: white;
    padding: 14px 28px;
    border-radius: 8px;
    text-decoration: none;
    font-weight: 600;
    margin-top: 16px;
  `;

  const renterName = renter?.first_name || "Voyageur";
  const ownerName = owner?.first_name || "Le propriétaire";

  const bookingDetails = `
    <div style="${cardStyle}">
      <h3 style="margin: 0 0 16px 0; color: #1e293b;">📅 Détails de la réservation</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px 0; color: #64748b;">Véhicule</td>
          <td style="padding: 8px 0; font-weight: 600; color: #1e293b; text-align: right;">${campervan?.name}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #64748b;">Début</td>
          <td style="padding: 8px 0; font-weight: 600; color: #1e293b; text-align: right;">${formatDate(booking.start_date)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #64748b;">Fin</td>
          <td style="padding: 8px 0; font-weight: 600; color: #1e293b; text-align: right;">${formatDate(booking.end_date)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #64748b;">Lieu</td>
          <td style="padding: 8px 0; font-weight: 600; color: #1e293b; text-align: right;">${campervan?.location_city}</td>
        </tr>
        <tr style="border-top: 2px solid #e2e8f0;">
          <td style="padding: 16px 0 8px 0; color: #64748b; font-weight: 600;">Total</td>
          <td style="padding: 16px 0 8px 0; font-weight: 700; color: #2563eb; text-align: right; font-size: 18px;">${formatPrice(booking.total_price)}</td>
        </tr>
      </table>
    </div>
  `;

  let specificContent = "";

  switch (emailType) {
    case "confirmation":
      specificContent = `
        <h1 style="margin: 0; font-size: 28px;">Réservation confirmée ! 🎉</h1>
        <p style="margin: 16px 0 0 0; opacity: 0.9;">Préparez-vous pour une aventure inoubliable</p>
      </div>
      <div style="${contentStyle}">
        <p style="font-size: 16px; color: #475569; margin-bottom: 24px;">
          Bonjour ${renterName},<br><br>
          Votre réservation a été confirmée ! ${ownerName} vous attend pour une belle aventure en van.
        </p>
        ${bookingDetails}
        <div style="${cardStyle}">
          <h3 style="margin: 0 0 12px 0; color: #1e293b;">📞 Contact du propriétaire</h3>
          <p style="margin: 0; color: #64748b;">
            ${ownerName}${owner?.phone ? ` • ${owner.phone}` : ""}
          </p>
        </div>
        <div style="text-align: center;">
          <a href="https://vanlife.lovable.dev/mes-reservations" style="${buttonStyle}">
            Voir ma réservation
          </a>
        </div>
      `;
      break;

    case "payment_received":
      specificContent = `
        <h1 style="margin: 0; font-size: 28px;">Paiement reçu ✅</h1>
        <p style="margin: 16px 0 0 0; opacity: 0.9;">Merci pour votre confiance</p>
      </div>
      <div style="${contentStyle}">
        <p style="font-size: 16px; color: #475569; margin-bottom: 24px;">
          Bonjour ${renterName},<br><br>
          Votre paiement de ${formatPrice(booking.total_price)} a été transmis avec succès à ${ownerName}.
          Votre aventure peut commencer !
        </p>
        ${bookingDetails}
        <div style="${cardStyle}">
          <h3 style="margin: 0 0 12px 0; color: #1e293b;">📄 Facture</h3>
          <p style="margin: 0; color: #64748b;">
            Une facture vous sera envoyée séparément par email.
          </p>
        </div>
        <div style="text-align: center;">
          <a href="https://vanlife.lovable.dev/mes-reservations" style="${buttonStyle}">
            Accéder à mes réservations
          </a>
        </div>
      `;
      break;

    case "payment_failed":
      specificContent = `
        <h1 style="margin: 0; font-size: 28px;">Échec du paiement ❌</h1>
        <p style="margin: 16px 0 0 0; opacity: 0.9;">Une action est requise</p>
      </div>
      <div style="${contentStyle}">
        <p style="font-size: 16px; color: #475569; margin-bottom: 24px;">
          Bonjour ${renterName},<br><br>
          Nous n'avons pas pu traiter votre paiement. Veuillez réessayer ou utiliser un autre moyen de paiement.
        </p>
        ${bookingDetails}
        <div style="${cardStyle} border-left: 4px solid #ef4444;">
          <h3 style="margin: 0 0 12px 0; color: #dc2626;">⚠️ Action requise</h3>
          <p style="margin: 0; color: #64748b;">
            Veuillez mettre à jour vos informations de paiement pour confirmer votre réservation.
          </p>
        </div>
        <div style="text-align: center;">
          <a href="https://vanlife.lovable.dev/checkout/${booking.id}" style="${buttonStyle}">
            Réessayer le paiement
          </a>
        </div>
      `;
      break;

    case "reminder":
      specificContent = `
        <h1 style="margin: 0; font-size: 28px;">Votre aventure approche ! ⏰</h1>
        <p style="margin: 16px 0 0 0; opacity: 0.9;">Plus que quelques jours avant le départ</p>
      </div>
      <div style="${contentStyle}">
        <p style="font-size: 16px; color: #475569; margin-bottom: 24px;">
          Bonjour ${renterName},<br><br>
          Votre location de ${campervan?.name} commence bientôt ! 
          N'oubliez pas de préparer vos documents.
        </p>
        ${bookingDetails}
        <div style="${cardStyle}">
          <h3 style="margin: 0 0 12px 0; color: #1e293b;">📋 Checklist départ</h3>
          <ul style="margin: 0; padding-left: 20px; color: #64748b;">
            <li style="margin-bottom: 8px;">Permis de conduire valide</li>
            <li style="margin-bottom: 8px;">Pièce d'identité</li>
            <li style="margin-bottom: 8px;">Confirmation de réservation</li>
            <li>Coordonnées du propriétaire</li>
          </ul>
        </div>
        <div style="text-align: center;">
          <a href="https://vanlife.lovable.dev/mes-reservations" style="${buttonStyle}">
            Voir les détails
          </a>
        </div>
      `;
      break;

    case "status_update":
    default:
      const statusLabels: Record<string, string> = {
        pending: "En attente",
        confirmed: "Confirmée",
        cancelled: "Annulée",
        completed: "Terminée",
      };
      specificContent = `
        <h1 style="margin: 0; font-size: 28px;">Mise à jour de réservation 📋</h1>
        <p style="margin: 16px 0 0 0; opacity: 0.9;">Statut : ${statusLabels[booking.status] || booking.status}</p>
      </div>
      <div style="${contentStyle}">
        <p style="font-size: 16px; color: #475569; margin-bottom: 24px;">
          Bonjour ${renterName},<br><br>
          Le statut de votre réservation a été mis à jour.
        </p>
        ${bookingDetails}
        <div style="text-align: center;">
          <a href="https://vanlife.lovable.dev/mes-reservations" style="${buttonStyle}">
            Voir ma réservation
          </a>
        </div>
      `;
      break;
  }

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin: 0; padding: 20px; background: #f1f5f9;">
      <div style="${baseStyle}">
        <div style="${headerStyle}">
          ${specificContent}
        </div>
        <div style="background: #ffffff; padding: 24px; text-align: center; border-radius: 0 0 12px 12px;">
          <p style="margin: 0; color: #94a3b8; font-size: 14px;">
            Nomadly - L'aventure en toute liberté 🚐
          </p>
          <p style="margin: 8px 0 0 0; color: #cbd5e1; font-size: 12px;">
            Cet email a été envoyé par Nomadly. Le paiement de cette réservation est une transaction directe entre le locataire et le propriétaire.
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
};

serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { bookingId, emailType, additionalData }: BookingEmailRequest = await req.json();

    if (!bookingId || !emailType) {
      throw new Error("bookingId and emailType are required");
    }

    console.log(`Sending ${emailType} email for booking ${bookingId}`);

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Get booking with campervan details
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

    // Get renter profile
    const { data: renter } = await supabaseAdmin
      .from("profiles")
      .select("*")
      .eq("id", booking.user_id)
      .single();

    // Get owner profile
    const { data: owner } = await supabaseAdmin
      .from("profiles")
      .select("*")
      .eq("id", booking.campervan.owner_id)
      .single();

    if (!renter?.email) {
      throw new Error("Renter email not found");
    }

    const campervan = booking.campervan;
    const subject = getEmailSubject(emailType, campervan.name);
    const html = generateEmailHtml(emailType, booking, renter, campervan, owner);

    // Send email to renter
    const emailResponse = await resend.emails.send({
      from: "Nomadly <onboarding@resend.dev>",
      to: [renter.email],
      subject: subject,
      html: html,
    });

    console.log("Email sent successfully:", emailResponse);

    // For certain email types, also notify the owner
    if (["confirmation", "payment_received"].includes(emailType) && owner?.email) {
      const ownerSubject = emailType === "confirmation" 
        ? `📢 Nouvelle réservation pour ${campervan.name}`
        : `💰 Paiement reçu pour ${campervan.name}`;

      const ownerHtml = `
        <!DOCTYPE html>
        <html>
        <head><meta charset="utf-8"></head>
        <body style="margin: 0; padding: 20px; background: #f1f5f9; font-family: 'Segoe UI', sans-serif;">
          <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden;">
            <div style="background: linear-gradient(135deg, #16a34a 0%, #10b981 100%); color: white; padding: 30px; text-align: center;">
              <h1 style="margin: 0; font-size: 24px;">
                ${emailType === "confirmation" ? "Nouvelle réservation ! 🎉" : "Paiement reçu ! 💰"}
              </h1>
            </div>
            <div style="padding: 30px;">
              <p>Bonjour ${owner.first_name || ""},</p>
              <p>${emailType === "confirmation" 
                ? `${renter.first_name || "Un voyageur"} a réservé votre van ${campervan.name}.`
                : `Le paiement de ${formatPrice(booking.total_price)} a été reçu sur votre compte pour la réservation de ${renter.first_name || "votre client"}.`
              }</p>
              <p style="font-size: 12px; color: #64748b; margin-top: 20px;">
                <strong>Note :</strong> Nomadly prélève 0% de commission. La totalité de ce montant vous est destinée.
              </p>
              <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 0;"><strong>Dates :</strong> ${formatDate(booking.start_date)} - ${formatDate(booking.end_date)}</p>
                <p style="margin: 8px 0 0 0;"><strong>Montant :</strong> ${formatPrice(booking.total_price)}</p>
              </div>
              <a href="https://abjzdbmysdekduuckbbk.lovableproject.com/dashboard" style="display: inline-block; background: #16a34a; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">
                Voir mes réservations
              </a>
            </div>
          </div>
        </body>
        </html>
      `;

      await resend.emails.send({
        from: "Nomadly <onboarding@resend.dev>",
        to: [owner.email],
        subject: ownerSubject,
        html: ownerHtml,
      });

      console.log("Owner notification sent");
    }

    return new Response(
      JSON.stringify({ success: true, emailId: emailResponse.data?.id }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error in send-booking-email:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
