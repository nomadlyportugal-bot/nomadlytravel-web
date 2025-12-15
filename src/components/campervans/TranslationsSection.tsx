import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Globe, Languages } from "lucide-react";

interface Translation {
  language: 'en' | 'pt' | 'es';
  name: string;
  description: string;
}

interface TranslationsSectionProps {
  translations: Translation[];
  onChange: (translations: Translation[]) => void;
}

const LANGUAGES = [
  { code: 'en' as const, label: 'English', flag: '🇬🇧' },
  { code: 'pt' as const, label: 'Português', flag: '🇵🇹' },
  { code: 'es' as const, label: 'Español', flag: '🇪🇸' },
];

export const TranslationsSection = ({ translations, onChange }: TranslationsSectionProps) => {
  const { t } = useTranslation();
  const [localTranslations, setLocalTranslations] = useState<Translation[]>(translations);

  useEffect(() => {
    // Initialize with empty translations for each language if not provided
    const initializedTranslations = LANGUAGES.map(lang => {
      const existing = translations.find(t => t.language === lang.code);
      return existing || { language: lang.code, name: '', description: '' };
    });
    setLocalTranslations(initializedTranslations);
  }, [translations]);

  const handleChange = (language: 'en' | 'pt' | 'es', field: 'name' | 'description', value: string) => {
    const updated = localTranslations.map(t => 
      t.language === language ? { ...t, [field]: value } : t
    );
    setLocalTranslations(updated);
    onChange(updated);
  };

  const getTranslation = (language: 'en' | 'pt' | 'es') => {
    return localTranslations.find(t => t.language === language) || { language, name: '', description: '' };
  };

  const filledCount = localTranslations.filter(t => t.name.trim()).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Languages className="h-5 w-5 text-primary" />
          <h3 className="text-lg font-semibold">Traductions (optionnel)</h3>
        </div>
        {filledCount > 0 && (
          <Badge variant="secondary" className="text-xs">
            {filledCount}/3 langues
          </Badge>
        )}
      </div>
      
      <p className="text-sm text-muted-foreground">
        Ajoutez des traductions pour que votre annonce soit visible par plus de voyageurs internationaux.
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
                    <Badge variant="outline" className="ml-2 text-xs bg-green-50 text-green-700 border-green-200">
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
