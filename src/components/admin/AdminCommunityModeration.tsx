import { useState } from "react";
import { useAdminCommunityPosts } from "@/hooks/useAdminCommunityPosts";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Heart, MessageSquare, Eye, EyeOff, Trash2, Flag } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export const AdminCommunityModeration = () => {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [postType, setPostType] = useState<string>("all");
  const [flaggedFilter, setFlaggedFilter] = useState<string>("all");

  const filters = {
    searchQuery: searchQuery || undefined,
    postType: postType !== "all" ? postType : undefined,
    flagged: flaggedFilter === "flagged" ? true : flaggedFilter === "not-flagged" ? false : undefined,
  };

  const { data: posts, isLoading } = useAdminCommunityPosts(filters);

  const handleToggleModeration = async (postId: string, currentState: boolean) => {
    const { error } = await supabase
      .from("community_posts")
      .update({ is_moderated: !currentState })
      .eq("id", postId);

    if (error) {
      toast.error("Erreur lors de la modération");
      return;
    }

    toast.success(currentState ? "Post affiché" : "Post masqué");
    queryClient.invalidateQueries({ queryKey: ["admin-community-posts"] });
  };

  const handleDelete = async (postId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce post ?")) return;

    const { error } = await supabase.from("community_posts").delete().eq("id", postId);

    if (error) {
      toast.error("Erreur lors de la suppression");
      return;
    }

    toast.success("Post supprimé");
    queryClient.invalidateQueries({ queryKey: ["admin-community-posts"] });
  };

  const handleToggleFlag = async (postId: string, currentState: boolean) => {
    const { error } = await supabase
      .from("community_posts")
      .update({ is_flagged: !currentState })
      .eq("id", postId);

    if (error) {
      toast.error("Erreur");
      return;
    }

    toast.success(currentState ? "Signalement retiré" : "Post signalé");
    queryClient.invalidateQueries({ queryKey: ["admin-community-posts"] });
  };

  return (
    <div className="space-y-6">
      {/* Filtres */}
      <div className="flex gap-4">
        <Input
          placeholder="Rechercher dans les posts..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-xs"
        />
        
        <Select value={postType} onValueChange={setPostType}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous</SelectItem>
            <SelectItem value="experience">Expérience</SelectItem>
            <SelectItem value="question">Question</SelectItem>
            <SelectItem value="advice">Conseil</SelectItem>
            <SelectItem value="photo">Photo</SelectItem>
          </SelectContent>
        </Select>

        <Select value={flaggedFilter} onValueChange={setFlaggedFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Signalement" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous</SelectItem>
            <SelectItem value="flagged">Signalés</SelectItem>
            <SelectItem value="not-flagged">Non signalés</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Liste des posts */}
      {isLoading ? (
        <div>Chargement...</div>
      ) : !posts || posts.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">Aucun post trouvé</div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <Card key={post.id} className="p-4">
              <div className="flex items-start gap-3">
                <Avatar className="w-10 h-10">
                  <AvatarImage src={post.author.avatar_url || ""} />
                  <AvatarFallback>
                    {post.author.first_name?.[0]}
                    {post.author.last_name?.[0]}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-semibold">
                      {post.author.first_name} {post.author.last_name}
                    </span>
                    {post.created_at && (
                      <span className="text-sm text-muted-foreground">
                        · {format(new Date(post.created_at), "d MMM yyyy", { locale: fr })}
                      </span>
                    )}
                    <Badge variant={post.post_type === "question" ? "outline" : "secondary"}>
                      {post.post_type}
                    </Badge>
                    {post.is_flagged && <Badge variant="destructive">Signalé</Badge>}
                    {post.is_moderated && <Badge variant="outline">Masqué</Badge>}
                  </div>

                  {post.title && <h3 className="font-semibold mb-1">{post.title}</h3>}
                  
                  <p className="text-sm text-muted-foreground mb-2">
                    {post.content.length > 200 ? `${post.content.substring(0, 200)}...` : post.content}
                  </p>

                  {post.tags && post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {post.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          #{tag}
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Heart className="w-4 h-4" />
                        {post.likesCount}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-4 h-4" />
                        {post.commentsCount}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleModeration(post.id, post.is_moderated || false)}
                      >
                        {post.is_moderated ? (
                          <>
                            <Eye className="w-4 h-4 mr-1" />
                            Afficher
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-4 h-4 mr-1" />
                            Masquer
                          </>
                        )}
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleFlag(post.id, post.is_flagged || false)}
                      >
                        <Flag className={`w-4 h-4 ${post.is_flagged ? "fill-current" : ""}`} />
                      </Button>

                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(post.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
