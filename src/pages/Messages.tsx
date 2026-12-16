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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Truck, Users, ArrowLeft, MessageSquare, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";

const Messages = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const [selectedConversationId, setSelectedConversationId] = useState<string | undefined>(
    searchParams.get("conversation") || undefined
  );
  const [activeTab, setActiveTab] = useState<"booking" | "community">("booking");
  const isMobile = useIsMobile();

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
 
  const filteredConversations = conversations?.filter(c => c.type === activeTab) || [];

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
      <div className="min-h-screen flex flex-col bg-[#FDFCFB] dark:bg-zinc-950 overflow-hidden relative">
        {/* Abstract Background Accents */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />
        
        <Navbar />
        
        <main className="flex-1 container mx-auto px-4 py-4 md:py-8 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))] relative z-10">
          {/* Premium Header */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8"
          >
            <div className="flex items-center gap-4">
              {showConversationOnMobile && (
                <Button
                  variant="secondary"
                  size="icon"
                  className="md:hidden rounded-full shadow-sm"
                  onClick={handleBackToList}
                >
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              )}
              <div>
                <h1 className="text-3xl md:text-4xl font-black tracking-tight flex items-center gap-3">
                  {showConversationOnMobile && isMobile 
                    ? conversationTitle 
                    : "Messagerie"}
                  <Sparkles className="h-6 w-6 text-primary/40" />
                </h1>
                <p className="text-muted-foreground text-sm font-medium mt-1">
                  {filteredConversations.length} conversation{filteredConversations.length > 1 ? 's' : ''} dans cette catégorie
                </p>
              </div>
            </div>

            <Tabs 
              value={activeTab} 
              onValueChange={(v) => {
                setActiveTab(v as any);
                setSelectedConversationId(undefined);
              }} 
              className="w-full md:w-auto"
            >
              <TabsList className="grid w-full grid-cols-2 h-12 p-1 bg-muted/40 backdrop-blur-md rounded-2xl border border-white/20 shadow-sm">
                <TabsTrigger value="booking" className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-xl transition-all gap-2 font-bold">
                  <Truck className="h-4 w-4" />
                  Locations
                </TabsTrigger>
                <TabsTrigger value="community" className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-xl transition-all gap-2 font-bold">
                  <Users className="h-4 w-4" />
                  La Tribu
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </motion.div>

          <div className="relative h-[calc(100vh-280px)] md:h-[calc(100vh-240px)] w-full pb-[env(safe-area-inset-bottom,0px)]">
            <motion.div 
              layout
              className="w-full h-full bg-white/40 dark:bg-zinc-900/40 backdrop-blur-3xl rounded-[2.5rem] border border-white/40 dark:border-white/5 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.08)] overflow-hidden flex flex-col md:flex-row"
            >
              {/* Sidebar - Conversation List */}
              <div className={`w-full md:w-80 lg:w-96 border-r border-white/20 dark:border-white/5 flex flex-col ${showConversationOnMobile ? 'hidden md:flex' : 'flex'}`}>
                <div className="p-6 border-b border-white/10">
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="Rechercher..." 
                      className="w-full h-11 pl-11 pr-4 bg-muted/30 border-none rounded-2xl text-sm font-medium focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                    <MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto px-3 py-4 custom-scrollbar">
                  <ConversationsList
                    conversations={filteredConversations}
                    isLoading={conversationsLoading}
                    selectedConversationId={selectedConversationId}
                    onSelectConversation={handleSelectConversation}
                  />
                </div>
              </div>

              {/* Main Chat Area */}
              <div className={`flex-1 flex flex-col relative ${!showConversationOnMobile ? 'hidden md:flex' : 'flex'}`}>
                <AnimatePresence mode="wait">
                  {selectedConversationId ? (
                    <motion.div 
                      key={selectedConversationId}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="flex-1 flex flex-col"
                    >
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
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex-1 flex items-center justify-center p-12 text-center"
                    >
                      <div className="max-w-xs">
                        <div className="w-24 h-24 bg-primary/10 rounded-[2.5rem] flex items-center justify-center mx-auto mb-6">
                          <MessageSquare className="w-10 h-10 text-primary/40" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Sélectionnez une discussion</h3>
                        <p className="text-muted-foreground text-sm leading-relaxed">
                          Choisissez un contact dans la liste pour commencer à échanger en toute sécurité.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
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
