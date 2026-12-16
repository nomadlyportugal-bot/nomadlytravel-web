import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Cookie, X, ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Capacitor } from "@capacitor/core";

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

    // Listen for reopen event from footer
    const handleReopenConsent = () => {
      setIsVisible(true);
      // Load current preferences if they exist
      const currentPrefs = getCookiePreferences();
      if (currentPrefs) {
        setPreferences(currentPrefs);
      }
    };

    window.addEventListener("reopenCookieConsent", handleReopenConsent);
    return () => {
      window.removeEventListener("reopenCookieConsent", handleReopenConsent);
    };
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

  if (!isVisible || Capacitor.getPlatform() === 'ios') return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 20, opacity: 0 }}
        transition={{ type: "spring", damping: 30, stiffness: 400 }}
        className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-sm z-50"
      >
        <Card className="bg-background/98 backdrop-blur-sm border-border/50 shadow-lg">
          <div className="p-3">
            <div className="flex items-center gap-2 mb-2">
              <Cookie className="h-4 w-4 text-primary shrink-0" />
              <span className="text-sm font-medium">Cookies</span>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 ml-auto"
                onClick={handleRejectAll}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>

            <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
              Nous utilisons des cookies pour améliorer votre expérience.{" "}
              <a href="/privacy" className="underline hover:text-foreground">
                En savoir plus
              </a>
            </p>

            <AnimatePresence>
              {showDetails && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="overflow-hidden"
                >
                  <div className="space-y-2 mb-3 pb-3 border-b border-border">
                    <div className="flex items-center justify-between">
                      <span className="text-xs">Essentiels</span>
                      <Switch checked disabled className="scale-75 opacity-50" />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs">Analytiques</span>
                      <Switch
                        checked={preferences.analytics}
                        onCheckedChange={(checked) =>
                          setPreferences((prev) => ({ ...prev, analytics: checked }))
                        }
                        className="scale-75"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs">Marketing</span>
                      <Switch
                        checked={preferences.marketing}
                        onCheckedChange={(checked) =>
                          setPreferences((prev) => ({ ...prev, marketing: checked }))
                        }
                        className="scale-75"
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                {showDetails ? "Masquer" : "Options"}
              </button>
              
              <div className="flex-1" />

              {showDetails ? (
                <Button onClick={handleSavePreferences} size="sm" className="h-7 text-xs px-3">
                  Sauvegarder
                </Button>
              ) : (
                <>
                  <Button variant="ghost" size="sm" onClick={handleRejectAll} className="h-7 text-xs px-2">
                    Refuser
                  </Button>
                  <Button onClick={handleAcceptAll} size="sm" className="h-7 text-xs px-3">
                    Accepter
                  </Button>
                </>
              )}
            </div>
          </div>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
};
