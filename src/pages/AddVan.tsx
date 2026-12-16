
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Upload, CheckIcon, XIcon, Loader2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const VAN_TYPES = ["Compact", "Fourgon", "Intégral", "Capucine", "Profilé", "Van aménagé"];
const COMMON_AMENITIES = [
  { id: 'douche', name: 'Douche', description: 'Douche intérieure' },
  { id: 'wc', name: 'Toilettes', description: 'WC intérieurs' },
  { id: 'cuisine', name: 'Cuisine équipée', description: 'Plaques de cuisson, évier et réfrigérateur' },
  { id: 'chauffage', name: 'Chauffage', description: 'Système de chauffage' },
  { id: 'climatisation', name: 'Climatisation', description: 'Système de climatisation' },
  { id: 'eau-chaude', name: 'Eau chaude', description: 'Système d\'eau chaude' },
  { id: 'panneau-solaire', name: 'Panneau solaire', description: 'Alimentation électrique par panneau solaire' },
  { id: 'tv', name: 'Télévision', description: 'Téléviseur' },
  { id: 'wifi', name: 'WiFi 4G', description: 'Connexion Internet mobile' },
];

interface FormValues {
  title: string;
  description: string;
  type: string;
  location: string;
  price_per_day: number;
  sleeps: number;
  latitude: number | null;
  longitude: number | null;
  amenities: string[];
}

const AddVan = () => {
  const { user, isOwner, becomeOwner } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [imageUploads, setImageUploads] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const [mainImageIndex, setMainImageIndex] = useState<number | null>(null);
  
  const form = useForm<FormValues>({
    defaultValues: {
      title: '',
      description: '',
      type: '',
      location: '',
      price_per_day: 50,
      sleeps: 2,
      latitude: null,
      longitude: null,
      amenities: [],
    }
  });
  
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setImageUploads([...imageUploads, ...filesArray]);
      
      // Définir automatiquement la première image comme image principale
      if (mainImageIndex === null && imageUploads.length === 0) {
        setMainImageIndex(0);
      }
    }
  };
  
  const removeImage = (index: number) => {
    const newUploads = [...imageUploads];
    newUploads.splice(index, 1);
    setImageUploads(newUploads);
    
    // Ajuster l'index de l'image principale si nécessaire
    if (mainImageIndex === index) {
      setMainImageIndex(newUploads.length > 0 ? 0 : null);
    } else if (mainImageIndex !== null && index < mainImageIndex) {
      setMainImageIndex(mainImageIndex - 1);
    }
  };
  
  const setAsMainImage = (index: number) => {
    setMainImageIndex(index);
  };
  
  const onSubmit = async (data: FormValues) => {
    if (!user) {
      toast({
        title: 'Non autorisé',
        description: 'Vous devez être connecté pour ajouter un van',
        variant: 'destructive'
      });
      return;
    }
    
    if (!isOwner) {
      toast({
        title: 'Devenez propriétaire',
        description: 'Vous devez devenir propriétaire pour ajouter un van',
        variant: 'destructive'
      });
      await becomeOwner();
      return;
    }
    
    setLoading(true);
    
    try {
      // 1. Créer le van
      const { data: vanData, error: vanError } = await supabase
        .from('vans')
        .insert({
          owner_id: user.id,
          title: data.title,
          description: data.description,
          type: data.type,
          location: data.location,
          price_per_day: data.price_per_day,
          sleeps: data.sleeps,
          latitude: data.latitude,
          longitude: data.longitude
        })
        .select()
        .single();
      
      if (vanError) throw vanError;
      
      // 2. Ajouter les équipements
      if (data.amenities.length > 0) {
        const amenitiesObjects = data.amenities.map(amenityId => {
          const amenity = COMMON_AMENITIES.find(a => a.id === amenityId);
          return {
            van_id: vanData.id,
            name: amenity?.name || amenityId,
            description: amenity?.description || ''
          };
        });
        
        const { error: amenitiesError } = await supabase
          .from('van_amenities')
          .insert(amenitiesObjects);
        
        if (amenitiesError) throw amenitiesError;
      }
      
      // 3. Télécharger les images
      if (imageUploads.length > 0) {
        const imageRecords = [];
        
        for (let i = 0; i < imageUploads.length; i++) {
          const file = imageUploads[i];
          const fileExt = file.name.split('.').pop();
          const fileName = `${user.id}/${vanData.id}/${uuidv4()}.${fileExt}`;
          
          // Télécharger l'image dans le stockage
          const { error: uploadError } = await supabase.storage
            .from('van-images')
            .upload(fileName, file, {
              cacheControl: '3600',
              upsert: false
            });
          
          if (uploadError) throw uploadError;
          
          // Obtenir l'URL publique
          const { data: publicURL } = supabase.storage
            .from('van-images')
            .getPublicUrl(fileName);
          
          // Ajouter l'image à la base de données
          imageRecords.push({
            van_id: vanData.id,
            url: publicURL.publicUrl,
            is_primary: i === mainImageIndex
          });
          
          // Mettre à jour le progrès de téléchargement
          setUploadProgress(prev => ({ 
            ...prev, 
            [fileName]: 100 
          }));
        }
        
        // Enregistrer toutes les images dans la base de données
        const { error: imagesError } = await supabase
          .from('van_images')
          .insert(imageRecords);
        
        if (imagesError) throw imagesError;
      }
      
      // 4. Ajouter une disponibilité par défaut (toutes les dates disponibles pour les 3 prochains mois)
      const today = new Date();
      const threeMonthsLater = new Date();
      threeMonthsLater.setMonth(today.getMonth() + 3);
      
      const { error: availabilityError } = await supabase
        .from('van_availability')
        .insert({
          van_id: vanData.id,
          start_date: today.toISOString().split('T')[0],
          end_date: threeMonthsLater.toISOString().split('T')[0],
          is_available: true
        });
      
      if (availabilityError) throw availabilityError;
      
      // Succès !
      toast({
        title: 'Van ajouté avec succès !',
        description: 'Votre van est maintenant disponible à la location',
      });
      
      // Rediriger vers la page de détail du van
      navigate(`/vans/${vanData.id}`);
    } catch (error: any) {
      console.error('Erreur lors de l\'ajout du van:', error);
      toast({
        title: 'Erreur',
        description: error.message || 'Une erreur est survenue lors de l\'ajout du van',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };
  
  if (!user) {
    return (
      <div className="container mx-auto p-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Connexion requise</CardTitle>
            <CardDescription>
              Vous devez être connecté pour ajouter un van
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button onClick={() => navigate('/login')}>Se connecter</Button>
          </CardFooter>
        </Card>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto p-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-nomadly-soft-gray">Ajouter un van</h1>
      
      {!isOwner && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Devenez propriétaire</CardTitle>
            <CardDescription>
              Pour ajouter un van, vous devez d'abord activer votre compte propriétaire
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button onClick={becomeOwner}>Devenir propriétaire</Button>
          </CardFooter>
        </Card>
      )}
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Informations générales</CardTitle>
              <CardDescription>
                Décrivez votre van et ses caractéristiques principales
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                rules={{ required: "Le titre est obligatoire" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Titre</FormLabel>
                    <FormControl>
                      <Input placeholder="Van aménagé confortable..." {...field} />
                    </FormControl>
                    <FormDescription>
                      Un titre accrocheur qui décrit bien votre van
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="description"
                rules={{ required: "La description est obligatoire" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Décrivez votre van en détail..."
                        className="min-h-[120px]" 
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      Une description détaillée de votre van, son histoire, et ce qui le rend unique
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="type"
                  rules={{ required: "Le type de van est obligatoire" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type de van</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Sélectionnez un type de van" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {VAN_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="sleeps"
                  rules={{ required: "Le nombre de couchages est obligatoire" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre de couchages</FormLabel>
                      <Select 
                        onValueChange={(value) => field.onChange(parseInt(value))} 
                        defaultValue={field.value?.toString()}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Nombre de personnes" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                            <SelectItem key={num} value={num.toString()}>{num} personne{num > 1 ? 's' : ''}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="price_per_day"
                rules={{ 
                  required: "Le prix par jour est obligatoire",
                  min: { value: 1, message: "Le prix doit être positif" }
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Prix par jour (€)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="50" 
                        {...field} 
                        onChange={(e) => field.onChange(parseInt(e.target.value))} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Localisation</CardTitle>
              <CardDescription>
                Où se trouve votre van ? C'est cette adresse que nous utiliserons pour la recherche.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="location"
                rules={{ required: "La localisation est obligatoire" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Adresse</FormLabel>
                    <FormControl>
                      <Input placeholder="Ville, code postal..." {...field} />
                    </FormControl>
                    <FormDescription>
                      L'adresse où votre van est stationné
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Note: Pour une implémentation complète, il faudrait intégrer une API de géocodage pour obtenir les coordonnées */}
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Équipements</CardTitle>
              <CardDescription>
                Sélectionnez les équipements disponibles dans votre van
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="amenities"
                render={() => (
                  <FormItem>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {COMMON_AMENITIES.map((amenity) => (
                        <div key={amenity.id} className="flex items-start space-x-3">
                          <Checkbox
                            id={`amenity-${amenity.id}`}
                            checked={form.watch('amenities').includes(amenity.id)}
                            onCheckedChange={(checked) => {
                              const current = form.getValues('amenities');
                              if (checked) {
                                form.setValue('amenities', [...current, amenity.id]);
                              } else {
                                form.setValue(
                                  'amenities',
                                  current.filter((value) => value !== amenity.id)
                                );
                              }
                            }}
                          />
                          <div className="space-y-1">
                            <Label
                              htmlFor={`amenity-${amenity.id}`}
                              className="font-medium"
                            >
                              {amenity.name}
                            </Label>
                            {amenity.description && (
                              <p className="text-sm text-muted-foreground">
                                {amenity.description}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Images</CardTitle>
              <CardDescription>
                Ajoutez des photos de votre van (extérieur et intérieur)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 gap-4">
                <Label htmlFor="images">Télécharger des images</Label>
                <div className="flex items-center justify-center w-full">
                  <Label
                    htmlFor="images"
                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-nomadly-light-beige border-nomadly-green/30 hover:bg-nomadly-light-beige/80"
                  >
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-8 h-8 mb-2 text-nomadly-green" />
                      <p className="mb-2 text-sm text-nomadly-soft-gray">
                        <span className="font-semibold">Cliquez pour télécharger</span> ou glissez-déposez
                      </p>
                      <p className="text-xs text-nomadly-soft-gray">
                        PNG, JPG ou JPEG (max. 10 MB)
                      </p>
                    </div>
                    <Input
                      id="images"
                      type="file"
                      multiple
                      accept="image/png, image/jpeg, image/jpg"
                      className="hidden"
                      onChange={handleImageSelect}
                    />
                  </Label>
                </div>
              </div>
              
              {/* Prévisualisation des images */}
              {imageUploads.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Images sélectionnées</h4>
                  <p className="text-sm text-nomadly-soft-gray mb-4">
                    Cliquez sur "Définir comme principale" pour choisir l'image qui apparaîtra en premier
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {imageUploads.map((file, index) => (
                      <div
                        key={index}
                        className={`relative group overflow-hidden rounded-lg border ${
                          mainImageIndex === index ? 'border-nomadly-green border-2' : 'border-border'
                        }`}
                      >
                        <div className="aspect-[4/3] bg-cover bg-center" style={{ backgroundImage: `url(${URL.createObjectURL(file)})` }}></div>
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="flex flex-col gap-2">
                            {mainImageIndex !== index && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="bg-white text-nomadly-green"
                                onClick={() => setAsMainImage(index)}
                              >
                                <CheckIcon className="mr-1 h-3 w-3" />
                                Définir comme principale
                              </Button>
                            )}
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="bg-white text-red-500"
                              onClick={() => removeImage(index)}
                            >
                              <XIcon className="mr-1 h-3 w-3" />
                              Supprimer
                            </Button>
                          </div>
                        </div>
                        {mainImageIndex === index && (
                          <div className="absolute top-2 left-2">
                            <Badge className="bg-nomadly-green text-white">Image principale</Badge>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {loading ? 'Ajout en cours...' : 'Ajouter mon van'}
          </Button>
        </form>
      </Form>
    </div>
  );
};

export default AddVan;
