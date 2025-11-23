import { useAuth } from "@/hooks/useAuth";
import { useCommunityProfile } from "@/hooks/useCommunityProfile";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";

export const CommunityProfileCard = () => {
  const { user } = useAuth();
  const { data: profile, isLoading } = useCommunityProfile(user?.id || "");

  if (!user || isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Skeleton className="h-16 w-16 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        </CardHeader>
      </Card>
    );
  }

  const displayName = profile?.first_name 
    ? `${profile.first_name} ${profile.last_name || ''}`
    : 'Nomade';

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <Avatar className="h-16 w-16">
            <AvatarImage src={profile?.avatar_url || undefined} />
            <AvatarFallback className="bg-primary text-white">
              {displayName.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h3 className="font-semibold">{displayName}</h3>
            <p className="text-sm text-muted-foreground">
              {profile?.is_owner ? '🏕️ Propriétaire' : '🚐 Voyageur'}
            </p>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="font-bold text-primary">{profile?.posts_count || 0}</div>
            <div className="text-xs text-muted-foreground">Posts</div>
          </div>
          <div>
            <div className="font-bold text-primary">{profile?.followers_count || 0}</div>
            <div className="text-xs text-muted-foreground">Abonnés</div>
          </div>
          <div>
            <div className="font-bold text-primary">{profile?.following_count || 0}</div>
            <div className="text-xs text-muted-foreground">Abonnements</div>
          </div>
        </div>

        {profile?.badges && profile.badges.length > 0 && (
          <div className="mt-3 pt-3 border-t border-border">
            <p className="text-xs text-muted-foreground mb-2">Badges</p>
            <div className="flex flex-wrap gap-2">
              {profile.badges.map((badge: any) => (
                <Badge
                  key={badge.id}
                  variant="outline"
                  className="text-xs"
                  title={badge.badge_description}
                >
                  <span className="mr-1">{badge.badge_icon}</span>
                  {badge.badge_name}
                </Badge>
              ))}
            </div>
          </div>
        )}
        
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="flex-1" asChild>
            <Link to="/dashboard">
              <Settings className="h-4 w-4 mr-2" />
              Profil
            </Link>
          </Button>
          <Button variant="outline" size="sm" className="flex-1">
            <MessageSquare className="h-4 w-4 mr-2" />
            Messages
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
