import { Helmet } from "react-helmet";

interface SEOHeadProps {
  title: string;
  description?: string;
  keywords?: string;
  canonicalUrl?: string;
  ogImage?: string;
  /** Alias for ogImage — accepts both `image` and `ogImage` */
  image?: string;
  ogType?: string;
  structuredData?: object | object[];
  noIndex?: boolean;
}

const DEFAULT_DESCRIPTION = "Location de camping-car et van aménagé au Portugal. Algarve, Lisbonne, Porto dès 65€/jour. Location entre particuliers, assurance incluse.";

const SEOHead = ({
  title,
  description = DEFAULT_DESCRIPTION,
  keywords,
  canonicalUrl,
  ogImage,
  image,
  ogType = "website",
  structuredData,
  noIndex = false,
}: SEOHeadProps) => {
  // `image` is an alias for `ogImage` — use whichever is provided, prioritize ogImage
  const resolvedImage = ogImage || image || "https://nomadlytravel.com/og-image.jpg";

  const fullTitle = title.includes("Nomadly")
    ? title
    : `${title} | Nomadly - Location Camping-Car Portugal`;
  const baseUrl = "https://nomadlytravel.com";
  const fullCanonicalUrl = canonicalUrl
    ? canonicalUrl.startsWith("http") ? canonicalUrl : `${baseUrl}${canonicalUrl}`
    : baseUrl;

  // Handle both single object and array of structured data
  const renderStructuredData = () => {
    if (!structuredData) return null;

    if (Array.isArray(structuredData)) {
      return structuredData.map((data, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(data)}
        </script>
      ));
    }

    return (
      <script type="application/ld+json">
        {JSON.stringify(structuredData)}
      </script>
    );
  };

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      <link rel="canonical" href={fullCanonicalUrl} />

      {/* Robots — explicit directive for both indexed and noindex pages */}
      {noIndex
        ? <meta name="robots" content="noindex, nofollow" />
        : <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
      }

      {/* Preconnect for performance */}
      <link rel="preconnect" href="https://kgbhugupimefusruyydl.supabase.co" />
      <link rel="dns-prefetch" href="https://kgbhugupimefusruyydl.supabase.co" />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={fullCanonicalUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={resolvedImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:locale" content="fr_FR" />
      <meta property="og:site_name" content="Nomadly" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={fullCanonicalUrl} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={resolvedImage} />
      <meta name="twitter:site" content="@nomadly" />

      {/* Additional SEO Tags */}
      <meta name="author" content="Nomadly" />
      <meta name="geo.region" content="PT" />
      <meta name="geo.placename" content="Portugal" />

      {/* Structured Data */}
      {renderStructuredData()}
    </Helmet>
  );
};

export default SEOHead;
