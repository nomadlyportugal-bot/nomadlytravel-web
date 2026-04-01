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

interface Translation {
  language: 'en' | 'pt' | 'es' | 'fr' | 'de' | 'nl' | 'it';
  name: string;
  description: string;
}

interface TranslationsSectionProps {
  translations: Translation[];
  onChange: (translations: Translation[]) => void;
  sourceName?: string;
  sourceDescription?: string;
}

const LANGUAGES = [
  { code: 'en' as const, label: 'English', flag: '🇬🇧' },
  { code: 'pt' as const, label: 'Português', flag: '🇵🇹' },
  { code: 'es' as const, label: 'Español', flag: '🇪🇸' },
  { code: 'fr' as const, label: 'Français', flag: '🇫🇷' },
  { code: 'de' as const, label: 'Deutsch', flag: '🇩🇪' },
  { code: 'nl' as const, label: 'Nederlands', flag: '🇳🇱' },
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
    // Initialize with empty translations for each language if not provided
    const initializedTranslations = LANGUAGES.map(lang => {
      const existing = translations.find(t => t.language === lang.code);
      return existing || { language: lang.code, name: '', description: '' };
    });
    setLocalTranslations(initializedTranslations);
  }, [translations]);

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
          target_languages: LANGUAGES.map(l => l.code)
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
          description: "Les champs ont été remplis par l'IA.",
        });
      }
    } catch (error: any) {
      console.error("AI Translation error:", error);
      toast({
        variant: "destructive",
        title: "Erreur de traduction",
        description: error.message || "Une erreur est survenue lors de la traduction par l'IA.",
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
          <Languages className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold">Traductions AI</h3>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAiTranslate}
            disabled={isTranslating}
            className="gap-2 border-primary/20 hover:bg-primary/5"
          >
            {isTranslating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 text-emerald-500" />
            )}
            Traduction Automatique (IA)
          </Button>
          {filledCount > 0 && (
            <Badge variant="secondary" className="text-xs">
              {filledCount}/3 langues
            </Badge>
          )}
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        Utilisez l'IA pour générer des traductions professionnelles en anglais, portugais et espagnol.
      </p>

      <Accordion type="multiple" className="w-full">
        {LANGUAGES.map((lang) => {
          const translation = getTranslation(lang.code);
          const isFilled = translation.name.trim().length > 0;

          return (
            <AccordionItem key={lang.code} value={lang.code}>
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{lang.flag}</span>
                  <span>{lang.label}</span>
                  {isFilled && (
                    <Badge variant="secondary" className="ml-2 text-xs">
                      Traduit
                    </Badge>
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor={`name-${lang.code}`}>
                    Titre de l'annonce
                  </Label>
                  <Input
                    id={`name-${lang.code}`}
                    placeholder={`Titre en ${lang.label}...`}
                    value={translation.name}
                    onChange={(e) => handleChange(lang.code, 'name', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor={`description-${lang.code}`}>
                    Description
                  </Label>
                  <Textarea
                    id={`description-${lang.code}`}
                    placeholder={`Description en ${lang.label}...`}
                    value={translation.description}
                    onChange={(e) => handleChange(lang.code, 'description', e.target.value)}
                    rows={4}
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
