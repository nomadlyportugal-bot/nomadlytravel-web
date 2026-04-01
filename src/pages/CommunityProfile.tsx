import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useCommunityPosts } from "@/hooks/useCommunityPosts";
import { useUserFollows, useIsFollowing, useToggleFollow } from "@/hooks/useUserFollows";
import { useConversations } from "@/hooks/useConversations";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { PostCard } from "@/components/community/PostCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Calendar, MessageCircle, Grid3X3, List, MapPin } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

export default function CommunityProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile, isLoading } = useProfile(id);
  const { data: postsData, isLoading: postsLoading } = useCommunityPosts({ authorId: id });
  const { data: followData } = useUserFollows(id || "");
  const { data: isFollowing } = useIsFollowing(id || "");
  const toggleFollow = useToggleFollow();
  const { getOrCreateConversation } = useConversations(user?.id);
  const [isContacting, setIsContacting] = useState(false);
  const [activeTab, setActiveTab] = useState("grid");

  const isOwnProfile = user?.id === id;
  const allPosts = postsData?.pages.flatMap(page => page.posts) || [];
  
  // Extract all photos for the grid view
  const allPhotos = allPosts.flatMap(post => 
    (post.photos_urls || []).map(url => ({
      url,
      postId: post.id,
      title: post.title
    }))
  );

  const handleContact = async () => {
    if (!user) {
      navigate("/auth");
      return;
    }
    if (!id) return;

    setIsContacting(true);
    try {
      const convId = await getOrCreateConversation(id);
      if (convId) {
        navigate(`/messages?conversation=${convId}`);
      }
    } finally {
      setIsContacting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 container mx-auto px-4 py-12">
          <Skeleton className="h-64 w-full rounded-3xl" />
          <div className="mt-[-64px] px-8 flex flex-col md:flex-row gap-6 items-end">
            <Skeleton className="h-32 w-32 rounded-full border-4 border-background" />
            <div className="flex-1 space-y-2 pb-4">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-32 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-3xl font-bold mb-4">Voyageur introuvable</h1>
            <p className="text-muted-foreground mb-8 text-lg">Ce profil n'existe pas ou a été déplacé.</p>
            <Button size="lg" onClick={() => navigate("/community")} className="rounded-full px-8">
              Retour à la Tribu
            </Button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-12">
      <Navbar />
      
      {/* Premium Hero Banner - Reduced height & Fallback Gradient */}
      <div className="relative h-48 md:h-64 w-full overflow-hidden bg-gradient-to-br from-primary/10 via-amber-50 to-primary/5 dark:from-zinc-900 dark:to-black">
        <div 
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700 hover:scale-105"
          style={{ 
            backgroundImage: "url('https://images.unsplash.com/photo-1544831633-87ce80267258?q=80&w=2000&auto=format&fit=crop')", // Scenic Portugal Coast
          }}
        >
          <div className="absolute inset-0 bg-black/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        </div>
      </div>

      <main className="container mx-auto px-4 relative -mt-12 md:-mt-20 z-10">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          {/* Profile Sidebar/Card */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-full md:w-80 space-y-6"
          >
            <Card className="border-none shadow-2xl bg-background/60 backdrop-blur-xl overflow-hidden rounded-[2rem]">
              <CardContent className="p-8 pt-10">
                <div className="flex flex-col items-center text-center">
                  <div className="relative">
                    <Avatar className="h-32 w-32 border-4 border-background shadow-xl ring-2 ring-primary/20">
                      <AvatarImage src={profile.avatar_url || undefined} className="object-cover" />
                      <AvatarFallback className="bg-primary/5">
                        <User className="h-16 w-16 text-primary/40" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute bottom-1 right-1 h-6 w-6 bg-green-500 border-4 border-background rounded-full shadow-lg" />
                  </div>

                  <h1 className="mt-6 text-2xl font-bold tracking-tight">
                    {profile.first_name} {profile.last_name}
                  </h1>
                  <p className="text-primary font-medium text-sm">@{profile.username || "voyageur"}</p>
                  
                  {profile.bio && (
                    <p className="mt-4 text-muted-foreground text-sm leading-relaxed max-w-[240px]">
                      {profile.bio}
                    </p>
                  )}

                  <div className="mt-6 flex flex-wrap gap-2 justify-center">
                    <div className="px-3 py-1.5 bg-primary/5 rounded-full flex items-center gap-1.5 text-xs font-semibold text-primary">
                      <MapPin className="h-3 w-3" />
                      Portugal
                    </div>
                    <div className="px-3 py-1.5 bg-muted rounded-full flex items-center gap-1.5 text-xs font-semibold">
                      <Calendar className="h-3 w-3" />
                      Depuis {format(new Date(profile.created_at || Date.now()), "yyyy")}
                    </div>
                  </div>

                  <div className="mt-8 w-full grid grid-cols-2 gap-3">
                    {!isOwnProfile && (
                      <>
                        <Button 
                          className="rounded-2xl h-11 font-bold shadow-lg shadow-primary/20"
                          onClick={() => toggleFollow.mutate({ userId: id || "", isFollowing: isFollowing || false })}
                          variant={isFollowing ? "outline" : "default"}
                        >
                          {isFollowing ? "Suivi" : "Suivre"}
                        </Button>
                        <Button 
                          variant="secondary"
                          className="rounded-2xl h-11 font-bold bg-background shadow-sm border"
                          onClick={handleContact}
                          disabled={isContacting}
                        >
                          <MessageCircle className="h-4 w-4 mr-2" />
                          Chat
                        </Button>
                      </>
                    )}
                    {isOwnProfile && (
                      <Button 
                        variant="outline" 
                        className="col-span-2 rounded-2xl h-11 font-bold"
                        onClick={() => navigate("/settings")}
                      >
                        Modifier le profil
                      </Button>
                    )}
                  </div>
                </div>

                <div className="mt-10 pt-8 border-t border-muted/50 flex justify-around text-center">
                  <div>
                    <p className="text-xl font-bold text-foreground">{allPosts.length}</p>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Posts</p>
                  </div>
                  <div className="w-px h-8 bg-muted/50 self-center" />
                  <div>
                    <p className="text-xl font-bold text-foreground">{followData?.followersCount || 0}</p>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Abonnés</p>
                  </div>
                  <div className="w-px h-8 bg-muted/50 self-center" />
                  <div>
                    <p className="text-xl font-bold text-foreground">{followData?.followingCount || 0}</p>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">Suivis</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Content Area */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex-1 w-full"
          >
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <div className="bg-background/40 backdrop-blur-xl rounded-[2.5rem] border p-2 shadow-sm">
                <TabsList className="grid w-full grid-cols-2 bg-transparent h-12">
                  <TabsTrigger value="grid" className="rounded-2xl data-[state=active]:bg-background data-[state=active]:shadow-sm font-bold gap-2">
                    <Grid3X3 className="h-4 w-4" />
                    Grille
                  </TabsTrigger>
                  <TabsTrigger value="feed" className="rounded-2xl data-[state=active]:bg-background data-[state=active]:shadow-sm font-bold gap-2">
                    <List className="h-4 w-4" />
                    Fil
                  </TabsTrigger>
                </TabsList>
              </div>

              <AnimatePresence mode="wait">
                <TabsContent value="grid" key="grid" className="mt-8">
                  {allPhotos.length > 0 ? (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4"
                    >
                      {allPhotos.map((photo, idx) => (
                        <motion.div
                          key={idx}
                          whileHover={{ scale: 0.98, translateY: -4 }}
                          className="group relative aspect-square rounded-[2rem] overflow-hidden cursor-pointer shadow-sm hover:shadow-xl transition-all"
                          onClick={() => navigate(`/community/posts/${photo.postId}`)}
                        >
                          <img 
                            src={photo.url} 
                            alt={photo.title || ""} 
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <Button variant="secondary" size="sm" className="rounded-full font-bold scale-90 group-hover:scale-100 transition-transform">
                              Voir
                            </Button>
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  ) : (
                    <div className="text-center py-24 bg-muted/20 rounded-[3rem] border-2 border-dashed border-muted">
                      <p className="text-muted-foreground font-medium">Aucune photo partagée pour le moment</p>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="feed" key="feed" className="mt-8 space-y-6">
                  {postsLoading ? (
                    <div className="space-y-6">
                      <Skeleton className="h-64 w-full rounded-3xl" />
                      <Skeleton className="h-64 w-full rounded-3xl" />
                    </div>
                  ) : allPosts.length > 0 ? (
                    allPosts.map((post) => (
                      <PostCard key={post.id} post={post} />
                    ))
                  ) : (
                    <div className="text-center py-24 bg-muted/20 rounded-[3rem] border-2 border-dashed border-muted">
                      <p className="text-muted-foreground font-medium">Aucune publication pour le moment</p>
                    </div>
                  )}
                </TabsContent>
              </AnimatePresence>
            </Tabs>
          </motion.div>
        </div>
      </main>

      <div className="mt-24">
        <Footer />
      </div>
    </div>
  );
}
