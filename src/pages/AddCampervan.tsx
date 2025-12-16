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
import { ArrowLeft, ArrowRight, Check, Info, MapPin, Euro, Image as ImageIcon, Package, Languages } from "lucide-react";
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
import { InlineAuthForm } from "@/components/campervans/InlineAuthForm";
import { useAuth } from "@/hooks/useAuth";
import { useFormPersistence } from "@/hooks/useFormPersistence";
import LocationSearch from "@/components/LocationSearch";
import { TranslationsSection } from "@/components/campervans/TranslationsSection";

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

const steps = [
  { id: 1, title: "Informations", icon: Info },
  { id: 2, title: "Localisation", icon: MapPin },
  { id: 3, title: "Photos", icon: ImageIcon },
  { id: 4, title: "Prix", icon: Euro },
  { id: 5, title: "Options", icon: Package },
  { id: 6, title: "Traductions", icon: Languages },
];

interface Translation {
  language: 'en' | 'pt' | 'es';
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
  const [pricingPeriods, setPricingPeriods] = useState<Omit<PricingPeriod, "id" | "campervan_id">[]>([]);
  const [selectedOptions, setSelectedOptions] = useState<Array<{
    name: string;
    icon: string;
    isPaid: boolean;
    price: number;
  }>>([]);
  const [periodDialogOpen, setPeriodDialogOpen] = useState(false);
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

  // Removed verification check - users can submit campervans for review
  // Verification will be done by admins
  useEffect(() => {
    if (user && !authLoading) {
      setVerificationChecked(true);
    }
  }, [user, authLoading]);

  // Load draft on mount
  useEffect(() => {
    const draft = loadFormData();
    if (draft) {
      // Restore form values
      Object.keys(draft.formValues).forEach((key) => {
        form.setValue(key as keyof FormValues, draft.formValues[key]);
      });
      
      // Restore photos (convert back to File objects)
      const restoredPhotos = draft.photos.map((p, index) => ({
        file: new File([], p.name, { type: p.type }),
        preview: p.preview,
        order: index,
      }));
      setPhotos(restoredPhotos);
      
      // Restore pricing periods and options
      setPricingPeriods(draft.pricingPeriods);
      setSelectedOptions(draft.selectedOptions);
      setCurrentStep(draft.currentStep);
    }
  }, []);

  // Auto-save after each step change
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
        // Photos are optional
        return true;
      case 4:
        fields = ["price_per_day"];
        break;
      case 5:
        // Options are optional
        return true;
    }

    const result = await form.trigger(fields);
    return result;
  };

  const nextStep = async () => {
    const isValid = await validateStep(currentStep);
    if (isValid && currentStep < steps.length) {
      // Check if user is authenticated at step 5
      if (currentStep === 4 && !user) {
        // User is not authenticated, but still move to step 5 where they'll see auth form
        setCurrentStep(currentStep + 1);
      } else {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const handleAuthSuccess = () => {
    console.log("Auth success - user should stay on step 5");
    setIsAuthenticating(false);
    // User is now authenticated, they can proceed with step 5
  };

  // Detect when authentication is complete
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

  // Vérifier si une plaque d'immatriculation existe déjà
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
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Vous devez être connecté");

      // Vérifier si la plaque d'immatriculation existe déjà
      const normalizedPlate = values.license_plate.toUpperCase().trim().replace(/\s+/g, '');
      const plateExists = await checkLicensePlateExists(normalizedPlate);
      if (plateExists) {
        toast({
          variant: "destructive",
          title: "Plaque déjà enregistrée",
          description: "Cette plaque d'immatriculation est déjà utilisée par un autre camping-car. Veuillez vérifier la saisie.",
        });
        setIsSubmitting(false);
        return;
      }

      // Step 1: Create the campervan first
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
        is_active: false, // Inactif jusqu'à validation admin
        owner_verified: false, // En attente de validation admin
        terms_accepted_at: new Date().toISOString(),
        latitude: values.latitude || null,
        longitude: values.longitude || null,
        main_photo_url: null,
        video_url: values.video_url || null,
        virtual_tour_url: values.virtual_tour_url || null,
      });

      // Step 2: Upload photos if any
      if (photos.length > 0) {
        console.log(`Uploading ${photos.length} photos...`);
        setUploadProgress(40);
        
        // Validate all photos before uploading
        const validPhotos = photos.filter(p => {
          if (p.file.size === 0) {
            console.error(`Photo ${p.file.name} is empty (0 bytes)`);
            toast({
              variant: "destructive",
              title: "Fichier vide",
              description: `${p.file.name} est vide et sera ignoré`,
            });
            return false;
          }
          return true;
        });

        if (validPhotos.length === 0) {
          throw new Error("Aucune photo valide à uploader");
        }

        const photoFiles = validPhotos.map(p => p.file);
        const photoUrls = await uploadMultipleCampervanPhotos(photoFiles, user.id, campervan.id);
        console.log('Photos uploaded successfully:', photoUrls);
        
        // Verify all uploaded photos are accessible
        for (const url of photoUrls) {
          try {
            const response = await fetch(url, { method: 'HEAD' });
            const contentLength = response.headers.get('content-length');
            if (!response.ok || contentLength === '0') {
              console.error(`Uploaded photo is not accessible or empty: ${url}`);
            }
          } catch (error) {
            console.error(`Error verifying photo ${url}:`, error);
          }
        }
        
        setUploadProgress(60);
        
        // Insert photo records in campervan_photos table
        const photoRecords = photoUrls.map((url, index) => ({
          campervan_id: campervan.id,
          photo_url: url,
          display_order: index
        }));

        const { error: photosError } = await supabase
          .from('campervan_photos')
          .insert(photoRecords);

        if (photosError) {
          console.error('Error inserting photo records:', photosError);
          throw photosError;
        }

        // Update main_photo_url with first photo
        console.log('Setting main_photo_url to:', photoUrls[0]);
        const { error: updateError } = await supabase
          .from('campervans')
          .update({ main_photo_url: photoUrls[0] })
          .eq('id', campervan.id);

        if (updateError) {
          console.error('Error updating main_photo_url:', updateError);
          throw updateError;
        }
        
        toast({
          title: "Photos téléchargées",
          description: `${photoUrls.length} photo(s) téléchargée(s) avec succès`,
        });
      }

      // Step 3: Insert pricing periods if any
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

      // Step 4: Insert options if any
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

      // Step 5: Insert translations if any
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

      setUploadProgress(100);
      
      // Clear draft after successful submission
      clearFormData();
      
      toast({
        title: "✅ Camping-car soumis avec succès !",
        description: `Votre annonce "${values.name}" est en cours de vérification. Notre équipe l'examinera dans les plus brefs délais. Vous serez notifié une fois votre annonce validée.`,
        duration: 6000,
      });

      setTimeout(() => {
        navigate("/dashboard");
      }, 1500);
      
    } catch (error: any) {
      console.error("Error creating campervan:", error);
      
      // Traduction des erreurs spécifiques
      let errorMessage = "Une erreur est survenue lors de la création";
      
      if (error.message?.includes('campervans_license_plate_key') || 
          error.message?.includes('duplicate key') ||
          error.code === '23505') {
        errorMessage = "Cette plaque d'immatriculation est déjà enregistrée. Veuillez vérifier qu'elle est correcte ou qu'un véhicule avec cette plaque n'existe pas déjà.";
      } else if (error.message?.includes('row-level security')) {
        errorMessage = "Vous n'avez pas les autorisations nécessaires. Veuillez vous reconnecter.";
      } else if (error.message) {
        errorMessage = error.message;
      }
      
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

  // Show loader while checking verification or auth
  if (authLoading || (user && !verificationChecked)) {
    return (
      <div className="min-h-screen flex flex-col">
        <SEOHead
          title="Ajouter un camping-car - Nomadly"
          description="Louez votre camping-car sur Nomadly"
        />
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Vérification de votre compte...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title="Ajouter un camping-car - Nomadly"
        description="Louez votre camping-car sur Nomadly"
      />
      <Navbar />
      
      <div className="flex-1 bg-gradient-to-br from-background via-muted/20 to-background pt-20">
        <div className="container mx-auto px-4 py-8 md:py-16">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Retour
          </Button>

          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-3xl md:text-4xl font-bold mb-3">
                Ajoutez votre camping-car
              </h1>
              <p className="text-lg text-muted-foreground">
                Louez votre véhicule et générez des revenus passifs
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
                {currentStep <= 4 ? (
                  /* Steps 1-4: Inside Form */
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
                                    <Input 
                                      placeholder="AB-123-CD" 
                                      {...field}
                                      onChange={(e) => field.onChange(e.target.value.toUpperCase().replace(/\s+/g, ''))}
                                    />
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
                                    placeholder="Décrivez votre camping-car..."
                                    className="min-h-[120px] text-base"
                                    {...field}
                                  />
                                </FormControl>
                                <FormDescription>
                                  Minimum 20 caractères
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="video_url"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Lien vidéo (optionnel)</FormLabel>
                                  <FormControl>
                                    <Input placeholder="https://youtube.com/..." {...field} />
                                  </FormControl>
                                  <FormDescription>
                                    YouTube, Vimeo, etc.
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
                                  <FormLabel>Visite virtuelle (optionnel)</FormLabel>
                                  <FormControl>
                                    <Input placeholder="https://..." {...field} />
                                  </FormControl>
                                  <FormDescription>
                                    Lien 360° ou visite 3D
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
                          <div className="mb-6">
                            <label className="block text-sm font-medium mb-2">
                              Rechercher une adresse *
                            </label>
                          <LocationSearch
                              value={form.getValues('location_city') || ''}
                              placeholder="Entrez une ville ou une adresse..."
                              onChange={(displayName, result) => {
                                // Toujours mettre à jour la ville avec ce que l'utilisateur tape
                                form.setValue('location_city', displayName);
                                
                                if (result) {
                                  const parts = result.display_name.split(', ');
                                  const city = parts[0] || displayName;
                                  const country = parts[parts.length - 1] || 'France';
                                  
                                  form.setValue('location_city', city);
                                  form.setValue('location_country', country);
                                  form.setValue('latitude', parseFloat(result.lat));
                                  form.setValue('longitude', parseFloat(result.lon));
                                }
                              }}
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="location_city"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Ville *</FormLabel>
                                  <FormControl>
                                    <Input {...field} readOnly className="bg-muted" />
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
                                    <Input {...field} readOnly className="bg-muted" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="latitude"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Latitude</FormLabel>
                                  <FormControl>
                                    <Input type="number" step="any" {...field} readOnly className="bg-muted" />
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
                                    <Input type="number" step="any" {...field} readOnly className="bg-muted" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>
                      )}

                      {/* Step 3: Photos */}
                      {currentStep === 3 && (
                        <div className="space-y-6 animate-fade-in">
                          <div>
                            <h3 className="font-semibold mb-2">Téléchargez vos photos *</h3>
                            <p className="text-sm text-muted-foreground mb-4">
                              Minimum 3 photos de qualité
                            </p>
                            <PhotoUploader
                              photos={photos}
                              onPhotosChange={setPhotos}
                              maxPhotos={10}
                            />
                          </div>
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
                                <FormLabel>Prix de base par jour (€) *</FormLabel>
                                <FormControl>
                                  <Input
                                    type="number"
                                    min="10"
                                    step="1"
                                    placeholder="Ex: 80"
                                    className="text-lg"
                                    {...field}
                                  />
                                </FormControl>
                                <FormDescription>
                                  Prix minimum: 10€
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

                      {/* Navigation Buttons for Steps 1-4 */}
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
                        
                        {currentStep < steps.length && (
                          <Button
                            type="button"
                            onClick={nextStep}
                            disabled={isSubmitting}
                            className="flex-1"
                          >
                            Suivant
                            <ArrowRight className="w-4 h-4 ml-2" />
                          </Button>
                        )}
                      </div>
                    </form>
                  </Form>
                ) : currentStep === 5 ? (
                  /* Step 5: Options - Outside Form to avoid nested forms */
                  <div className="space-y-6 animate-fade-in">
                    <OptionSelector
                      selectedOptions={selectedOptions}
                      onOptionsChange={setSelectedOptions}
                    />

                    {/* Show authentication UI if user is not authenticated */}
                    {!user && !authLoading && !isAuthenticating && (
                      <div className="mt-8">
                        <InlineAuthForm onSuccess={handleAuthSuccess} />
                      </div>
                    )}

                    {/* Show loading state during authentication */}
                    {isAuthenticating && (
                      <Card className="border-2 border-primary/20 mt-8">
                        <CardContent className="py-8 text-center">
                          <div className="flex flex-col items-center gap-4">
                            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                            <p className="text-lg font-medium">Connexion en cours...</p>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Navigation Buttons for Step 5 */}
                    <div className="flex gap-4 pt-6">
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

                      <Button
                        type="button"
                        onClick={nextStep}
                        disabled={isSubmitting}
                        className="flex-1"
                      >
                        Suivant
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  /* Step 6: Translations */
                  <div className="space-y-6 animate-fade-in">
                    <TranslationsSection translations={translations} onChange={setTranslations} />

                    {/* Show authentication UI if user is not authenticated */}
                    {!user && !authLoading && !isAuthenticating && (
                      <div className="mt-8">
                        <InlineAuthForm onSuccess={handleAuthSuccess} />
                      </div>
                    )}

                    {/* Show loading state during authentication */}
                    {isAuthenticating && (
                      <Card className="border-2 border-primary/20 mt-8">
                        <CardContent className="py-8 text-center">
                          <div className="flex flex-col items-center gap-4">
                            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                            <p className="text-lg font-medium">Connexion en cours...</p>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* Upload Progress */}
                    {isSubmitting && uploadProgress > 0 && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Création en cours...</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <Progress value={uploadProgress} />
                      </div>
                    )}

                    {/* Navigation Buttons for Step 6 */}
                    <div className="flex gap-4 pt-6">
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

                      {user && (
                        <Button
                          type="button"
                          onClick={() => {
                            const values = form.getValues();
                            onSubmit(values);
                          }}
                          disabled={isSubmitting}
                          className="flex-1"
                        >
                          {isSubmitting ? (
                            <>
                              <span className="animate-pulse">Création...</span>
                            </>
                          ) : (
                            <>
                              <Check className="w-4 h-4 mr-2" />
                              Publier mon camping-car
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default AddCampervan;
