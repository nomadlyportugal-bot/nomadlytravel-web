import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Hash } from "lucide-react";
import { motion } from "framer-motion";

interface MessageInputProps {
  onSend: (content: string) => void;
  isSending: boolean;
  disabled?: boolean;
}

export const MessageInput = ({ onSend, isSending, disabled }: MessageInputProps) => {
  const [content, setContent] = useState("");

  const handleSend = () => {
    if (!content.trim() || isSending || disabled) return;
    onSend(content.trim());
    setContent("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-4 md:p-6 bg-white/20 backdrop-blur-xl border-t border-white/10 dark:border-white/5 relative">
      <div className="flex gap-4 items-end max-w-5xl mx-auto">
        <div className="flex-1 relative group">
          <div className="absolute left-4 top-4 text-primary opacity-20 transition-opacity group-focus-within:opacity-100">
            <Hash className="h-4 w-4" />
          </div>
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Écrivez votre message..."
            className="min-h-[56px] max-h-[200px] pl-11 pr-4 py-4 bg-white/40 dark:bg-zinc-900/40 border-none rounded-[1.5rem] text-sm font-medium focus:ring-2 focus:ring-primary/20 transition-all resize-none shadow-sm"
            disabled={disabled || isSending}
          />
        </div>
        
        <motion.div
          whileTap={{ scale: 0.9 }}
          whileHover={{ scale: 1.05 }}
        >
          <Button
            onClick={handleSend}
            disabled={!content.trim() || isSending || disabled}
            size="icon"
            className="h-14 w-14 rounded-2xl bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 flex items-center justify-center group"
          >
            <Send className={`w-5 h-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${isSending ? 'animate-pulse' : ''}`} />
          </Button>
        </motion.div>
      </div>
      <div className="max-w-5xl mx-auto flex items-center justify-between mt-3 px-2">
        <p className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground/40">
          Entrée pour envoyer • Shift + Entrée pour nouvelle ligne
        </p>
        <p className="text-[10px] font-bold text-primary/40 italic">
          Messagerie cryptée
        </p>
      </div>
    </div>
  );
};
