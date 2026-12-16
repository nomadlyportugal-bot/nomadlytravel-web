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
import { AutoLinker } from "./seo/AutoLinker";
import { TribuItineraryConversionCTA } from "./seo/TribuItineraryConversionCTA";

interface PostCardProps {
  post: CommunityPost;
  isDetail?: boolean;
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

export const PostCard = ({ post, isDetail = false }: PostCardProps) => {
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

  const authorDisplayName = post.author?.username || "Un voyageur";
  const authorInitials = post.author?.username 
    ? post.author.username[0].toUpperCase() 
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
    const url = `${window.location.origin}/community/posts/${post.slug || post.id}`;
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
      navigate(`/community/profile/${post.author?.username || post.author_id}`);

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
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`
        relative group overflow-hidden rounded-3xl sm:rounded-[2.5rem] transition-all duration-500 mb-10
        ${isDetail ? 'bg-transparent border-none p-0' : 'bg-zinc-900/40 backdrop-blur-3xl border border-white/5 hover:border-emerald-500/30 hover:bg-zinc-900/60 shadow-2xl'}
      `}
    >
      {/* Dynamic Background Glow on Hover */}
      {!isDetail && (
        <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/0 via-emerald-500/10 to-emerald-500/0 opacity-0 group-hover:opacity-100 blur-2xl transition-opacity duration-700 pointer-events-none" />
      )}

      {/* Header Section */}
      <div className={`p-5 flex items-center justify-between relative z-10 ${isDetail ? 'mb-4' : 'border-b border-white/5 bg-white/[0.02]'}`}>
        <div 
          className="flex items-center gap-3 cursor-pointer" 
          onClick={handleAuthorClick}
        >
          <div className="relative">
             <Avatar className="h-10 w-10 border border-white/10 ring-2 ring-emerald-500/20 rounded-2xl overflow-hidden">
               <AvatarImage src={post.author?.avatar_url || undefined} className="object-cover" />
               <AvatarFallback className="bg-zinc-800 text-white font-bold">{authorInitials}</AvatarFallback>
             </Avatar>
             <div className="absolute -bottom-1 -right-1 bg-emerald-500 w-3 h-3 rounded-full border-2 border-zinc-900"></div>
          </div>
          <div>
            <h3 className="font-bold text-white text-sm tracking-tight hover:text-emerald-400 transition-colors uppercase tracking-widest">{authorDisplayName}</h3>
            <p className="text-[10px] font-black tracking-widest text-zinc-500 uppercase">
               {formatDistanceToNow(new Date(post.created_at), { addSuffix: true, locale: fr })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
           <Badge className={`border-none rounded-lg px-2.5 py-1 text-[10px] font-black uppercase tracking-wider backdrop-blur-md ${typeConfig.badgeClass} opacity-80 group-hover:opacity-100 transition-opacity`}>
             <span className="mr-1.5">{typeConfig.icon}</span>
             {typeConfig.label}
           </Badge>
           
           <DropdownMenu>
             <DropdownMenuTrigger asChild>
               <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500 hover:text-white rounded-xl">
                 <MoreVertical className="h-4 w-4" />
               </Button>
             </DropdownMenuTrigger>
             <DropdownMenuContent align="end" className="bg-zinc-900 border-white/10 text-white rounded-2xl shadow-2xl backdrop-blur-3xl">
               <DropdownMenuItem onClick={handleShare} className="gap-2 focus:bg-white/10 transition-colors rounded-xl">
                 <Share2 className="h-4 w-4" /> Partager
               </DropdownMenuItem>
               <DropdownMenuItem className="text-amber-400 gap-2 focus:bg-white/10 transition-colors rounded-xl">
                 <Flag className="h-4 w-4" /> Signaler
               </DropdownMenuItem>
               {isOwnPost && (
                 <DropdownMenuItem 
                   className="text-red-400 gap-2 focus:bg-white/10 transition-colors rounded-xl font-bold"
                   onClick={() => deletePost.mutate(post.id)}
                 >
                   Supprimer
                 </DropdownMenuItem>
               )}
             </DropdownMenuContent>
           </DropdownMenu>
        </div>
      </div>

      <div className="relative z-10">
        {/* Title Section */}
        {post.title && (
          <div className={`px-5 ${isDetail ? 'pt-0 pb-6' : 'pt-5 pb-3'}`}>
             <h2 
               className={`font-black tracking-tighter leading-tight text-white hover:text-emerald-400 transition-colors cursor-pointer ${isDetail ? 'text-4xl md:text-5xl mb-2' : 'text-xl md:text-2xl'}`}
               onClick={() => !isDetail && navigate(`/community/posts/${post.slug || post.id}`)}
             >
               {post.title}
             </h2>
          </div>
        )}

        {/* Content & Media Section */}
        <div 
          className="cursor-pointer" 
          onClick={() => {
            if (!isDetail) navigate(`/community/posts/${post.slug || post.id}`);
          }}
        >
          {/* Main Photo with cinematic focus */}
          {mainPhoto && (
            <div className={`relative overflow-hidden ${isDetail ? 'aspect-video rounded-3xl sm:rounded-[2.5rem] mx-5 mb-10' : 'h-56 sm:h-72 border-y border-white/5 bg-zinc-900'}`}>
              <motion.img 
                src={mainPhoto} 
                alt={post.title || ""} 
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 1.5 }}
                className="w-full h-full object-cover opacity-90 group-hover:opacity-100" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
            </div>
          )}

          <div className={`px-5 pb-6 ${isDetail ? 'prose prose-invert max-w-none' : ''}`}>
            <div className={`text-zinc-300 font-medium leading-relaxed ${isDetail ? 'text-lg md:text-xl' : 'line-clamp-3 text-base'}`}>
               <AutoLinker text={post.content} />
            </div>
            
            {post.tags && post.tags.length > 0 && (
              <div className={`flex flex-wrap gap-2 ${isDetail ? 'mt-8' : 'mt-4'}`}>
                {post.tags.map(tag => (
                  <span key={tag} className="text-[10px] font-black uppercase tracking-widest text-emerald-400/60 hover:text-emerald-400 transition-colors bg-white/5 border border-white/10 px-3 py-1 rounded-full backdrop-blur-md">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Detailed Extras */}
        {isDetail && post.itinerary_id && (
           <div className="px-5 pb-10">
             <TribuItineraryConversionCTA itineraryId={post.itinerary_id} />
           </div>
        )}

        {/* Action Bar (Futuristic Telemetry style) */}
        <div className={`px-5 py-4 flex items-center justify-between border-t border-white/5 bg-black/40 ${isDetail ? 'rounded-b-3xl sm:rounded-b-[2.5rem]' : ''}`}>
          <div className="flex items-center gap-1.5 font-black text-[10px] tracking-widest uppercase text-zinc-500">
             <div 
               onClick={handleLike}
               className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all cursor-pointer group/like ${post.is_liked ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-white/5 border border-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'}`}
             >
               <Heart className={`h-4 w-4 ${post.is_liked ? 'fill-current' : 'group-hover/like:scale-110 transition-transform'}`} />
               <span>{post.likes_count || 0}</span>
             </div>
             
             <div 
               onClick={() => !isDetail && navigate(`/community/posts/${post.slug || post.id}#comments`)}
               className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/5 text-zinc-400 hover:bg-white/10 hover:text-white transition-all cursor-pointer group/msg"
             >
               <MessageCircle className="h-4 w-4 group-hover/msg:rotate-12 transition-transform" />
               <span>{post.comments_count || 0}</span>
             </div>
          </div>

          <Button
             variant="ghost"
             size="sm"
             onClick={handleShare}
             className="h-10 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500 hover:text-emerald-950 font-black text-[10px] uppercase tracking-widest gap-2 transition-all hover:scale-105 active:scale-95"
          >
            <Share2 className="h-3.5 w-3.5" />
            Partager
          </Button>
        </div>
        
        {/* Itinerary Context Footer */}
        {!isDetail && post.itinerary && (
           <div className="px-5 py-3.5 bg-emerald-500/[0.03] flex items-center justify-between text-[10px] font-black uppercase tracking-[0.2em] border-t border-emerald-500/10 border-b border-white/5 h-12">
             <div className="flex items-center gap-2 text-zinc-500">
               <MapPin className="h-3 w-3 text-emerald-500 animate-pulse" />
               Expédition Nomade
             </div>
             <div 
               className="flex items-center gap-1.5 cursor-pointer text-emerald-400 hover:text-emerald-300 transition-all group/link" 
               onClick={() => navigate(`/community/posts/${post.slug || post.id}`)}
             >
               Ouvrir l'aventure <ExternalLink className="h-2.5 w-2.5 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
             </div>
           </div>
        )}
      </div>
    </motion.div>
  );
};
