import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

export interface Conversation {
  id: string;
  created_at: string;
  updated_at: string;
  last_message_at: string;
  type: "booking" | "community";
  participants: {
    user_id: string;
    last_read_at: string;
    profile: {
      first_name: string | null;
      last_name: string | null;
      avatar_url: string | null;
    };
  }[];
  last_message?: {
    content: string;
    sender_id: string;
    created_at: string;
  };
  unread_count?: number;
}

export const useConversations = (userId: string | undefined) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: conversations, isLoading } = useQuery({
    queryKey: ["conversations", userId],
    queryFn: async () => {
      if (!userId) throw new Error("User ID is required");

      // Get user's conversations
      const { data: participations, error: partError } = await supabase
        .from("conversation_participants")
        .select("conversation_id, last_read_at")
        .eq("user_id", userId);

      if (partError) throw partError;
      if (!participations || participations.length === 0) return [];

      const conversationIds = participations.map((p) => p.conversation_id);

      // Get conversation details
      const { data: convs, error: convsError } = await supabase
        .from("conversations")
        .select("id, created_at, updated_at, last_message_at, type")
        .in("id", conversationIds)
        .order("last_message_at", { ascending: false });

      if (convsError) throw convsError;

      // Get all participants for these conversations
      const { data: allParticipants, error: allPartError } = await supabase
        .from("conversation_participants")
        .select("conversation_id, user_id, last_read_at")
        .in("conversation_id", conversationIds);

      if (allPartError) throw allPartError;

      // Get profiles for all participants
      const participantIds = allParticipants?.map((p) => p.user_id) || [];
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("id, first_name, last_name, avatar_url")
        .in("id", participantIds);

      if (profilesError) throw profilesError;

      // Get last message for each conversation
      const { data: lastMessages, error: messagesError } = await supabase
        .from("messages")
        .select("conversation_id, content, sender_id, created_at")
        .in("conversation_id", conversationIds)
        .order("created_at", { ascending: false });

      if (messagesError) throw messagesError;

      // Get unread counts
      const { data: unreadMessages, error: unreadError } = await supabase
        .from("messages")
        .select("conversation_id, sender_id")
        .in("conversation_id", conversationIds)
        .neq("sender_id", userId);

      if (unreadError) throw unreadError;

      // Build conversations with participants
      const conversationsWithDetails: Conversation[] = convs?.map((conv) => {
        const convParticipants = allParticipants?.filter(
          (p) => p.conversation_id === conv.id && p.user_id !== userId
        );

        const participants = convParticipants?.map((p) => {
          const profile = profiles?.find((pr) => pr.id === p.user_id);
          return {
            user_id: p.user_id,
            last_read_at: p.last_read_at,
            profile: {
              first_name: profile?.first_name || null,
              last_name: profile?.last_name || null,
              avatar_url: profile?.avatar_url || null,
            },
          };
        }) || [];

        const lastMessage = lastMessages?.find((m) => m.conversation_id === conv.id);
        
        const userParticipation = participations.find((p) => p.conversation_id === conv.id);
        const unreadCount = unreadMessages?.filter(
          (m) => m.conversation_id === conv.id &&
            new Date(lastMessage?.created_at || 0) > new Date(userParticipation?.last_read_at || 0)
        ).length || 0;

        return {
          ...conv,
          type: (conv.type as "booking" | "community") || "booking",
          participants,
          last_message: lastMessage,
          unread_count: unreadCount,
        };
      }) || [];

      return conversationsWithDetails;
    },
    enabled: !!userId,
  });

  // Subscribe to realtime updates
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel("conversations-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "conversations",
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["conversations", userId] });
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "messages",
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["conversations", userId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, queryClient]);

  const createConversation = useMutation({
    mutationFn: async ({ participantIds, type = "booking" }: { participantIds: string[], type?: "booking" | "community" }) => {
      if (!userId) throw new Error("User ID is required");
 
      // Create conversation with type
      const { data: conversation, error: convError } = await supabase
        .from("conversations")
        .insert({ type } as any)
        .select()
        .single();

      if (convError) throw convError;

      // Add all participants including current user
      const allParticipants = [userId, ...participantIds];
      const { error: partError } = await supabase
        .from("conversation_participants")
        .insert(
          allParticipants.map((id) => ({
            conversation_id: conversation.id,
            user_id: id,
          }))
        );

      if (partError) throw partError;

      return conversation;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations", userId] });
      toast({
        title: "Conversation créée",
        description: "Vous pouvez maintenant envoyer des messages.",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message,
      });
    },
  });

  const markAsRead = useMutation({
    mutationFn: async (conversationId: string) => {
      if (!userId) throw new Error("User ID is required");

      const { error } = await supabase
        .from("conversation_participants")
        .update({ last_read_at: new Date().toISOString() })
        .eq("conversation_id", conversationId)
        .eq("user_id", userId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["conversations", userId] });
    },
  });

  return {
    conversations,
    isLoading,
    createConversation: createConversation.mutate,
    getOrCreateConversation: async (participantId: string, type: "booking" | "community" = "booking") => {
      if (!userId) {
        toast({
          variant: "destructive",
          title: "Connexion requise",
          description: "Veuillez vous connecter pour envoyer un message.",
        });
        return null;
      }

      // 1. Check if a direct 1:1 conversation already exists
      // Get current user's conversations
      const { data: myParticipations, error: myError } = await supabase
        .from("conversation_participants")
        .select("conversation_id")
        .eq("user_id", userId);

      if (myError) throw myError;

      if (myParticipations && myParticipations.length > 0) {
        const myConvIds = myParticipations.map(p => p.conversation_id);
 
        // Find if target is in any of these AND it matches the type
        const { data: sharedConversations, error: sharedError } = await supabase
          .from("conversations")
          .select("id")
          .in("id", myConvIds)
          .eq("type" as any, type);

        if (sharedError) throw sharedError;

        if (sharedConversations && sharedConversations.length > 0) {
          const matchedConvIds = sharedConversations.map(c => c.id);
          
          const { data: targetParticipations, error: targetError } = await supabase
            .from("conversation_participants")
            .select("conversation_id")
            .in("conversation_id", matchedConvIds)
            .eq("user_id", participantId);

          if (targetError) throw targetError;

          if (targetParticipations && targetParticipations.length > 0) {
            return targetParticipations[0].conversation_id;
          }
        }
      }
 
      // 2. If not found, create new
      const conversation = await createConversation.mutateAsync({ participantIds: [participantId], type });
      return conversation.id;
    },
    isCreating: createConversation.isPending,
    markAsRead: markAsRead.mutate,
  };
};
