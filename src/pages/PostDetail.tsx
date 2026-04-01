import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { generatePostSEO } from "@/hooks/useDynamicSEO";
import { PostCard } from "@/components/community/PostCard";
import { CommentsSection } from "@/components/community/CommentsSection";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import { useEffect } from "react";

export default function PostDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Scroll to comments if hash is present
  useEffect(() => {
    if (window.location.hash === "#comments") {
      setTimeout(() => {
        document.getElementById("comments")?.scrollIntoView({ behavior: "smooth" });
      }, 500);
    }
  }, [id]);

  const { data: post, isLoading } = useQuery({
    queryKey: ["post", id],
    queryFn: async () => {
      if (!id) throw new Error("No post ID provided");
      
      const { data: postData, error: postError } = await supabase
        .from("community_posts")
        .select("*")
        .eq("id", id)
        .single();

      if (postError) throw postError;

      // Get author profile
      const { data: author } = await supabase
        .from("profiles")
        .select("id, first_name, last_name, avatar_url")
        .eq("id", postData.author_id)
        .single();

      // Get likes and comments count
      const { count: likesCount } = await supabase
        .from("post_likes")
        .select("*", { count: "exact", head: true })
        .eq("post_id", id);

      const { count: commentsCount } = await supabase
        .from("post_comments")
        .select("*", { count: "exact", head: true })
        .eq("post_id", id);

      // Check if current user liked the post
      const { data: { user } } = await supabase.auth.getUser();
      let isLiked = false;
      if (user) {
        const { data: likeData } = await supabase
          .from("post_likes")
          .select("id")
          .eq("post_id", id)
          .eq("user_id", user.id)
          .single();
        isLiked = !!likeData;
      }

      return {
        ...postData,
        author,
        likes_count: likesCount || 0,
        comments_count: commentsCount || 0,
        is_liked: isLiked,
      };
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-12 pt-[calc(6rem+env(safe-area-inset-top,0px))] md:pt-[calc(7rem+env(safe-area-inset-top,0px))] max-w-3xl space-y-6">
          <Skeleton className="h-96 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-12 pt-[calc(6rem+env(safe-area-inset-top,0px))] md:pt-[calc(7rem+env(safe-area-inset-top,0px))] text-center">
          <h1 className="text-2xl font-bold mb-4">Publication non trouvée</h1>
          <Button onClick={() => navigate("/community")}>Retour à la communauté</Button>
        </div>
      </div>
    );
  }

  const seoData = generatePostSEO(post);
  const authorName = post.author ? `${post.author.first_name || ""} ${post.author.last_name || ""}`.trim() : "Anonyme";

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={`${seoData.title} | Nomadly`}
        description={seoData.description}
        keywords={seoData.keywords}
        canonicalUrl={`/community/posts/${id}`}
        ogImage={seoData.ogImage}
        ogType="article"
        structuredData={{
          ...seoData.structuredData,
          author: {
            "@type": "Person",
            name: authorName,
          },
          datePublished: post.created_at,
          dateModified: post.updated_at || post.created_at,
          interactionStatistic: [
            {
              "@type": "InteractionCounter",
              interactionType: "https://schema.org/LikeAction",
              userInteractionCount: post.likes_count,
            },
            {
              "@type": "InteractionCounter",
              interactionType: "https://schema.org/CommentAction",
              userInteractionCount: post.comments_count,
            },
          ],
        }}
      />
      <Navbar />
      <main className="container mx-auto px-4 py-12 pt-[calc(6rem+env(safe-area-inset-top,0px))] md:pt-[calc(7rem+env(safe-area-inset-top,0px))] max-w-3xl space-y-6">
        <Button
          variant="ghost"
          className="mb-2"
          onClick={() => navigate("/community")}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour à la communauté
        </Button>

        <PostCard post={post} />

        <CommentsSection postId={id!} />
      </main>

      <Footer />
    </div>
  );
}