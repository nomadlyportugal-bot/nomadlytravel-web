import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Star, MessageSquare } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface OwnerReviewWithProfile {
  id: string;
  rating: number;
  comment: string | null;
  created_at: string | null;
  owner_id: string;
  profile?: { id: string; first_name: string | null; avatar_url: string | null } | null;
}

const OwnerTestimonials = () => {
  // Fetch real owner reviews from database
  const { data: ownerReviews, isLoading } = useQuery({
    queryKey: ['owner-reviews'],
    queryFn: async (): Promise<OwnerReviewWithProfile[]> => {
      const { data, error } = await supabase
        .from('owner_reviews')
        .select(`
          id,
          rating,
          comment,
          created_at,
          owner_id
        `)
        .not('comment', 'is', null)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      
      // Fetch profiles separately (use secure public view)
      if (data && data.length > 0) {
        const ownerIds = data.map(r => r.owner_id);
        const { data: profiles } = await supabase
          .from('profiles_public')
          .select('id, first_name, avatar_url')
          .in('id', ownerIds);
        
        return data.map(review => ({
          ...review,
          profile: profiles?.find(p => p.id === review.owner_id)
        })) as OwnerReviewWithProfile[];
      }
      
      return (data || []) as OwnerReviewWithProfile[];
    },
  });

  // If no reviews yet, show honest message
  if (!isLoading && (!ownerReviews || ownerReviews.length === 0)) {
    return (
      <section className="py-20 bg-muted/30">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-6 py-3 rounded-full mb-6">
              <MessageSquare className="h-5 w-5" />
              <span className="font-medium">Témoignages à venir</span>
            </div>
            <h2 className="mb-4">Rejoignez nos premiers propriétaires</h2>
            <p className="text-lg text-muted-foreground mb-6">
              Nomadly est une plateforme nouvelle génération. Soyez parmi les premiers 
              propriétaires à nous rejoindre et partagez ensuite votre expérience ici.
            </p>
            <div className="p-6 bg-card rounded-xl border border-border/50">
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Avantages pionniers :</strong> Les premiers propriétaires 
                bénéficient d'un accompagnement personnalisé et de conditions privilégiées.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-muted/30">
      <div className="container">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="mb-4">Ils nous font confiance</h2>
            <p className="text-lg text-muted-foreground">
              Témoignages authentiques de nos propriétaires
            </p>
          </div>

          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            className="w-full"
          >
            <CarouselContent>
              {ownerReviews?.map((review) => (
                <CarouselItem key={review.id} className="md:basis-1/2 lg:basis-1/3">
                  <Card className="h-full">
                    <CardContent className="flex flex-col gap-4 p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-12 w-12">
                            <AvatarFallback className="bg-primary text-primary-foreground">
                              {review.profile?.first_name?.slice(0, 2).toUpperCase() || "?"}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold">{review.profile?.first_name || "Propriétaire"}</p>
                            <p className="text-xs text-primary">✓ Propriétaire vérifié</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex">
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                        ))}
                        {Array.from({ length: 5 - review.rating }).map((_, i) => (
                          <Star key={`empty-${i}`} className="h-4 w-4 text-muted-foreground/30" />
                        ))}
                      </div>

                      <p className="flex-1 text-sm text-muted-foreground">
                        "{review.comment}"
                      </p>

                      <div className="pt-4 border-t text-xs text-muted-foreground">
                        {review.created_at && new Date(review.created_at).toLocaleDateString('fr-FR', { 
                          month: 'long', 
                          year: 'numeric' 
                        })}
                      </div>
                    </CardContent>
                  </Card>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </div>
      </div>
    </section>
  );
};

export default OwnerTestimonials;
