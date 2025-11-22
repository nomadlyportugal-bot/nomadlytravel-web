import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { useAuth } from "@/hooks/useAuth";
import { useConversations } from "@/hooks/useConversations";
import { useMessages } from "@/hooks/useMessages";
import { ConversationsList } from "@/components/messages/ConversationsList";
import { ConversationView } from "@/components/messages/ConversationView";
import { MessageInput } from "@/components/messages/MessageInput";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

const Messages = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const [selectedConversationId, setSelectedConversationId] = useState<string | undefined>(
    searchParams.get("conversation") || undefined
  );

  const { conversations, isLoading: conversationsLoading, markAsRead } = useConversations(
    user?.id
  );
  const { messages, isLoading: messagesLoading, sendMessage, isSending } = useMessages(
    selectedConversationId
  );

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (selectedConversationId) {
      markAsRead(selectedConversationId);
    }
  }, [selectedConversationId, markAsRead]);

  const handleSelectConversation = (conversationId: string) => {
    setSelectedConversationId(conversationId);
    navigate(`/messages?conversation=${conversationId}`);
  };

  const handleSendMessage = (content: string) => {
    if (!user?.id) return;
    sendMessage({ content, senderId: user.id });
  };

  const selectedConversation = conversations?.find((c) => c.id === selectedConversationId);
  const conversationTitle = selectedConversation?.participants[0]?.profile
    ? `${selectedConversation.participants[0].profile.first_name || ""} ${
        selectedConversation.participants[0].profile.last_name || ""
      }`.trim() || "Conversation"
    : "Conversation";

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <>
      <SEOHead
        title="Messages | VanVoyage"
        description="Messagerie interne pour communiquer avec les propriétaires et utilisateurs"
      />
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8 pt-24">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold">Messages</h1>
            <Button onClick={() => navigate("/messages/new")}>
              <Plus className="w-4 h-4 mr-2" />
              Nouvelle conversation
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[calc(100vh-250px)]">
            {/* Conversations List */}
            <div className="md:col-span-1 overflow-y-auto">
              <ConversationsList
                conversations={conversations}
                isLoading={conversationsLoading}
                selectedConversationId={selectedConversationId}
                onSelectConversation={handleSelectConversation}
              />
            </div>

            {/* Conversation View */}
            <div className="md:col-span-2 flex flex-col">
              {selectedConversationId ? (
                <>
                  <ConversationView
                    messages={messages}
                    isLoading={messagesLoading}
                    currentUserId={user?.id || ""}
                    conversationTitle={conversationTitle}
                  />
                  <MessageInput
                    onSend={handleSendMessage}
                    isSending={isSending}
                    disabled={!selectedConversationId}
                  />
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center border rounded-lg bg-muted/10">
                  <div className="text-center">
                    <p className="text-muted-foreground">
                      Sélectionnez une conversation pour commencer
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default Messages;
