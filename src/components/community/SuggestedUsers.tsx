import { useSuggestedUsers } from "@/hooks/useSuggestedUsers";
import { useToggleFollow } from "@/hooks/useUserFollows";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { UserPlus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

export const SuggestedUsers = () => {
  const { data: users, isLoading } = useSuggestedUsers();
  const toggleFollow = useToggleFollow();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Suggestions pour vous</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (!users || users.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Suggestions pour vous</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {users.map((user) => {
          const displayName = user.first_name 
            ? `${user.first_name} ${user.last_name || ''}`
            : 'Nomade';

          return (
            <div key={user.id} className="flex items-center gap-3">
              <Link to={`/community/profile/${user.id}`} className="hover:opacity-80 transition-opacity">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={user.avatar_url || undefined} />
                  <AvatarFallback className="bg-muted">
                    {displayName.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </Link>
              
              <div className="flex-1 min-w-0">
                <Link to={`/community/profile/${user.id}`} className="hover:underline">
                  <p className="font-medium text-sm truncate">{displayName}</p>
                </Link>
                <p className="text-xs text-muted-foreground">
                  {user.posts_count} posts
                </p>
              </div>
              
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => toggleFollow.mutate({ userId: user.id, isFollowing: false })}
                disabled={toggleFollow.isPending}
              >
                <UserPlus className="h-4 w-4" />
              </Button>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};
