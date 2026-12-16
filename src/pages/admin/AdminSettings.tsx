
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

// Define the form schema
const mailSettingsSchema = z.object({
  smtpHost: z.string().min(1, { message: "Le serveur SMTP est requis" }),
  smtpPort: z.string().min(1, { message: "Le port SMTP est requis" }),
  smtpUser: z.string().min(1, { message: "L'utilisateur SMTP est requis" }),
  smtpPassword: z.string().min(1, { message: "Le mot de passe SMTP est requis" }),
  fromEmail: z.string().email({ message: "Doit être une adresse email valide" }),
  fromName: z.string().min(1, { message: "Le nom d'expédition est requis" }),
});

const AdminSettings = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("general");
  
  // Mock settings state
  const [mockSettings, setMockSettings] = useState({
    general: {
      siteMaintenanceMode: false,
      allowRegistration: true,
      requireEmailVerification: true,
      defaultUserRole: "user",
    },
    itineraries: {
      allowComments: true,
      allowRatings: true,
      allowSuggestions: true,
      moderateComments: true,
      moderateSuggestions: true,
    },
    vans: {
      autoVerifyVans: false,
      allowInstantBooking: true,
      maxImagesPerVan: 10,
    },
  });
  
  // Mail settings form
  const mailForm = useForm<z.infer<typeof mailSettingsSchema>>({
    resolver: zodResolver(mailSettingsSchema),
    defaultValues: {
      smtpHost: "smtp.example.com",
      smtpPort: "587",
      smtpUser: "nomadly@example.com",
      smtpPassword: "••••••••••••",
      fromEmail: "contact@nomadly.fr",
      fromName: "Nomadly",
    },
  });

  const handleToggleSetting = (section: keyof typeof mockSettings, setting: string, value: boolean) => {
    setMockSettings({
      ...mockSettings,
      [section]: {
        ...mockSettings[section],
        [setting]: value
      }
    });
    
    // Simulate API call
    setTimeout(() => {
      toast({
        title: "Paramètre mis à jour",
        description: `Le paramètre a été mis à jour avec succès.`,
      });
    }, 500);
  };
  
  const onMailSubmit = async (data: z.infer<typeof mailSettingsSchema>) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Paramètres email mis à jour",
        description: "Les paramètres de messagerie ont été enregistrés avec succès.",
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Une erreur s'est produite lors de l'enregistrement des paramètres.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="container mx-auto p-4 py-8 bg-nomadly-light-beige">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Paramètres Administrateur</CardTitle>
          <CardDescription>
            Configurez les paramètres globaux de la plateforme Nomadly.
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="general">Général</TabsTrigger>
              <TabsTrigger value="itineraries">Itinéraires</TabsTrigger>
              <TabsTrigger value="vans">Vans</TabsTrigger>
              <TabsTrigger value="mail">Email</TabsTrigger>
              <TabsTrigger value="security">Sécurité</TabsTrigger>
            </TabsList>
            
            <TabsContent value="general">
              <div className="space-y-6">
                <h3 className="text-lg font-medium">Paramètres généraux</h3>
                <Separator />
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Mode maintenance</h4>
                      <p className="text-sm text-muted-foreground">
                        Activez pour mettre le site en mode maintenance et empêcher l'accès aux visiteurs.
                      </p>
                    </div>
                    <Switch
                      checked={mockSettings.general.siteMaintenanceMode}
                      onCheckedChange={(checked) => 
                        handleToggleSetting("general", "siteMaintenanceMode", checked)
                      }
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Inscription des utilisateurs</h4>
                      <p className="text-sm text-muted-foreground">
                        Autoriser les nouveaux utilisateurs à s'inscrire sur la plateforme.
                      </p>
                    </div>
                    <Switch
                      checked={mockSettings.general.allowRegistration}
                      onCheckedChange={(checked) => 
                        handleToggleSetting("general", "allowRegistration", checked)
                      }
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Vérification des emails</h4>
                      <p className="text-sm text-muted-foreground">
                        Exiger la vérification des emails lors de l'inscription.
                      </p>
                    </div>
                    <Switch
                      checked={mockSettings.general.requireEmailVerification}
                      onCheckedChange={(checked) => 
                        handleToggleSetting("general", "requireEmailVerification", checked)
                      }
                    />
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="itineraries">
              <div className="space-y-6">
                <h3 className="text-lg font-medium">Paramètres des itinéraires</h3>
                <Separator />
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Commentaires</h4>
                      <p className="text-sm text-muted-foreground">
                        Autoriser les utilisateurs à laisser des commentaires sur les itinéraires.
                      </p>
                    </div>
                    <Switch
                      checked={mockSettings.itineraries.allowComments}
                      onCheckedChange={(checked) => 
                        handleToggleSetting("itineraries", "allowComments", checked)
                      }
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Évaluations</h4>
                      <p className="text-sm text-muted-foreground">
                        Autoriser les utilisateurs à noter les itinéraires.
                      </p>
                    </div>
                    <Switch
                      checked={mockSettings.itineraries.allowRatings}
                      onCheckedChange={(checked) => 
                        handleToggleSetting("itineraries", "allowRatings", checked)
                      }
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Suggestions</h4>
                      <p className="text-sm text-muted-foreground">
                        Autoriser les utilisateurs à soumettre des suggestions pour les itinéraires.
                      </p>
                    </div>
                    <Switch
                      checked={mockSettings.itineraries.allowSuggestions}
                      onCheckedChange={(checked) => 
                        handleToggleSetting("itineraries", "allowSuggestions", checked)
                      }
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Modération des commentaires</h4>
                      <p className="text-sm text-muted-foreground">
                        Les commentaires doivent être approuvés avant d'être publiés.
                      </p>
                    </div>
                    <Switch
                      checked={mockSettings.itineraries.moderateComments}
                      onCheckedChange={(checked) => 
                        handleToggleSetting("itineraries", "moderateComments", checked)
                      }
                    />
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="vans">
              <div className="space-y-6">
                <h3 className="text-lg font-medium">Paramètres des vans</h3>
                <Separator />
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Vérification automatique</h4>
                      <p className="text-sm text-muted-foreground">
                        Valider automatiquement les nouveaux vans ajoutés sans modération.
                      </p>
                    </div>
                    <Switch
                      checked={mockSettings.vans.autoVerifyVans}
                      onCheckedChange={(checked) => 
                        handleToggleSetting("vans", "autoVerifyVans", checked)
                      }
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Réservation instantanée</h4>
                      <p className="text-sm text-muted-foreground">
                        Permettre aux utilisateurs de réserver instantanément sans validation du propriétaire.
                      </p>
                    </div>
                    <Switch
                      checked={mockSettings.vans.allowInstantBooking}
                      onCheckedChange={(checked) => 
                        handleToggleSetting("vans", "allowInstantBooking", checked)
                      }
                    />
                  </div>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="mail">
              <div className="space-y-6">
                <h3 className="text-lg font-medium">Paramètres d'email</h3>
                <Separator />
                
                <Form {...mailForm}>
                  <form onSubmit={mailForm.handleSubmit(onMailSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={mailForm.control}
                        name="smtpHost"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Serveur SMTP</FormLabel>
                            <FormControl>
                              <Input placeholder="smtp.example.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={mailForm.control}
                        name="smtpPort"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Port SMTP</FormLabel>
                            <FormControl>
                              <Input placeholder="587" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={mailForm.control}
                        name="smtpUser"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Utilisateur SMTP</FormLabel>
                            <FormControl>
                              <Input placeholder="user@example.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={mailForm.control}
                        name="smtpPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Mot de passe SMTP</FormLabel>
                            <FormControl>
                              <Input type="password" placeholder="••••••••" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={mailForm.control}
                        name="fromEmail"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email d'expéditeur</FormLabel>
                            <FormControl>
                              <Input placeholder="contact@nomadly.fr" {...field} />
                            </FormControl>
                            <FormDescription>
                              Adresse email qui apparaîtra comme expéditeur des emails.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={mailForm.control}
                        name="fromName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nom d'expéditeur</FormLabel>
                            <FormControl>
                              <Input placeholder="Nomadly" {...field} />
                            </FormControl>
                            <FormDescription>
                              Nom qui apparaîtra comme expéditeur des emails.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <div>
                      <Button type="submit" className="mr-2">
                        Enregistrer les paramètres
                      </Button>
                      <Button type="button" variant="outline" onClick={() => mailForm.reset()}>
                        Réinitialiser
                      </Button>
                    </div>
                  </form>
                </Form>
              </div>
            </TabsContent>
            
            <TabsContent value="security">
              <div className="space-y-6">
                <h3 className="text-lg font-medium">Paramètres de sécurité</h3>
                <Separator />
                
                <div className="space-y-4">
                  <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                    <div className="flex">
                      <div className="ml-3">
                        <p className="text-sm text-yellow-700">
                          Ces paramètres de sécurité sont gérés via votre fournisseur d'authentification (Supabase).
                          Veuillez utiliser le tableau de bord administrateur de Supabase pour modifier ces paramètres.
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      window.open("https://supabase.com/dashboard/project/wexxnqgtrgatipsgrkjy/auth/users", "_blank");
                    }}
                  >
                    Ouvrir les paramètres d'authentification Supabase
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminSettings;
