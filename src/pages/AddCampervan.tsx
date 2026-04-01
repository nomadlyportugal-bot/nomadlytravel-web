
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreateCampervan } from "@/hooks/useOwnerCampervans";
import { ArrowLeft, ArrowRight, Check, Info, MapPin, Euro, Image as ImageIcon, Package, Languages, Scan, Smartphone, ShieldCheck, ExternalLink, Loader2, Home, Lightbulb, Map as MapIcon, Sparkles } from "lucide-react";
import { PhotoUploader } from "@/components/campervans/PhotoUploader";
import {
  uploadCampervanPhoto,
  uploadMultipleCampervanPhotos,
  uploadVirtualTour
} from "@/lib/storage-utils";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { PeriodPricingDialog } from "@/components/campervans/PeriodPricingDialog";
import { PricingPeriodCard } from "@/components/campervans/PricingPeriodCard";
import { OptionSelector } from "@/components/campervans/OptionSelector";
import { PricingPeriod } from "@/hooks/useCampervanPricing";
import { validatePeriodOverlap } from "@/hooks/useCampervanPricing";
import { InlineAuthForm } from "@/components/campervans/InlineAuthForm";
import { useAuth } from "@/hooks/useAuth";
import { useFormPersistence } from "@/hooks/useFormPersistence";
import LocationSearch from "@/components/LocationSearch";
import { TranslationsSection } from "@/components/campervans/TranslationsSection";
import NomadlyScanner from "@/integrations/capacitor/NomadlyScanner";
import { Capacitor } from "@capacitor/core";
import { usePlateLookup } from "@/hooks/usePlateLookup";
import DraggableLocationMap from "@/components/campervans/DraggableLocationMap";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import CampervanCard from "@/components/CampervanCard";
import { Campervan } from "@/hooks/useCampervans";

const formSchema = z.object({
  name: z.string().min(3, "Le nom doit contenir au moins 3 caractères"),
  brand: z.string().min(2, "La marque est requise"),
  model: z.string().min(2, "Le modèle est requis"),
  year: z.coerce.number().min(1990, "L'année doit être >= 1990").max(new Date().getFullYear() + 1),
  license_plate: z.string().min(2, "La plaque d'immatriculation est requise"),
  capacity: z.coerce.number().min(1, "La capacité doit être >= 1").max(10),
  price_per_day: z.coerce.number().min(10, "Le prix doit être >= 10€"),
  location_city: z.string().min(2, "La ville est requise"),
  location_country: z.string().min(2, "Le pays est requis"),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  description: z.string().min(20, "La description doit contenir au moins 20 caractères"),
  video_url: z.string().url("Lien invalide").optional().or(z.literal("")),
  virtual_tour_url: z.string().url("Lien invalide").optional().or(z.literal("")),
  virtual_tour_json_url: z.string().url("Lien invalide").optional().or(z.literal("")),
  is_for_sale: z.boolean().default(false),
  sale_price: z.coerce.number().optional(),
  uses_platform_insurance: z.boolean().default(false),
  pass_insurance_cost_to_renter: z.boolean().default(false),
  is_electric: z.boolean().default(false),
});

type FormValues = z.infer<typeof formSchema>;

interface PhotoFile {
  file: File;
  preview: string;
  order: number;
}

const steps = [
  { id: 1, title: "Démarrage Express", icon: Sparkles },
  { id: 2, title: "Visuels & Lieu", icon: ImageIcon },
  { id: 3, title: "Logistique", icon: Euro },
  { id: 4, title: "Publication", icon: Check },
];

interface Translation {
  language: 'en' | 'pt' | 'es' | 'fr' | 'de' | 'nl' | 'it';
  name: string;
  description: string;
}

const AddCampervan = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const createCampervan = useCreateCampervan();
  const { user, loading: authLoading } = useAuth();
  const { saveFormData, loadFormData, clearFormData } = useFormPersistence();
  const [verificationChecked, setVerificationChecked] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [photos, setPhotos] = useState<PhotoFile[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [pricingPeriods, setPricingPeriods] = useState<Omit<PricingPeriod, "id" | "campervan_id">[]>([]);
  const [selectedOptions, setSelectedOptions] = useState<Array<{
    name: string;
    icon: string;
    isPaid: boolean;
    price: number;
  }>>([]);
  const [periodDialogOpen, setPeriodDialogOpen] = useState(false);
  const { lookupPlate, isLoading: isPlateLoading } = usePlateLookup();
  const [translations, setTranslations] = useState<Translation[]>([
    { language: 'en', name: '', description: '' },
    { language: 'pt', name: '', description: '' },
    { language: 'es', name: '', description: '' },
    { language: 'fr', name: '', description: '' },
    { language: 'de', name: '', description: '' },
    { language: 'nl', name: '', description: '' },
    { language: 'it', name: '', description: '' },
  ]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      brand: "",
      model: "",
      year: new Date().getFullYear(),
      license_plate: "",
      capacity: 2,
      price_per_day: 50,
      location_city: "",
      location_country: "",
      description: "",
      video_url: "",
      virtual_tour_url: "",
      virtual_tour_json_url: "",
      is_for_sale: false,
      sale_price: undefined,
      uses_platform_insurance: false,
      pass_insurance_cost_to_renter: false,
      is_electric: false,
    },
  });

  // NOUVEAU: Génération de l'aperçu en direct
  const watchedValues = form.watch();
  const previewCampervan: Campervan = {
    id: "preview-id",
    name: watchedValues.name || "Mon futur camping-car",
    brand: watchedValues.brand || "Marque",
    model: watchedValues.model || "Modèle",
    year: watchedValues.year || new Date().getFullYear(),
    capacity: watchedValues.capacity || 2,
    price_per_day: watchedValues.price_per_day || 0,
    location_city: watchedValues.location_city || "Ville",
    location_country: watchedValues.location_country || "Pays",
    main_photo_url: photos.length > 0 ? photos[0].preview : null,
    description: watchedValues.description || null,
    is_active: true,
    is_featured: false,
    is_electric: watchedValues.is_electric,
    video_url: watchedValues.video_url || null,
    virtual_tour_url: watchedValues.virtual_tour_url || null,
    is_for_sale: watchedValues.is_for_sale,
    sale_price: watchedValues.sale_price || null,
  };

  useEffect(() => {
    if (user && !authLoading) {
      setVerificationChecked(true);
    }
  }, [user, authLoading]);

  useEffect(() => {
    const draft = loadFormData();
    if (draft) {
      Object.keys(draft.formValues).forEach((key) => {
        form.setValue(key as keyof FormValues, draft.formValues[key]);
      });

      const restoredPhotos = draft.photos.map((p, index) => ({
        file: new File([], p.name, { type: p.type }),
        preview: p.preview,
        order: index,
      }));
      setPhotos(restoredPhotos);

      setPricingPeriods(draft.pricingPeriods);
      setSelectedOptions(draft.selectedOptions);
      setCurrentStep(draft.currentStep);
    }
  }, []);

  useEffect(() => {
    if (currentStep > 1) {
      const formValues = form.getValues();
      const photosData = photos.map(p => ({
        preview: p.preview,
        order: p.order,
        name: p.file.name,
        size: p.file.size,
        type: p.file.type,
      }));

      saveFormData({
        formValues,
        photos: photosData,
        pricingPeriods,
        selectedOptions,
        currentStep,
        timestamp: Date.now(),
      });
    }
  }, [currentStep, pricingPeriods, selectedOptions]);

  const handleStartScan = async () => {
    try {
      const result = await NomadlyScanner.startScan({
        mode: 'lidar',
        tourName: form.getValues('name') || 'Mon Camping-Car'
      });
    } catch (error: any) {
      console.error("Scan error:", error);
      const errorMsg = error?.message || error?.errorMessage || String(error);
      toast({
        variant: "destructive",
        title: "Scanner non disponible",
        description: errorMsg,
      });
    }
  };

  const handleStartInteriorScan = async () => {
    try {
      // Pour les véhicules, on utilise la photogrammétrie/360 réaliste plutôt que RoomPlan
      await NomadlyScanner.startScan({
        mode: 'panorama360',
        tourName: (form.getValues('name') || 'Mon Camping-Car') + ' - Intérieur'
      });
    } catch (error: any) {
      console.error("Interior scan error:", error);
      const errorMsg = error?.message || error?.errorMessage || String(error);
      toast({
        variant: "destructive",
        title: "Scanner intérieur non disponible",
        description: errorMsg,
      });
    }
  };

  useEffect(() => {
    const setupListener = async () => {
      await NomadlyScanner.addListener('scanComplete', (data) => {
        if (data.url) {
          form.setValue('virtual_tour_url', data.url);
          // @ts-ignore - Handle metadata if present
          if (data.metadataUrl) {
            form.setValue('virtual_tour_json_url', data.metadataUrl);
          }
          toast({
            title: "Visite 3D capturée !",
            description: "Le modèle réaliste a été ajouté avec succès.",
          });
        }
      });
    };
    setupListener();
  }, []);

  const validateStep = async (step: number): Promise<boolean> => {
    let fields: (keyof FormValues)[] = [];

    switch (step) {
      case 1:
        fields = ["license_plate", "name", "brand", "model", "year", "capacity", "description"];
        break;
      case 2:
        fields = ["location_city", "location_country"];
        break;
      case 3:
        fields = ["price_per_day"];
        if (form.getValues('is_for_sale')) {
          fields.push("sale_price");
        }
        break;
      case 4:
        return true;
    }

    const result = await form.trigger(fields);
    return result;
  };

  const nextStep = async () => {
    const isValid = await validateStep(currentStep);

    // NOUVEAU: Si on quitte l'étape 1, on met à jour le cache des plaques immatriculation
    if (isValid && currentStep === 1) {
      const values = form.getValues();
      if (values.license_plate && values.brand && values.model) {
        const normalized = values.license_plate.toUpperCase().replace(/\s+|-/g, '');
        console.log("Updating plate cache for:", normalized);
        // Use type-casting because types might not be updated yet
        (supabase.from('license_plate_cache' as any) as any).upsert({
          plate_number: normalized,
          brand: values.brand,
          model: values.model,
          year: values.year,
          last_updated: new Date().toISOString()
        }).then(({ error }: any) => {
          if (error) console.warn("Error updating plate cache:", error.message);
        });
      }
    }

    if (isValid && currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleAuthSuccess = () => {
    console.log("Auth success - user should stay on step");
    setIsAuthenticating(false);
  };

  useEffect(() => {
    if (isAuthenticating && user && currentStep === 5) {
      setIsAuthenticating(false);
      toast({
        title: "Bienvenue !",
        description: "Vous pouvez maintenant publier votre annonce.",
      });
    }
  }, [user, isAuthenticating, currentStep]);

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const checkLicensePlateExists = async (licensePlate: string): Promise<boolean> => {
    const normalizedPlate = licensePlate.toUpperCase().trim().replace(/\s+/g, '');
    const { data } = await supabase
      .from('campervans')
      .select('id')
      .eq('license_plate', normalizedPlate)
      .maybeSingle();

    return !!data;
  };

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    setUploadProgress(10);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Vous devez être connecté");

      const normalizedPlate = values.license_plate.toUpperCase().trim().replace(/\s+/g, '');
      const plateExists = await checkLicensePlateExists(normalizedPlate);
      if (plateExists) {
        toast({
          variant: "destructive",
          title: "Plaque déjà enregistrée",
          description: "Cette plaque d'immatriculation est déjà utilisée par un autre camping-car.",
        });
        setIsSubmitting(false);
        return;
      }

      setUploadProgress(20);
      const campervan = await createCampervan.mutateAsync({
        name: values.name,
        brand: values.brand,
        model: values.model,
        year: values.year,
        license_plate: values.license_plate,
        capacity: values.capacity,
        price_per_day: values.price_per_day,
        location_city: values.location_city,
        location_country: values.location_country,
        description: values.description,
        is_active: false,
        owner_verified: false,
        terms_accepted_at: new Date().toISOString(),
        latitude: values.latitude || null,
        longitude: values.longitude || null,
        main_photo_url: null,
        video_url: values.video_url || null,
        virtual_tour_url: values.virtual_tour_url || null,
        is_for_sale: values.is_for_sale,
        sale_price: values.is_for_sale ? values.sale_price : null,
        uses_platform_insurance: values.uses_platform_insurance,
        pass_insurance_cost_to_renter: values.pass_insurance_cost_to_renter,
        is_electric: values.is_electric,
      });

      const validPhotos = photos.filter(p => {
        if (p.file.size > 5 * 1024 * 1024) {
          toast({
            variant: "destructive",
            title: "Photo trop lourde",
            description: `La photo ${p.file.name} dépasse 5MB.`,
          });
          return false;
        }
        return true;
      });

      if (validPhotos.length === 0) {
        // Warning but proceed
      } else {
        setUploadProgress(40);
        const photoFiles = validPhotos.map(p => p.file);
        const photoUrls = await uploadMultipleCampervanPhotos(photoFiles, user.id, campervan.id);

        const photoRecords = photoUrls.map((url, index) => ({
          campervan_id: campervan.id,
          photo_url: url,
          display_order: index
        }));

        const { error: photosError } = await supabase
          .from('campervan_photos')
          .insert(photoRecords);

        if (photosError) throw photosError;

        if (photoUrls.length > 0) {
          await supabase
            .from('campervans')
            .update({ main_photo_url: photoUrls[0] })
            .eq('id', campervan.id);
        }
      }

      if (pricingPeriods.length > 0) {
        setUploadProgress(75);
        const periodsWithCampervanId = pricingPeriods.map(period => ({
          ...period,
          campervan_id: campervan.id
        }));

        const { error: periodsError } = await supabase
          .from('campervan_pricing_periods')
          .insert(periodsWithCampervanId);

        if (periodsError) throw periodsError;
      }

      if (selectedOptions.length > 0) {
        setUploadProgress(85);
        const optionsRecords = selectedOptions.map(opt => ({
          campervan_id: campervan.id,
          feature_name: opt.name,
          feature_value: "",
          is_paid: opt.isPaid,
          price_per_day: opt.price,
          icon: opt.icon
        }));

        const { error: optionsError } = await supabase
          .from('campervan_features')
          .insert(optionsRecords);

        if (optionsError) throw optionsError;
      }

      const filledTranslations = translations.filter(t => t.name.trim());
      if (filledTranslations.length > 0) {
        setUploadProgress(95);
        const translationRecords = filledTranslations.map(t => ({
          campervan_id: campervan.id,
          language: t.language,
          name: t.name,
          description: t.description || null,
        }));

        const { error: translationsError } = await supabase
          .from('campervan_translations')
          .insert(translationRecords);

        if (translationsError) console.error('Error saving translations:', translationsError);
      }

      // NOUVEAU: Upload de la visite virtuelle si c'est un lien local (scan) // NOUVEAU: METADATA JSON
      if (values.virtual_tour_url && values.virtual_tour_url.startsWith('file:')) {
        setUploadProgress(98);
        try {
          // @ts-ignore - Because lib/storage-utils might not reflect real type quickly
          const { uploadVirtualTourJson } = await import("@/lib/storage-utils");

          const publicTourUrl = await uploadVirtualTour(values.virtual_tour_url, user.id, campervan.id);
          let publicJsonUrl = null;

          if (values.virtual_tour_json_url && values.virtual_tour_json_url.startsWith('file:')) {
            publicJsonUrl = await uploadVirtualTourJson(values.virtual_tour_json_url, user.id, campervan.id);
          }

          // Important: We'll store the json URL directly in `virtual_tour_url` metadata for now, OR rely on a database column `virtual_tour_json_url` if we add it. 
          // Let's assume the DB schema needs `virtual_tour_json_url`.
          await supabase
            .from('campervans')
            // @ts-ignore
            .update({ virtual_tour_url: publicTourUrl, virtual_tour_json_url: publicJsonUrl })
            .eq('id', campervan.id);
        } catch (error) {
          console.error("Erreur upload visite virtuelle:", error);
          // On ne bloque pas la création pour ça, mais on prévient
          toast({
            variant: "destructive",
            title: "Erreur sauvegarde visite 3D",
            description: "Le camping-car a été créé mais la visite 3D n'a pas pu être sauvegardée.",
          });
        }
      }

      setIsSubmitted(true);
      setUploadProgress(100);
      clearFormData();

      toast({
        title: "✅ Camping-car soumis avec succès !",
        description: `Votre annonce "${values.name}" est prête.`,
        duration: 6000,
      });
    } catch (error: any) {
      console.error("Error creating campervan:", error);
      let errorMessage = "Une erreur est survenue lors de la création";
      if (error.message) errorMessage = error.message;

      toast({
        variant: "destructive",
        title: "Erreur",
        description: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  const handleAddPeriod = (period: Omit<PricingPeriod, "id" | "campervan_id">) => {
    const validation = validatePeriodOverlap(period as PricingPeriod, pricingPeriods as PricingPeriod[]);
    if (!validation.valid) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: validation.error,
      });
      return;
    }
    setPricingPeriods([...pricingPeriods, period]);
    toast({
      title: "Période ajoutée !",
      description: `"${period.period_name}" a été ajoutée.`,
    });
  };

  const handleRemovePeriod = (index: number) => {
    setPricingPeriods(pricingPeriods.filter((_, i) => i !== index));
  };

  const progress = (currentStep / steps.length) * 100;

  if (authLoading || (user && !verificationChecked)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }
  return (
    <div className="min-h-screen flex flex-col bg-[#FDFCFB]">
      <Navbar />

      <main className="flex-1 pt-[calc(4rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
        {/* HERO SECTION */}
        <section className="relative py-12 md:py-20 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent opacity-70" />
          <div className="container relative mx-auto px-4 max-w-5xl">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-[0.2em] animate-fade-in">
                <Sparkles className="w-3 h-3" />
                Magie du Listing
              </div>
              <h1 className="text-4xl md:text-6xl font-black tracking-tight text-slate-900 balance transition-all duration-700">
                Créez votre <span className="text-primary italic font-serif">Annonce</span>
              </h1>
              <p className="max-w-xl text-slate-500 text-lg md:text-xl font-medium leading-relaxed">
                Louez votre camping-car en toute sérénité. Une mise en ligne simplifiée, pour une visibilité maximale.
              </p>

              <Button
                variant="ghost"
                onClick={() => navigate("/dashboard")}
                className="mt-4 text-slate-400 hover:text-primary transition-all group"
              >
                <ArrowLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" />
                Retour au tableau de bord
              </Button>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 pb-24 max-w-7xl">
          {/* MODERN SEGMENTED STEPPER */}
          {/* ... (keep stepper) */}
          <div className="mb-12 max-w-5xl mx-auto">
            <div className="flex gap-2 h-1.5 md:h-2">
              {steps.map((step) => {
                const isActive = step.id === currentStep;
                const isCompleted = step.id < currentStep;
                return (
                  <div
                    key={step.id}
                    className={`flex-1 rounded-full transition-all duration-1000 ${isActive ? "bg-primary w-2/5" : isCompleted ? "bg-primary/40" : "bg-slate-100"
                      }`}
                  />
                );
              })}
            </div>
            <div className="flex justify-between mt-4">
              {steps.map((step) => {
                const isActive = step.id === currentStep;
                return (
                  <div key={step.id} className="hidden md:flex flex-col items-center">
                    <span className={`text-[10px] font-bold uppercase tracking-widest transition-colors ${isActive ? "text-primary" : "text-slate-300"
                      }`}>
                      Étape {step.id}
                    </span>
                    <span className={`text-xs font-semibold mt-1 ${isActive ? "text-slate-900" : "text-slate-400"
                      }`}>
                      {step.title}
                    </span>
                  </div>
                );
              })}
              <div className="md:hidden flex flex-col items-start">
                <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Étape {currentStep}</span>
                <span className="text-sm font-bold text-slate-900">{steps[currentStep - 1].title}</span>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-start relative">
            {/* LEFT COLUMN: FORM (8/12) */}
            <div className="lg:col-span-8 relative">
              {/* Soft decorative blur */}
              <div className="absolute -top-12 -left-12 w-64 h-64 bg-primary/10 rounded-full blur-3xl opacity-20 pointer-events-none" />

              <Card className="border-none shadow-[0_32px_64px_-16px_rgba(0,0,0,0.08)] bg-white/70 backdrop-blur-2xl overflow-visible rounded-[2.5rem] relative z-10 transition-all duration-500">
                <CardContent className="p-8 md:p-14">
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-12">
                      {/* STEP 1: DÉMARRAGE EXPRESS */}
                      {currentStep === 1 && (
                        <div className="space-y-8 animate-fade-in">
                          <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 flex items-start gap-4">
                            <div className="p-3 bg-primary/10 rounded-xl">
                              <Sparkles className="w-6 h-6 text-primary" />
                            </div>
                            <div>
                              <h3 className="text-lg font-bold text-slate-900 mb-1">Démarrage Magique</h3>
                              <p className="text-slate-500 text-sm leading-relaxed">
                                Entrez votre plaque d'immatriculation et nous trouverons automatiquement les détails techniques de votre véhicule. Pas de saisie inutile.
                              </p>
                            </div>
                          </div>

                          <div className="grid md:grid-cols-2 gap-8 items-end">
                            <FormField
                              control={form.control}
                              name="license_plate"
                              render={({ field }) => (
                                <FormItem className="relative">
                                  <FormLabel className="flex items-center gap-2 mb-2 text-slate-700 font-bold">
                                    Plaque d'immatriculation *
                                  </FormLabel>
                                  <FormControl>
                                    <div className="relative group">
                                      <Input
                                        placeholder="AA-123-BB ou 00-AA-00"
                                        {...field}
                                        className="h-14 uppercase font-mono text-xl tracking-widest border-2 focus:border-primary transition-all pr-12 rounded-xl"
                                      />
                                      <div className="absolute right-2 top-2 flex items-center">
                                        {field.value && (
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            title="Identifier automatiquement le véhicule"
                                            className="h-10 w-10 text-primary hover:bg-primary/10 transition-transform active:scale-95"
                                            onClick={async () => {
                                              const plate = form.getValues('license_plate');
                                              if (plate) {
                                                try {
                                                  const info = await lookupPlate(plate);
                                                  if (info) {
                                                    form.setValue('brand', info.brand);
                                                    form.setValue('model', info.model);
                                                    form.setValue('year', info.year);

                                                    if (!form.getValues('name')) {
                                                      form.setValue('name', `${info.brand} ${info.model}`);
                                                    }

                                                    if (!form.getValues('description')) {
                                                      const specs = [
                                                        info.fuel_type ? `${info.fuel_type}` : '',
                                                        info.power ? `${info.power}` : '',
                                                        info.transmission ? `${info.transmission}` : ''
                                                      ].filter(Boolean).join(' • ');
                                                      if (specs) form.setValue('description', `Magnifique ${info.brand} ${info.model}. Caractéristiques : ${specs}.`);
                                                    }
                                                  } else {
                                                    // Logic for fallback when auto-lookup fails
                                                    toast({
                                                      duration: 6000,
                                                      variant: "default",
                                                      title: "Identification manuelle",
                                                      description: "Nous n'avons pas pu identifier ce véhicule. Vous pouvez le faire manuellement sur Oscaro.",
                                                      action: (
                                                        <Button
                                                          variant="outline"
                                                          size="sm"
                                                          onClick={() => window.open(`https://www.oscaro.com/?plate-number=${plate}`, '_blank')}
                                                        >
                                                          Chercher sur Oscaro
                                                          <ExternalLink className="w-3 h-3 ml-1" />
                                                        </Button>
                                                      ),
                                                    });
                                                  }
                                                } catch (e) {
                                                  console.error("Plate lookup error:", e);
                                                }
                                              }
                                            }}
                                            disabled={isPlateLoading}
                                          >
                                            {isPlateLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={form.control}
                              name="name"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="mb-2 text-slate-700 font-bold">Nom de l'annonce *</FormLabel>
                                  <FormControl>
                                    <Input placeholder="Ex: Mon Super Van - Vista Explorer" {...field} className="h-14 rounded-xl" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                            <FormField
                              control={form.control}
                              name="brand"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-slate-500 text-xs font-bold uppercase tracking-wider">Marque</FormLabel>
                                  <FormControl>
                                    <Input placeholder="Ex: Fiat" {...field} className="bg-white" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="model"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-slate-500 text-xs font-bold uppercase tracking-wider">Modèle</FormLabel>
                                  <FormControl>
                                    <Input placeholder="Ex: Ducato" {...field} className="bg-white" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="year"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="text-slate-500 text-xs font-bold uppercase tracking-wider">Année</FormLabel>
                                  <FormControl>
                                    <Input type="number" {...field} className="bg-white" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <div className="flex items-center justify-between p-6 bg-emerald-50/30 rounded-2xl border border-emerald-100/50">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <h4 className="font-bold text-slate-900">Véhicule Électrique</h4>
                                <Badge className="bg-emerald-500 text-[10px] h-4">Pure Green</Badge>
                              </div>
                              <p className="text-xs text-slate-500">Ajoute un badge éco-responsable à votre annonce.</p>
                            </div>
                            <FormField
                              control={form.control}
                              name="is_electric"
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Switch
                                      checked={field.value}
                                      onCheckedChange={field.onChange}
                                    />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>
                      )}

                      {/* STEP 2: VISUELS & LIEU */}
                      {currentStep === 2 && (
                        <div className="space-y-10 animate-fade-in">
                          <div className="space-y-4">
                            <div className="flex items-center gap-2">
                              <ImageIcon className="h-5 w-5 text-primary" />
                              <h3 className="font-bold text-lg">Photos & Scanner 3D</h3>
                            </div>
                            <PhotoUploader
                              photos={photos}
                              onPhotosChange={setPhotos}
                              maxPhotos={15}
                            />

                            {/* SCANNER 3D PREMIUM - MOBILE ONLY */}
                            {Capacitor.isNativePlatform() ? (
                              <div className="grid md:grid-cols-2 gap-4 mt-6">
                                <Button
                                  type="button"
                                  onClick={handleStartScan}
                                  variant="outline"
                                  className="h-24 rounded-3xl border-2 border-primary/20 hover:border-primary/50 bg-primary/5 group transition-all flex flex-col items-center justify-center gap-2"
                                >
                                  <div className="p-2 bg-primary/10 rounded-xl group-hover:scale-110 transition-transform">
                                    <Scan className="w-6 h-6 text-primary" />
                                  </div>
                                  <div className="text-center">
                                    <div className="text-sm font-bold text-slate-900">Scanner Extérieur</div>
                                    <div className="text-[10px] text-primary font-bold uppercase tracking-wider">3D Photoréaliste</div>
                                  </div>
                                </Button>

                                <Button
                                  type="button"
                                  onClick={handleStartInteriorScan}
                                  variant="outline"
                                  className="h-24 rounded-3xl border-2 border-emerald-500/20 hover:border-emerald-500/50 bg-emerald-500/5 group transition-all flex flex-col items-center justify-center gap-2"
                                >
                                  <div className="p-2 bg-emerald-500/10 rounded-xl group-hover:scale-110 transition-transform">
                                    <Home className="w-6 h-6 text-emerald-600" />
                                  </div>
                                  <div className="text-center">
                                    <div className="text-sm font-bold text-slate-900">Scanner Intérieur</div>
                                    <div className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">Tour Virtuel 360°</div>
                                  </div>
                                </Button>
                              </div>
                            ) : (
                              <div className="mt-6 p-6 rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50/50 flex flex-col items-center text-center gap-4">
                                <div className="p-3 bg-white rounded-2xl shadow-sm">
                                  <Smartphone className="w-8 h-8 text-slate-400" />
                                </div>
                                <div className="space-y-1">
                                  <h4 className="font-bold text-slate-900">Scanner votre véhicule en 3D</h4>
                                  <p className="text-xs text-slate-500 max-w-[280px]">La capture 3D réaliste (LiDAR & Photogrammétrie) est réservée à notre application iOS.</p>
                                </div>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="rounded-full gap-2 border-primary/20 hover:border-primary/50 text-primary"
                                  onClick={() => window.open('https://apps.apple.com/app/nomadly', '_blank')}
                                >
                                  <ArrowRight className="w-4 h-4" />
                                  Ouvrir dans l'App Store
                                </Button>
                              </div>
                            )}

                            {form.watch('virtual_tour_url') && (
                              <div className="mt-4 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                                <div className="p-2 bg-emerald-500 text-white rounded-full">
                                  <Check className="w-4 h-4" />
                                </div>
                                <div>
                                  <p className="text-sm font-bold text-emerald-900">Visite virtuelle capturée</p>
                                  <p className="text-[11px] text-emerald-700/70">Le modèle 3D haute fidélité est prêt pour votre annonce.</p>
                                </div>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="ml-auto text-emerald-700 hover:bg-emerald-100"
                                  onClick={() => form.setValue('virtual_tour_url', '')}
                                >
                                  Refaire
                                </Button>
                              </div>
                            )}
                          </div>

                          <div className="space-y-4 pt-6 border-t">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <MapIcon className="h-5 w-5 text-primary" />
                                <h3 className="font-bold text-lg">Emplacement Exact</h3>
                              </div>
                            </div>
                            <LocationSearch
                              value={form.watch("location_city") || ""}
                              onChange={(val, result) => {
                                form.setValue("location_city", val);
                                if (result) {
                                  const country = result.address?.country || '';
                                  if (country) form.setValue("location_country", country);
                                  if (result.lat && result.lon) {
                                    form.setValue("latitude", parseFloat(result.lat));
                                    form.setValue("longitude", parseFloat(result.lon));
                                  }
                                }
                              }}
                            />

                            <DraggableLocationMap
                              lat={form.watch("latitude") || 39.3999}
                              lng={form.watch("longitude") || -8.2245}
                              onLocationChange={(lat, lng) => {
                                form.setValue("latitude", lat);
                                form.setValue("longitude", lng);
                              }}
                              className="h-[300px] rounded-2xl border-2"
                            />
                          </div>

                          <div className="grid md:grid-cols-3 gap-6 pt-6 border-t">
                            <FormField
                              control={form.control}
                              name="capacity"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel className="flex items-center gap-2 mb-2 text-slate-700 font-bold">
                                    Capacité *
                                  </FormLabel>
                                  <FormControl>
                                    <div className="relative">
                                      <Input type="number" min="1" max="10" {...field} className="h-12 rounded-xl pl-10" />
                                      <Package className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
                                    </div>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <div className="md:col-span-2">
                              <FormField
                                control={form.control}
                                name="description"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel className="mb-2 text-slate-700 font-bold">Histoire du véhicule *</FormLabel>
                                    <FormControl>
                                      <Textarea
                                        placeholder="Parlez-nous de votre van..."
                                        className="min-h-[48px] h-12 py-3 resize-none rounded-xl"
                                        {...field}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* STEP 3: LOGISTIQUE */}
                      {currentStep === 3 && (
                        <div className="space-y-12 animate-fade-in">
                          <div className="grid lg:grid-cols-5 gap-12">
                            {/* LEFT: PRICING */}
                            <div className="lg:col-span-2 space-y-8">
                              <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/50 space-y-8 transition-transform hover:scale-[1.02] duration-500">
                                <div className="space-y-2">
                                  <h3 className="text-xl font-bold text-slate-900 tracking-tight">Tarification</h3>
                                  <p className="text-sm text-slate-500">Fixez votre prix de base journalier.</p>
                                </div>

                                <FormField
                                  control={form.control}
                                  name="price_per_day"
                                  render={({ field }) => (
                                    <FormItem className="space-y-4">
                                      <FormControl>
                                        <div className="relative flex flex-col items-center">
                                          <div className="flex items-center justify-center bg-slate-50 w-full py-8 rounded-3xl border-2 border-dashed border-slate-200 group-focus-within:border-primary/30 transition-colors">
                                            <span className="text-4xl font-light text-slate-300 mr-4">€</span>
                                            <input
                                              type="number"
                                              min="10"
                                              className="bg-transparent text-6xl font-black text-slate-900 focus:outline-none w-32 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                              {...field}
                                            />
                                            <span className="text-xl font-bold text-slate-400 ml-2 self-end mb-2">/ jour</span>
                                          </div>
                                        </div>
                                      </FormControl>
                                      <div className="flex items-center gap-2 p-3 bg-emerald-50 rounded-xl text-emerald-700 text-xs font-medium">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        Revenu suggéré : ~65€/jour
                                      </div>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />

                                <div className="space-y-4 pt-6 border-t border-slate-100">
                                  <div className="flex items-center justify-between mb-4">
                                    <h4 className="font-bold text-slate-800">Option de vente</h4>
                                    <Badge className="bg-emerald-500 text-white border-none text-[10px] uppercase font-bold tracking-widest">Premium</Badge>
                                  </div>

                                  <FormField
                                    control={form.control}
                                    name="is_for_sale"
                                    render={({ field }) => (
                                      <FormItem className="flex flex-row items-center justify-between rounded-2xl border border-slate-100 p-4 bg-slate-50/50 hover:bg-white hover:border-primary/20 transition-all cursor-pointer">
                                        <div className="space-y-0.5">
                                          <FormLabel className="font-bold text-slate-900 cursor-pointer">Vendre ce véhicule</FormLabel>
                                          <p className="text-[11px] text-slate-500">Offre d'achat affichée.</p>
                                        </div>
                                        <FormControl>
                                          <Checkbox checked={field.value} onCheckedChange={field.onChange} className="h-6 w-6 rounded-lg" />
                                        </FormControl>
                                      </FormItem>
                                    )}
                                  />

                                  {form.watch("is_for_sale") && (
                                    <FormField
                                      control={form.control}
                                      name="sale_price"
                                      render={({ field }) => (
                                        <FormItem className="animate-in slide-in-from-top-4 duration-300">
                                          <div className="relative">
                                            <Input type="number" placeholder="Prix de vente..." {...field} className="h-14 rounded-xl pl-10 border-slate-200" />
                                            <Euro className="absolute left-3 top-4 h-5 w-5 text-slate-300" />
                                          </div>
                                          <FormMessage />
                                        </FormItem>
                                      )}
                                    />
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* RIGHT: OPTIONS */}
                            <div className="lg:col-span-3 space-y-6">
                              <OptionSelector
                                selectedOptions={selectedOptions}
                                onOptionsChange={setSelectedOptions}
                              />

                              <Sheet>
                                <SheetTrigger asChild>
                                  <Button variant="outline" className="w-full h-16 rounded-2xl border-dashed hover:border-primary/50 group transition-all">
                                    <Euro className="mr-2 h-5 w-5 text-slate-400 group-hover:text-primary transition-colors" />
                                    <div className="text-left">
                                      <div className="text-sm font-bold">Tarifs Saisonniers</div>
                                      <div className="text-[10px] text-slate-400 uppercase tracking-wider font-medium">
                                        {pricingPeriods.length > 0 ? `${pricingPeriods.length} périodes définies` : 'Configurer (Optionnel)'}
                                      </div>
                                    </div>
                                    <ArrowRight className="ml-auto h-4 w-4 text-slate-300" />
                                  </Button>
                                </SheetTrigger>
                                <SheetContent side="right" className="w-[400px] sm:w-[540px] overflow-y-auto">
                                  <SheetHeader className="mb-8">
                                    <SheetTitle className="text-2xl font-black italic font-serif">Tarifs Saisonniers</SheetTitle>
                                    <SheetDescription>
                                      Adaptez vos prix selon les mois de l'année pour maximiser vos revenus.
                                    </SheetDescription>
                                  </SheetHeader>

                                  <div className="space-y-6">
                                    <Button onClick={() => setPeriodDialogOpen(true)} className="w-full py-6 rounded-2xl italic font-serif text-lg">
                                      Ajouter une période
                                    </Button>

                                    <div className="space-y-4 font-sans">
                                      {pricingPeriods.map((period, index) => (
                                        <PricingPeriodCard
                                          key={index}
                                          period={period as any}
                                          onRemove={() => handleRemovePeriod(index)}
                                        />
                                      ))}
                                    </div>
                                  </div>
                                </SheetContent>
                              </Sheet>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* STEP 4: PUBLICATION */}
                      {currentStep === 4 && (
                        <div className="space-y-8 animate-fade-in">
                          <div className="bg-emerald-50 border border-emerald-100 p-8 rounded-3xl text-center">
                            <div className="w-20 h-20 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-200">
                              <Check className="w-10 h-10" />
                            </div>
                            <h2 className="text-2xl font-bold text-emerald-900 mb-2">Prêt à publier !</h2>
                            <p className="text-emerald-700/80 mb-8">Votre van sera visible immédiatement après la publication.</p>

                            <div className="max-w-md mx-auto bg-white p-4 rounded-2xl shadow-sm border border-emerald-100 flex items-center gap-4 text-left">
                              <div className="w-16 h-16 bg-slate-100 rounded-xl overflow-hidden shrink-0">
                                {photos.length > 0 ? (
                                  <img src={photos[0].preview} className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center"><ImageIcon className="w-6 h-6 text-slate-300" /></div>
                                )}
                              </div>
                              <div>
                                <h4 className="font-bold text-slate-900">{form.watch('name')}</h4>
                                <p className="text-xs text-slate-500">{form.watch('location_city')}, {form.watch('price_per_day')}€/jour</p>
                              </div>
                            </div>

                            <div className="mt-8 space-y-4 max-w-md mx-auto">
                              <FormField
                                control={form.control}
                                name="uses_platform_insurance"
                                render={({ field }) => (
                                  <FormItem className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
                                    <div className="space-y-0.5 text-left">
                                      <FormLabel className="text-sm font-bold text-slate-900">Assurance Nomadly</FormLabel>
                                      <FormDescription className="text-[10px]">Utilisez notre partenaire AXA.</FormDescription>
                                    </div>
                                    <FormControl>
                                      <Switch
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                      />
                                    </FormControl>
                                  </FormItem>
                                )}
                              />

                              {form.watch("uses_platform_insurance") && (
                                <FormField
                                  control={form.control}
                                  name="pass_insurance_cost_to_renter"
                                  render={({ field }) => (
                                    <FormItem className="flex items-center justify-between p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100/50 animate-in slide-in-from-top-2 duration-300">
                                      <div className="space-y-0.5 text-left">
                                        <FormLabel className="text-sm font-bold text-emerald-900">Répercuter le coût</FormLabel>
                                        <FormDescription className="text-[10px] text-emerald-700/70">Le locataire paie l'assurance.</FormDescription>
                                      </div>
                                      <FormControl>
                                        <Switch
                                          checked={field.value}
                                          onCheckedChange={field.onChange}
                                        />
                                      </FormControl>
                                    </FormItem>
                                  )}
                                />
                              )}
                            </div>
                          </div>

                          <div className="pt-6">
                            <Sheet>
                              <SheetTrigger asChild>
                                <Button variant="outline" className="w-full h-20 rounded-3xl border-slate-200 hover:border-primary/30 transition-all flex items-center gap-6 px-8 group">
                                  <div className="p-3 bg-slate-50 rounded-2xl group-hover:bg-primary/5 transition-colors">
                                    <Languages className="w-6 h-6 text-slate-400 group-hover:text-primary transition-colors" />
                                  </div>
                                  <div className="text-left flex-1">
                                    <h4 className="font-bold text-slate-900 group-hover:text-primary transition-colors">Traduire mon annonce</h4>
                                    <p className="text-xs text-slate-500 leading-relaxed max-w-sm">Attirez des voyageurs internationaux (Anglais, Portugais, Espagnol, Français, Allemand, Hollandais, Italien).</p>
                                  </div>
                                  <div className="flex -space-x-2">
                                    {['GB', 'PT', 'ES', 'FR', 'DE', 'NL', 'IT'].map(country => (
                                      <div key={country} className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-400">
                                        {country}
                                      </div>
                                    ))}
                                  </div>
                                  <ArrowRight className="w-5 h-5 text-slate-300" />
                                </Button>
                              </SheetTrigger>
                              <SheetContent side="right" className="w-[400px] sm:w-[600px] overflow-y-auto">
                                <SheetHeader className="mb-8">
                                  <SheetTitle className="text-3xl font-black italic font-serif">Internationalisation</SheetTitle>
                                  <SheetDescription>
                                    Rendez votre camping-car irrésistible pour les clients étrangers.
                                  </SheetDescription>
                                </SheetHeader>
                                <TranslationsSection
                                  translations={translations}
                                  onChange={setTranslations}
                                  sourceName={form.watch('name')}
                                  sourceDescription={form.watch('description')}
                                />
                              </SheetContent>
                            </Sheet>
                          </div>

                          <div className="p-6 bg-slate-900 text-white rounded-2xl flex items-center justify-between">
                            <div>
                              <h3 className="font-bold">Abonnement Nomadly</h3>
                              <p className="text-xs text-slate-400">Paiement 39€/mois • Sans engagement</p>
                            </div>
                            <Badge className="bg-primary text-white text-lg px-4 py-1">39€</Badge>
                          </div>
                        </div>
                      )}

                      {/* NAVIGATION FOOTER (STICKY MOBILE) */}
                      {!isSubmitted && (
                        <div className="fixed bottom-0 left-0 right-0 p-4 bg-background border-t md:static md:bg-transparent md:border-none md:p-0 z-50">
                          <div className="container mx-auto flex justify-between gap-4 max-w-4xl">
                            {currentStep > 1 && (
                              <Button
                                type="button"
                                variant="outline"
                                onClick={prevStep}
                                className="flex-1 h-12 md:h-12 md:flex-none px-6 rounded-xl font-bold"
                                disabled={isSubmitting}
                              >
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Précédent
                              </Button>
                            )}

                            {currentStep < steps.length ? (
                              <Button
                                type="button"
                                onClick={nextStep}
                                className="flex-1 h-12 md:h-12 md:flex-none md:ml-auto px-10 rounded-xl font-bold bg-slate-900"
                                disabled={isSubmitting}
                              >
                                Suivant
                                <ArrowRight className="ml-2 h-4 w-4" />
                              </Button>
                            ) : (
                              <Button
                                type="submit"
                                className="flex-1 h-12 md:h-12 md:flex-none md:ml-auto bg-emerald-600 hover:bg-emerald-700 px-10 rounded-xl font-bold shadow-lg shadow-emerald-100"
                                disabled={isSubmitting || uploadProgress > 0}
                              >
                                {isSubmitting ? (
                                  <>
                                    <Loader2 className="animate-spin mr-2 h-4 w-4" />
                                    {uploadProgress > 0 ? `${uploadProgress}%` : "Publication..."}
                                  </>
                                ) : (
                                  <>
                                    <Sparkles className="mr-2 h-4 w-4" />
                                    Publier l'Annonce
                                  </>
                                )}
                              </Button>
                            )}
                          </div>
                        </div>
                      )}

                      {/* SUCCESS VIEW */}
                      {isSubmitted && (
                        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 md:p-6 bg-white/95 backdrop-blur-sm animate-fade-in">
                          <div className="max-w-2xl w-full text-center space-y-8 p-8 md:p-12 rounded-[2rem] bg-white shadow-2xl shadow-slate-200 border border-slate-100">
                            <div className="relative mx-auto w-24 h-24">
                              <div className="absolute inset-0 bg-emerald-100 rounded-full animate-ping opacity-25" />
                              <div className="relative flex items-center justify-center w-24 h-24 bg-emerald-500 rounded-full">
                                <Check className="w-12 h-12 text-white" />
                              </div>
                            </div>

                            <div className="space-y-4">
                              <h2 className="text-4xl md:text-5xl font-black italic tracking-tight font-serif text-slate-900">
                                Félicitations !
                              </h2>
                              <p className="text-slate-500 text-lg md:text-xl font-medium max-w-sm mx-auto">
                                Votre camping-car est prêt pour sa première aventure avec Nomadly.
                              </p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md mx-auto">
                              <Button
                                onClick={() => navigate("/dashboard")}
                                className="h-14 rounded-2xl bg-slate-900 font-bold text-lg"
                              >
                                Voir mes annonces
                              </Button>
                              <Button
                                variant="outline"
                                onClick={() => window.location.reload()}
                                className="h-14 rounded-2xl font-bold text-lg border-2 border-slate-100"
                              >
                                Ajouter un autre van
                              </Button>
                            </div>

                            <div className="pt-8 border-t border-slate-100">
                              <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">Résumé de la configuration</p>
                              <div className="mt-4 flex flex-wrap justify-center gap-2">
                                <Badge variant="secondary" className="bg-slate-50 text-slate-500 border-none px-3 py-1">
                                  {watchedValues.brand} {watchedValues.model}
                                </Badge>
                                {watchedValues.is_electric && (
                                  <Badge className="bg-emerald-500 text-white border-none px-3 py-1">Électrique</Badge>
                                )}
                                {watchedValues.uses_platform_insurance && (
                                  <Badge className="bg-primary/10 text-primary border-none px-3 py-1">Assurance Nomadly</Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </div>

            {/* RIGHT COLUMN: STICKY PREVIEW (4/12) */}
            <div className="lg:col-span-4 sticky top-[calc(6rem+env(safe-area-inset-top,0px))] hidden lg:block">
              <div className="space-y-6">
                <div className="flex items-center gap-2 px-4">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Aperçu en direct</span>
                </div>

                <div className="transition-all duration-700 transform hover:rotate-1">
                  <CampervanCard
                    campervan={previewCampervan}
                    index={0}
                  />
                </div>

                <Card className="border-none bg-primary/5 rounded-3xl p-6">
                  <div className="flex gap-4">
                    <div className="p-2 bg-primary/10 rounded-xl h-fit">
                      <Lightbulb className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 mb-1">Astuce Nomadly</h4>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Une annonce avec des photos lumineuses et une description détaillée reçoit en moyenne 3x plus de demandes.
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <PeriodPricingDialog
        open={periodDialogOpen}
        onOpenChange={setPeriodDialogOpen}
        onAddPeriod={handleAddPeriod}
      />
    </div >
  );
};

export default AddCampervan;
