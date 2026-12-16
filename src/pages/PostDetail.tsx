import { useParams, useNavigate } from "react-router-dom";
import { isUuid } from "@/lib/slug-utils";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { generatePostSEO } from "@/hooks/useDynamicSEO";
import { CommentsSection } from "@/components/community/CommentsSection";
import { AutoLinker } from "@/components/community/seo/AutoLinker";
import { TribuItineraryConversionCTA } from "@/components/community/seo/TribuItineraryConversionCTA";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, Heart, MessageCircle, Star } from "lucide-react";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { useToggleLike } from "@/hooks/usePostLikes";

export default function PostDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toggleLike = useToggleLike();

  const { data: post, isLoading } = useQuery({
    queryKey: ["post", id],
    queryFn: async () => {
      if (!id) throw new Error("No post ID provided");
      const isPostUuid = isUuid(id);

      const { data: postData, error: postError } = await supabase
        .from("community_posts")
        .select("*")
        .eq(isPostUuid ? "id" : "slug", id)
        .single();

      if (postError) throw postError;

      const { data: author } = await supabase
        .from("profiles")
        .select("id, first_name, last_name, avatar_url, username")
        .eq("id", postData.author_id)
        .single();

      const { count: likesCount } = await supabase
        .from("post_likes")
        .select("*", { count: "exact", head: true })
        .eq("post_id", postData.id);

      const { count: commentsCount } = await supabase
        .from("post_comments")
        .select("*", { count: "exact", head: true })
        .eq("post_id", postData.id);

      const { data: { user } } = await supabase.auth.getUser();
      let isLiked = false;
      if (user) {
        const { data: likeData } = await supabase
          .from("post_likes")
          .select("id")
          .eq("post_id", postData.id)
          .eq("user_id", user.id)
          .maybeSingle();
        isLiked = !!likeData;
      }

      return {
        ...postData,
        author,
        likes_count: likesCount || 0,
        comments_count: commentsCount || 0,
        is_liked: isLiked
      };
    },
  });

  useEffect(() => {
    if (post?.slug && isUuid(id)) {
      navigate(`/community/posts/${post.slug}`, { replace: true });
    }
  }, [post?.slug, id, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="container mx-auto px-4 py-32 max-w-3xl space-y-6">
          <Skeleton className="h-96 w-full rounded-3xl bg-slate-100" />
          <Skeleton className="h-64 w-full rounded-3xl bg-slate-100" />
        </div>
      </div>
    );
  }

  if (!post) return null;

  const seoData = generatePostSEO(post);
  const authorName = post.author?.username || "Anonyme";

  return (
    <div className="bg-white min-h-screen text-slate-900 selection:bg-emerald-500/30 overflow-x-hidden">
      <SEOHead
        title={`${seoData.title} | Nomadly`}
        description={seoData.description}
        keywords={seoData.keywords}
        canonicalUrl={`/community/posts/${post.slug || id}`}
        ogImage={seoData.ogImage}
        ogType="article"
      />
      
      <Navbar />

      <main className="relative pt-32 flex flex-col items-center">
        {/* Visual Background Accent */}
        <div className="absolute top-0 inset-x-0 h-[60vh] bg-slate-50 -z-10" />
        
        <div className="container mx-auto px-6 max-w-4xl">
           <motion.div 
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             className="mb-12"
           >
              <Button
                variant="ghost"
                className="mb-12 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-full"
                onClick={() => navigate("/community")}
              >
                <ArrowLeft className="h-5 w-5 mr-3" />
                Retour à la Tribu
              </Button>

              {post.tags && post.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-8">
                  {post.tags.map((tag) => (
                    <span key={tag} className="px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 text-[10px] font-black uppercase tracking-widest">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <h1 className="text-5xl md:text-7xl font-black leading-[0.9] tracking-tighter mb-10 text-slate-900">
                {post.title}
              </h1>

              <div className="flex items-center gap-6 mb-16">
                 <div 
                   className="flex items-center gap-4 bg-white border border-slate-100 px-6 py-3 rounded-2xl shadow-sm cursor-pointer hover:border-emerald-200 transition-all"
                   onClick={() => navigate(`/community/profile/${post.author?.username || post.author_id}`)}
                 >
                    <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                       <AvatarImage src={post.author?.avatar_url} />
                       <AvatarFallback className="bg-emerald-50 text-emerald-600">{authorName[0]}</AvatarFallback>
                    </Avatar>
                    <div className="text-left">
                       <p className="text-[10px] uppercase font-black tracking-widest text-slate-400 mb-0.5">Explorateur</p>
                       <p className="text-slate-900 text-base font-black">{authorName}</p>
                    </div>
                 </div>
                 
                 <div className="hidden md:flex items-center gap-2 text-slate-300">
                    <Star className="h-4 w-4 fill-current" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Membre Vérifié</span>
                 </div>
              </div>
           </motion.div>

           {/* Main Image */}
           {post.photos_urls && post.photos_urls[0] && (
             <motion.div 
               initial={{ opacity: 0, scale: 0.98 }}
               animate={{ opacity: 1, scale: 1 }}
               className="mb-20 rounded-[3rem] overflow-hidden shadow-2xl shadow-slate-200"
             >
                <img 
                  src={post.photos_urls[0]} 
                  alt={post.title} 
                  className="w-full h-auto max-h-[70vh] object-cover"
                />
             </motion.div>
           )}

           <div className="max-w-3xl mx-auto mb-32">
              <div className="prose prose-slate prose-xl max-w-none text-slate-600 font-medium leading-relaxed
                 prose-a:text-emerald-600 prose-a:no-underline hover:prose-a:underline prose-a:font-black
                 prose-headings:text-slate-900 prose-headings:font-black prose-headings:tracking-tight
                 prose-strong:text-slate-900 prose-strong:font-black">
                <AutoLinker text={post.content || ""} className="whitespace-pre-line" />
              </div>

              {/* Interaction Bar */}
              <div className="mt-24 flex items-center justify-center gap-12 py-12 border-y border-slate-100">
                 <div 
                   className="flex flex-col items-center gap-3 cursor-pointer group"
                   onClick={(e) => { e.stopPropagation(); toggleLike.mutate({ postId: post.id, isLiked: post.is_liked || false }); }}
                 >
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all ${post.is_liked ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'bg-slate-50 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600'}`}>
                       <Heart className={`h-7 w-7 ${post.is_liked ? 'fill-current' : ''}`} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-emerald-600">{post.likes_count} J'aime</span>
                 </div>
                 <div 
                   className="flex flex-col items-center gap-3 cursor-pointer group"
                   onClick={() => document.getElementById('comments')?.scrollIntoView({ behavior: 'smooth' })}
                 >
                    <div className="w-16 h-16 rounded-2xl bg-slate-50 text-slate-400 flex items-center justify-center hover:bg-emerald-50 hover:text-emerald-600 transition-all">
                       <MessageCircle className="h-7 w-7" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-emerald-600">{post.comments_count} Commentaires</span>
                 </div>
              </div>

              {/* Conversion module */}
              {post.itinerary_id && (
                <div className="mt-32">
                  <TribuItineraryConversionCTA itineraryId={post.itinerary_id} />
                </div>
              )}
              
              <div id="comments" className="mt-32">
                <CommentsSection postId={post.id} />
              </div>
           </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}