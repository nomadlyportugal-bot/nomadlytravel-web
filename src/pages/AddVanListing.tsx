
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useIsMobile } from '@/hooks/use-mobile';
import { Van } from '@/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';

const AddVanListing = () => {
  const { user, profile, isOwner, becomeOwner } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isMobile = useIsMobile();

  // --- État local pour le formulaire ---
  const [formData, setFormData] = useState<Partial<Van>>({
    title: '',
    description: '',
    type: 'camping-car',
    location: '',
    price_per_day: 0,
    sleeps: 2,
    latitude: null,
    longitude: null,
  });
  const [images, setImages] = useState<File[]>([]);
  const [amenities, setAmenities] = useState<string[]>([]);
  const [newAmenity, setNewAmenity] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Types de van disponibles
  const vanTypes = [
    { value: 'camping-car', label: 'Camping-car' },
    { value: 'van-amenage', label: 'Van aménagé' },
    { value: 'fourgon', label: 'Fourgon' },
    { value: 'combi', label: 'Combi' },
    { value: 'caravane', label: 'Caravane' },
  ];

  // --- Gestion des changements d'input ---
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    let parsedValue: any = value;

    // Conversion des nombres
    if (name === 'price_per_day' || name === 'sleeps') {
      parsedValue = value ? Number(value) : 0;
    }

    setFormData({
      ...formData,
      [name]: parsedValue,
    });
  };

  // --- Gestion des images ---
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newImages = Array.from(e.target.files);
      setImages([...images, ...newImages]);
    }
  };

  // --- Gestion des équipements ---
  const handleAddAmenity = () => {
    if (newAmenity.trim() && !amenities.includes(newAmenity.trim())) {
      setAmenities([...amenities, newAmenity.trim()]);
      setNewAmenity('');
    }
  };

  const handleRemoveAmenity = (amenity: string) => {
    setAmenities(amenities.filter((item) => item !== amenity));
  };

  // --- Soumission du formulaire ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Vous devez être connecté pour ajouter un van.",
        variant: "destructive"
      });
      return;
    }

    // Vérifier si l'utilisateur est propriétaire, sinon lui proposer de le devenir
    if (!isOwner) {
      const confirmBecome = window.confirm(
        "Pour mettre un van en location, vous devez devenir propriétaire. Voulez-vous continuer ?"
      );
      
      if (confirmBecome) {
        try {
          await becomeOwner();
          toast({
            title: "Félicitations",
            description: "Vous êtes maintenant propriétaire et pouvez ajouter des vans.",
          });
        } catch (error) {
          console.error('❌ Erreur lors de la conversion en propriétaire:', error);
          toast({
            title: "Erreur",
            description: "Impossible de vous inscrire comme propriétaire. Veuillez réessayer.",
            variant: "destructive"
          });
          return;
        }
      } else {
        return;
      }
    }

    // Validations du formulaire
    if (!formData.title || !formData.location || !formData.price_per_day) {
      toast({
        title: "Formulaire incomplet",
        description: "Veuillez remplir tous les champs obligatoires.",
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Insérer le van dans la base de données
      const { data: vanData, error: vanError } = await supabase
        .from('vans')
        .insert({
          owner_id: user.id,
          title: formData.title,
          description: formData.description,
          type: formData.type,
          location: formData.location,
          price_per_day: formData.price_per_day,
          sleeps: formData.sleeps,
          latitude: formData.latitude,
          longitude: formData.longitude,
          status: 'pending',  // Par défaut en attente de vérification
        })
        .select()
        .single();

      if (vanError) throw vanError;

      // 2. Ajouter les équipements
      if (amenities.length > 0 && vanData) {
        const amenityObjects = amenities.map(name => ({
          van_id: vanData.id,
          name,
          description: null,
        }));

        const { error: amenityError } = await supabase
          .from('van_amenities')
          .insert(amenityObjects);

        if (amenityError) {
          console.error('❌ Erreur lors de l\'ajout des équipements:', amenityError);
        }
      }

      // 3. Télécharger et lier les images
      if (images.length > 0 && vanData) {
        for (let i = 0; i < images.length; i++) {
          const file = images[i];
          const fileExt = file.name.split('.').pop();
          const fileName = `${vanData.id}-${i}.${fileExt}`;
          const filePath = `vans/${vanData.id}/${fileName}`;

          // Télécharger l'image
          const { error: uploadError } = await supabase
            .storage
            .from('van-images')
            .upload(filePath, file);

          if (uploadError) {
            console.error('❌ Erreur lors du téléchargement de l\'image:', uploadError);
            continue;
          }

          // Obtenir l'URL publique
          const { data: publicUrlData } = supabase
            .storage
            .from('van-images')
            .getPublicUrl(filePath);

          // Lier l'URL à la table van_images
          const { error: imageError } = await supabase
            .from('van_images')
            .insert({
              van_id: vanData.id,
              url: publicUrlData.publicUrl,
              is_primary: i === 0, // La première image est l'image principale
            });

          if (imageError) {
            console.error('❌ Erreur lors de l\'enregistrement de l\'image:', imageError);
          }
        }
      }

      // Succès !
      toast({
        title: "Van ajouté avec succès",
        description: "Votre annonce est en cours de vérification par notre équipe.",
      });
      
      navigate('/my-dashboard');
    } catch (error: any) {
      console.error('❌ Erreur lors de l\'ajout du van:', error.message);
      toast({
        title: "Erreur",
        description: "Une erreur s'est produite lors de l'ajout du van.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- Rendu de la vue ---
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Mettre mon van en location</h1>
        
        <Card>
          <CardHeader>
            <CardTitle>Informations sur votre van</CardTitle>
            <CardDescription>
              Remplissez ce formulaire pour créer votre annonce. Les champs marqués d'un * sont obligatoires.
            </CardDescription>
          </CardHeader>
          
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-6">
              {/* Informations de base */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Informations principales</h3>
                
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Titre de l'annonce *</Label>
                    <Input
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="Ex: Van Aménagé Mercedes Sprinter 2021"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      name="description"
                      value={formData.description || ''}
                      onChange={handleInputChange}
                      placeholder="Décrivez votre van, ses particularités, son histoire..."
                      rows={5}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="type">Type de véhicule *</Label>
                      <Select 
                        name="type" 
                        defaultValue={formData.type} 
                        onValueChange={(value) => setFormData({...formData, type: value})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionnez un type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {vanTypes.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="sleeps">Nombre de couchages *</Label>
                      <Input
                        id="sleeps"
                        name="sleeps"
                        type="number"
                        min="1"
                        max="10"
                        value={formData.sleeps}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Localisation et tarif */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Localisation et tarif</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="location">Localisation *</Label>
                    <Input
                      id="location"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      placeholder="Ville, région"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="price_per_day">Prix par jour (€) *</Label>
                    <Input
                      id="price_per_day"
                      name="price_per_day"
                      type="number"
                      min="1"
                      value={formData.price_per_day}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Photos */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Photos</h3>
                <div className="space-y-2">
                  <Label htmlFor="images">Ajouter des photos (max 5)</Label>
                  <Input
                    id="images"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    disabled={images.length >= 5}
                    className="cursor-pointer"
                  />
                  <p className="text-sm text-gray-500">
                    Formats acceptés: JPG, PNG. Taille max: 5MB par image.
                  </p>
                </div>

                {images.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2">Images sélectionnées ({images.length}/5)</p>
                    <div className="flex flex-wrap gap-2">
                      {images.map((image, index) => (
                        <div key={index} className="relative">
                          <div className="w-24 h-24 border rounded-md overflow-hidden">
                            <img
                              src={URL.createObjectURL(image)}
                              alt={`Preview ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          {index === 0 && (
                            <Badge className="absolute -top-2 -right-2">Principale</Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <Separator />

              {/* Équipements */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Équipements</h3>
                
                <div className="flex flex-wrap gap-2 mb-2">
                  {amenities.map((amenity) => (
                    <Badge key={amenity} variant="secondary" className="flex items-center gap-1">
                      {amenity}
                      <button 
                        type="button"
                        onClick={() => handleRemoveAmenity(amenity)}
                        className="ml-1 rounded-full hover:bg-gray-200 p-1"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
                
                <div className="flex space-x-2">
                  <Input
                    value={newAmenity}
                    onChange={(e) => setNewAmenity(e.target.value)}
                    placeholder="Ajouter un équipement"
                  />
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={handleAddAmenity}
                    disabled={!newAmenity.trim()}
                  >
                    Ajouter
                  </Button>
                </div>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col sm:flex-row justify-between space-y-2 sm:space-y-0">
              <Button variant="outline" type="button" onClick={() => navigate(-1)}>Annuler</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Envoi en cours...' : 'Publier mon annonce'}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default AddVanListing;
