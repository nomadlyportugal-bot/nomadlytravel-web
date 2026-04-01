import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

// Types
export interface KidsElement {
  id: string;
  name: string;
  emoji: string;
  description: string;
  color: string;
  display_order: number;
  missions_required_per_level: number;
}

export interface KidsProfile {
  id: string;
  parent_id: string;
  name: string;
  age: number;
  avatar_emoji: string;
  total_xp: number;
  current_element_id: string | null;
  current_level: number;
  created_at: string;
}

export interface KidsMission {
  id: string;
  element_id: string;
  title: string;
  description: string;
  emoji: string;
  xp_reward: number;
  difficulty: number;
  is_secret: boolean;
  min_age: number;
  max_age: number;
  environment: string;
}

export interface KidsCompletedMission {
  id: string;
  kid_id: string;
  mission_id: string;
  validated_by: string;
  photo_url: string | null;
  note: string | null;
  xp_earned: number;
  completed_at: string;
}

export interface KidsBadge {
  id: string;
  name: string;
  description: string;
  emoji: string;
  element_id: string | null;
  required_missions: number;
  badge_type: string;
}

export interface KidsEarnedBadge {
  id: string;
  kid_id: string;
  badge_id: string;
  earned_at: string;
}

export interface KidsDailyMission {
  id: string;
  kid_id: string;
  mission_id: string;
  assigned_date: string;
  is_completed: boolean;
  completed_at: string | null;
}

// Fetch elements
export const useKidsElements = () => {
  return useQuery({
    queryKey: ["kids-elements"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("kids_elements")
        .select("*")
        .order("display_order");
      if (error) throw error;
      return data as KidsElement[];
    },
  });
};

// Fetch kid profiles for parent
export const useKidsProfiles = (parentId?: string) => {
  return useQuery({
    queryKey: ["kids-profiles", parentId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("kids_profiles")
        .select("*")
        .order("created_at");
      if (error) throw error;
      return data as KidsProfile[];
    },
    enabled: !!parentId,
  });
};

// Fetch missions by element
export const useKidsMissions = (elementId?: string) => {
  return useQuery({
    queryKey: ["kids-missions", elementId],
    queryFn: async () => {
      let query = supabase.from("kids_missions").select("*");
      if (elementId) query = query.eq("element_id", elementId);
      const { data, error } = await query.order("difficulty");
      if (error) throw error;
      return data as KidsMission[];
    },
  });
};

// Fetch all missions
export const useAllKidsMissions = () => {
  return useQuery({
    queryKey: ["kids-missions-all"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("kids_missions")
        .select("*")
        .order("difficulty");
      if (error) throw error;
      return data as KidsMission[];
    },
  });
};

// Fetch completed missions for a kid
export const useKidsCompletedMissions = (kidId?: string) => {
  return useQuery({
    queryKey: ["kids-completed-missions", kidId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("kids_completed_missions")
        .select("*")
        .eq("kid_id", kidId!)
        .order("completed_at", { ascending: false });
      if (error) throw error;
      return data as KidsCompletedMission[];
    },
    enabled: !!kidId,
  });
};

// Fetch badges
export const useKidsBadges = () => {
  return useQuery({
    queryKey: ["kids-badges"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("kids_badges")
        .select("*")
        .order("required_missions");
      if (error) throw error;
      return data as KidsBadge[];
    },
  });
};

// Fetch earned badges for a kid
export const useKidsEarnedBadges = (kidId?: string) => {
  return useQuery({
    queryKey: ["kids-earned-badges", kidId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("kids_earned_badges")
        .select("*")
        .eq("kid_id", kidId!);
      if (error) throw error;
      return data as KidsEarnedBadge[];
    },
    enabled: !!kidId,
  });
};

// Fetch daily missions for a kid
export const useKidsDailyMissions = (kidId?: string) => {
  return useQuery({
    queryKey: ["kids-daily-missions", kidId],
    queryFn: async () => {
      const today = new Date().toISOString().split("T")[0];
      const { data, error } = await supabase
        .from("kids_daily_missions")
        .select("*")
        .eq("kid_id", kidId!)
        .eq("assigned_date", today);
      if (error) throw error;
      return data as KidsDailyMission[];
    },
    enabled: !!kidId,
  });
};

// Create kid profile
export const useCreateKidProfile = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (profile: { parent_id: string; name: string; age: number; avatar_emoji: string }) => {
      // Get first element (Vent)
      const { data: elements } = await supabase
        .from("kids_elements")
        .select("id")
        .eq("display_order", 1)
        .single();

      const { data, error } = await supabase
        .from("kids_profiles")
        .insert({
          ...profile,
          current_element_id: elements?.id || null,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kids-profiles"] });
      toast({ title: "Profil créé ! 🎉", description: "Le P'tit Nomade est prêt pour l'aventure !" });
    },
    onError: (error: any) => {
      toast({ variant: "destructive", title: "Erreur", description: error.message });
    },
  });
};

// Delete kid profile
export const useDeleteKidProfile = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (kidId: string) => {
      const { error } = await supabase.from("kids_profiles").delete().eq("id", kidId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kids-profiles"] });
      toast({ title: "Profil supprimé" });
    },
  });
};

// Validate (complete) a mission
export const useValidateMission = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({
      kidId,
      missionId,
      parentId,
      xpReward,
      note,
    }: {
      kidId: string;
      missionId: string;
      parentId: string;
      xpReward: number;
      note?: string;
    }) => {
      // Insert completed mission
      const { error: completeError } = await supabase
        .from("kids_completed_missions")
        .insert({
          kid_id: kidId,
          mission_id: missionId,
          validated_by: parentId,
          xp_earned: xpReward,
          note: note || null,
        });
      if (completeError) throw completeError;

      // Update kid XP
      const { data: kid } = await supabase
        .from("kids_profiles")
        .select("total_xp, current_element_id")
        .eq("id", kidId)
        .single();

      if (kid) {
        const newXp = kid.total_xp + xpReward;
        let newLevel = 1;
        if (newXp >= 300) newLevel = 4;
        else if (newXp >= 150) newLevel = 3;
        else if (newXp >= 50) newLevel = 2;

        await supabase
          .from("kids_profiles")
          .update({ 
            total_xp: newXp,
            current_level: newLevel
          })
          .eq("id", kidId);
      }

      // Mark daily mission as completed if exists
      const today = new Date().toISOString().split("T")[0];
      await supabase
        .from("kids_daily_missions")
        .update({ is_completed: true, completed_at: new Date().toISOString() })
        .eq("kid_id", kidId)
        .eq("mission_id", missionId)
        .eq("assigned_date", today);

      // Check if all missions for current element are now completed
      let advancedToNext: string | null = null;
      if (kid?.current_element_id) {
        const { data: elementMissions } = await supabase
          .from("kids_missions")
          .select("id")
          .eq("element_id", kid.current_element_id);

        const { data: completedMissions } = await supabase
          .from("kids_completed_missions")
          .select("mission_id")
          .eq("kid_id", kidId);

        const completedSet = new Set((completedMissions || []).map((c) => c.mission_id));
        const allDone = (elementMissions || []).every((m) => completedSet.has(m.id));

        if (allDone) {
          // Find next element
          const { data: elements } = await supabase
            .from("kids_elements")
            .select("id, display_order")
            .order("display_order");

          if (elements) {
            const currentEl = elements.find((e) => e.id === kid.current_element_id);
            const nextEl = currentEl
              ? elements.find((e) => e.display_order > currentEl.display_order)
              : null;

            if (nextEl) {
              await supabase
                .from("kids_profiles")
                .update({ current_element_id: nextEl.id })
                .eq("id", kidId);
              advancedToNext = nextEl.id;
            }
          }
        }
      }

      // Check for new badges
      await checkAndAwardBadges(kidId, parentId);

      return { xpEarned: xpReward, advancedToNext };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["kids-completed-missions"] });
      queryClient.invalidateQueries({ queryKey: ["kids-profiles"] });
      queryClient.invalidateQueries({ queryKey: ["kids-daily-missions"] });
      queryClient.invalidateQueries({ queryKey: ["kids-earned-badges"] });
      if (data.advancedToNext) {
        toast({ title: "🎉 Monde terminé !", description: "Tu passes au monde suivant ! Bravo !" });
      } else {
        toast({ title: `+${data.xpEarned} XP ! 🌟`, description: "Mission validée avec succès !" });
      }
    },
    onError: (error: any) => {
      toast({ variant: "destructive", title: "Erreur", description: error.message });
    },
  });
};

// Assign random daily mission
export const useAssignDailyMission = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ kidId, elementId }: { kidId: string; elementId: string }) => {
      // Get completed mission IDs
      const { data: completed } = await supabase
        .from("kids_completed_missions")
        .select("mission_id")
        .eq("kid_id", kidId);
      const completedIds = (completed || []).map((c) => c.mission_id);

      // Get available missions for this element
      const { data: missions } = await supabase
        .from("kids_missions")
        .select("*")
        .eq("element_id", elementId);

      const available = (missions || []).filter((m) => !completedIds.includes(m.id));
      if (available.length === 0) return null;

      // Pick random
      const mission = available[Math.floor(Math.random() * available.length)];
      const today = new Date().toISOString().split("T")[0];

      const { data, error } = await supabase
        .from("kids_daily_missions")
        .insert({ kid_id: kidId, mission_id: mission.id, assigned_date: today })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kids-daily-missions"] });
    },
  });
};

// Internal: check and award badges
async function checkAndAwardBadges(kidId: string, parentId: string) {
  try {
    // Get completed missions with their element_id via a separate query
    const { data: completedMissions } = await supabase
      .from("kids_completed_missions")
      .select("mission_id")
      .eq("kid_id", kidId);

    if (!completedMissions || completedMissions.length === 0) return;

    const missionIds = completedMissions.map((c) => c.mission_id);
    
    // Get element_id for each completed mission
    const { data: missionDetails } = await supabase
      .from("kids_missions")
      .select("id, element_id")
      .in("id", missionIds);

    if (!missionDetails) return;

    const totalCompleted = completedMissions.length;

    // Get all badges
    const { data: badges } = await supabase.from("kids_badges").select("*");
    if (!badges) return;

    // Get already earned
    const { data: earned } = await supabase
      .from("kids_earned_badges")
      .select("badge_id")
      .eq("kid_id", kidId);
    const earnedIds = (earned || []).map((e) => e.badge_id);

    // Count per element
    const elementCounts: Record<string, number> = {};
    for (const m of missionDetails) {
      if (m.element_id) {
        elementCounts[m.element_id] = (elementCounts[m.element_id] || 0) + 1;
      }
    }

    // Check each badge
    for (const badge of badges) {
      if (earnedIds.includes(badge.id)) continue;

      let shouldAward = false;

      if (badge.badge_type === "element" && badge.element_id) {
        const count = elementCounts[badge.element_id] || 0;
        shouldAward = count >= badge.required_missions;
      } else if (badge.badge_type === "special") {
        shouldAward = totalCompleted >= badge.required_missions;
      }

      if (shouldAward) {
        await supabase.from("kids_earned_badges").insert({
          kid_id: kidId,
          badge_id: badge.id,
        });
      }
    }
  } catch (e) {
    console.error("Badge check failed:", e);
    // Don't throw - badge errors shouldn't block mission validation
  }
}

// Helper to get level name
export const getLevelName = (level: number): string => {
  switch (level) {
    case 1: return "Débutant";
    case 2: return "Confirmé";
    case 3: return "Expert";
    default: return "Débutant";
  }
};

// Helper to get XP for next level
export const getXpForNextLevel = (level: number): number => {
  switch (level) {
    case 1: return 50;
    case 2: return 150;
    case 3: return 300;
    default: return 50;
  }
};

// Avatar options - Pixar style images
import avatarGirl from "@/assets/avatars/girl.png";
import avatarBoy from "@/assets/avatars/boy.png";
import avatarSuperheroGirl from "@/assets/avatars/superhero-girl.png";
import avatarSuperheroBoy from "@/assets/avatars/superhero-boy.png";
import avatarBear from "@/assets/avatars/bear.png";
import avatarRabbit from "@/assets/avatars/rabbit.png";
import avatarTiger from "@/assets/avatars/tiger.png";
import avatarEagle from "@/assets/avatars/eagle.png";
import avatarNinja from "@/assets/avatars/ninja.png";
import avatarPrincess from "@/assets/avatars/princess.png";
import avatarAlien from "@/assets/avatars/alien.png";

export interface AvatarOption {
  id: string;
  label: string;
  src: string;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  { id: "girl", label: "Fille", src: avatarGirl },
  { id: "boy", label: "Garçon", src: avatarBoy },
  { id: "superhero-girl", label: "Super Héroïne", src: avatarSuperheroGirl },
  { id: "superhero-boy", label: "Super Héros", src: avatarSuperheroBoy },
  { id: "bear", label: "Ours", src: avatarBear },
  { id: "rabbit", label: "Lapin", src: avatarRabbit },
  { id: "tiger", label: "Tigre", src: avatarTiger },
  { id: "eagle", label: "Aigle", src: avatarEagle },
  { id: "ninja", label: "Ninja", src: avatarNinja },
  { id: "princess", label: "Princesse", src: avatarPrincess },
  { id: "alien", label: "Alien", src: avatarAlien },
];

// Helper to get avatar src from id (stored in avatar_emoji field)
export const getAvatarSrc = (avatarId: string): string | null => {
  const avatar = AVATAR_OPTIONS.find((a) => a.id === avatarId);
  return avatar?.src || null;
};
