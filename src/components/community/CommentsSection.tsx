import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageCircle, Send, Trash2, LogIn, Reply, ChevronDown, ChevronUp } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { usePostComments, useCreateComment, useDeleteComment, Comment } from "@/hooks/usePostComments";
import { useAuth } from "@/hooks/useAuth";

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

  const authorName = `${comment.author?.first_name || ''} ${comment.author?.last_name || ''}`.trim() || 'Utilisateur';

  return (
    <div className={depth > 0 ? "ml-6 sm:ml-10 border-l-2 border-muted pl-4" : ""}>
      <article className="flex gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
        <Avatar
          className="h-8 w-8 sm:h-10 sm:w-10 cursor-pointer flex-shrink-0"
          onClick={() => navigate(`/community/profile/${comment.author_id}`)}
        >
          <AvatarImage src={comment.author?.avatar_url || undefined} />
          <AvatarFallback className="bg-primary/10 text-primary text-xs sm:text-sm">
            {comment.author?.first_name?.[0]}
            {comment.author?.last_name?.[0]}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="font-medium text-sm cursor-pointer hover:text-primary transition-colors"
                onClick={() => navigate(`/community/profile/${comment.author_id}`)}
              >
                {authorName}
              </span>
              <span className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(comment.created_at), {
                  addSuffix: true,
                  locale: fr,
                })}
              </span>
            </div>

            <div className="flex items-center gap-1">
              {userId && depth < maxDepth && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-muted-foreground hover:text-primary"
                  onClick={() => onReply(comment.id, authorName)}
                >
                  <Reply className="h-4 w-4" />
                </Button>
              )}
              {userId === comment.author_id && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-muted-foreground hover:text-destructive"
                  onClick={() => deleteComment.mutate({ commentId: comment.id, postId })}
                  disabled={deleteComment.isPending}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>

          <p className="mt-1 text-sm text-foreground/90 whitespace-pre-wrap break-words">
            {comment.content}
          </p>

          {hasReplies && (
            <Button
              variant="ghost"
              size="sm"
              className="mt-2 h-7 text-xs text-muted-foreground hover:text-primary -ml-2"
              onClick={() => setShowReplies(!showReplies)}
            >
              {showReplies ? (
                <>
                  <ChevronUp className="h-3 w-3 mr-1" />
                  Masquer {comment.replies!.length} réponse{comment.replies!.length > 1 ? 's' : ''}
                </>
              ) : (
                <>
                  <ChevronDown className="h-3 w-3 mr-1" />
                  Voir {comment.replies!.length} réponse{comment.replies!.length > 1 ? 's' : ''}
                </>
              )}
            </Button>
          )}
        </div>
      </article>

      {/* Nested replies */}
      {hasReplies && showReplies && (
        <div className="mt-2 space-y-2">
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
    </div>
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
    <section id="comments" className="bg-card rounded-xl border p-4 sm:p-6 space-y-6">
      <div className="flex items-center gap-2">
        <MessageCircle className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold">
          {totalComments} Commentaire{totalComments !== 1 ? "s" : ""}
        </h2>
      </div>

      {/* Comment Form */}
      {user ? (
        <form onSubmit={handleSubmit} className="space-y-3">
          {replyingTo && (
            <div className="flex items-center justify-between bg-muted/50 rounded-lg px-3 py-2 text-sm">
              <span className="text-muted-foreground">
                <Reply className="h-4 w-4 inline mr-2" />
                Répondre à <span className="font-medium text-foreground">{replyingTo.name}</span>
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                onClick={cancelReply}
              >
                Annuler
              </Button>
            </div>
          )}
          <Textarea
            placeholder={replyingTo ? `Répondre à ${replyingTo.name}...` : "Ajouter un commentaire..."}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="min-h-[80px] resize-none"
          />
          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={!newComment.trim() || createComment.isPending}
              size="sm"
            >
              <Send className="h-4 w-4 mr-2" />
              {createComment.isPending ? "Envoi..." : replyingTo ? "Répondre" : "Commenter"}
            </Button>
          </div>
        </form>
      ) : (
        <div className="bg-muted/50 rounded-lg p-4 text-center space-y-3">
          <p className="text-muted-foreground">
            Connectez-vous pour laisser un commentaire
          </p>
          <Button variant="outline" size="sm" onClick={() => navigate("/auth")}>
            <LogIn className="h-4 w-4 mr-2" />
            Se connecter
          </Button>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-3">
        {isLoading ? (
          <>
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-16 w-full" />
                </div>
              </div>
            ))}
          </>
        ) : comments && comments.length > 0 ? (
          comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              postId={postId}
              userId={user?.id}
              onReply={handleReply}
            />
          ))
        ) : (
          <p className="text-center text-muted-foreground py-8">
            Aucun commentaire pour le moment. Soyez le premier à commenter !
          </p>
        )}
      </div>
    </section>
  );
};
