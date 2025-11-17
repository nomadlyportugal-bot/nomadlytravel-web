import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Conversation } from "@/hooks/useConversations";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { MessageSquare } from "lucide-react";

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
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Skeleton className="w-12 h-12 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!conversations || conversations.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <MessageSquare className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="font-semibold text-lg mb-2">Aucune conversation</h3>
          <p className="text-muted-foreground text-sm">
            Démarrez une conversation avec un propriétaire ou un utilisateur
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-2">
      {conversations.map((conversation) => {
        const otherParticipant = conversation.participants[0];
        const participantName = otherParticipant?.profile
          ? `${otherParticipant.profile.first_name || ""} ${
              otherParticipant.profile.last_name || ""
            }`.trim() || "Utilisateur"
          : "Utilisateur";

        const isSelected = conversation.id === selectedConversationId;

        return (
          <Card
            key={conversation.id}
            className={`cursor-pointer transition-all hover:shadow-md ${
              isSelected ? "border-primary shadow-md" : ""
            }`}
            onClick={() => onSelectConversation(conversation.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Avatar className="w-12 h-12">
                  <AvatarImage src={otherParticipant?.profile?.avatar_url || ""} />
                  <AvatarFallback>
                    {participantName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-semibold text-sm truncate">{participantName}</h4>
                    {conversation.unread_count && conversation.unread_count > 0 && (
                      <Badge variant="default" className="ml-2">
                        {conversation.unread_count}
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {conversation.last_message?.content || "Aucun message"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {conversation.last_message_at &&
                      formatDistanceToNow(new Date(conversation.last_message_at), {
                        addSuffix: true,
                        locale: fr,
                      })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
