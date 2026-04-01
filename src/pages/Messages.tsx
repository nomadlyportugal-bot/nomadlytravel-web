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
import { Plus, ArrowLeft } from "lucide-react";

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

  const handleBackToList = () => {
    setSelectedConversationId(undefined);
    navigate("/messages");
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

  // Mobile: Show either list or conversation
  const showConversationOnMobile = !!selectedConversationId;

  return (
    <>
      <SEOHead
        title="Messages | Nomadly"
        description="Messagerie interne pour communiquer avec les propriétaires et utilisateurs"
      />
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-4 md:py-8 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))] md:pt-[calc(7rem+env(safe-area-inset-top,0px))]">
          {/* Header */}
          <div className="flex items-center justify-between mb-4 md:mb-6">
            {/* Mobile: Back button when viewing conversation */}
            <div className="flex items-center gap-3">
              {showConversationOnMobile && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  onClick={handleBackToList}
                >
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              )}
              <h1 className="text-2xl md:text-3xl font-bold">
                {showConversationOnMobile && window.innerWidth < 768 
                  ? conversationTitle 
                  : "Messages"
                }
              </h1>
            </div>
            <Button 
              onClick={() => navigate("/messages/new")}
              size="sm"
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Nouvelle conversation</span>
              <span className="sm:hidden">Nouveau</span>
            </Button>
          </div>

          {/* Desktop Layout */}
          <div className="hidden md:grid md:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
            {/* Conversations List */}
            <div className="md:col-span-1 overflow-y-auto border rounded-lg">
              <ConversationsList
                conversations={conversations}
                isLoading={conversationsLoading}
                selectedConversationId={selectedConversationId}
                onSelectConversation={handleSelectConversation}
              />
            </div>

            {/* Conversation View */}
            <div className="md:col-span-2 flex flex-col border rounded-lg">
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
                <div className="flex-1 flex items-center justify-center bg-muted/10">
                  <div className="text-center">
                    <p className="text-muted-foreground">
                      Sélectionnez une conversation pour commencer
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Layout */}
          <div className="md:hidden h-[calc(100vh-160px)]">
            {!showConversationOnMobile ? (
              /* Mobile: Show conversations list */
              <div className="h-full overflow-y-auto border rounded-lg">
                <ConversationsList
                  conversations={conversations}
                  isLoading={conversationsLoading}
                  selectedConversationId={selectedConversationId}
                  onSelectConversation={handleSelectConversation}
                />
              </div>
            ) : (
              /* Mobile: Show selected conversation */
              <div className="h-full flex flex-col border rounded-lg">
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
              </div>
            )}
          </div>
        </main>
        <div className="hidden md:block">
          <Footer />
        </div>
      </div>
    </>
  );
};

export default Messages;
