import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { useAuth } from "@/hooks/useAuth";
import { useConversations } from "@/hooks/useConversations";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, ArrowLeft } from "lucide-react";

const NewConversation = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { createConversation, isCreating } = useConversations(user?.id);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const { data: users, isLoading } = useQuery({
    queryKey: ["users-search", searchQuery],
    queryFn: async () => {
      if (!searchQuery) return [];

      // Search users by name
      const { data, error } = await supabase
        .from("profiles")
        .select("id, first_name, last_name, avatar_url")
        .neq("id", user?.id || "")
        .is("deleted_at", null)
        .or(`first_name.ilike.%${searchQuery}%,last_name.ilike.%${searchQuery}%`)
        .limit(10);

      if (error) throw error;
      return data;
    },
    enabled: searchQuery.length > 0,
  });

  const handleCreateConversation = () => {
    if (!selectedUserId) return;

    createConversation([selectedUserId], {
      onSuccess: (data) => {
        navigate(`/messages?conversation=${data.id}`);
      },
    });
  };

  return (
    <>
      <SEOHead
        title="Nouvelle conversation | VanVoyage"
        description="Démarrer une nouvelle conversation"
      />
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8 pt-[calc(6rem+env(safe-area-inset-top,0px))] md:pt-[calc(7rem+env(safe-area-inset-top,0px))]">
          <Button
            variant="ghost"
            onClick={() => navigate("/messages")}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour aux messages
          </Button>

          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle>Nouvelle conversation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="search">Rechercher un utilisateur</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    id="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Nom ou prénom..."
                    className="pl-10"
                  />
                </div>
              </div>

              {isLoading && (
                <p className="text-sm text-muted-foreground">Recherche en cours...</p>
              )}

              {users && users.length > 0 && (
                <div className="space-y-2">
                  <Label>Résultats</Label>
                  <div className="space-y-2">
                    {users.map((user) => {
                      const userName = `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Utilisateur";
                      const isSelected = selectedUserId === user.id;

                      return (
                        <Card
                          key={user.id}
                          className={`cursor-pointer transition-all hover:shadow-md ${
                            isSelected ? "border-primary shadow-md" : ""
                          }`}
                          onClick={() => setSelectedUserId(user.id)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                              <Avatar>
                                <AvatarImage src={user.avatar_url || ""} />
                                <AvatarFallback>
                                  {userName
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")
                                    .toUpperCase()
                                    .slice(0, 2)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <h4 className="font-semibold">{userName}</h4>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              )}

              {searchQuery && !isLoading && users && users.length === 0 && (
                <p className="text-sm text-muted-foreground">Aucun utilisateur trouvé</p>
              )}

              <Button
                onClick={handleCreateConversation}
                disabled={!selectedUserId || isCreating}
                className="w-full"
              >
                {isCreating ? "Création..." : "Démarrer la conversation"}
              </Button>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default NewConversation;
