import { SuggestedUsers } from "./SuggestedUsers";
import { TrendingTags } from "./TrendingTags";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles } from "lucide-react";

export const CommunitySidebar = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Bienvenue dans la Tribu !
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Partagez vos expériences, posez vos questions et découvrez les aventures des autres nomades.
          </p>
        </CardContent>
      </Card>

      <SuggestedUsers />
      <TrendingTags />
    </div>
  );
};
