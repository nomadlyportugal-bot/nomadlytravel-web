import { Card, CardContent } from "@/components/ui/card";
import { Star, MapPin, MessageSquare } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface ReviewWithProfile {
  id: string;
  rating: number;
  comment: string | null;
  created_at: string | null;
  is_verified: boolean | null;
  campervan_id: string;
  reviewer_id: string;
  campervans: { name: string; location_city: string } | null;
  profile?: { id: string; first_name: string | null } | null;
}

const TestimonialsSection = () => {
  // Fetch real reviews from database
  const { data: reviews, isLoading } = useQuery({
    queryKey: ['public-reviews'],
    queryFn: async (): Promise<ReviewWithProfile[]> => {
      const { data, error } = await supabase
        .from('reviews')
        .select(`
          id,
          rating,
          comment,
          created_at,
          is_verified,
          campervan_id,
          reviewer_id,
          campervans (
            name,
            location_city
          )
        `)
        .eq('is_verified', true)
        .not('comment', 'is', null)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      
      // Fetch profiles separately
      if (data && data.length > 0) {
        const reviewerIds = data.map(r => r.reviewer_id);
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, first_name')
          .in('id', reviewerIds);
        
        return data.map(review => ({
          ...review,
          profile: profiles?.find(p => p.id === review.reviewer_id)
        })) as ReviewWithProfile[];
      }
      
      return (data || []) as ReviewWithProfile[];
    },
  });

  // Calculate average rating
  const averageRating = reviews?.length 
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  // If no reviews yet, show honest "coming soon" message
  if (!isLoading && (!reviews || reviews.length === 0)) {
    return (
      <section className="py-20 bg-background">
        <div className="container">
          <div className="text-center animate-fade-in">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-6 py-3 rounded-full mb-6">
              <MessageSquare className="h-5 w-5" />
              <span className="font-medium">Avis à venir</span>
            </div>
            <h2 className="mb-4">Bientôt, vos témoignages ici</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Nomadly est une nouvelle plateforme. Les premiers avis de nos voyageurs 
              apparaîtront ici après leurs aventures. Soyez parmi les premiers à partager 
              votre expérience !
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-background">
      <div className="container">
        <div className="text-center mb-8 animate-fade-in">
          {averageRating && reviews && reviews.length > 0 && (
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-6 py-3 rounded-full mb-6 text-lg font-bold">
              <Star className="h-6 w-6 fill-primary" />
              <span>{averageRating}/5 basé sur {reviews.length} avis vérifiés</span>
              <Star className="h-6 w-6 fill-primary" />
            </div>
          )}
          <h2 className="mb-4">Ce que disent nos voyageurs</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Avis authentiques de notre communauté
          </p>
        </div>

        <div className="max-w-5xl mx-auto">
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            className="w-full"
          >
            <CarouselContent>
              {reviews?.map((review) => (
                <CarouselItem key={review.id} className="md:basis-1/2 lg:basis-1/2">
                  <Card className="h-full border-border/50">
                    <CardContent className="p-6">
                      {/* Rating */}
                      <div className="flex gap-1 mb-4">
                        {[...Array(review.rating)].map((_, i) => (
                          <Star
                            key={i}
                            className="h-5 w-5 fill-primary text-primary"
                          />
                        ))}
                        {[...Array(5 - review.rating)].map((_, i) => (
                          <Star
                            key={`empty-${i}`}
                            className="h-5 w-5 text-muted-foreground/30"
                          />
                        ))}
                      </div>

                      {/* Comment */}
                      <p className="text-muted-foreground mb-6 leading-relaxed">
                        "{review.comment}"
                      </p>

                      {/* Author info */}
                      <div className="border-t border-border/50 pt-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-semibold">
                              {review.profile?.first_name || "Voyageur"}
                            </p>
                            {review.is_verified && (
                              <span className="text-xs text-primary">✓ Avis vérifié</span>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="flex items-center gap-1 text-sm text-muted-foreground mb-1">
                              <MapPin className="h-3 w-3" />
                              <span>{review.campervans?.name}</span>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {review.created_at && new Date(review.created_at).toLocaleDateString('fr-FR', { 
                                month: 'long', 
                                year: 'numeric' 
                              })}
                            </p>
                          </div>
                        </div>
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

export default TestimonialsSection;
