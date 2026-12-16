import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Star, Quote } from "lucide-react";
import { useInView } from "react-intersection-observer";
import { useTranslation } from "react-i18next";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

interface ReviewWithProfile {
  id: string;
  rating: number;
  comment: string | null;
  created_at: string | null;
  reviewer_id: string;
  campervan: {
    name: string;
    brand: string;
    model: string;
  } | null;
  profile: {
    first_name: string | null;
    last_name: string | null;
    avatar_url: string | null;
  } | null;
}

const TestimonialsSection = () => {
  const { t } = useTranslation();
  const { ref, inView } = useInView({
    threshold: 0.2,
    triggerOnce: true,
  });

  const { data: reviews, isLoading } = useQuery({
    queryKey: ["homepage-reviews"],
    queryFn: async () => {
      const { data: reviewsData, error } = await supabase
        .from("reviews")
        .select(`
          id,
          rating,
          comment,
          created_at,
          reviewer_id,
          campervan:campervans(name, brand, model)
        `)
        .eq("is_verified", true)
        .not("comment", "is", null)
        .order("created_at", { ascending: false })
        .limit(6);

      if (error) throw error;
      if (!reviewsData || reviewsData.length === 0) return [];

      const reviewerIds = [...new Set(reviewsData.map(r => r.reviewer_id))];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, first_name, last_name, avatar_url")
        .in("id", reviewerIds);

      const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);

      return reviewsData.map(review => ({
        ...review,
        profile: profileMap.get(review.reviewer_id) || null,
      })) as ReviewWithProfile[];
    },
  });

  const averageRating = reviews && reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  // Show placeholder if no reviews
  if (!isLoading && (!reviews || reviews.length === 0)) {
    return (
      <section ref={ref} className="py-24 bg-muted/30">
        <div className="container">
          <div className={`text-center ${inView ? "animate-slide-up" : "opacity-0"}`}>
            <span className="inline-block px-3 py-1 mb-4 text-sm font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 rounded-full">
              {t("testimonials.badge")}
            </span>
            <h2 className="mb-4">{t("testimonials.title")}</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              {t("testimonials.comingSoon")}
            </p>
            <div className="flex justify-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-8 w-8 text-muted-foreground/30" />
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className="py-24 bg-muted/30 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />

      <div className="container relative">
        <div className={`text-center mb-12 ${inView ? "animate-slide-up" : "opacity-0"}`}>
          <span className="inline-block px-3 py-1 mb-4 text-sm font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 rounded-full">
            {t("testimonials.badge")}
          </span>
          <h2 className="mb-4">{t("testimonials.title")}</h2>
          
          {/* Average rating display */}
          {averageRating && (
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 mb-4 px-4">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`h-5 w-5 sm:h-6 sm:w-6 ${
                      i < Math.round(Number(averageRating)) 
                        ? "text-amber-500 fill-amber-500" 
                        : "text-muted-foreground/30"
                    }`} 
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-black">{averageRating}/5</span>
                <span className="text-[11px] sm:text-sm font-bold uppercase tracking-wider text-muted-foreground">
                  {t("testimonials.basedOn", { count: reviews?.length })}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className={`max-w-6xl mx-auto ${inView ? "animate-fade-in stagger-2" : "opacity-0"}`}>
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            className="w-full"
          >
            <CarouselContent className="-ml-4">
              {reviews?.map((review) => (
                <CarouselItem key={review.id} className="pl-4 md:basis-1/2 lg:basis-1/3">
                  <Card className="h-full border-border/50 hover-lift">
                    <CardContent className="p-6">
                      {/* Quote icon */}
                      <Quote className="h-8 w-8 text-primary/20 mb-4" />
                      
                      {/* Rating */}
                      <div className="flex gap-1 mb-4">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`h-4 w-4 ${
                              i < review.rating 
                                ? "text-amber-500 fill-amber-500" 
                                : "text-muted-foreground/30"
                            }`}
                          />
                        ))}
                      </div>

                      {/* Comment */}
                      <p className="text-foreground mb-6 line-clamp-4 leading-relaxed">
                        "{review.comment}"
                      </p>

                      {/* Author */}
                      <div className="flex items-center gap-3 pt-4 border-t border-border/50">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                          {review.profile?.first_name?.[0] || "A"}
                        </div>
                        <div>
                          <p className="font-medium">
                            {review.profile?.first_name || t("testimonials.adventurer")}{" "}
                            {review.profile?.last_name?.[0] ? `${review.profile.last_name[0]}.` : ""}
                          </p>
                          {review.campervan && (
                            <p className="text-xs text-muted-foreground">
                              {review.campervan.brand} {review.campervan.model}
                            </p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="hidden md:flex -left-4" />
            <CarouselNext className="hidden md:flex -right-4" />
          </Carousel>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
