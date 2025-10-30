import { CommunityPost } from "@/hooks/useCommunityPosts";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Share2, MoreVertical, Flag } from "lucide-react";
import { useToggleLike } from "@/hooks/usePostLikes";
import { useNavigate } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDeletePost } from "@/hooks/useCommunityPosts";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";

interface PostCardProps {
  post: CommunityPost;
}

const POST_TYPE_CONFIG = {
  experience: { label: "Expérience", color: "bg-primary" },
  question: { label: "Question", color: "bg-orange-500" },
  advice: { label: "Astuce", color: "bg-green-500" },
  photo: { label: "Photo", color: "bg-purple-500" },
};

export const PostCard = ({ post }: PostCardProps) => {
  const navigate = useNavigate();
  const toggleLike = useToggleLike();
  const deletePost = useDeletePost();
  const [isOwnPost, setIsOwnPost] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setIsOwnPost(data.user?.id === post.author_id);
    });
  }, [post.author_id]);

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleLike.mutate({ postId: post.id, isLiked: post.is_liked || false });
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}/community/posts/${post.id}`;
    if (navigator.share) {
      await navigator.share({ url, title: post.title || "Post Nomadly" });
    } else {
      navigator.clipboard.writeText(url);
    }
  };

  const typeConfig = POST_TYPE_CONFIG[post.post_type];

  return (
    <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate(`/community/posts/${post.id}`)}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="cursor-pointer" onClick={(e) => {
              e.stopPropagation();
              navigate(`/community/profile/${post.author_id}`);
            }}>
              <AvatarImage src={post.author?.avatar_url} />
              <AvatarFallback>
                {post.author?.first_name?.[0]}{post.author?.last_name?.[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2">
                <p className="font-semibold">
                  {post.author?.first_name} {post.author?.last_name}
                </p>
                <Badge variant="secondary" className={`${typeConfig.color} text-white`}>
                  {typeConfig.label}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {formatDistanceToNow(new Date(post.created_at), { addSuffix: true, locale: fr })}
              </p>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button variant="ghost" size="icon">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {isOwnPost && (
                <DropdownMenuItem onClick={(e) => {
                  e.stopPropagation();
                  deletePost.mutate(post.id);
                }}>
                  Supprimer
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                <Flag className="h-4 w-4 mr-2" />
                Signaler
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {post.title && <h3 className="text-xl font-bold">{post.title}</h3>}
        <p className="whitespace-pre-wrap">{post.content}</p>

        {post.photos_urls && post.photos_urls.length > 0 && (
          <div className="grid grid-cols-2 gap-2">
            {post.photos_urls.slice(0, 4).map((url, index) => (
              <img
                key={index}
                src={url}
                alt={`Photo ${index + 1}`}
                className="rounded-lg object-cover w-full h-48"
              />
            ))}
          </div>
        )}

        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag, index) => (
              <Badge key={index} variant="outline">#{tag}</Badge>
            ))}
          </div>
        )}
      </CardContent>

      <CardFooter className="flex gap-4">
        <Button
          variant="ghost"
          size="sm"
          className={post.is_liked ? "text-red-500" : ""}
          onClick={handleLike}
        >
          <Heart className={`h-4 w-4 mr-2 ${post.is_liked ? "fill-current" : ""}`} />
          {post.likes_count || 0}
        </Button>
        <Button variant="ghost" size="sm">
          <MessageCircle className="h-4 w-4 mr-2" />
          {post.comments_count || 0}
        </Button>
        <Button variant="ghost" size="sm" onClick={handleShare}>
          <Share2 className="h-4 w-4 mr-2" />
          Partager
        </Button>
      </CardFooter>
    </Card>
  );
};
