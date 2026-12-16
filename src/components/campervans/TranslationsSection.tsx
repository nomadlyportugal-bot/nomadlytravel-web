import { useEffect, useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Languages, Sparkles, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { SUPPORTED_LANGUAGES } from "@/i18n/config";

interface Translation {
  language: typeof SUPPORTED_LANGUAGES[number];
  name: string;
  description: string;
}

interface TranslationsSectionProps {
  translations: Translation[];
  onChange: (translations: Translation[]) => void;
  sourceName?: string;
  sourceDescription?: string;
}

const LANGUAGES_CONFIG = [
  { code: 'en' as const, label: 'English', flag: '🇬🇧' },
  { code: 'pt' as const, label: 'Português', flag: '🇵🇹' },
  { code: 'es' as const, label: 'Español', flag: '🇪🇸' },
  { code: 'de' as const, label: 'Deutsch', flag: '🇩🇪' },
  { code: 'it' as const, label: 'Italiano', flag: '🇮🇹' },
];

export const TranslationsSection = ({
  translations,
  onChange,
  sourceName = "",
  sourceDescription = ""
}: TranslationsSectionProps) => {
  const [localTranslations, setLocalTranslations] = useState<Translation[]>(translations);
  const [isTranslating, setIsTranslating] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Initialize with empty translations for each supported language
    // DO NOT call onChange here — it causes a re-render loop that auto-submits the form
    const initializedTranslations = LANGUAGES_CONFIG.map(lang => {
      const existing = translations.find(t => t.language === lang.code);
      return existing || { language: lang.code, name: '', description: '' };
    });
    setLocalTranslations(initializedTranslations);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (language: Translation['language'], field: 'name' | 'description', value: string) => {
    const updated = localTranslations.map(t =>
      t.language === language ? { ...t, [field]: value } : t
    );
    setLocalTranslations(updated);
    onChange(updated);
  };

  const handleAiTranslate = async () => {
    if (!sourceName && !sourceDescription) {
      toast({
        variant: "destructive",
        title: "Contenu manquant",
        description: "Veuillez d'abord remplir le nom et la description dans l'onglet Informations.",
      });
      return;
    }

    setIsTranslating(true);
    try {
      const { data, error } = await supabase.functions.invoke('translate-campervan', {
        body: {
          name: sourceName,
          description: sourceDescription,
          target_languages: LANGUAGES_CONFIG.map(l => l.code)
        }
      });

      if (error) throw error;

      if (data?.translations) {
        const updatedTranslations = localTranslations.map(t => {
          const aiTranslation = data.translations.find((ai: any) => ai.language === t.language);
          if (aiTranslation) {
            return {
              ...t,
              name: aiTranslation.name,
              description: aiTranslation.description
            };
          }
          return t;
        });

        setLocalTranslations(updatedTranslations);
        onChange(updatedTranslations);
        toast({
          title: "Traduction terminée",
          description: "Les champs ont été remplis par l'IA Nomadly.",
        });
      }
    } catch (error: any) {
      console.error("AI Translation error:", error);
      toast({
        variant: "destructive",
        title: "Désolé, une erreur est survenue",
        description: error.message?.includes("Gemini") 
          ? "L'IA Gemini rencontre un problème ou la clé API est mal configurée."
          : "Généralement lié à une clé API ou une connexion instable. Réessayez dans un instant.",
      });
    } finally {
      setIsTranslating(false);
    }
  };

  const getTranslation = (language: Translation['language']) => {
    return localTranslations.find(t => t.language === language) || { language, name: '', description: '' };
  };

  const filledCount = localTranslations.filter(t => t.name.trim()).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Languages className="h-5 w-5 text-slate-900" />
          <h3 className="text-lg font-bold">Traduction Automatique</h3>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAiTranslate}
            disabled={isTranslating}
            className="h-10 px-4 rounded-xl border-slate-200 hover:border-slate-900 transition-all gap-2"
          >
            {isTranslating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 text-emerald-500" />
            )}
            Traduire via l'IA
          </Button>
          {filledCount > 0 && (
            <Badge className="bg-slate-900 text-white border-none rounded-full h-6">
              {filledCount}/3 langues
            </Badge>
          )}
        </div>
      </div>

      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
        Accélérez votre mise en ligne en traduisant votre annonce en un clic.
      </p>

      <Accordion type="multiple" className="w-full space-y-3">
        {LANGUAGES_CONFIG.map((lang) => {
          const translation = getTranslation(lang.code);
          const isFilled = translation.name.trim().length > 0;

          return (
            <AccordionItem key={lang.code} value={lang.code} className="border border-slate-100 rounded-2xl px-4 overflow-hidden shadow-sm">
              <AccordionTrigger className="hover:no-underline py-4">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{lang.flag}</span>
                  <span className="font-bold text-slate-900">{lang.label}</span>
                  {isFilled && (
                    <Badge variant="outline" className="ml-2 text-[9px] font-black uppercase tracking-widest bg-emerald-50 text-emerald-700 border-emerald-100">
                      Vérifié
                    </Badge>
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-6 pt-2 pb-6">
                <div className="space-y-2">
                  <Label htmlFor={`name-${lang.code}`} className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Titre
                  </Label>
                  <Input
                    id={`name-${lang.code}`}
                    placeholder={`Titre en ${lang.label}...`}
                    value={translation.name}
                    onChange={(e) => handleChange(lang.code, 'name', e.target.value)}
                    className="h-12 rounded-xl border-slate-200 focus:border-slate-900"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor={`description-${lang.code}`} className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    Description
                  </Label>
                  <Textarea
                    id={`description-${lang.code}`}
                    placeholder={`Description détaillée en ${lang.label}...`}
                    value={translation.description}
                    onChange={(e) => handleChange(lang.code, 'description', e.target.value)}
                    rows={6}
                    className="rounded-xl border-slate-200 focus:border-slate-900 resize-none leading-relaxed"
                  />
                </div>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </div>
  );
};
