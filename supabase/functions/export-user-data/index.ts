import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Autorisation requise" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Utilisateur non authentifié" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Exporting data for user: ${user.id}`);

    // Fetch all user data in parallel
    const [
      profileResult,
      bookingsResult,
      reviewsResult,
      postsResult,
      commentsResult,
      messagesResult,
      notificationsResult,
      favoritesResult,
      invoicesResult
    ] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase.from("bookings").select("*, campervans(name, brand, model)").eq("user_id", user.id),
      supabase.from("reviews").select("*").eq("reviewer_id", user.id),
      supabase.from("community_posts").select("*").eq("author_id", user.id),
      supabase.from("post_comments").select("*").eq("author_id", user.id),
      supabase.from("messages").select("*").eq("sender_id", user.id),
      supabase.from("notifications").select("*").eq("user_id", user.id),
      supabase.from("user_favorites").select("*").eq("user_id", user.id),
      supabase.from("invoices").select("*").eq("user_id", user.id)
    ]);

    // Compile all data
    const exportData = {
      exported_at: new Date().toISOString(),
      user_email: user.email,
      profile: profileResult.data || null,
      bookings: bookingsResult.data || [],
      reviews: reviewsResult.data || [],
      community_posts: postsResult.data || [],
      comments: commentsResult.data || [],
      messages_sent: messagesResult.data || [],
      notifications: notificationsResult.data || [],
      favorites: favoritesResult.data || [],
      invoices: invoicesResult.data || [],
      gdpr_info: {
        legal_basis: "Contrat et consentement",
        data_controller: "Nomadly",
        contact: "dpo@nomadly.com",
        rights: [
          "Droit d'accès (Art. 15 RGPD)",
          "Droit de rectification (Art. 16 RGPD)",
          "Droit à l'effacement (Art. 17 RGPD)",
          "Droit à la portabilité (Art. 20 RGPD)"
        ]
      }
    };

    console.log(`Data export completed for user: ${user.id}`);

    return new Response(
      JSON.stringify(exportData, null, 2),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
          "Content-Disposition": `attachment; filename="nomadly-data-export-${new Date().toISOString().split('T')[0]}.json"`
        }
      }
    );

  } catch (error) {
    console.error("Error exporting user data:", error);
    return new Response(
      JSON.stringify({ error: "Erreur lors de l'export des données" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
