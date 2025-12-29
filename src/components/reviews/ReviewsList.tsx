import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Star, CheckCircle } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Review } from "@/hooks/useReviews";

interface ReviewsListProps {
  reviews: Review[];
}

export const ReviewsList = ({ reviews }: ReviewsListProps) => {
  if (reviews.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Star className="h-12 w-12 mx-auto mb-4 text-muted" />
        <p>Aucun avis pour le moment</p>
        <p className="text-sm">Soyez le premier à donner votre avis !</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <Card key={review.id}>
          <CardContent className="pt-4">
            <div className="flex items-start gap-4">
              <Avatar>
                <AvatarImage src={review.reviewer?.avatar_url || undefined} />
                <AvatarFallback>
                  {review.reviewer?.first_name?.[0] || "U"}
                  {review.reviewer?.last_name?.[0] || ""}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">
                      {review.reviewer?.first_name || "Anonyme"}{" "}
                      {review.reviewer?.last_name?.[0] || ""}.
                    </span>
                    {review.is_verified && (
                      <span className="flex items-center text-xs text-primary">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Vérifié
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(review.created_at), "d MMM yyyy", { locale: fr })}
                  </span>
                </div>
                <div className="flex items-center gap-1 mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${
                        star <= review.rating
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-muted"
                      }`}
                    />
                  ))}
                </div>
                {review.comment && (
                  <p className="text-sm text-muted-foreground">{review.comment}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
