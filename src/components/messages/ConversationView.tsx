import { useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Message } from "@/hooks/useMessages";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { MessageCircle, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ConversationViewProps {
  messages: Message[] | undefined;
  isLoading: boolean;
  currentUserId: string;
  conversationTitle?: string;
}

export const ConversationView = ({
  messages,
  isLoading,
  currentUserId,
  conversationTitle,
}: ConversationViewProps) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col p-6 space-y-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={`flex items-start gap-3 ${i % 2 === 0 ? "flex-row-reverse" : ""}`}>
            <Skeleton className="w-8 h-8 rounded-full" />
            <Skeleton className={`h-12 w-[60%] rounded-2xl ${i % 2 === 0 ? "bg-primary/5" : ""}`} />
          </div>
        ))}
      </div>
    );
  }

  if (!messages || messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-6">
        <div className="w-20 h-20 bg-muted/20 rounded-[2.5rem] flex items-center justify-center animate-pulse">
          <MessageCircle className="w-10 h-10 text-muted-foreground/30" />
        </div>
        <div className="text-center group">
          <h3 className="text-lg font-bold mb-1 flex items-center justify-center gap-2">
            Commencez l'aventure <Sparkles className="h-4 w-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
          </h3>
          <p className="text-muted-foreground text-sm">Prêt à échanger avec {conversationTitle} ?</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Premium Sub-Header */}
      <div className="px-8 py-4 border-b border-white/10 dark:border-white/5 flex items-center justify-between bg-white/20 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_12px_rgba(34,197,94,0.4)]" />
          <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">En ligne</span>
        </div>
        <div className="text-xs font-semibold text-muted-foreground/60 italic">
          Conversation sécurisée par Nomadly
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 custom-scrollbar bg-gradient-to-b from-transparent to-black/[0.01]">
        <AnimatePresence initial={false}>
          {messages.map((message, idx) => {
            const isOwn = message.sender_id === currentUserId;
            const senderName = message.sender
              ? `${message.sender.first_name || ""} ${message.sender.last_name || ""}`.trim() ||
                "Utilisateur"
              : "Utilisateur";

            // Group dates logic
            const showDate = idx === 0 || 
              new Date(message.created_at).getTime() - new Date(messages[idx-1].created_at).getTime() > 1000 * 60 * 30;

            return (
              <motion.div
                layout
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                key={message.id}
                className="flex flex-col"
              >
                {showDate && (
                  <div className="flex items-center justify-center my-6">
                    <div className="h-px w-12 bg-gradient-to-r from-transparent to-muted/30" />
                    <span className="px-4 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/40">
                      {format(new Date(message.created_at), "eeee d MMMM", { locale: fr })}
                    </span>
                    <div className="h-px w-12 bg-gradient-to-l from-transparent to-muted/30" />
                  </div>
                )}
                
                <div className={`flex items-end gap-3 ${isOwn ? "flex-row-reverse" : ""}`}>
                  {!isOwn && (
                    <Avatar className="w-8 h-8 rounded-xl shadow-sm border-2 border-background mb-1">
                      <AvatarImage src={message.sender?.avatar_url || ""} />
                      <AvatarFallback className="text-[10px] font-bold bg-muted">
                        {senderName[0]}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  
                  <div className={`flex flex-col max-w-[80%] md:max-w-[70%] ${isOwn ? "items-end" : "items-start"}`}>
                    <div
                      className={`relative px-5 py-3.5 shadow-sm transition-all hover:shadow-md ${
                        isOwn
                          ? "bg-gradient-to-br from-primary to-emerald-600 text-white rounded-[1.5rem] rounded-br-[0.5rem] shadow-primary/20"
                          : "bg-white dark:bg-zinc-800 text-foreground rounded-[1.5rem] rounded-bl-[0.5rem] border border-white/20 dark:border-white/5"
                      }`}
                    >
                      <p className="text-[14px] leading-relaxed break-words font-medium">
                        {message.content}
                      </p>
                    </div>
                    
                    <div className={`flex items-center gap-2 mt-1.5 px-1 ${isOwn ? "flex-row-reverse" : ""}`}>
                      <span className="text-[10px] font-bold text-muted-foreground/40">
                        {format(new Date(message.created_at), "HH:mm", { locale: fr })}
                      </span>
                      {isOwn && (
                        <div className="w-1 h-1 bg-primary rounded-full opacity-40" />
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div ref={messagesEndRef} className="h-4" />
      </div>
    </div>
  );
};
