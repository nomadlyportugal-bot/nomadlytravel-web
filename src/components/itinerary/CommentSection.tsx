
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { ItineraryComment, ItineraryStep } from '@/types';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { MessageCircle, Send, Trash2 } from 'lucide-react';

interface CommentSectionProps {
  steps: ItineraryStep[];
  isAdmin?: boolean;
}

export const CommentSection = ({ steps, isAdmin = false }: CommentSectionProps) => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const [comments, setComments] = useState<ItineraryComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [selectedStep, setSelectedStep] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComments();
  }, [id]);

  const fetchComments = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      
      // Utilisation d'un type explicite pour éviter les erreurs de typage profond
      type CommentWithProfile = {
        id: string;
        itinerary_id: string;
        step_id: string | null;
        user_id: string;
        content: string;
        created_at: string;
        updated_at: string;
        user_profile: {
          id: string;
          full_name: string | null;
        } | null;
      };
      
      const { data, error } = await supabase
        .from('itinerary_comments')
        .select(`
          *,
          user_profile:profiles(id, full_name)
        `)
        .eq('itinerary_id', id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      // Conversion des données avec typage explicite pour éviter les erreurs
      const typedComments = (data || []) as unknown as CommentWithProfile[];
      setComments(typedComments as ItineraryComment[]);
    } catch (error: any) {
      console.error('Erreur lors du chargement des commentaires:', error.message);
      toast({
        title: "Erreur",
        description: "Impossible de charger les commentaires",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: "Authentification requise",
        description: "Veuillez vous connecter pour ajouter un commentaire",
        variant: "destructive"
      });
      return;
    }
    
    if (!newComment.trim()) {
      toast({
        title: "Commentaire vide",
        description: "Veuillez entrer un commentaire",
        variant: "destructive"
      });
      return;
    }
    
    try {
      setIsSubmitting(true);
      
      // Ajout du commentaire avec typage explicite
      const commentData = {
        itinerary_id: id,
        step_id: selectedStep,
        user_id: user.id,
        content: newComment
      };
      
      const { data: commentResult, error: commentError } = await supabase
        .from('itinerary_comments')
        .insert(commentData)
        .select();
      
      if (commentError) throw commentError;

      // Ajout de points pour l'activité
      const pointsData = {
        user_id: user.id,
        points: 5, // 5 points pour un nouveau commentaire
        activity_type: 'comment',
        reference_id: commentResult && commentResult.length > 0 ? commentResult[0].id : null
      };
      
      const { error: pointsError } = await supabase
        .from('points_activity')
        .insert(pointsData);
      
      if (pointsError) throw pointsError;

      // Mise à jour des points de l'utilisateur
      const { error: updateError } = await supabase
        .rpc('increment_user_points', {
          user_id_param: user.id,
          points_param: 5
        });
      
      if (updateError) throw updateError;
      
      toast({
        title: "Commentaire ajouté",
        description: "Votre commentaire a été publié avec succès. +5 points !"
      });
      
      // Mettre à jour la liste des commentaires
      await fetchComments();
      
      // Réinitialiser le formulaire
      setNewComment('');
      setSelectedStep(null);
      
    } catch (error: any) {
      console.error('Erreur lors de l\'ajout du commentaire:', error.message);
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter votre commentaire",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!user) return;
    
    try {
      const { error } = await supabase
        .from('itinerary_comments')
        .delete()
        .eq('id', commentId);
      
      if (error) throw error;
      
      toast({
        title: "Commentaire supprimé",
        description: "Le commentaire a été supprimé avec succès"
      });
      
      // Mettre à jour la liste des commentaires
      await fetchComments();
    } catch (error: any) {
      console.error('Erreur lors de la suppression du commentaire:', error.message);
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le commentaire",
        variant: "destructive"
      });
    }
  };

  const getStepName = (stepId: string | null) => {
    if (!stepId) return "Itinéraire complet";
    const step = steps.find(s => s.id === stepId);
    return step ? `Jour ${step.day_number}: ${step.title}` : "Étape inconnue";
  };

  if (loading) {
    return <div className="flex justify-center py-8"><span className="animate-spin rounded-full h-6 w-6 border-b-2 border-nomadly-green"></span></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center">
        <MessageCircle className="h-5 w-5 text-nomadly-green mr-2" />
        <h2 className="text-xl font-semibold text-nomadly-soft-gray">
          Commentaires ({comments.length})
        </h2>
      </div>
      
      {user && (
        <form onSubmit={handleSubmitComment} className="space-y-4">
          <Textarea
            placeholder="Partagez votre expérience ou posez une question..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="min-h-24"
          />
          <div className="flex flex-wrap items-center gap-3">
            <Select value={selectedStep || ""} onValueChange={setSelectedStep}>
              <SelectTrigger className="w-full md:w-72">
                <SelectValue placeholder="À propos de l'itinéraire complet" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">À propos de l'itinéraire complet</SelectItem>
                {steps.map(step => (
                  <SelectItem key={step.id} value={step.id}>
                    Jour {step.day_number}: {step.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button type="submit" disabled={isSubmitting || !newComment.trim()} className="ml-auto">
              {isSubmitting ? (
                <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
              ) : (
                <Send className="h-4 w-4 mr-2" />
              )}
              Publier
            </Button>
          </div>
        </form>
      )}
      
      {!user && (
        <Card className="bg-nomadly-warm-beige/50">
          <CardContent className="p-4 text-center">
            <p className="mb-3">Connectez-vous pour participer à la conversation</p>
            <Button asChild variant="outline">
              <a href="/login">Se connecter</a>
            </Button>
          </CardContent>
        </Card>
      )}
      
      {comments.length > 0 ? (
        <div className="space-y-4">
          {comments.map(comment => (
            <Card key={comment.id} className="bg-nomadly-off-white">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center">
                    <Avatar className="h-8 w-8 mr-3">
                      <AvatarFallback>{comment.user_profile?.full_name?.[0] || '?'}</AvatarFallback>
                      <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${comment.user_profile?.full_name || 'Anonymous'}`} />
                    </Avatar>
                    <div>
                      <p className="font-medium">{comment.user_profile?.full_name || 'Utilisateur'}</p>
                      <p className="text-xs text-nomadly-soft-gray/70">
                        {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true, locale: fr })}
                        {comment.step_id && (
                          <> · <span className="italic">{getStepName(comment.step_id)}</span></>
                        )}
                      </p>
                    </div>
                  </div>
                  
                  {(isAdmin || user?.id === comment.user_id) && (
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => handleDeleteComment(comment.id)}
                      className="h-8 w-8"
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  )}
                </div>
                
                <p className="text-nomadly-soft-gray whitespace-pre-line">{comment.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-6 text-nomadly-soft-gray/70 italic">
          Aucun commentaire pour le moment. Soyez le premier à partager votre expérience !
        </div>
      )}
    </div>
  );
};

export default CommentSection;
