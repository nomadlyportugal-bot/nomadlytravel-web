import { useAuth } from "@/hooks/useAuth";
import { useCommunityProfile } from "@/hooks/useCommunityProfile";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageCircle, User, Settings, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";

export const CommunityProfileCard = () => {
  const { user } = useAuth();
  const { data: profile, isLoading } = useCommunityProfile(user?.id || "");

  if (!user || isLoading) {
    return (
      <Card className="border-none shadow-xl bg-background/40 backdrop-blur-xl rounded-[2rem] overflow-hidden">
        <div className="p-8 space-y-4">
          <div className="flex items-center gap-4">
            <Skeleton className="h-16 w-16 rounded-2xl" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Skeleton className="h-12 rounded-xl" />
            <Skeleton className="h-12 rounded-xl" />
            <Skeleton className="h-12 rounded-xl" />
          </div>
        </div>
      </Card>
    );
  }

  const displayName = profile?.first_name 
    ? `${profile.first_name} ${profile.last_name || ''}`
    : 'Nomade';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative group mr-[-2px]" // Adjusted to look better in sidebar
    >
      {/* Dynamic Background Effect */}
      <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 via-amber-200/20 to-primary/20 rounded-[2.2rem] blur-xl opacity-50 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
      
      <Card className="relative border-none shadow-2xl bg-white/70 dark:bg-black/40 backdrop-blur-2xl rounded-[2rem] overflow-hidden border border-white/20">
        {/* Top Aesthetic Banner */}
        <div className="h-20 w-full bg-gradient-to-br from-primary/10 via-amber-50 to-primary/5 dark:from-primary/20 dark:to-background border-b border-white/10 flex items-center justify-center">
            <Sparkles className="h-12 w-12 text-primary/5" />
        </div>

        <CardContent className="p-6 -mt-10">
          <div className="flex flex-col items-center text-center">
            {/* Premium Avatar with Ring */}
            <div className="relative p-1 bg-gradient-to-tr from-primary to-amber-400 rounded-[1.5rem] shadow-lg mb-4">
                <Avatar className="h-20 w-20 border-4 border-white dark:border-zinc-900 rounded-[1.3rem]">
                    <AvatarImage src={profile?.avatar_url || undefined} className="object-cover" />
                    <AvatarFallback className="bg-white dark:bg-zinc-800 text-primary font-bold text-xl">
                    {displayName.charAt(0).toUpperCase()}
                    </AvatarFallback>
                </Avatar>
            </div>

            <div className="space-y-1">
                <h3 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">{displayName}</h3>
                <div className="flex items-center justify-center gap-2">
                    <Badge variant="secondary" className="bg-primary/10 text-primary border-none rounded-full px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                        {profile?.is_owner ? '🏕️ Propriétaire' : '🚐 Voyageur'}
                    </Badge>
                </div>
            </div>

            {/* Social Stats - Instagram Inspired */}
            <div className="grid grid-cols-3 w-full gap-2 mt-6 pb-6 border-b border-zinc-100 dark:border-zinc-800">
                <div className="flex flex-col items-center">
                    <span className="text-lg font-black text-primary leading-tight">{profile?.posts_count || 0}</span>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">Posts</span>
                </div>
                <div className="flex flex-col items-center border-x border-zinc-100 dark:border-zinc-800">
                    <span className="text-lg font-black text-primary leading-tight">{profile?.followers_count || 0}</span>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">Fans</span>
                </div>
                <div className="flex flex-col items-center">
                    <span className="text-lg font-black text-primary leading-tight">{profile?.following_count || 0}</span>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">Suivis</span>
                </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-3 w-full mt-6">
                <Button 
                    variant="ghost" 
                    size="sm" 
                    className="rounded-2xl h-11 bg-zinc-50 dark:bg-zinc-800/50 hover:bg-primary/5 hover:text-primary border border-zinc-200/50 dark:border-zinc-700/50 font-bold text-xs shadow-sm transition-all active:scale-95"
                    asChild
                >
                    <Link to={`/community/profile/${user.id}`}>
                    <User className="h-4 w-4 mr-2" />
                    Profil
                    </Link>
                </Button>
                <Button 
                    variant="default" 
                    size="sm" 
                    className="rounded-2xl h-11 bg-primary hover:bg-primary/90 text-white font-bold text-xs shadow-lg shadow-primary/20 transition-all active:scale-95"
                    asChild
                >
                    <Link to="/messages">
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Chat
                    </Link>
                </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};
