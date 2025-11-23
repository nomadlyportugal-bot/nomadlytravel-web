import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
);

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface BadgeRule {
  badge_type: string;
  badge_name: string;
  badge_description: string;
  badge_icon: string;
  badge_category: string;
  checkCriteria: (userId: string) => Promise<boolean>;
}

const BADGE_RULES: BadgeRule[] = [
  {
    badge_type: "first_trip",
    badge_name: "Premier voyage",
    badge_description: "A complété sa première location",
    badge_icon: "🚐",
    badge_category: "rental",
    checkCriteria: async (userId: string) => {
      const { count } = await supabase
        .from("bookings")
        .select("*", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("status", "completed");
      return (count || 0) === 1;
    },
  },
  {
    badge_type: "regular_traveler",
    badge_name: "Voyageur régulier",
    badge_description: "A complété 5 locations",
    badge_icon: "🌟",
    badge_category: "rental",
    checkCriteria: async (userId: string) => {
      const { count } = await supabase
        .from("bookings")
        .select("*", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("status", "completed");
      return (count || 0) >= 5;
    },
  },
  {
    badge_type: "expert_nomad",
    badge_name: "Expert nomade",
    badge_description: "A complété 20 locations",
    badge_icon: "🏆",
    badge_category: "rental",
    checkCriteria: async (userId: string) => {
      const { count } = await supabase
        .from("bookings")
        .select("*", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("status", "completed");
      return (count || 0) >= 20;
    },
  },
  {
    badge_type: "helpful_reviewer",
    badge_name: "Critique constructif",
    badge_description: "A laissé 10 avis",
    badge_icon: "⭐",
    badge_category: "community",
    checkCriteria: async (userId: string) => {
      const { count } = await supabase
        .from("reviews")
        .select("*", { count: "exact", head: true })
        .eq("reviewer_id", userId);
      return (count || 0) >= 10;
    },
  },
  {
    badge_type: "eco_responsible",
    badge_name: "Éco-responsable",
    badge_description: "A loué 5 véhicules électriques",
    badge_icon: "💚",
    badge_category: "rental",
    checkCriteria: async (userId: string) => {
      const { data: bookings } = await supabase
        .from("bookings")
        .select(`
          id,
          campervans!inner(is_electric)
        `)
        .eq("user_id", userId)
        .eq("status", "completed")
        .eq("campervans.is_electric", true);
      
      return (bookings?.length || 0) >= 5;
    },
  },
  {
    badge_type: "community_ambassador",
    badge_name: "Ambassadeur",
    badge_description: "A publié 10 posts dans la communauté",
    badge_icon: "👥",
    badge_category: "community",
    checkCriteria: async (userId: string) => {
      const { count } = await supabase
        .from("community_posts")
        .select("*", { count: "exact", head: true })
        .eq("author_id", userId);
      return (count || 0) >= 10;
    },
  },
];

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { userId, trigger } = await req.json();

    console.log('Award badges called for user:', userId, 'trigger:', trigger);

    if (!userId) {
      return new Response(JSON.stringify({ error: "userId required" }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const badgesAwarded = [];

    for (const rule of BADGE_RULES) {
      // Vérifier si l'utilisateur a déjà ce badge
      const { data: existingBadge } = await supabase
        .from("user_badges")
        .select("id")
        .eq("user_id", userId)
        .eq("badge_type", rule.badge_type)
        .maybeSingle();

      if (existingBadge) {
        console.log('User already has badge:', rule.badge_type);
        continue;
      }

      // Vérifier les critères
      const eligible = await rule.checkCriteria(userId);
      console.log('Checking criteria for', rule.badge_type, ':', eligible);

      if (eligible) {
        const { error } = await supabase.from("user_badges").insert({
          user_id: userId,
          badge_type: rule.badge_type,
          badge_name: rule.badge_name,
          badge_description: rule.badge_description,
          badge_icon: rule.badge_icon,
          badge_category: rule.badge_category,
          is_displayed: true,
        });

        if (!error) {
          badgesAwarded.push(rule.badge_name);
          console.log('Badge awarded:', rule.badge_name);
        } else {
          console.error('Error awarding badge:', error);
        }
      }
    }

    return new Response(
      JSON.stringify({ success: true, badgesAwarded }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in award-badges function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
