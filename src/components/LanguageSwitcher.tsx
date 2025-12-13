import { useTranslation } from "react-i18next";
import { useNavigate, useLocation } from "react-router-dom";
import { Globe } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  SUPPORTED_LANGUAGES,
  LANGUAGE_NAMES,
  LANGUAGE_FLAGS,
  type SupportedLanguage,
} from "@/i18n/config";

interface LanguageSwitcherProps {
  variant?: "default" | "ghost" | "outline";
  showLabel?: boolean;
}

const LanguageSwitcher = ({ variant = "ghost", showLabel = false }: LanguageSwitcherProps) => {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const currentLang = i18n.language as SupportedLanguage;

  const changeLanguage = (lang: SupportedLanguage) => {
    // Update i18n language
    i18n.changeLanguage(lang);

    // Update URL with new language prefix
    const pathParts = location.pathname.split("/").filter(Boolean);
    
    // Check if first part is a language code
    if (SUPPORTED_LANGUAGES.includes(pathParts[0] as SupportedLanguage)) {
      pathParts[0] = lang;
    } else {
      pathParts.unshift(lang);
    }

    // Default language (fr) uses root path without prefix
    const newPath = lang === "fr" 
      ? "/" + pathParts.slice(1).join("/")
      : "/" + pathParts.join("/");

    navigate(newPath || "/");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} size="sm" className="gap-2">
          <Globe className="h-4 w-4" />
          {showLabel && (
            <span className="hidden sm:inline">
              {LANGUAGE_FLAGS[currentLang]} {LANGUAGE_NAMES[currentLang]}
            </span>
          )}
          {!showLabel && (
            <span>{LANGUAGE_FLAGS[currentLang]}</span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {SUPPORTED_LANGUAGES.map((lang) => (
          <DropdownMenuItem
            key={lang}
            onClick={() => changeLanguage(lang)}
            className={currentLang === lang ? "bg-accent" : ""}
          >
            <span className="mr-2">{LANGUAGE_FLAGS[lang]}</span>
            {LANGUAGE_NAMES[lang]}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default LanguageSwitcher;
