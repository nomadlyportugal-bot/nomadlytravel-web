import { useAdminCommunityPosts } from "@/hooks/useAdminCommunityPosts";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Heart, MessageSquare } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface UserPostsListProps {
  userId: string;
}

export const UserPostsList = ({ userId }: UserPostsListProps) => {
  const { data: posts, isLoading } = useAdminCommunityPosts({ userId });

  if (isLoading) {
    return <div className="text-muted-foreground">Chargement...</div>;
  }

  if (!posts || posts.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Aucun post trouvé pour cet utilisateur
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <Card key={post.id} className="p-4">
          <div className="flex items-start gap-3">
            <Avatar className="w-10 h-10">
              <AvatarImage src={post.author.avatar_url || ""} />
              <AvatarFallback>
                {post.author.first_name?.[0]}
                {post.author.last_name?.[0]}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="font-semibold">
                  {post.author.first_name} {post.author.last_name}
                </span>
                {post.created_at && (
                  <span className="text-sm text-muted-foreground">
                    · {format(new Date(post.created_at), "d MMM yyyy", { locale: fr })}
                  </span>
                )}
                <Badge variant={post.post_type === "question" ? "outline" : "secondary"}>
                  {post.post_type}
                </Badge>
                {post.is_flagged && <Badge variant="destructive">Signalé</Badge>}
              </div>

              {post.title && (
                <h3 className="font-semibold mb-1">{post.title}</h3>
              )}
              
              <p className="text-sm text-muted-foreground mb-2">
                {post.content.length > 200
                  ? `${post.content.substring(0, 200)}...`
                  : post.content}
              </p>

              {post.tags && post.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-2">
                  {post.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Heart className="w-4 h-4" />
                  {post.likesCount}
                </span>
                <span className="flex items-center gap-1">
                  <MessageSquare className="w-4 h-4" />
                  {post.commentsCount}
                </span>
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};
