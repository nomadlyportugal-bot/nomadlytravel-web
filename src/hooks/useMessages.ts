import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  is_read: boolean;
  attachments: string[] | null;
  sender?: {
    first_name: string | null;
    last_name: string | null;
    avatar_url: string | null;
  };
}

export const useMessages = (conversationId: string | undefined) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: messages, isLoading } = useQuery({
    queryKey: ["messages", conversationId],
    queryFn: async () => {
      if (!conversationId) throw new Error("Conversation ID is required");

      const { data: msgs, error: msgsError } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });

      if (msgsError) throw msgsError;

      // Get sender profiles (use secure public view)
      const senderIds = [...new Set(msgs?.map((m) => m.sender_id))];
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles_public")
        .select("id, first_name, last_name, avatar_url")
        .in("id", senderIds);

      if (profilesError) throw profilesError;

      const messagesWithSenders: Message[] = msgs?.map((msg) => {
        const sender = profiles?.find((p) => p.id === msg.sender_id);
        return {
          ...msg,
          sender: sender
            ? {
                first_name: sender.first_name,
                last_name: sender.last_name,
                avatar_url: sender.avatar_url,
              }
            : undefined,
        };
      }) || [];

      return messagesWithSenders;
    },
    enabled: !!conversationId,
  });

  // Subscribe to realtime updates
  useEffect(() => {
    if (!conversationId) return;

    const channel = supabase
      .channel(`messages-${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["messages", conversationId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId, queryClient]);

  const sendMessage = useMutation({
    mutationFn: async ({ content, senderId }: { content: string; senderId: string }) => {
      if (!conversationId) throw new Error("Conversation ID is required");

      const { data, error } = await supabase
        .from("messages")
        .insert({
          conversation_id: conversationId,
          sender_id: senderId,
          content,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages", conversationId] });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible d'envoyer le message: " + error.message,
      });
    },
  });

  return {
    messages,
    isLoading,
    sendMessage: sendMessage.mutate,
    isSending: sendMessage.isPending,
  };
};
