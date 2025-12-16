import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
import { useUpdateCampervan } from "@/hooks/useOwnerCampervans";
import { useCampervan, Campervan } from "@/hooks/useCampervans";
import { ArrowLeft, ArrowRight, Check, Info, MapPin, Euro, Image as ImageIcon, Package, Languages } from "lucide-react";
import { Database } from "@/integrations/supabase/types";
import { PhotoUploader } from "@/components/campervans/PhotoUploader";
import { uploadMultipleCampervanPhotos } from "@/lib/storage-utils";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { PeriodPricingDialog } from "@/components/campervans/PeriodPricingDialog";
import { PricingPeriodCard } from "@/components/campervans/PricingPeriodCard";
import { OptionSelector } from "@/components/campervans/OptionSelector";
import { PricingPeriod } from "@/hooks/useCampervanPricing";
import { validatePeriodOverlap } from "@/hooks/useCampervanPricing";
import { useAuth } from "@/hooks/useAuth";
import { TranslationsSection } from "@/components/campervans/TranslationsSection";
import { useCampervanTranslations } from "@/hooks/useCampervanTranslations";

const formSchema = z.object({
  name: z.string().min(3, "Le nom doit contenir au moins 3 caractères"),
  brand: z.string().min(2, "La marque est requise"),
  model: z.string().min(2, "Le modèle est requis"),
  year: z.coerce.number().min(1990, "L'année doit être >= 1990").max(new Date().getFullYear() + 1),
  license_plate: z.string().min(2, "La plaque d'immatriculation est requise"),
  capacity: z.coerce.number().min(1, "La capacité doit être >= 1").max(10),
  price_per_day: z.coerce.number().min(10, "Le prix doit être >= 10€"),
  location_city: z.string().min(2, "La ville est requise"),
  location_country: z.string().min(2, "Le pays est requis").default("France"),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  description: z.string().min(20, "La description doit contenir au moins 20 caractères"),
  video_url: z.string().url("Lien invalide").optional().or(z.literal("")),
  virtual_tour_url: z.string().url("Lien invalide").optional().or(z.literal("")),
});

type FormValues = z.infer<typeof formSchema>;

interface PhotoFile {
  file: File;
  preview: string;
  order: number;
}

interface Translation {
  language: 'en' | 'pt' | 'es';
  name: string;
  description: string;
}

const steps = [
  { id: 1, title: "Informations", icon: Info },
  { id: 2, title: "Localisation", icon: MapPin },
  { id: 3, title: "Photos", icon: ImageIcon },
  { id: 4, title: "Prix", icon: Euro },
  { id: 5, title: "Options", icon: Package },
  { id: 6, title: "Traductions", icon: Languages },
];

const EditCampervan = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const updateCampervan = useUpdateCampervan();
  const { data: campervanData, isLoading: campervanLoading } = useCampervan(id || "");
  const { data: existingTranslations } = useCampervanTranslations(id);
  const { user, loading: authLoading } = useAuth();
  const [campervan, setCampervan] = useState<Database["public"]["Tables"]["campervans"]["Row"] | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [photos, setPhotos] = useState<PhotoFile[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [pricingPeriods, setPricingPeriods] = useState<Omit<PricingPeriod, "id" | "campervan_id">[]>([]);
  const [selectedOptions, setSelectedOptions] = useState<Array<{
    name: string;
    icon: string;
    isPaid: boolean;
    price: number;
  }>>([]);
  const [periodDialogOpen, setPeriodDialogOpen] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [translations, setTranslations] = useState<Translation[]>([
    { language: 'en', name: '', description: '' },
    { language: 'pt', name: '', description: '' },
    { language: 'es', name: '', description: '' },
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
      location_country: "France",
      description: "",
      video_url: "",
      virtual_tour_url: "",
    },
  });

  // Fetch full campervan data with all fields
  useEffect(() => {
    const fetchFullCampervan = async () => {
      if (!id || !campervanData) return;
      
      const { data, error } = await supabase
        .from('campervans')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) {
        toast({
          variant: "destructive",
          title: "Erreur",
          description: "Impossible de charger le camping-car",
        });
        navigate("/dashboard");
        return;
      }
      
      setCampervan(data);
    };
    
    fetchFullCampervan();
  }, [id, campervanData, navigate, toast]);

  // Load existing campervan data
  useEffect(() => {
    const loadCampervanData = async () => {
      if (!campervan || dataLoaded) return;

      // Set form values
      form.reset({
        name: campervan.name,
        brand: campervan.brand,
        model: campervan.model,
        year: campervan.year,
        license_plate: campervan.license_plate || "",
        capacity: campervan.capacity,
        price_per_day: campervan.price_per_day,
        location_city: campervan.location_city,
        location_country: campervan.location_country || "France",
        latitude: campervan.latitude || undefined,
        longitude: campervan.longitude || undefined,
        description: campervan.description || "",
        video_url: campervan.video_url || "",
        virtual_tour_url: campervan.virtual_tour_url || "",
      });

      // Load existing photos and check main photo
      const { data: existingPhotos } = await supabase
        .from('campervan_photos')
        .select('*')
        .eq('campervan_id', campervan.id)
        .order('display_order', { ascending: true });

      if (existingPhotos && existingPhotos.length > 0) {
        const photoFiles = existingPhotos.map((photo, index) => ({
          file: new File([], `photo-${index}.jpg`),
          preview: photo.photo_url,
          order: index,
        }));
        setPhotos(photoFiles);
      }

      // Check if main photo is accessible
      if (campervan.main_photo_url) {
        try {
          const response = await fetch(campervan.main_photo_url, { method: 'HEAD' });
          if (!response.ok || response.headers.get('content-length') === '0') {
            toast({
              variant: "destructive",
              title: "Photo principale inaccessible",
              description: "La photo principale ne peut pas être chargée. Ajoutez une nouvelle photo.",
            });
          }
        } catch (error) {
          console.error("Error checking main photo:", error);
        }
      }

      // Load pricing periods
      const { data: periods } = await supabase
        .from('campervan_pricing_periods')
        .select('*')
        .eq('campervan_id', campervan.id);

      if (periods) {
        setPricingPeriods(periods.map(p => ({
          period_name: p.period_name,
          start_date: p.start_date,
          end_date: p.end_date,
          price_per_day: p.price_per_day,
          created_at: p.created_at
        })));
      }

      // Load options
      const { data: features } = await supabase
        .from('campervan_features')
        .select('*')
        .eq('campervan_id', campervan.id);

      if (features) {
        setSelectedOptions(features.map(f => ({
          name: f.feature_name,
          icon: f.icon || "📦",
          isPaid: f.is_paid || false,
          price: Number(f.price_per_day) || 0,
        })));
      }

      setDataLoaded(true);
    };

    loadCampervanData();
  }, [campervan, form, dataLoaded]);

  // Load existing translations when they're fetched
  useEffect(() => {
    if (existingTranslations && existingTranslations.length > 0) {
      const loadedTranslations: Translation[] = ['en', 'pt', 'es'].map(lang => {
        const existing = existingTranslations.find(t => t.language === lang);
        return {
          language: lang as 'en' | 'pt' | 'es',
          name: existing?.name || '',
          description: existing?.description || '',
        };
      });
      setTranslations(loadedTranslations);
    }
  }, [existingTranslations]);

  const validateStep = async (step: number): Promise<boolean> => {
    let fields: (keyof FormValues)[] = [];
    
    switch (step) {
      case 1:
        fields = ["name", "brand", "model", "year", "license_plate", "capacity", "description"];
        break;
      case 2:
        fields = ["location_city", "location_country"];
        break;
      case 3:
        return true;
      case 4:
        fields = ["price_per_day"];
        break;
      case 5:
        return true;
      case 6:
        return true;
    }

    const result = await form.trigger(fields);
    return result;
  };

  const nextStep = async () => {
    const isValid = await validateStep(currentStep);
    if (isValid && currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const onSubmit = async (values: FormValues) => {
    if (!id || !campervan) return;
    
    setIsSubmitting(true);
    setUploadProgress(10);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Vous devez être connecté");

      // Step 1: Update the campervan
      setUploadProgress(20);
      await updateCampervan.mutateAsync({
        id: id,
        updates: {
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
          latitude: values.latitude || null,
          longitude: values.longitude || null,
          video_url: values.video_url || null,
          virtual_tour_url: values.virtual_tour_url || null,
        }
      });

      // Step 2: Handle photos - delete old and insert new/existing
      setUploadProgress(40);
      
      // Delete all existing photos from database
      await supabase
        .from('campervan_photos')
        .delete()
        .eq('campervan_id', id);

      // Separate existing photos (already uploaded) from new photos (to upload)
      const existingPhotos = photos.filter(p => p.file.size === 0 && p.preview.startsWith('http'));
      const newPhotos = photos.filter(p => p.file.size > 0);
      
      let allPhotoUrls: string[] = [];
      
      // Keep existing photo URLs in their order
      existingPhotos.forEach(p => {
        allPhotoUrls[p.order] = p.preview;
      });

      // Upload new photos
      if (newPhotos.length > 0) {
        setUploadProgress(50);
        const photoFiles = newPhotos.map(p => p.file);
        const uploadedUrls = await uploadMultipleCampervanPhotos(photoFiles, user.id, id);
        
        // Place new photos at their correct order positions
        newPhotos.forEach((p, i) => {
          allPhotoUrls[p.order] = uploadedUrls[i];
        });
      }

      // Filter out undefined entries and get final ordered list
      allPhotoUrls = allPhotoUrls.filter(url => url !== undefined);

      setUploadProgress(60);

      // Insert all photos with correct order
      if (allPhotoUrls.length > 0) {
        const photoRecords = allPhotoUrls.map((url, index) => ({
          campervan_id: id,
          photo_url: url,
          display_order: index
        }));

        const { error: photosError } = await supabase
          .from('campervan_photos')
          .insert(photoRecords);

        if (photosError) throw photosError;

        // Always update main_photo_url with first photo
        const { error: updateError } = await supabase
          .from('campervans')
          .update({ main_photo_url: allPhotoUrls[0] })
          .eq('id', id);

        if (updateError) throw updateError;
      } else {
        // No photos, set main_photo_url to null
        await supabase
          .from('campervans')
          .update({ main_photo_url: null })
          .eq('id', id);
      }

      // Step 3: Update pricing periods (delete old, insert new)
      setUploadProgress(75);
      await supabase
        .from('campervan_pricing_periods')
        .delete()
        .eq('campervan_id', id);

      if (pricingPeriods.length > 0) {
        const periodsWithCampervanId = pricingPeriods.map(period => ({
          ...period,
          campervan_id: id
        }));

        const { error: periodsError } = await supabase
          .from('campervan_pricing_periods')
          .insert(periodsWithCampervanId);

        if (periodsError) throw periodsError;
      }

      // Step 4: Update options (delete old, insert new)
      setUploadProgress(85);
      await supabase
        .from('campervan_features')
        .delete()
        .eq('campervan_id', id);

      if (selectedOptions.length > 0) {
        const optionsRecords = selectedOptions.map(opt => ({
          campervan_id: id,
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

      // Step 5: Upsert translations
      setUploadProgress(92);
      const filledTranslations = translations.filter(t => t.name.trim());
      for (const translation of filledTranslations) {
        const { error: translationError } = await supabase
          .from('campervan_translations')
          .upsert(
            {
              campervan_id: id,
              language: translation.language,
              name: translation.name,
              description: translation.description || null,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'campervan_id,language' }
          );
        if (translationError) console.error('Error saving translation:', translationError);
      }

      // Delete translations that were cleared
      const clearedLanguages = translations.filter(t => !t.name.trim()).map(t => t.language);
      if (clearedLanguages.length > 0) {
        await supabase
          .from('campervan_translations')
          .delete()
          .eq('campervan_id', id)
          .in('language', clearedLanguages);
      }

      setUploadProgress(100);
      
      toast({
        title: "Succès !",
        description: `Votre camping-car "${values.name}" a été mis à jour.`,
      });

      setTimeout(() => {
        navigate("/dashboard");
      }, 500);
      
    } catch (error: any) {
      console.error("Error updating campervan:", error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Une erreur est survenue lors de la mise à jour",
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

  if (authLoading || campervanLoading || !dataLoaded) {
    return (
      <div className="min-h-screen flex flex-col">
        <SEOHead
          title="Modifier un camping-car - Nomadly"
          description="Modifiez votre camping-car sur Nomadly"
        />
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Chargement...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!campervan) {
    return (
      <div className="min-h-screen flex flex-col">
        <SEOHead
          title="Camping-car non trouvé - Nomadly"
          description="Ce camping-car n'existe pas"
        />
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-destructive">Camping-car non trouvé</p>
            <Button onClick={() => navigate("/dashboard")} className="mt-4">
              Retour au dashboard
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title="Modifier un camping-car - Nomadly"
        description="Modifiez votre camping-car sur Nomadly"
      />
      <Navbar />
      
      <div className="flex-1 bg-gradient-to-br from-background via-muted/20 to-background pt-20">
        <div className="container mx-auto px-4 py-8 md:py-16">
          <Button
            variant="ghost"
            onClick={() => navigate("/dashboard")}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour
          </Button>

          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-3xl md:text-4xl font-bold mb-3">
                Modifier votre camping-car
              </h1>
              <p className="text-lg text-muted-foreground">
                {campervan.name}
              </p>
            </div>

            {/* Progress Steps */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                {steps.map((step, index) => {
                  const StepIcon = step.icon;
                  const isActive = step.id === currentStep;
                  const isCompleted = step.id < currentStep;
                  
                  return (
                    <div key={step.id} className="flex items-center flex-1">
                      <div className="flex flex-col items-center flex-1">
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                            isActive
                              ? "bg-primary text-primary-foreground shadow-lg scale-110"
                              : isCompleted
                              ? "bg-primary/20 text-primary"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {isCompleted ? (
                            <Check className="w-6 h-6" />
                          ) : (
                            <StepIcon className="w-6 h-6" />
                          )}
                        </div>
                        <span className={`text-xs mt-2 font-medium ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                          {step.title}
                        </span>
                      </div>
                      {index < steps.length - 1 && (
                        <div
                          className={`h-1 flex-1 mx-2 rounded transition-all ${
                            isCompleted ? "bg-primary" : "bg-muted"
                          }`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
              <Progress value={progress} className="h-2" />
            </div>

            {/* Form Card */}
            <Card className="shadow-xl">
              <CardHeader>
                <CardTitle className="text-xl">
                  {steps[currentStep - 1].title}
                </CardTitle>
                <CardDescription>
                  Étape {currentStep} sur {steps.length}
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    {/* Step 1: Informations */}
                    {currentStep === 1 && (
                      <div className="space-y-6 animate-fade-in">
                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Nom du camping-car *</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="Ex: Camping-car familial 6 places" 
                                  className="text-lg"
                                  {...field} 
                                />
                              </FormControl>
                              <FormDescription>
                                Un nom attractif qui donnera envie
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <FormField
                            control={form.control}
                            name="brand"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Marque *</FormLabel>
                                <FormControl>
                                  <Input placeholder="Volkswagen" {...field} />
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
                                <FormLabel>Modèle *</FormLabel>
                                <FormControl>
                                  <Input placeholder="California Ocean" {...field} />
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
                                <FormLabel>Année *</FormLabel>
                                <FormControl>
                                  <Input type="number" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="license_plate"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Plaque d'immatriculation *</FormLabel>
                                <FormControl>
                                  <Input placeholder="AB-123-CD" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="capacity"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Capacité (personnes) *</FormLabel>
                                <FormControl>
                                  <Input type="number" min="1" max="10" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <FormField
                          control={form.control}
                          name="description"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Description *</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="Décrivez votre camping-car, ses équipements, ses particularités..."
                                  className="min-h-32 resize-none"
                                  {...field}
                                />
                              </FormControl>
                              <FormDescription>
                                Min. 20 caractères • {field.value.length}/500
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="space-y-4 p-4 bg-primary/5 border border-primary/20 rounded-lg">
                          <h3 className="font-semibold text-sm">Médias (optionnel)</h3>
                          <FormField
                            control={form.control}
                            name="video_url"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Vidéo YouTube</FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="https://www.youtube.com/watch?v=..."
                                    type="url"
                                    {...field}
                                  />
                                </FormControl>
                                <FormDescription>
                                  Ajoutez une vidéo de présentation
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="virtual_tour_url"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Tour virtuel 360°</FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="https://..."
                                    type="url"
                                    {...field}
                                  />
                                </FormControl>
                                <FormDescription>
                                  Lien vers un tour virtuel du véhicule
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    )}

                    {/* Step 2: Localisation */}
                    {currentStep === 2 && (
                      <div className="space-y-6 animate-fade-in">
                        <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                          <p className="text-sm text-muted-foreground">
                            <MapPin className="inline h-4 w-4 mr-2 text-primary" />
                            Indiquez où se trouve votre camping-car
                          </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="location_city"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Ville *</FormLabel>
                                <FormControl>
                                  <Input placeholder="Paris" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="location_country"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Pays *</FormLabel>
                                <FormControl>
                                  <Input placeholder="France" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="p-4 bg-muted/50 rounded-lg">
                          <h4 className="font-medium mb-3 flex items-center gap-2">
                            <Badge variant="secondary">Optionnel</Badge>
                            Coordonnées GPS
                          </h4>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="latitude"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Latitude</FormLabel>
                                  <FormControl>
                                    <Input 
                                      type="number" 
                                      step="0.000001" 
                                      placeholder="48.8566" 
                                      {...field} 
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={form.control}
                              name="longitude"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Longitude</FormLabel>
                                  <FormControl>
                                    <Input 
                                      type="number" 
                                      step="0.000001" 
                                      placeholder="2.3522" 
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

                    {/* Step 3: Photos */}
                    {currentStep === 3 && (
                      <div className="space-y-6 animate-fade-in">
                        <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                          <p className="text-sm text-muted-foreground">
                            <ImageIcon className="inline h-4 w-4 mr-2 text-primary" />
                            Les photos existantes sont conservées. Ajoutez-en de nouvelles si besoin.
                          </p>
                        </div>

                        <PhotoUploader 
                          photos={photos} 
                          onPhotosChange={setPhotos}
                          maxPhotos={15}
                        />
                      </div>
                    )}

                    {/* Step 4: Prix */}
                    {currentStep === 4 && (
                      <div className="space-y-6 animate-fade-in">
                        <FormField
                          control={form.control}
                          name="price_per_day"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>💰 Prix de base par nuit *</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Input 
                                    type="number" 
                                    min="10" 
                                    className="text-4xl font-bold text-center pr-16"
                                    {...field} 
                                  />
                                  <span className="absolute right-6 top-1/2 -translate-y-1/2 text-4xl font-bold text-muted-foreground">
                                    €
                                  </span>
                                </div>
                              </FormControl>
                              <FormDescription className="text-center">
                                Ce prix s'applique par défaut
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold">🌟 Périodes spéciales (optionnel)</h3>
                            {pricingPeriods.length > 0 && <Badge>{pricingPeriods.length}</Badge>}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Exemple: Augmentez vos prix en été !
                          </p>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setPeriodDialogOpen(true)}
                            className="w-full"
                          >
                            + Ajouter une période spéciale
                          </Button>

                          {pricingPeriods.length > 0 && (
                            <div className="grid gap-3">
                              {pricingPeriods.map((period, index) => (
                                <PricingPeriodCard
                                  key={index}
                                  period={period as PricingPeriod}
                                  onRemove={() => handleRemovePeriod(index)}
                                />
                              ))}
                            </div>
                          )}
                        </div>

                        <PeriodPricingDialog
                          open={periodDialogOpen}
                          onOpenChange={setPeriodDialogOpen}
                          onAddPeriod={handleAddPeriod}
                        />
                      </div>
                    )}

                    {/* Step 5: Options */}
                    {currentStep === 5 && (
                      <div className="space-y-6 animate-fade-in">
                        <OptionSelector
                          selectedOptions={selectedOptions}
                          onOptionsChange={setSelectedOptions}
                        />
                      </div>
                    )}

                    {/* Step 6: Translations */}
                    {currentStep === 6 && (
                      <div className="space-y-6 animate-fade-in">
                        <TranslationsSection
                          translations={translations}
                          onChange={setTranslations}
                        />
                      </div>
                    )}

                    {/* Upload Progress */}
                    {isSubmitting && uploadProgress > 0 && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Mise à jour en cours...</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <Progress value={uploadProgress} />
                      </div>
                    )}

                    {/* Navigation Buttons */}
                    <div className="flex gap-4 pt-6">
                      {currentStep > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={prevStep}
                          disabled={isSubmitting}
                          className="flex-1"
                        >
                          <ArrowLeft className="w-4 h-4 mr-2" />
                          Précédent
                        </Button>
                      )}
                      
                      {currentStep < steps.length ? (
                        <Button
                          type="button"
                          onClick={nextStep}
                          disabled={isSubmitting}
                          className="flex-1"
                        >
                          Suivant
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      ) : (
                        <Button
                          type="submit"
                          disabled={isSubmitting}
                          className="flex-1"
                        >
                          {isSubmitting ? (
                            <>
                              <span className="animate-pulse">Mise à jour...</span>
                            </>
                          ) : (
                            <>
                              <Check className="w-4 h-4 mr-2" />
                              Enregistrer les modifications
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default EditCampervan;
