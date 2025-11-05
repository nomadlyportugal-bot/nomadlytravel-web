import { useTrendingTags } from "@/hooks/useTrendingTags";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Hash } from "lucide-react";

export const TrendingTags = () => {
  const { data: tags, isLoading } = useTrendingTags();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Hash className="h-5 w-5" />
            Tags tendances
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-6 w-20" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!tags || tags.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Hash className="h-5 w-5" />
          Tags tendances
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {tags.map(({ tag, count }) => (
            <Badge 
              key={tag} 
              variant="secondary"
              className="cursor-pointer hover:bg-secondary-hover transition-colors"
            >
              #{tag} <span className="ml-1 text-muted-foreground">({count})</span>
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
