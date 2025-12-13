import { Helmet } from "react-helmet";
import { useLocation } from "react-router-dom";
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from "@/i18n/config";

const BASE_URL = "https://nomadly.lovable.app";

const HreflangTags = () => {
  const location = useLocation();

  // Get the path without language prefix
  const getPathWithoutLang = () => {
    const pathParts = location.pathname.split("/").filter(Boolean);
    if (SUPPORTED_LANGUAGES.includes(pathParts[0] as SupportedLanguage)) {
      return "/" + pathParts.slice(1).join("/");
    }
    return location.pathname;
  };

  const basePath = getPathWithoutLang();

  // Generate URL for each language
  const getUrlForLang = (lang: SupportedLanguage) => {
    if (lang === "fr") {
      return `${BASE_URL}${basePath}`;
    }
    return `${BASE_URL}/${lang}${basePath}`;
  };

  return (
    <Helmet>
      {/* hreflang tags for all supported languages */}
      {SUPPORTED_LANGUAGES.map((lang) => (
        <link
          key={lang}
          rel="alternate"
          hrefLang={lang}
          href={getUrlForLang(lang)}
        />
      ))}
      {/* x-default for search engines */}
      <link
        rel="alternate"
        hrefLang="x-default"
        href={getUrlForLang("fr")}
      />
    </Helmet>
  );
};

export default HreflangTags;
