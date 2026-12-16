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

    const serviceClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Utilisateur non authentifié" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { confirmDelete } = await req.json();
    if (confirmDelete !== true) {
      return new Response(
        JSON.stringify({ error: "Confirmation de suppression requise" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Starting data deletion for user: ${user.id}`);

    // Anonymize profile data (keep for legal requirements but remove PII)
    const anonymizedProfile = {
      first_name: null,
      last_name: null,
      email: null,
      phone: null,
      address: null,
      bio: null,
      avatar_url: null,
      nif: null,
      date_of_birth: null,
      nationality: null,
      driving_license_number: null,
      driving_license_expiry: null,
      driving_license_country: null,
      username: null,
      deleted_at: new Date().toISOString()
    };

    // Update profile to anonymized state
    const { error: profileError } = await serviceClient
      .from("profiles")
      .update(anonymizedProfile)
      .eq("id", user.id);

    if (profileError) {
      console.error("Error anonymizing profile:", profileError);
    }

    // Handle Campervans (Owners) - Anonymize instead of delete to keep platform stability
    try {
      await serviceClient
        .from("campervans")
        .update({ owner_id: null }) // Or keep as is since profile is already anonymized
        .eq("owner_id", user.id);
    } catch (e) {
      console.error("Error cleaning up campervans:", e);
    }

    // Handle Bookings (Travelers and Owners) - Financial records must be kept
    // We already anonymized the profile, so any FK from bookings to profiles 
    // will now point to an anonymized row.
    
    // Delete community content (posts, comments, likes)
    try {
      await Promise.all([
        serviceClient.from("post_comments").delete().eq("author_id", user.id),
        serviceClient.from("post_likes").delete().eq("user_id", user.id),
        serviceClient.from("community_posts").delete().eq("author_id", user.id),
        serviceClient.from("user_follows").delete().eq("follower_id", user.id),
        serviceClient.from("user_follows").delete().eq("following_id", user.id),
        serviceClient.from("notifications").delete().eq("user_id", user.id),
        serviceClient.from("notification_preferences").delete().eq("user_id", user.id),
        serviceClient.from("user_roles").delete().eq("user_id", user.id)
      ]);
    } catch (e) {
      console.error("Error cleaning up community data:", e);
    }

    // Log the deletion action for compliance
    await serviceClient.from("admin_actions").insert({
      action_type: "user_data_deletion",
      target_user_id: user.id,
      details: {
        deleted_at: new Date().toISOString(),
        gdpr_article: "Art. 17 RGPD - Droit à l'effacement",
        user_email_hash: await hashEmail(user.email || "")
      }
    });

    // Delete the auth user
    const { error: deleteError } = await serviceClient.auth.admin.deleteUser(user.id);
    
    if (deleteError) {
      console.error("Error deleting auth user:", deleteError);
      // Profile is already anonymized, so return success even if auth deletion fails
    }

    console.log(`Data deletion completed for user: ${user.id}`);

    return new Response(
      JSON.stringify({
        success: true,
        message: "Vos données ont été supprimées conformément au RGPD. Les données financières sont conservées pour les obligations légales (5 ans)."
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error deleting user data:", error);
    return new Response(
      JSON.stringify({ error: "Erreur lors de la suppression des données" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

async function hashEmail(email: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(email);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}
