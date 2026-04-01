import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import ItineraryCard from "@/components/ItineraryCard";
import { useItineraries } from "@/hooks/useItineraries";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Sparkles } from "lucide-react";

const itinerariesStructuredData = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  "name": "Itinéraires Camping-Car Portugal",
  "description": "Collection d'itinéraires pour road trips en camping-car au Portugal",
  "itemListOrder": "https://schema.org/ItemListOrderDescending",
  "numberOfItems": 100
};

const Itineraries = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [difficulty, setDifficulty] = useState<string>("all");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const filters = {
    difficulty: difficulty !== "all" ? difficulty : undefined,
    tags: selectedTags.length > 0 ? selectedTags : undefined,
  };

  const { data: itineraries, isLoading } = useItineraries(filters);

  const availableTags = ["Nature", "Culture", "Plage", "Montagne", "Gastronomie", "Aventure"];

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const filteredItineraries = itineraries?.filter((itinerary) =>
    searchTerm === "" ||
    itinerary.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    itinerary.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title="Itinéraires Camping-Car Portugal - Road Trips Exclusifs"
        description="Découvrez +100 itinéraires pour votre road trip au Portugal. Routes côtières, parcs naturels, villages authentiques. Créez ou téléchargez gratuitement !"
        keywords="itinéraire camping-car Portugal, road trip Algarve, route côte atlantique, Peneda-Gerês camping-car, parcours Portugal van"
        canonicalUrl="/itineraries"
        structuredData={itinerariesStructuredData}
      />
      <Navbar />
      <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
        {/* Hero Section */}
        <section className="py-16 bg-gradient-to-br from-primary/10 via-background to-background">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-3xl mx-auto animate-fade-in">
              <h1 className="mb-4">Itinéraires au Portugal</h1>
              <p className="text-xl text-muted-foreground mb-8 text-balance">
                Découvrez des parcours uniques créés par notre communauté de voyageurs
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" onClick={() => navigate("/itineraries/create")}>
                  <Plus className="mr-2 h-5 w-5" />
                  Créer un itinéraire
                </Button>
                <Button size="lg" variant="outline" onClick={() => navigate("/itineraries/create?ai=true")}>
                  <Sparkles className="mr-2 h-5 w-5" />
                  Générer avec l'IA
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Filters */}
        <section className="py-8 bg-muted/30 border-y">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-[1fr_auto_auto] gap-4 items-end">
              <div>
                <label className="text-sm font-medium mb-2 block">Rechercher</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Nom ou description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <div className="min-w-[200px]">
                <label className="text-sm font-medium mb-2 block">Difficulté</label>
                <Select value={difficulty} onValueChange={setDifficulty}>
                  <SelectTrigger>
                    <SelectValue placeholder="Toutes" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes</SelectItem>
                    <SelectItem value="easy">Facile</SelectItem>
                    <SelectItem value="moderate">Modéré</SelectItem>
                    <SelectItem value="hard">Difficile</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("");
                  setDifficulty("all");
                  setSelectedTags([]);
                }}
              >
                Réinitialiser
              </Button>
            </div>

            {/* Tags */}
            <div className="mt-4">
              <label className="text-sm font-medium mb-2 block">Tags</label>
              <div className="flex flex-wrap gap-2">
                {availableTags.map((tag) => (
                  <Badge
                    key={tag}
                    variant={selectedTags.includes(tag) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => toggleTag(tag)}
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Results */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            {isLoading && (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="space-y-4">
                    <Skeleton className="h-48 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                ))}
              </div>
            )}

            {!isLoading && (!filteredItineraries || filteredItineraries.length === 0) && (
              <Card className="p-12 text-center">
                <div className="max-w-md mx-auto">
                  <Sparkles className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-xl font-bold mb-2">Aucun itinéraire trouvé</h3>
                  <p className="text-muted-foreground mb-6">
                    Essayez de modifier vos filtres ou créez votre propre itinéraire !
                  </p>
                  <Button onClick={() => navigate("/itineraries/create")}>
                    <Plus className="mr-2 h-4 w-4" />
                    Créer un itinéraire
                  </Button>
                </div>
              </Card>
            )}

            {!isLoading && filteredItineraries && filteredItineraries.length > 0 && (
              <>
                <div className="mb-6 text-sm text-muted-foreground">
                  {filteredItineraries.length} itinéraire(s) trouvé(s)
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {filteredItineraries.map((itinerary, index) => (
                    <ItineraryCard
                      key={itinerary.id}
                      itinerary={itinerary}
                      index={index}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Itineraries;
