import { CommunityPost } from "@/hooks/useCommunityPosts";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Share2, MoreVertical, Flag, MapPin, Calendar, ExternalLink } from "lucide-react";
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
import { useConversations } from "@/hooks/useConversations";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface PostCardProps {
  post: CommunityPost;
}

const POST_TYPE_CONFIG = {
  experience: { 
    label: "Expérience", 
    icon: "🌍",
    badgeClass: "bg-blue-500/10 text-blue-700 border-blue-100",
    glow: "shadow-blue-500/5"
  },
  question: { 
    label: "Question", 
    icon: "❓",
    badgeClass: "bg-amber-500/10 text-amber-700 border-amber-100",
    glow: "shadow-amber-500/5"
  },
  advice: { 
    label: "Astuce", 
    icon: "💡",
    badgeClass: "bg-emerald-500/10 text-emerald-700 border-emerald-100",
    glow: "shadow-emerald-500/5"
  },
  photo: { 
    label: "Photo", 
    icon: "📸",
    badgeClass: "bg-purple-500/10 text-purple-700 border-purple-100",
    glow: "shadow-purple-500/5"
  },
};

export const PostCard = ({ post }: PostCardProps) => {
  const navigate = useNavigate();
  const toggleLike = useToggleLike();
  const deletePost = useDeletePost();
  const { toast } = useToast();
  const { user } = useAuth();
  const { getOrCreateConversation } = useConversations(user?.id);
  const [isContacting, setIsContacting] = useState(false);
  const [isOwnPost, setIsOwnPost] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setIsOwnPost(data.user?.id === post.author_id);
      setIsAuthenticated(!!data.user);
    });
  }, [post.author_id]);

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
      toast({ title: "Lien copié !", description: "Le lien du post est dans votre presse-papier." });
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
  
  const handleMessageAuthor = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) return navigate('/auth');
    if (isOwnPost) return;

    setIsContacting(true);
    try {
      const convId = await getOrCreateConversation(post.author_id);
      if (convId) navigate(`/messages?conversation=${convId}`);
    } finally {
      setIsContacting(false);
    }
  };

  const typeConfig = POST_TYPE_CONFIG[post.post_type] || POST_TYPE_CONFIG.experience;
  const mainPhoto = post.photos_urls?.[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative mb-12"
    >
      {/* Background Shadow Effect */}
      <div className={`absolute -inset-2 bg-gradient-to-b from-transparent to-black/5 rounded-[3rem] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

      <div className="relative bg-white dark:bg-zinc-900/50 backdrop-blur-sm rounded-[2.5rem] overflow-hidden border border-zinc-100 dark:border-zinc-800 shadow-sm transition-all duration-500 group-hover:shadow-2xl group-hover:shadow-primary/5">
        
        {/* Header - Minimalist Instagram Style */}
        <div className="px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={handleAuthorClick}>
            <div className="relative p-0.5 rounded-2xl bg-gradient-to-tr from-primary to-amber-400">
                <Avatar className="h-10 w-10 border-2 border-white dark:border-zinc-900 rounded-[0.9rem]">
                <AvatarImage src={post.author?.avatar_url || undefined} className="object-cover" />
                <AvatarFallback className="bg-zinc-50 dark:bg-zinc-800 text-primary font-bold text-sm uppercase">
                    {authorInitials}
                </AvatarFallback>
                </Avatar>
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight hover:text-primary transition-colors">
                {authorDisplayName}
              </p>
              <p className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider">
                {formatDistanceToNow(new Date(post.created_at), { addSuffix: true, locale: fr })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="secondary" className={`${typeConfig.badgeClass} rounded-full px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider border-none`}>
              {typeConfig.icon} {typeConfig.label}
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-2xl p-2 border-zinc-100 shadow-xl">
                <DropdownMenuItem onClick={handleShare} className="rounded-xl flex items-center gap-2 py-2.5">
                  <Share2 className="h-4 w-4" /> Partager
                </DropdownMenuItem>
                <DropdownMenuItem className="rounded-xl flex items-center gap-2 py-2.5">
                  <Flag className="h-4 w-4" /> Signaler
                </DropdownMenuItem>
                {isOwnPost && (
                  <DropdownMenuItem 
                    onClick={() => deletePost.mutate(post.id)}
                    className="rounded-xl flex items-center gap-2 py-2.5 text-destructive focus:text-destructive"
                  >
                    Supprimer
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Content & Media Section */}
        <div 
          className="px-4 pb-4 cursor-pointer" 
          onClick={() => navigate(`/community/posts/${post.id}`)}
        >
          {/* Main Photo - Full Width Hybrid View */}
          {mainPhoto && (
            <div className="relative aspect-[16/10] overflow-hidden rounded-[2rem] shadow-inner bg-zinc-50 dark:bg-zinc-800">
              <motion.img 
                src={mainPhoto} 
                alt={post.title || ""} 
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.8 }}
                className="w-full h-full object-cover"
              />
              
              {/* Interaction Bar Overlay - Glassmorphism Snapchat Style */}
              <div className="absolute bottom-4 left-4 right-4 h-14 bg-white/30 dark:bg-black/20 backdrop-blur-xl border border-white/20 rounded-[1.5rem] flex items-center justify-between px-4 shadow-lg active:scale-95 transition-transform">
                <div className="flex items-center gap-4">
                  <button 
                    onClick={handleLike}
                    className="flex items-center gap-1.5 group/btn"
                  >
                    <Heart className={`h-5 w-5 transition-all ${post.is_liked ? 'fill-red-500 text-red-500 scale-125' : 'text-white group-hover/btn:scale-110'}`} />
                    <span className="text-xs font-bold text-white">{post.likes_count || 0}</span>
                  </button>
                  <div className="flex items-center gap-1.5">
                    <MessageCircle className="h-5 w-5 text-white" />
                    <span className="text-xs font-bold text-white">{post.comments_count || 0}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {!isOwnPost && (
                    <Button 
                      variant="ghost" 
                      onClick={handleMessageAuthor}
                      disabled={isContacting}
                      className="h-8 w-8 rounded-full bg-white/20 hover:bg-white/40 border-none text-white p-0"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </Button>
                  )}
                  <Button 
                    variant="ghost" 
                    onClick={handleShare}
                    className="h-8 w-8 rounded-full bg-white/20 hover:bg-white/40 border-none text-white p-0"
                  >
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Extra Photos Count Overlay */}
              {post.photos_urls && post.photos_urls.length > 1 && (
                <div className="absolute top-4 right-4 px-3 py-1 bg-black/40 backdrop-blur-md rounded-full text-[10px] font-bold text-white border border-white/10 uppercase tracking-tighter">
                  + {post.photos_urls.length - 1} photos
                </div>
              )}
            </div>
          )}

          {/* Text Content */}
          <div className={`${mainPhoto ? 'pt-6 px-4' : 'px-4 py-4'}`}>
            {post.title && (
              <h2 className="text-xl font-black text-zinc-900 dark:text-zinc-50 leading-tight mb-2 group-hover:text-primary transition-colors">
                {post.title}
              </h2>
            )}
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed font-medium line-clamp-3">
              {post.content}
            </p>

            {/* Tags - Organic Style */}
            {post.tags && post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4 opacity-70">
                {post.tags.map((tag) => (
                  <span key={tag} className="text-xs font-bold text-primary hover:underline">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer - Minimal Info */}
        <div className="px-8 pb-6 pt-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-zinc-300 dark:text-zinc-600">
           <div className="flex items-center gap-1.5">
             <MapPin className="h-3 w-3" />
             Expédition Nomade
           </div>
           <div className="flex items-center gap-1.5 cursor-pointer hover:text-primary" onClick={() => navigate(`/community/posts/${post.id}`)}>
             L'aventure continue <ExternalLink className="h-3 w-3" />
           </div>
        </div>
      </div>
    </motion.div>
  );
};
