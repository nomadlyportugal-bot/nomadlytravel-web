import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { PostFeed } from "@/components/community/PostFeed";
import { CreatePostDialog } from "@/components/community/CreatePostDialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SEOHead from "@/components/SEOHead";

const Community = () => {
  const [selectedType, setSelectedType] = useState<string | undefined>(undefined);

  return (
    <div className="min-h-screen">
      <SEOHead 
        title="La Tribu Nomadly - Communauté de voyageurs en camping-car"
        description="Rejoignez la communauté Nomadly, partagez vos expériences, posez vos questions et découvrez les aventures des autres voyageurs"
      />
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">La Tribu Nomadly</h1>
          <p className="text-lg text-muted-foreground">
            Partagez, échangez et découvrez avec la communauté
          </p>
        </div>

        <Tabs value={selectedType || "all"} onValueChange={(v) => setSelectedType(v === "all" ? undefined : v)}>
          <TabsList className="mb-6">
            <TabsTrigger value="all">Tout</TabsTrigger>
            <TabsTrigger value="experience">🌍 Expériences</TabsTrigger>
            <TabsTrigger value="question">❓ Questions</TabsTrigger>
            <TabsTrigger value="advice">💡 Astuces</TabsTrigger>
            <TabsTrigger value="photo">📸 Photos</TabsTrigger>
          </TabsList>

          <TabsContent value={selectedType || "all"}>
            <PostFeed filters={{ postType: selectedType }} />
          </TabsContent>
        </Tabs>

        <CreatePostDialog />
      </main>
      <Footer />
    </div>
  );
};

export default Community;
