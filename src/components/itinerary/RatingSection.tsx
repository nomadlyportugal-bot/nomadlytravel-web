
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { ItineraryRating } from '@/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Star } from 'lucide-react';

export const RatingSection = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const [ratings, setRatings] = useState<ItineraryRating[]>([]);
  const [userRating, setUserRating] = useState<number | null>(null);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [averageRating, setAverageRating] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchRatings();
  }, [id, user]);

  const fetchRatings = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('itinerary_ratings')
        .select('*')
        .eq('itinerary_id', id);
      
      if (error) throw error;
      
      setRatings(data || []);
      
      // Calcul de la note moyenne
      if (data && data.length > 0) {
        const sum = data.reduce((acc, curr) => acc + curr.rating, 0);
        setAverageRating(sum / data.length);
      } else {
        setAverageRating(null);
      }
      
      // Vérifier si l'utilisateur a déjà noté
      if (user) {
        const userRatingData = data?.find(r => r.user_id === user.id);
        if (userRatingData) {
          setUserRating(userRatingData.rating);
        } else {
          setUserRating(null);
        }
      }
    } catch (error: any) {
      console.error('Erreur lors du chargement des notes:', error.message);
      toast({
        title: "Erreur",
        description: "Impossible de charger les notes",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRate = async (rating: number) => {
    if (!user || !id) {
      toast({
        title: "Authentification requise",
        description: "Veuillez vous connecter pour noter cet itinéraire",
        variant: "destructive"
      });
      return;
    }
    
    try {
      setIsSubmitting(true);
      
      // Vérifier si l'utilisateur a déjà noté
      if (userRating !== null) {
        // Mettre à jour la note existante
        const { error } = await supabase
          .from('itinerary_ratings')
          .update({ rating, updated_at: new Date().toISOString() })
          .eq('user_id', user.id)
          .eq('itinerary_id', id);
        
        if (error) throw error;
        
        toast({
          title: "Note mise à jour",
          description: "Votre note a été mise à jour avec succès"
        });
      } else {
        // Ajouter une nouvelle note
        const { error } = await supabase
          .from('itinerary_ratings')
          .insert({
            itinerary_id: id,
            user_id: user.id,
            rating
          });
        
        if (error) throw error;
        
        // Ajout de points pour l'activité
        const { error: pointsError } = await supabase
          .from('points_activity')
          .insert({
            user_id: user.id,
            points: 5, // 5 points pour une nouvelle note
            activity_type: 'rating',
            reference_id: id
          });
        
        if (pointsError) throw pointsError;

        // Mise à jour des points de l'utilisateur
        const { error: updateError } = await supabase
          .rpc('increment_user_points', {
            user_id_param: user.id,
            points_param: 5
          });
        
        if (updateError) throw updateError;
        
        toast({
          title: "Note ajoutée",
          description: "Merci d'avoir noté cet itinéraire ! +5 points !"
        });
      }
      
      // Mettre à jour les notes
      await fetchRatings();
      
    } catch (error: any) {
      console.error('Erreur lors de la notation:', error.message);
      toast({
        title: "Erreur",
        description: "Impossible d'enregistrer votre note",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center py-4"><span className="animate-spin rounded-full h-4 w-4 border-b-2 border-nomadly-green"></span></div>;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center">
        <Star className="h-5 w-5 text-nomadly-green mr-2" />
        <h2 className="text-xl font-semibold text-nomadly-soft-gray">
          Note
        </h2>
      </div>
      
      <Card className="bg-nomadly-warm-beige/30">
        <CardContent className="p-4">
          <div className="flex flex-col items-center">
            {averageRating !== null ? (
              <div className="flex flex-col items-center">
                <div className="text-3xl font-bold text-nomadly-soft-gray mb-1">
                  {averageRating.toFixed(1)}
                </div>
                <div className="flex items-center mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-5 w-5 ${star <= Math.round(averageRating) ? 'text-nomadly-green fill-nomadly-green' : 'text-nomadly-soft-gray/30'}`}
                    />
                  ))}
                </div>
                <p className="text-sm text-nomadly-soft-gray/70">
                  Basé sur {ratings.length} avis
                </p>
              </div>
            ) : (
              <p className="text-nomadly-soft-gray/70 italic">
                Cet itinéraire n'a pas encore été noté
              </p>
            )}
            
            {user && (
              <div className="mt-4 w-full">
                <p className="text-sm text-center mb-2">
                  {userRating !== null ? "Votre note:" : "Noter cet itinéraire:"}
                </p>
                <div className="flex justify-center items-center">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Button
                      key={star}
                      variant="ghost"
                      size="sm"
                      disabled={isSubmitting}
                      onClick={() => handleRate(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(null)}
                      className="p-1"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          star <= (hoverRating || userRating || 0)
                            ? 'text-nomadly-green fill-nomadly-green'
                            : 'text-nomadly-soft-gray/50'
                        }`}
                      />
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RatingSection;
