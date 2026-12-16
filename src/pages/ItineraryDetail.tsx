import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Itinerary, ItineraryStep, ItineraryTag, ItineraryPOI, UserItinerary } from '@/types';
import { parseItinerarySteps, parseItineraryTags } from '@/utils/dataParser';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from '@/hooks/use-toast';
import CommentSection from '@/components/itinerary/CommentSection';
import { SuggestionSection } from '@/components/itinerary/SuggestionSection';
import RatingSection from '@/components/itinerary/RatingSection';
import { UserBadges } from '@/components/itinerary/UserBadges';
import { 
  Clock, Download, Heart, Map, Calendar, Users, Star, 
  MapPin, ChevronRight, Lock, AlertTriangle, MessageCircle, Lightbulb
} from 'lucide-react';
import ItineraryGoogleMap from '@/components/itinerary/ItineraryGoogleMap';

const ItineraryDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const pdfRef = useRef<HTMLDivElement | null>(null);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [steps, setSteps] = useState<ItineraryStep[]>([]);
  const [pois, setPois] = useState<ItineraryPOI[]>([]);
  const [tags, setTags] = useState<ItineraryTag[]>([]);
  const [userItinerary, setUserItinerary] = useState<UserItinerary | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [hasAccess, setHasAccess] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [canDownload, setCanDownload] = useState(false);
  const [isPdfGenerating, setIsPdfGenerating] = useState(false);
  const [activeStep, setActiveStep] = useState<string | null>(null);
  const [showAllSteps, setShowAllSteps] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('itinerary');

  useEffect(() => {
    fetchItineraryDetails();
  }, [id, user]);

  const fetchItineraryDetails = async () => {
    if (!id) return;
    
    setLoading(true);
    try {
      // Récupérer l'itinéraire
      const { data: itineraryData, error: itineraryError } = await supabase
        .from('itineraries')
        .select('*')
        .eq('id', id)
        .single();

      if (itineraryError) throw itineraryError;
      if (!itineraryData) {
        navigate('/itineraries');
        return;
      }

      setItinerary(itineraryData as Itinerary);

      // Récupérer les étapes
      const { data: stepsData, error: stepsError } = await supabase
        .from('itinerary_steps')
        .select('*')
        .eq('itinerary_id', id)
        .order('day_number');

      if (stepsError) throw stepsError;
      if (stepsData) {
        const parsedSteps = parseItinerarySteps(stepsData);
        setSteps(parsedSteps);
      }
      
      if (stepsData && stepsData.length > 0) {
        setActiveStep(stepsData[0].id);
        
        // Récupérer les POIs pour toutes les étapes
        const stepIds = stepsData.map(step => step.id);
        const { data: poisData, error: poisError } = await supabase
          .from('itinerary_pois')
          .select('*')
          .in('step_id', stepIds);

        if (poisError) throw poisError;
        setPois(poisData || []);
      }

      // Récupérer les tags de l'itinéraire
      const { data: tagRelationsData, error: tagRelationsError } = await supabase
        .from('itinerary_tag_relations')
        .select('tag_id')
        .eq('itinerary_id', id);

      if (tagRelationsError) throw tagRelationsError;
      
      if (tagRelationsData && tagRelationsData.length > 0) {
        const tagIds = tagRelationsData.map(relation => relation.tag_id);
        
        const { data: tagsData, error: tagsError } = await supabase
          .from('itinerary_tags')
          .select('*')
          .in('id', tagIds);

        if (tagsError) throw tagsError;
        if (tagsData) {
          const parsedTags = parseItineraryTags(tagsData);
          setTags(parsedTags);
        }
      }

      // Vérifier si l'utilisateur a déjà acheté cet itinéraire
      if (user) {
        const { data: userItineraryData, error: userItineraryError } = await supabase
          .from('user_itineraries')
          .select('*')
          .eq('user_id', user.id)
          .eq('itinerary_id', id)
          .maybeSingle();

        if (userItineraryError) throw userItineraryError;
        
        if (userItineraryData) {
          setUserItinerary(userItineraryData);
          setIsFavorite(userItineraryData.is_favorite);
          setHasAccess(true);
          setCanDownload(true);
          setShowAllSteps(true);
        } else {
          // Vérifier si l'utilisateur a une réservation de van active
          const { data: bookingsData, error: bookingsError } = await supabase
            .from('bookings')
            .select('*')
            .eq('user_id', user.id)
            .in('status', ['confirmed', 'pending'])
            .maybeSingle();

          if (!bookingsError && bookingsData) {
            // L'utilisateur a une réservation, il peut accéder à tous les itinéraires
            setHasAccess(true);
            setCanDownload(true);
            setShowAllSteps(true);
          } else {
            // L'itinéraire est gratuit ou premium ?
            if (itineraryData.status === 'free') {
              setHasAccess(true);
              setCanDownload(false);
              setShowAllSteps(true);
            } else {
              // Itinéraire premium mais utilisateur n'a pas accès
              setHasAccess(false);
              setCanDownload(false);
              setShowAllSteps(false);
            }
          }
        }
      } else {
        // Utilisateur non connecté
        if (itineraryData.status === 'free') {
          setHasAccess(true);
          setCanDownload(false);
          setShowAllSteps(true);
        } else {
          setHasAccess(false);
          setCanDownload(false);
          setShowAllSteps(false);
        }
      }
      
    } catch (error: any) {
      console.error('Erreur lors du chargement des détails de l\'itinéraire:', error.message);
      toast({
        title: "Erreur",
        description: "Impossible de charger les détails de l'itinéraire",
        variant: "destructive"
      });
      navigate('/itineraries');
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async () => {
    if (!user || !itinerary) {
      toast({
        title: "Authentification requise",
        description: "Veuillez vous connecter pour ajouter cet itinéraire à vos favoris",
        variant: "destructive"
      });
      return;
    }

    try {
      if (userItinerary) {
        // Mettre à jour le statut de favori
        const { error } = await supabase
          .from('user_itineraries')
          .update({ is_favorite: !isFavorite })
          .eq('id', userItinerary.id);

        if (error) throw error;

        setIsFavorite(!isFavorite);
        toast({
          title: !isFavorite ? "Ajouté aux favoris" : "Retiré des favoris",
          description: !isFavorite 
            ? "L'itinéraire a été ajouté à vos favoris" 
            : "L'itinéraire a été retiré de vos favoris"
        });
      } else {
        // Créer une nouvelle entrée
        const { error } = await supabase
          .from('user_itineraries')
          .insert({
            user_id: user.id,
            itinerary_id: itinerary.id,
            is_favorite: true
          });

        if (error) throw error;

        setIsFavorite(true);
        setUserItinerary({
          id: '', // sera mis à jour lors du prochain chargement
          user_id: user.id,
          itinerary_id: itinerary.id,
          is_favorite: true,
          purchase_date: new Date().toISOString(),
          stripe_session_id: null
        });

        toast({
          title: "Ajouté aux favoris",
          description: "L'itinéraire a été ajouté à vos favoris"
        });
      }
    } catch (error: any) {
      console.error('Erreur lors de la mise à jour des favoris:', error.message);
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour vos favoris",
        variant: "destructive"
      });
    }
  };

  const handleBuyItinerary = async () => {
    if (!user || !itinerary) {
      toast({
        title: "Authentification requise",
        description: "Veuillez vous connecter pour acheter cet itinéraire",
        variant: "destructive"
      });
      navigate('/login');
      return;
    }

    setIsPurchasing(true);
    
    try {
      // Ici, dans une implémentation réelle, on intégrerait Stripe pour le paiement
      // Pour cette démo, on va simplement créer une entrée dans user_itineraries
      const { error } = await supabase
        .from('user_itineraries')
        .insert({
          user_id: user.id,
          itinerary_id: itinerary.id,
          is_favorite: false,
          stripe_session_id: `demo_${Date.now()}` // simule un ID de session Stripe
        });

      if (error) throw error;

      toast({
        title: "Achat réussi",
        description: "Vous avez maintenant accès à l'itinéraire complet"
      });

      setHasAccess(true);
      setCanDownload(true);
      setShowAllSteps(true);
      setShowPaymentDialog(false);
      
      // Recharger les données
      fetchItineraryDetails();
      
    } catch (error: any) {
      console.error('Erreur lors de l\'achat de l\'itinéraire:', error.message);
      toast({
        title: "Erreur",
        description: "Impossible de finaliser l'achat",
        variant: "destructive"
      });
    } finally {
      setIsPurchasing(false);
    }
  };

  const generatePDF = async () => {
    if (!canDownload || !itinerary) return;
    
    setIsPdfGenerating(true);
    try {
      toast({
        title: "Génération du PDF",
        description: "Veuillez patienter pendant la génération du PDF"
      });
      
      // Appel à l'edge function qui génère le PDF
      const { data, error } = await supabase.functions.invoke('generate-itinerary-pdf', {
        body: {
          itineraryId: itinerary.id,
          userId: user?.id
        }
      });
      
      if (error) throw new Error(error.message);
      
      if (data?.url) {
        // Télécharger le PDF
        window.open(data.url, '_blank');
        
        toast({
          title: "PDF généré avec succès",
          description: "Votre itinéraire a été téléchargé"
        });
      } else {
        throw new Error("Aucune URL de PDF retournée");
      }
    } catch (error: any) {
      console.error('Erreur lors de la génération du PDF:', error.message);
      toast({
        title: "Erreur",
        description: "Impossible de générer le PDF",
        variant: "destructive"
      });
    } finally {
      setIsPdfGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-4 py-8 bg-nomadly-light-beige flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-nomadly-green mx-auto"></div>
          <p className="mt-4 text-nomadly-soft-gray">Chargement de l'itinéraire...</p>
        </div>
      </div>
    );
  }

  if (!itinerary) {
    return (
      <div className="container mx-auto p-4 py-8 bg-nomadly-light-beige">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4 text-nomadly-soft-gray">Itinéraire non trouvé</h2>
          <p className="text-nomadly-soft-gray/80 mb-6">Cet itinéraire n'existe pas ou a été supprimé.</p>
          <Button asChild>
            <a href="/itineraries">Retour aux itinéraires</a>
          </Button>
        </div>
      </div>
    );
  }

  const visibleSteps = showAllSteps ? steps : steps.slice(0, 2);
  const getStepPois = (stepId: string) => pois.filter(poi => poi.step_id === stepId);

  // Déterminer si l'utilisateur est admin
  const isAdmin = user ? user.user_metadata?.is_admin : false;
  
  return (
    <div className="container mx-auto p-4 py-8 bg-nomadly-light-beige">
      <div className="flex flex-wrap items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-nomadly-soft-gray">{itinerary.title}</h1>
        
        <div className="flex items-center mt-2 sm:mt-0 space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={toggleFavorite}
            className={isFavorite ? "text-nomadly-green border-nomadly-green" : ""}
          >
            <Heart className={`h-4 w-4 mr-2 ${isFavorite ? "fill-nomadly-green" : ""}`} />
            {isFavorite ? "Favori" : "Ajouter aux favoris"}
          </Button>
          
          {canDownload && (
            <Button
              variant="outline"
              size="sm"
              onClick={generatePDF}
              disabled={isPdfGenerating}
            >
              {isPdfGenerating ? (
                <>Génération...</>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" /> Télécharger PDF
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Colonne de gauche: Détails de l'itinéraire */}
        <div className="lg:col-span-2">
          <Card className="bg-nomadly-off-white mb-6">
            <CardContent className="p-6">
              <div className="flex flex-wrap gap-4 mb-4">
                <Badge variant="outline" className="flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {itinerary.duration} jours
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  <Users className="h-3 w-3" /> {itinerary.type}
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  <Star className="h-3 w-3" /> {itinerary.difficulty}
                </Badge>
                <Badge variant={itinerary.status === 'free' ? "secondary" : "default"}>
                  {itinerary.status === 'free' ? 'Gratuit' : 'Premium'}
                </Badge>
              </div>
              
              <p className="text-nomadly-soft-gray mb-6">{itinerary.short_description}</p>
              
              <div className="flex flex-wrap gap-2 mb-4">
                {tags.map(tag => (
                  <Badge key={tag.id} variant="outline">{tag.name}</Badge>
                ))}
              </div>
              
              {itinerary.thumbnail_url && (
                <img
                  src={itinerary.thumbnail_url}
                  alt={itinerary.title}
                  className="w-full h-64 object-cover rounded-md mb-6"
                />
              )}
              
              {!hasAccess && itinerary.status === 'premium' && (
                <div className="bg-nomadly-warm-beige/50 p-4 rounded-md flex items-center mb-6">
                  <AlertTriangle className="h-5 w-5 text-nomadly-accent mr-3" />
                  <div>
                    <h3 className="font-medium text-nomadly-soft-gray">Itinéraire premium</h3>
                    <p className="text-sm text-nomadly-soft-gray/80">
                      Débloquez l'accès complet à cet itinéraire en le réservant ou en l'achetant
                    </p>
                  </div>
                </div>
              )}
              
              <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-6">
                <TabsList className="mb-4">
                  <TabsTrigger value="itinerary" className="flex items-center">
                    <Map className="h-4 w-4 mr-2" /> Itinéraire
                  </TabsTrigger>
                  <TabsTrigger value="community" className="flex items-center">
                    <MessageCircle className="h-4 w-4 mr-2" /> Communauté
                  </TabsTrigger>
                  <TabsTrigger value="suggestions" className="flex items-center">
                    <Lightbulb className="h-4 w-4 mr-2" /> Suggestions
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="itinerary" className="mt-0">
                  <div className="h-64 mb-6 relative rounded-md overflow-hidden">
                    <ItineraryGoogleMap 
                      steps={steps}
                      height="100%" 
                      onStepClick={setActiveStep}
                      selectedStep={activeStep}
                    />
                  </div>
                  
                  <h2 className="text-xl font-semibold mb-4 text-nomadly-soft-gray">
                    Les étapes de l'itinéraire
                  </h2>
                  
                  <div className="space-y-4">
                    {visibleSteps.map((step, index) => (
                      <Card 
                        key={step.id} 
                        className={`bg-nomadly-warm-beige/50 ${activeStep === step.id ? 'ring-2 ring-nomadly-green' : ''}`}
                      >
                        <CardContent className="p-4">
                          <button
                            className="w-full text-left"
                            onClick={() => setActiveStep(activeStep === step.id ? null : step.id)}
                          >
                            <div className="flex justify-between items-center">
                              <div className="flex items-center">
                                <Badge className="mr-3 bg-nomadly-green">Jour {step.day_number}</Badge>
                                <h3 className="font-medium text-nomadly-soft-gray">{step.title}</h3>
                              </div>
                              <ChevronRight className={`h-5 w-5 transition-transform ${activeStep === step.id ? 'rotate-90' : ''}`} />
                            </div>
                          </button>
                          
                          {activeStep === step.id && (
                            <div className="mt-4 space-y-4">
                              {step.image_url && (
                                <img
                                  src={step.image_url}
                                  alt={step.title}
                                  className="w-full h-40 object-cover rounded-md"
                                />
                              )}
                              
                              <p className="text-nomadly-soft-gray/80">{step.description}</p>
                              
                              {getStepPois(step.id).length > 0 && (
                                <div>
                                  <h4 className="font-medium text-nomadly-soft-gray mb-2">Points d'intérêt:</h4>
                                  <div className="space-y-2">
                                    {getStepPois(step.id).map(poi => (
                                      <div key={poi.id} className="bg-nomadly-off-white p-3 rounded-md">
                                        <div className="flex items-center justify-between">
                                          <div>
                                            <h5 className="font-medium text-nomadly-soft-gray">{poi.name}</h5>
                                            <p className="text-sm text-nomadly-soft-gray/80">{poi.type}</p>
                                            {poi.description && (
                                              <p className="text-sm text-nomadly-soft-gray/80 mt-1">{poi.description}</p>
                                            )}
                                          </div>
                                          <MapPin className="h-4 w-4 text-nomadly-green" />
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                    
                    {!showAllSteps && steps.length > 2 && (
                      <div className="text-center py-6">
                        <div className="flex items-center justify-center mb-4">
                          <Lock className="h-5 w-5 text-nomadly-green mr-2" />
                          <span className="text-nomadly-soft-gray">
                            {steps.length - 2} étapes supplémentaires
                          </span>
                        </div>
                        
                        <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
                          <DialogTrigger asChild>
                            <Button>
                              Débloquer l'itinéraire complet
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Accéder à l'itinéraire complet</DialogTitle>
                              <DialogDescription>
                                Débloquez toutes les étapes de l'itinéraire "{itinerary.title}".
                              </DialogDescription>
                            </DialogHeader>
                            
                            <div className="py-4">
                              <p className="mb-4">
                                Pour accéder à l'itinéraire complet, vous pouvez:
                              </p>
                              <ul className="space-y-2 list-disc pl-5 mb-4">
                                <li>Acheter cet itinéraire pour 9,99 €</li>
                                <li>Réserver un van pour y accéder gratuitement</li>
                              </ul>
                            </div>
                            
                            <DialogFooter>
                              <Button variant="outline" onClick={() => setShowPaymentDialog(false)}>
                                Annuler
                              </Button>
                              <Button onClick={handleBuyItinerary} disabled={isPurchasing}>
                                {isPurchasing ? 'Traitement en cours...' : 'Acheter pour 9,99 €'}
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </div>
                    )}
                  </div>
                </TabsContent>
                
                <TabsContent value="community" className="mt-0">
                  <div className="space-y-8">
                    {user && (
                      <UserBadges />
                    )}
                    
                    <RatingSection />
                    
                    <Separator className="my-6" />
                    
                    <CommentSection steps={steps} isAdmin={isAdmin} />
                  </div>
                </TabsContent>
                
                <TabsContent value="suggestions" className="mt-0">
                  <SuggestionSection itineraryId={id || ''} steps={steps} isAdmin={isAdmin} />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
        
        {/* Colonne de droite: Actions et informations complémentaires */}
        <div className="lg:col-span-1">
          <Card className="bg-nomadly-off-white mb-6 sticky top-24">
            <CardContent className="p-6">
              {!hasAccess && itinerary.status === 'premium' ? (
                <div className="mb-6">
                  <h2 className="text-lg font-semibold mb-3 text-nomadly-soft-gray">
                    Accès premium
                  </h2>
                  <p className="text-nomadly-soft-gray/80 mb-4">
                    Cet itinéraire est réservé aux membres premium ou aux clients ayant réservé un van.
                  </p>
                  
                  <div className="space-y-4">
                    <Button className="w-full" onClick={() => setShowPaymentDialog(true)}>
                      Acheter pour 9,99 €
                    </Button>
                    
                    <Button asChild variant="outline" className="w-full">
                      <a href="/vans">Réserver un van</a>
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  {!user && (
                    <div className="mb-6">
                      <h2 className="text-lg font-semibold mb-3 text-nomadly-soft-gray">
                        Connectez-vous
                      </h2>
                      <p className="text-nomadly-soft-gray/80 mb-4">
                        Connectez-vous pour télécharger cet itinéraire en PDF et l'ajouter à vos favoris.
                      </p>
                      
                      <Button asChild className="w-full">
                        <a href="/login">Se connecter</a>
                      </Button>
                    </div>
                  )}
                </>
              )}
              
              <div className="mb-6">
                <h2 className="text-lg font-semibold mb-3 text-nomadly-soft-gray">
                  Informations pratiques
                </h2>
                
                <div className="space-y-3">
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 text-nomadly-green mr-3" />
                    <span className="text-nomadly-soft-gray">{itinerary.duration} jours</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Users className="h-5 w-5 text-nomadly-green mr-3" />
                    <span className="text-nomadly-soft-gray">Idéal pour {itinerary.type}</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Star className="h-5 w-5 text-nomadly-green mr-3" />
                    <span className="text-nomadly-soft-gray">Difficulté: {itinerary.difficulty}</span>
                  </div>
                </div>
              </div>
              
              {tags.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold mb-3 text-nomadly-soft-gray">
                    Tags
                  </h2>
                  
                  <div className="flex flex-wrap gap-2">
                    {tags.map(tag => (
                      <Badge key={tag.id} variant="outline">{tag.name}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ItineraryDetail;
