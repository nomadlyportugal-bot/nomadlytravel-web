import { useState, useRef, useEffect, useCallback } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSearchUsers } from "@/hooks/useSearchUsers";
import { cn } from "@/lib/utils";

interface MentionInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const MentionInput = ({ value, onChange, placeholder, className }: MentionInputProps) => {
  const [mentionQuery, setMentionQuery] = useState("");
  const [mentionStartIndex, setMentionStartIndex] = useState<number | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const { users, isLoading } = useSearchUsers(mentionQuery, showSuggestions);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    const cursorPosition = e.target.selectionStart;
    
    onChange(newValue);

    // Check if we're typing a mention
    const textBeforeCursor = newValue.slice(0, cursorPosition);
    const mentionMatch = textBeforeCursor.match(/@(\w*)$/);

    if (mentionMatch) {
      setMentionStartIndex(mentionMatch.index!);
      setMentionQuery(mentionMatch[1]);
      setShowSuggestions(true);
      setSelectedIndex(0);
    } else {
      setShowSuggestions(false);
      setMentionQuery("");
      setMentionStartIndex(null);
    }
  }, [onChange]);

  const insertMention = useCallback((username: string) => {
    if (mentionStartIndex === null) return;

    const beforeMention = value.slice(0, mentionStartIndex);
    const afterMention = value.slice(mentionStartIndex + mentionQuery.length + 1);
    const newValue = `${beforeMention}@${username} ${afterMention}`;
    
    onChange(newValue);
    setShowSuggestions(false);
    setMentionQuery("");
    setMentionStartIndex(null);

    // Focus and set cursor position
    setTimeout(() => {
      if (textareaRef.current) {
        const newCursorPosition = beforeMention.length + username.length + 2;
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(newCursorPosition, newCursorPosition);
      }
    }, 0);
  }, [value, mentionStartIndex, mentionQuery, onChange]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!showSuggestions || users.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % users.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + users.length) % users.length);
    } else if (e.key === 'Enter' && users[selectedIndex]) {
      e.preventDefault();
      const user = users[selectedIndex];
      const name = user.username || `${user.first_name}${user.last_name}`.replace(/\s/g, '');
      insertMention(name);
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  }, [showSuggestions, users, selectedIndex, insertMention]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        suggestionsRef.current && 
        !suggestionsRef.current.contains(e.target as Node) &&
        textareaRef.current &&
        !textareaRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative">
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={cn("min-h-[120px] resize-none bg-white/5 border-white/10 text-white placeholder:text-zinc-600 focus-visible:ring-emerald-500/50 focus-visible:border-emerald-500/50 rounded-2xl transition-all duration-300", className)}
      />

      {showSuggestions && (users.length > 0 || isLoading) && (
        <div
          ref={suggestionsRef}
          className="absolute z-50 w-full mt-2 bg-zinc-900/90 backdrop-blur-3xl border border-white/10 rounded-[1.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden p-1"
        >
          {isLoading ? (
            <div className="p-4 text-xs font-black uppercase tracking-widest text-zinc-500 text-center animate-pulse">
              Initialisation...
            </div>
          ) : (
            users.map((user, index) => {
              const displayName = user.username || 
                `${user.first_name || ''}${user.last_name || ''}`.replace(/\s/g, '') ||
                'nomade';
              const fullName = `${user.first_name || ''} ${user.last_name || ''}`.trim();

              return (
                <button
                  key={user.id}
                  type="button"
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 text-left transition-all duration-200 rounded-xl",
                    index === selectedIndex 
                      ? "bg-emerald-500/20 text-emerald-400" 
                      : "hover:bg-white/5 text-zinc-400"
                  )}
                  onClick={() => insertMention(displayName)}
                  onMouseEnter={() => setSelectedIndex(index)}
                >
                  <Avatar className="h-8 w-8 border border-white/10">
                    <AvatarImage src={user.avatar_url || undefined} />
                    <AvatarFallback className="text-[10px] font-bold bg-zinc-800 text-white">
                      {user.first_name?.[0]}{user.last_name?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-black tracking-tight">@{displayName}</div>
                    {fullName && (
                      <div className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider transition-colors">{fullName}</div>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

// Helper function to render mentions as clickable links
export const renderMentions = (content: string, navigate: (path: string) => void) => {
  const mentionRegex = /@(\w+)/g;
  const parts: (string | JSX.Element)[] = [];
  let lastIndex = 0;
  let match;

  while ((match = mentionRegex.exec(content)) !== null) {
    // Add text before the mention
    if (match.index > lastIndex) {
      parts.push(content.slice(lastIndex, match.index));
    }

    // Add the mention as a clickable link
    const username = match[1];
    parts.push(
      <button
        key={`mention-${match.index}`}
        type="button"
        className="text-primary hover:underline font-medium"
        onClick={(e) => {
          e.stopPropagation();
          // Navigate to user profile by username
          navigate(`/community/profile/search?username=${username}`);
        }}
      >
        @{username}
      </button>
    );

    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < content.length) {
    parts.push(content.slice(lastIndex));
  }

  return parts.length > 0 ? parts : content;
};
