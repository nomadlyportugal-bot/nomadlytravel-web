import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageCircle, Send, Trash2, LogIn } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { usePostComments, useCreateComment, useDeleteComment, Comment } from "@/hooks/usePostComments";
import { useAuth } from "@/hooks/useAuth";

interface CommentsSectionProps {
  postId: string;
}

export const CommentsSection = ({ postId }: CommentsSectionProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: comments, isLoading } = usePostComments(postId);
  const createComment = useCreateComment();
  const deleteComment = useDeleteComment();
  const [newComment, setNewComment] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    createComment.mutate(
      { postId, content: newComment.trim() },
      {
        onSuccess: () => setNewComment(""),
      }
    );
  };

  const handleDelete = (comment: Comment) => {
    deleteComment.mutate({ commentId: comment.id, postId });
  };

  return (
    <section id="comments" className="bg-card rounded-xl border p-6 space-y-6">
      <div className="flex items-center gap-2">
        <MessageCircle className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold">
          {comments?.length || 0} Commentaire{(comments?.length || 0) !== 1 ? "s" : ""}
        </h2>
      </div>

      {/* Comment Form */}
      {user ? (
        <form onSubmit={handleSubmit} className="space-y-3">
          <Textarea
            placeholder="Ajouter un commentaire..."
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
              {createComment.isPending ? "Envoi..." : "Commenter"}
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
      <div className="space-y-4">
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
            <article
              key={comment.id}
              className="flex gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
            >
              <Avatar
                className="h-10 w-10 cursor-pointer"
                onClick={() => navigate(`/community/profile/${comment.author_id}`)}
              >
                <AvatarImage src={comment.author?.avatar_url || undefined} />
                <AvatarFallback className="bg-primary/10 text-primary text-sm">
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
                      {comment.author?.first_name} {comment.author?.last_name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(comment.created_at), {
                        addSuffix: true,
                        locale: fr,
                      })}
                    </span>
                  </div>

                  {user?.id === comment.author_id && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => handleDelete(comment)}
                      disabled={deleteComment.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <p className="mt-1 text-sm text-foreground/90 whitespace-pre-wrap break-words">
                  {comment.content}
                </p>
              </div>
            </article>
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
