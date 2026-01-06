import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Cookie, X, ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export type CookiePreferences = {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
};

const COOKIE_CONSENT_KEY = "nomadly_cookie_consent";
const COOKIE_PREFERENCES_KEY = "nomadly_cookie_preferences";

export const getCookiePreferences = (): CookiePreferences | null => {
  const stored = localStorage.getItem(COOKIE_PREFERENCES_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  }
  return null;
};

export const hasGivenConsent = (): boolean => {
  return localStorage.getItem(COOKIE_CONSENT_KEY) === "true";
};

export const CookieConsent = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [preferences, setPreferences] = useState<CookiePreferences>({
    essential: true,
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    const hasConsented = hasGivenConsent();
    if (!hasConsented) {
      // Delay showing the banner slightly for better UX
      const timer = setTimeout(() => setIsVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const savePreferences = (prefs: CookiePreferences) => {
    localStorage.setItem(COOKIE_CONSENT_KEY, "true");
    localStorage.setItem(COOKIE_PREFERENCES_KEY, JSON.stringify(prefs));
    setIsVisible(false);
    
    // Dispatch event for analytics tracking to listen
    window.dispatchEvent(new CustomEvent("cookieConsentUpdated", { detail: prefs }));
  };

  const handleAcceptAll = () => {
    const allAccepted: CookiePreferences = {
      essential: true,
      analytics: true,
      marketing: true,
    };
    setPreferences(allAccepted);
    savePreferences(allAccepted);
  };

  const handleRejectAll = () => {
    const essentialOnly: CookiePreferences = {
      essential: true,
      analytics: false,
      marketing: false,
    };
    setPreferences(essentialOnly);
    savePreferences(essentialOnly);
  };

  const handleSavePreferences = () => {
    savePreferences(preferences);
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6"
      >
        <Card className="mx-auto max-w-4xl bg-background/95 backdrop-blur-lg border-border shadow-2xl">
          <div className="p-4 md:p-6">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-primary/10">
                  <Cookie className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">
                    Paramètres de confidentialité
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Nous respectons votre vie privée
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="shrink-0"
                onClick={handleRejectAll}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Description */}
            <p className="text-sm text-muted-foreground mb-4">
              Nous utilisons des cookies pour améliorer votre expérience sur notre site. 
              Les cookies essentiels sont nécessaires au fonctionnement du site. 
              Vous pouvez choisir d'accepter ou de refuser les cookies optionnels.
            </p>

            {/* Toggle Details */}
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors mb-4"
            >
              {showDetails ? (
                <>
                  <ChevronUp className="h-4 w-4" />
                  Masquer les détails
                </>
              ) : (
                <>
                  <ChevronDown className="h-4 w-4" />
                  Personnaliser mes choix
                </>
              )}
            </button>

            {/* Cookie Options */}
            <AnimatePresence>
              {showDetails && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="space-y-4 mb-6 p-4 bg-muted/50 rounded-lg">
                    {/* Essential Cookies */}
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-sm">Cookies essentiels</p>
                        <p className="text-xs text-muted-foreground">
                          Nécessaires au fonctionnement du site (authentification, sécurité)
                        </p>
                      </div>
                      <Switch checked disabled className="opacity-50" />
                    </div>

                    {/* Analytics Cookies */}
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-sm">Cookies analytiques</p>
                        <p className="text-xs text-muted-foreground">
                          Nous aident à comprendre comment vous utilisez le site
                        </p>
                      </div>
                      <Switch
                        checked={preferences.analytics}
                        onCheckedChange={(checked) =>
                          setPreferences((prev) => ({ ...prev, analytics: checked }))
                        }
                      />
                    </div>

                    {/* Marketing Cookies */}
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-sm">Cookies marketing</p>
                        <p className="text-xs text-muted-foreground">
                          Permettent de personnaliser les publicités
                        </p>
                      </div>
                      <Switch
                        checked={preferences.marketing}
                        onCheckedChange={(checked) =>
                          setPreferences((prev) => ({ ...prev, marketing: checked }))
                        }
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleRejectAll}
              >
                Refuser tout
              </Button>
              {showDetails ? (
                <Button
                  className="flex-1"
                  onClick={handleSavePreferences}
                >
                  Sauvegarder mes préférences
                </Button>
              ) : (
                <Button
                  className="flex-1"
                  onClick={handleAcceptAll}
                >
                  Accepter tout
                </Button>
              )}
            </div>

            {/* Privacy Policy Link */}
            <p className="text-xs text-muted-foreground text-center mt-4">
              En savoir plus sur notre{" "}
              <a href="/privacy" className="text-primary hover:underline">
                politique de confidentialité
              </a>{" "}
              et notre{" "}
              <a href="/cookies" className="text-primary hover:underline">
                politique des cookies
              </a>
              .
            </p>
          </div>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
};
