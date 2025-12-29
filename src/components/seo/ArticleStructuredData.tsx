import { Helmet } from "react-helmet";

const BASE_URL = "https://nomadly.lovable.app";

interface ArticleStructuredDataProps {
  title: string;
  description: string;
  datePublished: string;
  dateModified?: string;
  author?: string;
  image?: string;
  url: string;
  articleType?: "Article" | "BlogPosting" | "NewsArticle" | "TechArticle";
}

const ArticleStructuredData = ({
  title,
  description,
  datePublished,
  dateModified,
  author = "Nomadly",
  image,
  url,
  articleType = "Article"
}: ArticleStructuredDataProps) => {
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": articleType,
    "headline": title,
    "description": description,
    "datePublished": datePublished,
    "dateModified": dateModified || datePublished,
    "author": {
      "@type": "Organization",
      "name": author,
      "url": BASE_URL
    },
    "publisher": {
      "@type": "Organization",
      "name": "Nomadly",
      "logo": {
        "@type": "ImageObject",
        "url": `${BASE_URL}/icon-512.png`
      }
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `${BASE_URL}${url}`
    },
    ...(image && {
      "image": {
        "@type": "ImageObject",
        "url": image
      }
    })
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(articleSchema)}
      </script>
    </Helmet>
  );
};

export default ArticleStructuredData;
