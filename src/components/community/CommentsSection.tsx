import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageCircle, Send, Trash2, LogIn, Reply, ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { usePostComments, useCreateComment, useDeleteComment, Comment } from "@/hooks/usePostComments";
import { useAuth } from "@/hooks/useAuth";
import { MentionInput, renderMentions } from "./MentionInput";
import { motion, AnimatePresence } from "framer-motion";

interface CommentItemProps {
  comment: Comment;
  postId: string;
  userId?: string;
  onReply: (commentId: string, authorName: string) => void;
  depth?: number;
}

const CommentItem = ({ comment, postId, userId, onReply, depth = 0 }: CommentItemProps) => {
  const navigate = useNavigate();
  const deleteComment = useDeleteComment();
  const [showReplies, setShowReplies] = useState(true);
  const hasReplies = comment.replies && comment.replies.length > 0;
  const maxDepth = 3;

  const authorName = comment.author?.username || 'Nomade';
  const authorInitials = comment.author?.username 
    ? comment.author.username[0].toUpperCase() 
    : '?';


  return (
    <motion.div 
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className={depth > 0 ? "ml-6 sm:ml-12 border-l border-white/5 pl-6 mt-4" : "mt-6"}
    >
      <article className="group relative flex gap-4 p-5 rounded-3xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/5 transition-all duration-300">
        <div className="absolute -inset-0.5 bg-gradient-to-br from-emerald-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-[2rem] pointer-events-none" />
        
        <Avatar
          className="h-10 w-10 cursor-pointer flex-shrink-0 border border-white/10 ring-2 ring-transparent group-hover:ring-emerald-500/20 transition-all rounded-xl"
          onClick={() => navigate(`/community/profile/${comment.author?.username || comment.author_id}`)}

        >
          <AvatarImage src={comment.author?.avatar_url || undefined} className="object-cover" />
          <AvatarFallback className="bg-zinc-800 text-white text-xs font-black">
            {authorInitials}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0 relative z-10">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-3 flex-wrap">
              <span
                className="font-black text-sm text-white tracking-tight cursor-pointer hover:text-emerald-400 transition-colors uppercase tracking-widest"
                onClick={() => navigate(`/community/profile/${comment.author?.username || comment.author_id}`)}

              >
                {authorName}
              </span>
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
                {formatDistanceToNow(new Date(comment.created_at), {
                  addSuffix: true,
                  locale: fr,
                })}
              </span>
            </div>

            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              {userId && depth < maxDepth && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-xl bg-white/5 text-zinc-400 hover:text-emerald-400 hover:bg-emerald-500/10"
                  onClick={() => onReply(comment.id, authorName)}
                >
                  <Reply className="h-4 w-4" />
                </Button>
              )}
              {userId === comment.author_id && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-xl bg-white/5 text-zinc-400 hover:text-red-400 hover:bg-red-500/10"
                  onClick={() => deleteComment.mutate({ commentId: comment.id, postId })}
                  disabled={deleteComment.isPending}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>

          <div className="text-zinc-300 text-base leading-relaxed font-medium">
            {renderMentions(comment.content, navigate)}
          </div>

          {hasReplies && (
            <Button
              variant="ghost"
              size="sm"
              className="mt-4 h-8 rounded-xl bg-emerald-500/5 text-[10px] font-black uppercase tracking-widest text-emerald-400/60 hover:text-emerald-400 hover:bg-emerald-500/10 -ml-1 transition-all"
              onClick={() => setShowReplies(!showReplies)}
            >
              {showReplies ? (
                <>
                  <ChevronUp className="h-3 w-3 mr-2" />
                  Masquer les réponses ({comment.replies!.length})
                </>
              ) : (
                <>
                  <ChevronDown className="h-3 w-3 mr-2" />
                  Voir les réponses ({comment.replies!.length})
                </>
              )}
            </Button>
          )}
        </div>
      </article>

      {/* Nested replies */}
      <AnimatePresence>
        {hasReplies && showReplies && (
          <div className="space-y-4">
            {comment.replies!.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                postId={postId}
                userId={userId}
                onReply={onReply}
                depth={depth + 1}
              />
            ))}
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

interface CommentsSectionProps {
  postId: string;
}

export const CommentsSection = ({ postId }: CommentsSectionProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: comments, isLoading } = usePostComments(postId);
  const createComment = useCreateComment();
  const [newComment, setNewComment] = useState("");
  const [replyingTo, setReplyingTo] = useState<{ id: string; name: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    createComment.mutate(
      { 
        postId, 
        content: newComment.trim(),
        parentCommentId: replyingTo?.id
      },
      {
        onSuccess: () => {
          setNewComment("");
          setReplyingTo(null);
        },
      }
    );
  };

  const handleReply = (commentId: string, authorName: string) => {
    setReplyingTo({ id: commentId, name: authorName });
    // Focus on textarea
    const textarea = document.querySelector('textarea');
    textarea?.focus();
  };

  const cancelReply = () => {
    setReplyingTo(null);
  };

  // Count total comments including replies
  const countComments = (comments: Comment[]): number => {
    return comments.reduce((total, comment) => {
      return total + 1 + (comment.replies ? countComments(comment.replies) : 0);
    }, 0);
  };

  const totalComments = comments ? countComments(comments) : 0;

  return (
    <section id="comments" className="bg-zinc-900/40 backdrop-blur-3xl rounded-[2.5rem] border border-white/5 p-8 sm:p-12 space-y-12 shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-emerald-500/5 blur-[100px] rounded-full pointer-events-none" />
      
      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 text-emerald-400">
             <MessageCircle className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white tracking-tighter uppercase tracking-[0.1em]">
              Discussions de la Tribu
            </h2>
            <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest">
               {totalComments} commentaire{totalComments !== 1 ? "s" : ""} publié{totalComments !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
      </div>

      {/* Comment Form */}
      <div className="relative z-10">
        {user ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence>
              {replyingTo && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/20 rounded-2xl px-4 py-3 text-sm"
                >
                  <span className="text-emerald-400 font-bold uppercase tracking-widest text-[10px] flex items-center gap-2">
                    <Reply className="h-3 w-3" />
                    En réponse à <span className="text-white ml-1">{replyingTo.name}</span>
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 rounded-xl text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-white"
                    onClick={cancelReply}
                  >
                    Annuler
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="p-1 rounded-3xl bg-gradient-to-br from-white/10 to-transparent">
              <MentionInput
                placeholder={replyingTo ? `Répondre à ${replyingTo.name}...` : "Posez une question, donnez un avis ou partagez un conseil... (utilisez @ pour mentionner un membre)"}
                value={newComment}
                onChange={setNewComment}
                className="bg-zinc-950/80"
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                disabled={!newComment.trim() || createComment.isPending}
                className="h-14 px-8 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black text-sm uppercase tracking-widest shadow-[0_0_30px_-5px_rgba(16,185,129,0.4)] transition-all hover:scale-105"
              >
                {createComment.isPending ? (
                   <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-emerald-950 border-t-transparent rounded-full animate-spin" />
                      Publication...
                   </div>
                ) : (
                   <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4" />
                      {replyingTo ? "Répondre" : "Publier le commentaire"}
                   </div>
                )}
              </Button>
            </div>
          </form>
        ) : (
          <div className="bg-white/5 backdrop-blur-md rounded-3xl border border-white/5 p-10 text-center space-y-6">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto border border-white/10 mb-4">
               <LogIn className="h-6 w-6 text-zinc-500" />
            </div>
            <p className="text-zinc-400 font-medium text-lg leading-relaxed max-w-sm mx-auto">
              Seuls les membres de la Tribu peuvent participer à la discussion.
            </p>
            <Button 
                className="h-12 px-8 rounded-xl bg-white text-zinc-950 font-black text-xs uppercase tracking-widest hover:bg-zinc-200 transition-all"
                onClick={() => navigate("/auth")}
            >
              Rejoindre la Tribu
            </Button>
          </div>
        )}
      </div>

      {/* Comments List */}
      <div className="space-y-4 relative z-10 pt-8 border-t border-white/5">
        {isLoading ? (
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-4">
                <Skeleton className="h-12 w-12 rounded-2xl bg-white/5" />
                <div className="flex-1 space-y-3">
                  <Skeleton className="h-4 w-32 bg-white/5" />
                  <Skeleton className="h-20 w-full bg-white/5 rounded-2xl" />
                </div>
              </div>
            ))}
          </div>
        ) : comments && comments.length > 0 ? (
          <div className="space-y-2">
            {comments.map((comment) => (
              <CommentItem
                key={comment.id}
                comment={comment}
                postId={postId}
                userId={user?.id}
                onReply={handleReply}
              />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
             <div className="text-zinc-600 font-black uppercase tracking-[0.2em] text-xs mb-2">Aucune discussion</div>
             <p className="text-zinc-500 font-medium">
               Soyez le premier à lancer la discussion !
             </p>
          </div>
        )}
      </div>
    </section>
  );
};
