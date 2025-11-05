import { useState } from "react";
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
import { ArrowLeft, ArrowRight, Check, Info, MapPin, Euro, Image as ImageIcon } from "lucide-react";
import { PhotoUploader } from "@/components/campervans/PhotoUploader";
import { uploadMultipleCampervanPhotos } from "@/lib/storage-utils";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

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
];

const AddCampervan = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const createCampervan = useCreateCampervan();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [photos, setPhotos] = useState<PhotoFile[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);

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
    },
  });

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
    setIsSubmitting(true);
    setUploadProgress(10);
    
    try {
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
        is_active: true,
        latitude: values.latitude || null,
        longitude: values.longitude || null,
        main_photo_url: null,
      });

      // Step 2: Upload photos if any
      if (photos.length > 0) {
        setUploadProgress(40);
        const photoFiles = photos.map(p => p.file);
        const photoUrls = await uploadMultipleCampervanPhotos(photoFiles, campervan.id);
        
        setUploadProgress(70);
        
        // Step 3: Insert photo records in campervan_photos table
        const photoRecords = photoUrls.map((url, index) => ({
          campervan_id: campervan.id,
          photo_url: url,
          display_order: index
        }));

        const { error: photosError } = await supabase
          .from('campervan_photos')
          .insert(photoRecords);

        if (photosError) throw photosError;

        // Step 4: Update main_photo_url with first photo
        setUploadProgress(90);
        const { error: updateError } = await supabase
          .from('campervans')
          .update({ main_photo_url: photoUrls[0] })
          .eq('id', campervan.id);

        if (updateError) throw updateError;
      }

      setUploadProgress(100);
      
      toast({
        title: "Succès !",
        description: `Votre camping-car "${values.name}" a été ajouté avec ${photos.length} photo(s).`,
      });

      setTimeout(() => {
        navigate("/owner-dashboard");
      }, 500);
      
    } catch (error: any) {
      console.error("Error creating campervan:", error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Une erreur est survenue lors de la création",
      });
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  const progress = (currentStep / steps.length) * 100;

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title="Ajouter un camping-car - Nomadly"
        description="Louez votre camping-car sur Nomadly"
      />
      <Navbar />
      
      <div className="flex-1 bg-gradient-to-br from-background via-muted/20 to-background">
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
                      </div>
                    )}

                    {/* Step 2: Localisation */}
                    {currentStep === 2 && (
                      <div className="space-y-6 animate-fade-in">
                        <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                          <p className="text-sm text-muted-foreground">
                            <MapPin className="inline h-4 w-4 mr-2 text-primary" />
                            Indiquez où se trouve votre camping-car pour faciliter les réservations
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
                            Les annonces avec photos reçoivent 3x plus de réservations !
                          </p>
                        </div>

                        <PhotoUploader 
                          photos={photos} 
                          onPhotosChange={setPhotos}
                          maxPhotos={15}
                        />

                        {photos.length === 0 && (
                          <div className="text-center p-8 border-2 border-dashed rounded-lg bg-muted/30">
                            <p className="text-muted-foreground">
                              Vous pourrez ajouter des photos plus tard depuis votre tableau de bord
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Step 4: Prix */}
                    {currentStep === 4 && (
                      <div className="space-y-6 animate-fade-in">
                        <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                          <p className="text-sm text-muted-foreground">
                            <Euro className="inline h-4 w-4 mr-2 text-primary" />
                            Définissez un prix compétitif pour maximiser vos réservations
                          </p>
                        </div>

                        <FormField
                          control={form.control}
                          name="price_per_day"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Prix par jour *</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Input 
                                    type="number" 
                                    min="10" 
                                    className="text-2xl font-bold pr-12"
                                    {...field} 
                                  />
                                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-muted-foreground">
                                    €
                                  </span>
                                </div>
                              </FormControl>
                              <FormDescription>
                                Prix minimum: 10€ • Tarif suggéré: 50-150€/jour
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {/* Summary */}
                        <div className="mt-8 p-6 bg-gradient-to-br from-primary/10 to-accent/10 rounded-xl border border-primary/20">
                          <h3 className="text-lg font-semibold mb-4">Récapitulatif</h3>
                          <div className="space-y-3">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Camping-car:</span>
                              <span className="font-medium">{form.getValues("name") || "-"}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Véhicule:</span>
                              <span className="font-medium">
                                {form.getValues("brand")} {form.getValues("model")} ({form.getValues("year")})
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Localisation:</span>
                              <span className="font-medium">
                                {form.getValues("location_city")}, {form.getValues("location_country")}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Photos:</span>
                              <span className="font-medium">{photos.length} photo(s)</span>
                            </div>
                            <div className="flex justify-between pt-3 border-t">
                              <span className="font-semibold">Prix par jour:</span>
                              <span className="text-2xl font-bold text-primary">
                                {form.getValues("price_per_day")}€
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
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

export default AddCampervan;
