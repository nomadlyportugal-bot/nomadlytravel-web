import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from "@/i18n/config";

// Map browser language codes to supported languages
const BROWSER_LANG_MAP: Record<string, SupportedLanguage> = {
  'fr': 'fr', 'fr-FR': 'fr', 'fr-BE': 'fr', 'fr-CA': 'fr', 'fr-CH': 'fr',
  'en': 'en', 'en-US': 'en', 'en-GB': 'en', 'en-AU': 'en', 'en-CA': 'en',
  'pt': 'pt', 'pt-PT': 'pt', 'pt-BR': 'pt',
  'es': 'es', 'es-ES': 'es', 'es-MX': 'es', 'es-AR': 'es', 'es-CL': 'es',
};

const STORAGE_KEY = "i18n_language";

/**
 * Hook to detect and apply the user's preferred language
 * Priority order:
 * 1. User preference in database (if logged in)
 * 2. localStorage preference (for returning visitors)
 * 3. Browser language (navigator.language)
 * 4. Default: French
 */
export const useLanguageDetection = () => {
  const { i18n } = useTranslation();
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);

  useEffect(() => {
    const detectLanguage = (): SupportedLanguage => {
      // 1. Check user preference in database (highest priority for logged-in users)
      if (user && profile?.preferred_language) {
        const dbLang = profile.preferred_language as SupportedLanguage;
        if (SUPPORTED_LANGUAGES.includes(dbLang)) {
          return dbLang;
        }
      }

      // 2. Check localStorage
      const storedLang = localStorage.getItem(STORAGE_KEY);
      if (storedLang && SUPPORTED_LANGUAGES.includes(storedLang as SupportedLanguage)) {
        return storedLang as SupportedLanguage;
      }

      // 3. Detect from browser
      const browserLang = navigator.language || (navigator as any).userLanguage;
      if (browserLang) {
        // Try exact match first
        if (BROWSER_LANG_MAP[browserLang]) {
          return BROWSER_LANG_MAP[browserLang];
        }
        // Try base language (e.g., 'pt' from 'pt-PT')
        const baseLang = browserLang.split('-')[0];
        if (BROWSER_LANG_MAP[baseLang]) {
          return BROWSER_LANG_MAP[baseLang];
        }
      }

      // 4. Default to French
      return 'fr';
    };

    const detectedLang = detectLanguage();
    
    if (i18n.language !== detectedLang) {
      i18n.changeLanguage(detectedLang);
      localStorage.setItem(STORAGE_KEY, detectedLang);
    }
  }, [user, profile?.preferred_language, i18n]);

  // Function to manually change language (for dashboard selector)
  const changeLanguage = (lang: SupportedLanguage) => {
    i18n.changeLanguage(lang);
    localStorage.setItem(STORAGE_KEY, lang);
  };

  return {
    currentLanguage: i18n.language as SupportedLanguage,
    changeLanguage,
  };
};
