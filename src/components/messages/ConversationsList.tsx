import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Conversation } from "@/hooks/useConversations";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { MessageSquare, Clock } from "lucide-react";
import { motion } from "framer-motion";

interface ConversationsListProps {
  conversations: Conversation[] | undefined;
  isLoading: boolean;
  selectedConversationId?: string;
  onSelectConversation: (conversationId: string) => void;
}

export const ConversationsList = ({
  conversations,
  isLoading,
  selectedConversationId,
  onSelectConversation,
}: ConversationsListProps) => {
  if (isLoading) {
    return (
      <div className="space-y-4 px-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-4 p-3">
            <Skeleton className="w-14 h-14 rounded-2xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-full opacity-50" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!conversations || conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center bg-muted/20 rounded-3xl border border-dashed border-muted/50 mx-2">
        <div className="w-16 h-16 bg-muted/40 rounded-2xl flex items-center justify-center mb-4">
          <MessageSquare className="w-8 h-8 text-muted-foreground/40" />
        </div>
        <h3 className="font-bold text-lg mb-1">Aucun contact</h3>
        <p className="text-muted-foreground text-xs max-w-[180px]">
          Allez dans la Tribu ou sur une annonce pour commencer.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-1 relative">
      {conversations.map((conversation, idx) => {
        const otherParticipant = conversation.participants[0];
        const participantName = otherParticipant?.profile
          ? `${otherParticipant.profile.first_name || ""} ${
              otherParticipant.profile.last_name || ""
            }`.trim() || "Voyageur"
          : "Voyageur";

        const isSelected = conversation.id === selectedConversationId;
        const lastMessage = conversation.last_message?.content || "Aucun message";

        return (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
            key={conversation.id}
            className={`group relative flex items-center gap-4 p-4 cursor-pointer rounded-[2rem] transition-all duration-300 ${
              isSelected 
                ? "bg-white dark:bg-zinc-800 shadow-xl shadow-black/5 z-10 scale-[1.02]" 
                : "hover:bg-white/40 dark:hover:bg-white/5"
            }`}
            onClick={() => onSelectConversation(conversation.id)}
          >
            <div className="relative">
              <Avatar className="w-14 h-14 rounded-2xl shadow-sm border-2 border-background">
                <AvatarImage src={otherParticipant?.profile?.avatar_url || ""} className="object-cover" />
                <AvatarFallback className="bg-primary/5 text-primary text-lg font-black">
                  {participantName[0]}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-4 border-background rounded-full shadow-sm" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-0.5">
                <h4 className={`font-bold text-[15px] truncate transition-colors ${isSelected ? "text-primary" : "text-foreground"}`}>
                  {participantName}
                </h4>
                {conversation.unread_count && conversation.unread_count > 0 && (
                  <Badge variant="default" className="bg-primary hover:bg-primary shadow-lg shadow-primary/20 h-5 w-5 p-0 flex items-center justify-center rounded-full text-[10px]">
                    {conversation.unread_count}
                  </Badge>
                )}
              </div>
              
              <p className={`text-xs truncate ${isSelected ? "text-muted-foreground" : "text-muted-foreground/70"}`}>
                {lastMessage}
              </p>
              
              <div className="flex items-center gap-1.5 mt-2 opacity-50">
                <Clock className="h-3 w-3" />
                <p className="text-[10px] font-medium leading-none">
                  {conversation.last_message_at &&
                    formatDistanceToNow(new Date(conversation.last_message_at), {
                      addSuffix: true,
                      locale: fr,
                    })}
                </p>
              </div>
            </div>

            {isSelected && (
              <motion.div 
                layoutId="active-indicator"
                className="absolute left-1 w-1.5 h-8 bg-primary rounded-full"
              />
            )}
          </motion.div>
        );
      })}
    </div>
  );
};
