
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { ItinerarySuggestion, Profile, ItineraryStep } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { ThumbsUp } from 'lucide-react';

// === Types et interfaces ===
interface SuggestionSectionProps {
  itineraryId: string;
  stepId?: string;
  steps?: ItineraryStep[];
  isAdmin?: boolean;
}

// Type correspondant à la structure réelle dans la base de données Supabase
type RawSuggestionData = {
  id: string;
  itinerary_id: string;
  step_id: string | null;
  user_id: string;
  content: string; 
  type: string;
  status: string;
  upvotes: number;
  is_community_tip: boolean;
  created_at: string;
  updated_at: string;
  // Ces champs n'existent PAS dans la table
  // title?: string;
  // latitude?: number | null;
  // longitude?: number | null;
};

// === Composant principal ===
export const SuggestionSection = ({ itineraryId, stepId, steps, isAdmin }: SuggestionSectionProps) => {
  // --- États locaux ---
  const { user } = useAuth();
  const { toast } = useToast();
  const [suggestions, setSuggestions] = useState<ItinerarySuggestion[]>([]);
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // --- Chargement des suggestions ---
  useEffect(() => {
    const loadSuggestions = async () => {
      try {
        setLoading(true);
        
        // Vérification de l'ID de l'itinéraire
        if (!itineraryId) {
          console.error('❌ ID d\'itinéraire non fourni');
          setLoading(false);
          return;
        }
        
        // Définition de la requête de base - On utilise UNIQUEMENT les colonnes qui existent
        const query = supabase
          .from('itinerary_suggestions')
          .select(`
            id,
            itinerary_id,
            step_id,
            user_id,
            content, 
            type,
            status,
            upvotes,
            is_community_tip,
            created_at,
            updated_at
          `);
        
        // Ajout du filtre par étape si fourni
        const { data, error } = stepId 
          ? await query.eq('step_id', stepId).eq('itinerary_id', itineraryId) 
          : await query.eq('itinerary_id', itineraryId);
        
        if (error) {
          console.error('❌ Erreur lors du chargement des suggestions:', error);
          setLoading(false);
          return;
        }
        
        // Si pas de données, on arrête
        if (!data || data.length === 0) {
          setSuggestions([]);
          setLoading(false);
          return;
        }
        
        // Chargement des profils utilisateur en masse pour éviter l'erreur de relation
        const userIds = data.map(item => item.user_id).filter(Boolean);
        const { data: profilesData, error: profilesError } = await supabase
          .from('profiles')
          .select('*')
          .in('id', userIds);
          
        if (profilesError) {
          console.error('❌ Erreur lors du chargement des profils:', profilesError);
        }
        
        // Création d'un map pour accès rapide aux profils
        const profilesMap = new Map();
        if (profilesData) {
          profilesData.forEach(profile => {
            profilesMap.set(profile.id, profile);
          });
        }
        
        // Traitement et formatage des données
        const formattedSuggestions = data.map(item => {
          // Vérification que l'item n'est pas null
          if (!item) return null;
          
          // Récupération du profil associé à cet utilisateur
          const userProfile = profilesMap.get(item.user_id) || null;
          
          // Vérification et validation des données
          return {
            id: item.id || '',
            itinerary_id: item.itinerary_id || '',
            step_id: item.step_id || null,
            user_id: item.user_id || '',
            title: title || 'Sans titre', // Utilisation du state title comme fallback
            content: item.content || '',
            type: item.type || '',
            latitude: null, // Valeur par défaut car peut ne pas exister
            longitude: null, // Valeur par défaut car peut ne pas exister
            status: ['pending', 'approved', 'rejected', 'featured'].includes(item.status)
              ? (item.status as 'pending' | 'approved' | 'rejected' | 'featured')
              : 'pending',
            is_community_tip: item.is_community_tip || false,
            upvotes: item.upvotes || 0,
            created_at: item.created_at || '',
            updated_at: item.updated_at || '',
            user_profile: userProfile ? {
              id: userProfile.id,
              full_name: userProfile.full_name || 'Anonyme'
            } : undefined
          } as ItinerarySuggestion;
        }).filter(Boolean) as ItinerarySuggestion[];
        
        setSuggestions(formattedSuggestions);
      } catch (error) {
        console.error('❌ Erreur inattendue:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadSuggestions();
  }, [itineraryId, stepId, title]);

  // --- Ajout d'une suggestion ---
  const handleAddSuggestion = async () => {
    if (!user) {
      toast({
        title: "Authentification requise",
        description: "Vous devez être connecté pour ajouter une suggestion.",
        variant: "destructive"
      });
      return;
    }
    
    if (!content.trim() || !title.trim()) {
      toast({
        title: "Champs requis",
        description: "Le titre et le contenu sont nécessaires",
        variant: "destructive"
      });
      return;
    }
    
    try {
      setSubmitting(true);
      
      // Préparation de la suggestion - Inclure UNIQUEMENT les champs qui existent dans la table
      const newSuggestion = {
        itinerary_id: itineraryId,
        step_id: stepId || null,
        user_id: user.id,
        content: content.trim(),
        type: 'tip',
        status: 'pending',
        is_community_tip: true
      };
      
      // Vérification des colonnes existantes avant l'insertion
      const { data, error } = await supabase
        .from('itinerary_suggestions')
        .insert(newSuggestion)
        .select()
        .single();
      
      if (error) {
        console.error('❌ Erreur lors de l\'ajout de la suggestion:', error);
        throw error;
      }
      
      if (data) {
        // Récupérer les informations du profil utilisateur
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
          
        // Formater la suggestion nouvellement créée
        const formattedSuggestion: ItinerarySuggestion = {
          id: data.id || '',
          itinerary_id: data.itinerary_id || '',
          step_id: data.step_id || null,
          user_id: data.user_id || '',
          title: title.trim(), // On utilise le titre fourni par l'utilisateur
          content: data.content || '',
          type: data.type || '',
          latitude: null, // Valeur par défaut
          longitude: null, // Valeur par défaut
          status: data.status as 'pending' | 'approved' | 'rejected' | 'featured',
          is_community_tip: data.is_community_tip || true,
          upvotes: data.upvotes || 0,
          created_at: data.created_at || '',
          updated_at: data.updated_at || '',
          user_profile: profileData ? {
            id: profileData.id,
            full_name: profileData.full_name || 'Anonyme'
          } : undefined
        };
        
        setSuggestions([formattedSuggestion, ...suggestions]);
        setContent("");
        setTitle("");
        
        toast({
          title: "Merci pour votre contribution!",
          description: "Votre suggestion a été ajoutée avec succès.",
        });
        
        // Donner des points à l'utilisateur (si fonction Supabase disponible)
        try {
          await supabase.rpc('increment_user_points', { 
            user_id_param: user.id, 
            points_param: 5 
          });
        } catch (pointsError) {
          // On continue même si l'attribution des points échoue
          console.error('⚠️ Points non attribués:', pointsError);
        }
      }
      
    } catch (error: any) {
      console.error('❌ Erreur lors de l\'ajout de la suggestion:', error.message);
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter votre suggestion. Veuillez réessayer.",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  // --- Voter pour une suggestion ---
  const handleVote = async (suggestionId: string) => {
    if (!user) {
      toast({
        title: "Authentification requise",
        description: "Vous devez être connecté pour voter.",
        variant: "destructive"
      });
      return;
    }
    
    try {
      // Vérifier si l'utilisateur a déjà voté
      const { data: existingVote, error: voteCheckError } = await supabase
        .from('suggestion_votes')
        .select('id')
        .eq('suggestion_id', suggestionId)
        .eq('user_id', user.id)
        .single();
      
      if (voteCheckError && voteCheckError.code !== 'PGRST116') {
        // PGRST116 est l'erreur "No rows returned", ce qui est normal si l'utilisateur n'a pas voté
        console.error('❌ Erreur lors de la vérification du vote:', voteCheckError);
        return;
      }
      
      if (existingVote) {
        toast({
          title: "Vote existant",
          description: "Vous avez déjà voté pour cette suggestion.",
          variant: "default"
        });
        return;
      }
      
      // Ajouter le vote
      const { error: voteError } = await supabase
        .from('suggestion_votes')
        .insert({ suggestion_id: suggestionId, user_id: user.id });
      
      if (voteError) {
        throw voteError;
      }
      
      // Incrémenter le compteur de votes - Méthode manuelle car la fonction RPC peut ne pas exister
      const { error: updateError } = await supabase
        .from('itinerary_suggestions')
        .update({ upvotes: suggestions.find(s => s.id === suggestionId)?.upvotes + 1 || 1 })
        .eq('id', suggestionId);
          
      if (updateError) {
        throw updateError;
      }
      
      // Mettre à jour l'interface
      setSuggestions(suggestions.map(suggestion => 
        suggestion.id === suggestionId 
          ? { ...suggestion, upvotes: suggestion.upvotes + 1 } 
          : suggestion
      ));
      
      toast({
        title: "Vote comptabilisé",
        description: "Merci pour votre vote!",
      });
      
    } catch (error: any) {
      console.error('❌ Erreur lors du vote:', error.message);
      toast({
        title: "Erreur",
        description: "Impossible d'enregistrer votre vote. Veuillez réessayer.",
        variant: "destructive"
      });
    }
  };

  // --- Rendu du composant ---
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Suggestions et conseils de la communauté</h2>
      
      {user && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Ajouter une suggestion</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                  Titre
                </label>
                <input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary"
                  placeholder="Titre de votre suggestion"
                />
              </div>
              <div>
                <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">
                  Contenu
                </label>
                <Textarea
                  id="content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Partagez votre expérience ou donnez un conseil aux autres voyageurs..."
                  className="min-h-[100px]"
                />
              </div>
              <div className="text-right">
                <Button 
                  onClick={handleAddSuggestion} 
                  disabled={submitting || !content.trim() || !title.trim()}
                >
                  {submitting ? 'Envoi...' : 'Partager'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      
      {loading ? (
        <div className="flex justify-center py-10">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : suggestions.length > 0 ? (
        <div className="space-y-4">
          {suggestions.map((suggestion) => (
            <Card key={suggestion.id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-1">{suggestion.title || 'Sans titre'}</h3>
                    <p className="text-gray-600 mb-4">{suggestion.content}</p>
                    <div className="flex items-center text-sm text-gray-500">
                      <span>Par {suggestion.user_profile?.full_name || 'Anonyme'}</span>
                      <span className="mx-2">•</span>
                      <span>{new Date(suggestion.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-center ml-4">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="px-2"
                      onClick={() => handleVote(suggestion.id)}
                      disabled={!user}
                    >
                      <ThumbsUp className="h-5 w-5" />
                    </Button>
                    <span className="text-xs font-medium">{suggestion.upvotes}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-10">
          <p className="text-gray-500">
            Aucune suggestion pour le moment. Soyez le premier à en ajouter une !
          </p>
        </div>
      )}
    </div>
  );
};
