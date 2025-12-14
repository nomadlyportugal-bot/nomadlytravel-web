import { useEffect } from "react";
import { useTranslation } from "react-i18next";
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
 * 1. localStorage preference (for returning visitors)
 * 2. Browser language (navigator.language)
 * 3. Default: French
 */
export const useLanguageDetection = () => {
  const { i18n } = useTranslation();

  useEffect(() => {
    const detectLanguage = (): SupportedLanguage => {
      // 1. Check localStorage
      const storedLang = localStorage.getItem(STORAGE_KEY);
      if (storedLang && SUPPORTED_LANGUAGES.includes(storedLang as SupportedLanguage)) {
        return storedLang as SupportedLanguage;
      }

      // 2. Detect from browser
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

      // 3. Default to French
      return 'fr';
    };

    const detectedLang = detectLanguage();
    
    if (i18n.language !== detectedLang) {
      i18n.changeLanguage(detectedLang);
      localStorage.setItem(STORAGE_KEY, detectedLang);
    }
  }, [i18n]);

  return {
    currentLanguage: i18n.language as SupportedLanguage,
  };
};

/**
 * Separate hook to sync language with user profile (call after auth is ready)
 */
export const useSyncLanguageWithProfile = (preferredLanguage: string | null | undefined) => {
  const { i18n } = useTranslation();

  useEffect(() => {
    if (preferredLanguage && SUPPORTED_LANGUAGES.includes(preferredLanguage as SupportedLanguage)) {
      if (i18n.language !== preferredLanguage) {
        i18n.changeLanguage(preferredLanguage);
        localStorage.setItem(STORAGE_KEY, preferredLanguage);
      }
    }
  }, [preferredLanguage, i18n]);
};
