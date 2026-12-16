
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Profile, UserBadge, Badge } from '@/types';

// === Composant pour afficher les badges de l'utilisateur ===
export const UserBadges = () => {
  // --- État local ---
  const { user, profile } = useAuth();
  const [badges, setBadges] = useState<UserBadge[]>([]);
  const [points, setPoints] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (user) {
      // --- Chargement des badges ---
      const loadBadges = async () => {
        try {
          setLoading(true);
          // Récupération des badges de l'utilisateur
          const { data: badgesData, error: badgesError } = await supabase
            .from('user_badges')
            .select('*, badge:badges(*)')
            .eq('user_id', user.id);
          
          if (badgesError) {
            console.error('❌ Erreur lors du chargement des badges:', badgesError.message);
            setLoading(false);
            return;
          }
          
          if (badgesData) {
            // Filtrer et typer correctement les badges
            const typedBadges: UserBadge[] = badgesData.map(badge => {
              // Vérifier si la propriété badge existe
              const badgeInfo = badge.badge || {
                id: '',
                name: 'Badge inconnu',
                description: '',
                image_url: null,
                icon: '/placeholder.svg',
                points_required: 0,
                created_at: new Date().toISOString()
              };

              return {
                id: badge.id,
                user_id: badge.user_id,
                badge_type: badge.badge_type || 'unknown', 
                earned_at: badge.earned_at,
                badge: badgeInfo as Badge
              };
            });
            
            setBadges(typedBadges);
          }
        } catch (error: any) {
          console.error('❌ Erreur inattendue lors du chargement des badges:', error.message);
        } finally {
          setLoading(false);
        }
      };
      
      // --- Chargement des points ---
      const loadPoints = async () => {
        try {
          // Récupération des points depuis la table user_points
          const { data: pointsData, error: pointsError } = await supabase
            .from('user_points')
            .select('total_points')
            .eq('user_id', user.id)
            .single();
            
          if (pointsError) {
            console.error('❌ Erreur lors du chargement des points:', pointsError.message);
            setPoints(0);
            return;
          }
          
          if (pointsData) {
            setPoints(pointsData.total_points || 0);
            return;
          }
            
          // Fallback : récupération du profil
          // Note: Nous n'utilisons plus le champ points de la table profiles car il n'existe pas
          setPoints(0); // Valeur par défaut si aucun point n'est trouvé
        } catch (error: any) {
          console.error('❌ Erreur inattendue:', error.message);
          setPoints(0);
        }
      };
      
      loadBadges();
      loadPoints();
    }
  }, [user]);

  // --- Rendu du composant ---
  if (loading) {
    return <div className="flex justify-center py-4">Chargement des badges...</div>;
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Mes Badges & Points</h2>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-gray-600">Points Totaux:</p>
          <p className="text-2xl font-bold">{points}</p>
        </div>
        <div>
          <p className="text-gray-600">Badges:</p>
          <div className="flex space-x-2">
            {badges.map((userBadge) => (
              <div key={userBadge.id} className="border rounded-md p-2">
                <img 
                  src={(userBadge.badge && (userBadge.badge.image_url || userBadge.badge.icon)) || '/placeholder.svg'} 
                  alt={(userBadge.badge && userBadge.badge.name) || 'Badge'} 
                  className="h-8 w-8" 
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
