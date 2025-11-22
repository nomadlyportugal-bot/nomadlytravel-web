import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useCommunityPosts } from "@/hooks/useCommunityPosts";
import { useUserFollows, useIsFollowing, useToggleFollow } from "@/hooks/useUserFollows";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { PostCard } from "@/components/community/PostCard";
import { User, Calendar } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default function CommunityProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile, isLoading } = useProfile(id);
  const { data: postsData, isLoading: postsLoading } = useCommunityPosts({ authorId: id });
  const { data: followData } = useUserFollows(id || "");
  const { data: isFollowing } = useIsFollowing(id || "");
  const toggleFollow = useToggleFollow();

  const isOwnProfile = user?.id === id;
  const allPosts = postsData?.pages.flatMap(page => page.posts) || [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-12">
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold mb-4">Profil non trouvé</h1>
          <Button onClick={() => navigate("/community")}>Retour à la communauté</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-12 pt-24">
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <Avatar className="h-32 w-32">
                <AvatarImage src={profile.avatar_url || undefined} />
                <AvatarFallback>
                  <User className="h-16 w-16" />
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-3xl font-bold mb-2">
                      {profile.first_name} {profile.last_name}
                    </h1>
                    {profile.bio && (
                      <p className="text-muted-foreground">{profile.bio}</p>
                    )}
                  </div>
                  
                  {!isOwnProfile && user && id && (
                    <Button
                      variant={isFollowing ? "outline" : "default"}
                      onClick={() => toggleFollow.mutate({ userId: id, isFollowing: isFollowing || false })}
                    >
                      {isFollowing ? "Ne plus suivre" : "Suivre"}
                    </Button>
                  )}
                </div>

                <div className="flex gap-6 text-sm text-muted-foreground mb-4">
                  <div>
                    <span className="font-semibold text-foreground">{allPosts.length}</span> posts
                  </div>
                  <div>
                    <span className="font-semibold text-foreground">{followData?.followersCount || 0}</span> abonnés
                  </div>
                  <div>
                    <span className="font-semibold text-foreground">{followData?.followingCount || 0}</span> abonnements
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Membre depuis {format(new Date(profile.created_at || Date.now()), "MMMM yyyy", { locale: fr })}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Publications</CardTitle>
          </CardHeader>
          <CardContent>
            {postsLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-48" />
                <Skeleton className="h-48" />
              </div>
            ) : allPosts.length > 0 ? (
              <div className="space-y-6">
                {allPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <p>Aucune publication pour le moment</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
