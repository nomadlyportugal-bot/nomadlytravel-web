import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface BookingReminder {
  booking_id: string;
  user_email: string;
  user_name: string;
  owner_email: string;
  owner_name: string;
  campervan_name: string;
  start_date: string;
  end_date: string;
  days_until: number;
}

const formatDate = (dateStr: string): string => {
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

const getRenterReminderHtml = (reminder: BookingReminder): string => {
  const daysText = reminder.days_until === 1 ? "demain" : `dans ${reminder.days_until} jours`;
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: 'Segoe UI', Tahoma, sans-serif; background: #f4f4f4; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 30px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; }
        .content { padding: 30px; }
        .highlight-box { background: #ecfdf5; border-left: 4px solid #10b981; padding: 20px; margin: 20px 0; border-radius: 0 8px 8px 0; }
        .detail-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #e5e7eb; }
        .detail-label { color: #6b7280; }
        .detail-value { font-weight: 600; color: #111827; }
        .checklist { background: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .checklist h3 { margin-top: 0; color: #92400e; }
        .checklist ul { margin: 0; padding-left: 20px; }
        .checklist li { margin: 8px 0; color: #78350f; }
        .cta-button { display: inline-block; background: #10b981; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0; }
        .footer { background: #f9fafb; padding: 20px; text-align: center; color: #6b7280; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🚐 Votre aventure commence ${daysText} !</h1>
        </div>
        <div class="content">
          <p>Bonjour ${reminder.user_name},</p>
          
          <p>Nous avons hâte de vous voir ! Votre réservation pour <strong>${reminder.campervan_name}</strong> commence très bientôt.</p>
          
          <div class="highlight-box">
            <div class="detail-row">
              <span class="detail-label">📅 Début</span>
              <span class="detail-value">${formatDate(reminder.start_date)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">📅 Fin</span>
              <span class="detail-value">${formatDate(reminder.end_date)}</span>
            </div>
            <div class="detail-row" style="border-bottom: none;">
              <span class="detail-label">🚐 Véhicule</span>
              <span class="detail-value">${reminder.campervan_name}</span>
            </div>
          </div>
          
          <div class="checklist">
            <h3>📋 Checklist avant le départ</h3>
            <ul>
              <li>Vérifiez que vous avez votre permis de conduire valide</li>
              <li>Préparez une pièce d'identité</li>
              <li>Confirmez le lieu et l'heure de prise en charge avec le propriétaire</li>
              <li>Préparez votre itinéraire de voyage</li>
            </ul>
          </div>
          
          <p>Si vous avez des questions, n'hésitez pas à contacter ${reminder.owner_name} via la messagerie.</p>
          
          <center>
            <a href="https://nomadly.lovable.app/my-bookings" class="cta-button">Voir ma réservation</a>
          </center>
          
          <p>Bon voyage ! 🌟</p>
        </div>
        <div class="footer">
          <p>Nomadly - L'aventure vous attend</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

const getOwnerReminderHtml = (reminder: BookingReminder): string => {
  const daysText = reminder.days_until === 1 ? "demain" : `dans ${reminder.days_until} jours`;
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: 'Segoe UI', Tahoma, sans-serif; background: #f4f4f4; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .header { background: linear-gradient(135deg, #8b5cf6, #7c3aed); color: white; padding: 30px; text-align: center; }
        .header h1 { margin: 0; font-size: 24px; }
        .content { padding: 30px; }
        .highlight-box { background: #f5f3ff; border-left: 4px solid #8b5cf6; padding: 20px; margin: 20px 0; border-radius: 0 8px 8px 0; }
        .detail-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #e5e7eb; }
        .detail-label { color: #6b7280; }
        .detail-value { font-weight: 600; color: #111827; }
        .checklist { background: #dbeafe; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .checklist h3 { margin-top: 0; color: #1e40af; }
        .checklist ul { margin: 0; padding-left: 20px; }
        .checklist li { margin: 8px 0; color: #1e3a8a; }
        .cta-button { display: inline-block; background: #8b5cf6; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0; }
        .footer { background: #f9fafb; padding: 20px; text-align: center; color: #6b7280; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📅 Réservation ${daysText}</h1>
        </div>
        <div class="content">
          <p>Bonjour ${reminder.owner_name},</p>
          
          <p>Rappel : la location de votre <strong>${reminder.campervan_name}</strong> par ${reminder.user_name} commence ${daysText}.</p>
          
          <div class="highlight-box">
            <div class="detail-row">
              <span class="detail-label">👤 Locataire</span>
              <span class="detail-value">${reminder.user_name}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">📅 Début</span>
              <span class="detail-value">${formatDate(reminder.start_date)}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">📅 Fin</span>
              <span class="detail-value">${formatDate(reminder.end_date)}</span>
            </div>
            <div class="detail-row" style="border-bottom: none;">
              <span class="detail-label">🚐 Véhicule</span>
              <span class="detail-value">${reminder.campervan_name}</span>
            </div>
          </div>
          
          <div class="checklist">
            <h3>✅ À préparer</h3>
            <ul>
              <li>Vérifiez que le véhicule est propre et prêt</li>
              <li>Faites le plein de carburant</li>
              <li>Préparez le contrat de location</li>
              <li>Confirmez le lieu et l'heure avec le locataire</li>
            </ul>
          </div>
          
          <center>
            <a href="https://nomadly.lovable.app/dashboard" class="cta-button">Voir mes réservations</a>
          </center>
        </div>
        <div class="footer">
          <p>Nomadly - Plateforme de location de camping-cars</p>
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
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log("Starting booking reminders check...");

    // Get bookings starting in 1, 3, or 7 days that are confirmed
    const today = new Date();
    const reminderDays = [1, 3, 7];
    
    const reminders: BookingReminder[] = [];
    
    for (const days of reminderDays) {
      const targetDate = new Date(today);
      targetDate.setDate(targetDate.getDate() + days);
      const targetDateStr = targetDate.toISOString().split('T')[0];
      
      console.log(`Checking bookings for ${targetDateStr} (${days} days away)...`);
      
      const { data: bookings, error: bookingsError } = await supabase
        .from('bookings')
        .select(`
          id,
          start_date,
          end_date,
          user_id,
          campervan_id,
          campervans!inner(name, owner_id)
        `)
        .eq('status', 'confirmed')
        .eq('start_date', targetDateStr);
      
      if (bookingsError) {
        console.error(`Error fetching bookings for ${days} days:`, bookingsError);
        continue;
      }
      
      console.log(`Found ${bookings?.length || 0} bookings for ${targetDateStr}`);
      
      for (const booking of bookings || []) {
        // Check if reminder already sent for this booking and day count
        const reminderKey = `reminder_${days}d_sent`;
        const { data: existingReminder } = await supabase
          .from('booking_reminders')
          .select('id')
          .eq('booking_id', booking.id)
          .eq('reminder_type', `${days}d`)
          .single();
        
        if (existingReminder) {
          console.log(`Reminder already sent for booking ${booking.id} (${days}d)`);
          continue;
        }
        
        // Get user details
        const { data: user } = await supabase
          .from('profiles')
          .select('email, first_name, last_name')
          .eq('id', booking.user_id)
          .single();
        
        // Get owner details
        const campervan = booking.campervans as any;
        const { data: owner } = await supabase
          .from('profiles')
          .select('email, first_name, last_name')
          .eq('id', campervan.owner_id)
          .single();
        
        if (user?.email && owner?.email) {
          reminders.push({
            booking_id: booking.id,
            user_email: user.email,
            user_name: `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'Voyageur',
            owner_email: owner.email,
            owner_name: `${owner.first_name || ''} ${owner.last_name || ''}`.trim() || 'Propriétaire',
            campervan_name: campervan.name,
            start_date: booking.start_date,
            end_date: booking.end_date,
            days_until: days
          });
        }
      }
    }
    
    console.log(`Total reminders to send: ${reminders.length}`);
    
    const results = [];
    
    for (const reminder of reminders) {
      try {
        // Send to renter
        const renterResult = await resend.emails.send({
          from: "Nomadly <notifications@resend.dev>",
          to: [reminder.user_email],
          subject: `🚐 Rappel : Votre location commence ${reminder.days_until === 1 ? 'demain' : `dans ${reminder.days_until} jours`}`,
          html: getRenterReminderHtml(reminder)
        });
        console.log(`Renter reminder sent to ${reminder.user_email}:`, renterResult);
        
        // Send to owner
        const ownerResult = await resend.emails.send({
          from: "Nomadly <notifications@resend.dev>",
          to: [reminder.owner_email],
          subject: `📅 Rappel : Location de ${reminder.campervan_name} ${reminder.days_until === 1 ? 'demain' : `dans ${reminder.days_until} jours`}`,
          html: getOwnerReminderHtml(reminder)
        });
        console.log(`Owner reminder sent to ${reminder.owner_email}:`, ownerResult);
        
        // Record that reminder was sent
        await supabase
          .from('booking_reminders')
          .insert({
            booking_id: reminder.booking_id,
            reminder_type: `${reminder.days_until}d`,
            sent_at: new Date().toISOString()
          });
        
        results.push({
          booking_id: reminder.booking_id,
          days_until: reminder.days_until,
          renter_sent: true,
          owner_sent: true
        });
        
      } catch (emailError: any) {
        console.error(`Error sending reminder for booking ${reminder.booking_id}:`, emailError);
        results.push({
          booking_id: reminder.booking_id,
          days_until: reminder.days_until,
          error: emailError?.message || 'Unknown error'
        });
      }
    }
    
    return new Response(
      JSON.stringify({ 
        success: true, 
        reminders_processed: reminders.length,
        results 
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
    
  } catch (error: any) {
    console.error("Error in send-booking-reminders:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
