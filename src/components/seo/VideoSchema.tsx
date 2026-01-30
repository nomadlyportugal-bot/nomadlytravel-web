import { Helmet } from "react-helmet";

const BASE_URL = "https://nomadly.lovable.app";

/**
 * Video Schema - Optimisé pour les Rich Snippets Vidéo Google
 * Permet d'afficher des vignettes vidéo dans les résultats de recherche
 */

interface VideoSchemaProps {
  name?: string;
  description?: string;
  thumbnailUrl?: string;
  uploadDate?: string;
  duration?: string;
  contentUrl?: string;
}

const VideoSchema = ({
  name = "Comment louer un camping-car pas cher au Portugal - Nomadly",
  description = "Découvrez comment louer un camping-car ou van aménagé pas cher au Portugal avec Nomadly. Location entre particuliers en Algarve, Lisbonne, Porto. Meilleur prix garanti.",
  thumbnailUrl = `${BASE_URL}/og-image.jpg`,
  uploadDate = "2024-01-01",
  duration = "PT3M30S",
  contentUrl = `${BASE_URL}/videos/location-camping-car-portugal.mp4`
}: VideoSchemaProps) => {
  const videoSchema = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    "name": name,
    "description": description,
    "thumbnailUrl": thumbnailUrl,
    "uploadDate": uploadDate,
    "duration": duration,
    "contentUrl": contentUrl,
    "embedUrl": contentUrl,
    "publisher": {
      "@type": "Organization",
      "name": "Nomadly",
      "logo": {
        "@type": "ImageObject",
        "url": `${BASE_URL}/icon-512.png`
      }
    },
    "potentialAction": {
      "@type": "WatchAction",
      "target": `${BASE_URL}/`
    }
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(videoSchema)}
      </script>
    </Helmet>
  );
};

export default VideoSchema;
