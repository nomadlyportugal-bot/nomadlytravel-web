import { useParams, useNavigate } from "react-router-dom";
import { isUuid } from "@/lib/slug-utils";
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
import { User, Calendar, MessageCircle, Grid3X3, List, MapPin, Star } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import SEOHead from "@/components/SEOHead";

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
  
  useEffect(() => {
    if (profile?.username && isUuid(id)) {
      navigate(`/community/profile/${profile.username}`, { replace: true });
    }
  }, [profile?.username, id, navigate]);

  const isOwnProfile = user?.id === id;
  const allPosts = postsData?.pages.flatMap(page => page.posts) || [];
  
  const allPhotos = allPosts.flatMap(post => 
    (post.photos_urls || []).map(url => ({
      url,
      postId: post.id,
      slug: post.slug,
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
      const convId = await getOrCreateConversation(id, "community");
      if (convId) navigate(`/messages?conversation=${convId}`);
    } finally {
      setIsContacting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="pt-32 container mx-auto px-4">
          <Skeleton className="h-64 w-full rounded-3xl bg-slate-100" />
        </div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans antialiased text-slate-900">
      <SEOHead
        title={`Profil de ${profile.username || 'Nomade'}`}
        description={profile.bio || `Découvrez les aventures de ${profile.username || 'ce voyageur'} sur Nomadly.`}
        ogImage={profile.avatar_url || undefined}
        canonicalUrl={`/community/profile/${id}`}
      />
      <Navbar />
      
      {/* Light Scenic Banner */}
      <div className="relative h-48 sm:h-64 md:h-80 w-full overflow-hidden bg-slate-100">
         <img 
           src="https://images.unsplash.com/photo-1544831633-87ce80267258?q=80&w=2000&auto=format&fit=crop" 
           alt="Portugal Coast" 
           className="w-full h-full object-cover saturate-50 opacity-40"
         />
         <div className="absolute inset-0 bg-gradient-to-t from-white via-white/20 to-transparent" />
      </div>

      <main className="container mx-auto px-4 sm:px-6 relative -mt-20 sm:-mt-24 z-10 flex-1">
        <div className="flex flex-col md:flex-row gap-6 md:gap-12 items-start">
          
          {/* Profile Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full md:w-80 max-w-md mx-auto md:max-w-none md:mx-0"
          >
            <Card className="border-slate-100 shadow-2xl shadow-slate-200/60 rounded-3xl sm:rounded-[3rem] overflow-hidden bg-white/80 backdrop-blur-xl">
              <CardContent className="p-6 sm:p-10">
                <div className="flex flex-col items-center text-center">
                  <div className="relative group">
                    <Avatar className="h-32 w-32 border-4 border-white shadow-xl">
                      <AvatarImage src={profile.avatar_url || undefined} className="object-cover" />
                      <AvatarFallback className="bg-emerald-50 text-emerald-600">
                        <User className="h-12 w-12" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute bottom-1 right-1 h-6 w-6 bg-emerald-500 border-4 border-white rounded-full shadow-lg" />
                  </div>

                  <h1 className="mt-6 text-2xl font-black text-slate-900 tracking-tight">
                    {profile.username || "Explorateur"}
                  </h1>
                  <div className="flex items-center gap-2 text-emerald-600 mt-2">
                     <Star className="h-3.5 w-3.5 fill-current" />
                     <span className="text-[10px] font-black uppercase tracking-widest">Membre Premium</span>
                  </div>
                  
                  {profile.bio && (
                    <p className="mt-6 text-slate-500 text-sm font-medium leading-relaxed italic">
                      "{profile.bio}"
                    </p>
                  )}

                  <div className="mt-8 flex flex-wrap gap-2 justify-center">
                    <div className="px-4 py-1.5 bg-slate-50 rounded-full flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 border border-slate-100">
                      <MapPin className="h-3 w-3" />
                      Portugal
                    </div>
                  </div>

                  <div className="mt-8 w-full grid grid-cols-2 gap-3">
                    {!isOwnProfile && (
                      <>
                        <Button 
                          className="rounded-2xl h-12 font-black uppercase tracking-widest text-[10px] bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 transition-all"
                          onClick={() => toggleFollow.mutate({ userId: id || "", isFollowing: isFollowing || false })}
                        >
                          {isFollowing ? "Suivi" : "Suivre"}
                        </Button>
                        <Button 
                          variant="outline"
                          className="rounded-2xl h-12 font-black uppercase tracking-widest text-[10px] border-slate-200 hover:bg-slate-50"
                          onClick={handleContact}
                          disabled={isContacting}
                        >
                          Message
                        </Button>
                      </>
                    )}
                    {isOwnProfile && (
                      <Button 
                        variant="outline" 
                        className="col-span-2 rounded-2xl h-12 font-black uppercase tracking-widest text-[10px] border-slate-200 hover:bg-slate-50"
                        onClick={() => navigate("/settings")}
                      >
                        Paramètres
                      </Button>
                    )}
                  </div>
                </div>

                <div className="mt-8 pt-8 sm:mt-12 sm:pt-10 border-t border-slate-100 flex justify-around text-center">
                  <div>
                    <p className="text-xl font-black text-slate-900">{allPosts.length}</p>
                    <p className="text-[9px] uppercase tracking-[0.2em] text-slate-400 font-black">Posts</p>
                  </div>
                  <div className="w-px h-8 bg-slate-100" />
                  <div>
                    <p className="text-xl font-black text-slate-900">{followData?.followersCount || 0}</p>
                    <p className="text-[9px] uppercase tracking-[0.2em] text-slate-400 font-black">Abonnés</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Content Area */}
          <div className="flex-1 w-full space-y-12">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <div className="bg-slate-50 rounded-2xl sm:rounded-[2.5rem] border border-slate-100 p-1 sm:p-2 shadow-sm flex md:inline-flex w-full md:w-auto overflow-x-auto">
                <TabsList className="bg-transparent h-11 sm:h-14 flex flex-1 md:flex-none gap-1 sm:gap-2 w-full">
                  <TabsTrigger value="grid" className="flex-1 md:flex-initial rounded-xl sm:rounded-2xl data-[state=active]:bg-white data-[state=active]:shadow-xl px-3 sm:px-8 font-black uppercase tracking-widest text-[10px] gap-2">
                    <Grid3X3 className="h-4 w-4" />
                    Photos
                  </TabsTrigger>
                  <TabsTrigger value="feed" className="flex-1 md:flex-initial rounded-xl sm:rounded-2xl data-[state=active]:bg-white data-[state=active]:shadow-xl px-3 sm:px-8 font-black uppercase tracking-widest text-[10px] gap-2">
                    <List className="h-4 w-4" />
                    Articles
                  </TabsTrigger>
                </TabsList>
              </div>

              <div className="mt-8 sm:mt-12">
                <AnimatePresence mode="wait">
                  <TabsContent value="grid" key="grid" className="outline-none">
                    {allPhotos.length > 0 ? (
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
                        {allPhotos.map((photo, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            whileHover={{ scale: 0.98, y: -5 }}
                            className="aspect-square rounded-2xl sm:rounded-[2rem] overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl transition-all border border-white"
                            onClick={() => navigate(`/community/posts/${photo.slug || photo.postId}`)}
                          >
                            <img src={photo.url} alt={photo.title || ""} className="w-full h-full object-cover" />
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-20 sm:py-32 bg-slate-50 rounded-3xl sm:rounded-[3rem] border-2 border-dashed border-slate-200 px-4">
                        <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Aucune transmission photo</p>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="feed" key="feed" className="outline-none space-y-8">
                    {allPosts.length > 0 ? (
                      allPosts.map((post) => <PostCard key={post.id} post={post} />)
                    ) : (
                      <div className="text-center py-20 sm:py-32 bg-slate-50 rounded-3xl sm:rounded-[3rem] border-2 border-dashed border-slate-200 px-4">
                        <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Aucun article publié</p>
                      </div>
                    )}
                  </TabsContent>
                </AnimatePresence>
              </div>
            </Tabs>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
