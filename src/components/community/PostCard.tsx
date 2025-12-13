import { CommunityPost } from "@/hooks/useCommunityPosts";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Share2, MoreVertical, Flag, MapPin, Calendar } from "lucide-react";
import { getDifficultyLabel } from "@/lib/itinerary-utils";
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
  experience: { 
    label: "Expérience", 
    icon: "🌍",
    badgeClass: "bg-blue-500/10 text-blue-700 border-blue-300 dark:bg-blue-500/20 dark:text-blue-400 dark:border-blue-600",
    borderClass: "border-l-4 border-l-blue-500"
  },
  question: { 
    label: "Question", 
    icon: "❓",
    badgeClass: "bg-orange-500/10 text-orange-700 border-orange-300 dark:bg-orange-500/20 dark:text-orange-400 dark:border-orange-600",
    borderClass: "border-l-4 border-l-orange-500"
  },
  advice: { 
    label: "Astuce", 
    icon: "💡",
    badgeClass: "bg-green-500/10 text-green-700 border-green-300 dark:bg-green-500/20 dark:text-green-400 dark:border-green-600",
    borderClass: "border-l-4 border-l-green-500"
  },
  photo: { 
    label: "Photo", 
    icon: "📸",
    badgeClass: "bg-purple-500/10 text-purple-700 border-purple-300 dark:bg-purple-500/20 dark:text-purple-400 dark:border-purple-600",
    borderClass: "border-l-4 border-l-purple-500"
  },
};

export const PostCard = ({ post }: PostCardProps) => {
  // Hooks must be called at the top of the component
  const navigate = useNavigate();
  const toggleLike = useToggleLike();
  const deletePost = useDeletePost();
  const [isOwnPost, setIsOwnPost] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setIsOwnPost(data.user?.id === post.author_id);
      setIsAuthenticated(!!data.user);
    });
  }, [post.author_id]);

  // Check if author info is available (only for authenticated users)
  const hasAuthorInfo = post.author?.first_name && post.author?.last_name;
  const authorDisplayName = hasAuthorInfo 
    ? `${post.author.first_name} ${post.author.last_name}` 
    : "Un voyageur";
  const authorInitials = hasAuthorInfo 
    ? `${post.author.first_name?.[0]}${post.author.last_name?.[0]}` 
    : "?";

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }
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

  const handleAuthorClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isAuthenticated && hasAuthorInfo) {
      navigate(`/community/profile/${post.author_id}`);
    } else if (!isAuthenticated) {
      navigate('/auth');
    }
  };

  const typeConfig = POST_TYPE_CONFIG[post.post_type];

  return (
    <Card className={`cursor-pointer hover:shadow-hover transition-all ${typeConfig.borderClass}`} onClick={() => navigate(`/community/posts/${post.id}`)}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar 
              className={`h-12 w-12 ${isAuthenticated && hasAuthorInfo ? 'cursor-pointer' : ''}`} 
              onClick={handleAuthorClick}
            >
              <AvatarImage src={hasAuthorInfo ? post.author?.avatar_url : undefined} />
              <AvatarFallback className="bg-primary/10 text-primary">
                {authorInitials}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <p 
                  className={`font-semibold ${isAuthenticated && hasAuthorInfo ? 'cursor-pointer hover:underline' : ''}`}
                  onClick={handleAuthorClick}
                >
                  {authorDisplayName}
                </p>
                <Badge variant="outline" className={typeConfig.badgeClass}>
                  {typeConfig.icon} {typeConfig.label}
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

      <CardContent className="space-y-4">
        {post.title && (
          <h3 className="text-xl font-bold text-foreground">{post.title}</h3>
        )}
        <p className="whitespace-pre-wrap text-foreground/90 leading-relaxed">
          {post.content}
        </p>

        {post.photos_urls && post.photos_urls.length > 0 && (
          <div className={`grid gap-2 ${
            post.photos_urls.length === 1 ? 'grid-cols-1' : 
            post.photos_urls.length === 2 ? 'grid-cols-2' :
            'grid-cols-2'
          }`}>
            {post.photos_urls.slice(0, 4).map((url, index) => (
              <img
                key={index}
                src={url}
                alt={`${post.title || 'Expérience voyage'} - Photo ${index + 1} par ${authorDisplayName} - Communauté Nomadly`}
                className="rounded-lg object-cover w-full h-48 hover:opacity-90 transition-opacity"
                loading="lazy"
                decoding="async"
                width={600}
                height={400}
              />
            ))}
          </div>
        )}

        {post.itinerary && (
          <Card className="bg-gradient-to-br from-primary/5 to-accent/5 border-2 border-primary/20">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <Badge className="bg-primary text-primary-foreground">
                  🗺️ Itinéraire
                </Badge>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>{post.itinerary.duration_days} jours</span>
                  <span className="mx-2">•</span>
                  <span>{getDifficultyLabel(post.itinerary.difficulty)}</span>
                </div>
              </div>
              
              {post.itinerary.stops && post.itinerary.stops.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground">Étapes principales :</p>
                  <div className="flex flex-wrap gap-2">
                    {post.itinerary.stops.slice(0, 4).map((stop, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        <MapPin className="h-3 w-3 mr-1" />
                        {stop.place_name}
                      </Badge>
                    ))}
                    {post.itinerary.stops.length > 4 && (
                      <Badge variant="outline" className="text-xs">
                        +{post.itinerary.stops.length - 4} étapes
                      </Badge>
                    )}
                  </div>
                </div>
              )}
              
              <Button 
                variant="default" 
                size="sm" 
                className="w-full"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/itineraries/${post.itinerary!.id}`);
                }}
              >
                Voir l'itinéraire complet
              </Button>
            </CardContent>
          </Card>
        )}

        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag, index) => (
              <Badge 
                key={index} 
                variant="secondary"
                className="cursor-pointer hover:bg-secondary-hover transition-colors"
              >
                #{tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>

      <CardFooter className="flex gap-2 pt-4 border-t">
        <Button
          variant="ghost"
          size="sm"
          className={post.is_liked ? "text-red-500 hover:text-red-600" : "hover:text-red-500"}
          onClick={handleLike}
        >
          <Heart className={`h-5 w-5 mr-1.5 ${post.is_liked ? "fill-current" : ""}`} />
          <span className="font-medium">{post.likes_count || 0}</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="hover:text-primary"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/community/posts/${post.id}#comments`);
          }}
        >
          <MessageCircle className="h-5 w-5 mr-1.5" />
          <span className="font-medium">{post.comments_count || 0}</span>
        </Button>
        <Button variant="ghost" size="sm" onClick={handleShare} className="hover:text-primary ml-auto">
          <Share2 className="h-4 w-4 mr-1.5" />
          Partager
        </Button>
      </CardFooter>
    </Card>
  );
};
