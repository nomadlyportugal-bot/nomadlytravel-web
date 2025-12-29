import { Helmet } from "react-helmet";

interface Review {
  author: string;
  datePublished: string;
  reviewBody: string;
  ratingValue: number;
}

interface ReviewStructuredDataProps {
  itemName: string;
  itemType?: string;
  reviews: Review[];
  aggregateRating?: {
    ratingValue: number;
    reviewCount: number;
  };
}

const ReviewStructuredData = ({
  itemName,
  itemType = "Product",
  reviews,
  aggregateRating
}: ReviewStructuredDataProps) => {
  const reviewSchema = {
    "@context": "https://schema.org",
    "@type": itemType,
    "name": itemName,
    ...(aggregateRating && {
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": aggregateRating.ratingValue.toString(),
        "reviewCount": aggregateRating.reviewCount.toString(),
        "bestRating": "5",
        "worstRating": "1"
      }
    }),
    "review": reviews.slice(0, 5).map(review => ({
      "@type": "Review",
      "author": {
        "@type": "Person",
        "name": review.author
      },
      "datePublished": review.datePublished,
      "reviewBody": review.reviewBody,
      "reviewRating": {
        "@type": "Rating",
        "ratingValue": review.ratingValue.toString(),
        "bestRating": "5",
        "worstRating": "1"
      }
    }))
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(reviewSchema)}
      </script>
    </Helmet>
  );
};

export default ReviewStructuredData;
