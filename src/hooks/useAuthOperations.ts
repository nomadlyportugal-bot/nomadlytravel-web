import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { cleanupAuthStorage, fullCleanupAuthStorage, logAuthDebugInfo } from '@/utils/authUtils';
import { useNavigate } from 'react-router-dom';

/**
 * Custom hook for authentication operations
 */
export const useAuthOperations = (
  setIsLoading: (loading: boolean) => void
) => {
  const { toast } = useToast();
  const navigate = useNavigate();

  /**
   * Clean up authentication state (selective version)
   */
  const cleanupAuthState = useCallback(() => {
    console.log('Executing cleanupAuthState (selective)');
    cleanupAuthStorage();
  }, []);

  /**
   * Handle user login with improved session handling
   */
  const login = async (email: string, password: string): Promise<void> => {
    console.log('Attempting login for:', email);
    logAuthDebugInfo();
    setIsLoading(true);
    
    try {
      console.log('Sending login request...');
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) {
        console.error('Login error from Supabase:', error);
        throw error;
      }
      
      console.log('Login successful, user:', data.user?.email);
      
      // Log successful login and token state
      logAuthDebugInfo();
      
      // Let the onAuthStateChange event handle the session update
    } catch (error: any) {
      console.error('Login failed:', error);
      toast({
        title: "Erreur de connexion",
        description: error.message || "Une erreur s'est produite lors de la connexion",
        variant: "destructive"
      });
      throw error;
    } finally {
      // Delay to ensure state is updated correctly
      setTimeout(() => {
        setIsLoading(false);
      }, 500);
    }
  };

  /**
   * Handle user registration with improved session handling
   */
  const register = async (name: string, email: string, password: string): Promise<void> => {
    console.log('Attempting registration for:', email);
    setIsLoading(true);
    
    try {
      console.log('Sending registration request...');
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
          },
        }
      });
      
      if (error) {
        console.error('Registration error from Supabase:', error);
        throw error;
      }
      
      console.log('Registration successful, user:', data.user?.email);
      logAuthDebugInfo();
      
      toast({
        title: "Inscription réussie",
        description: "Votre compte a été créé avec succès.",
      });
    } catch (error: any) {
      console.error('Registration error:', error);
      toast({
        title: "Erreur d'inscription",
        description: error.message || "Une erreur s'est produite lors de l'inscription",
        variant: "destructive"
      });
      throw error;
    } finally {
      setTimeout(() => {
        setIsLoading(false);
      }, 500);
    }
  };

  /**
   * Update user to become an owner
   */
  const becomeOwner = async (): Promise<void> => {
    const { data: { user }} = await supabase.auth.getUser();
    
    if (!user) {
      console.error('Cannot become owner: no user logged in');
      return;
    }
    
    try {
      console.log('Updating profile to become owner...');
      const { data, error } = await supabase
        .from('profiles')
        .update({ is_owner: true })
        .eq('id', user.id)
        .select();
      
      if (error) {
        console.error('Become owner error:', error);
        throw error;
      }
      
      console.log('Successfully became owner:', data[0]);
      
      toast({
        title: "Félicitations !",
        description: "Vous êtes maintenant un propriétaire et pouvez ajouter des vans.",
      });
    } catch (error: any) {
      console.error('Become owner error:', error);
      toast({
        title: "Erreur",
        description: "Impossible de devenir propriétaire. Veuillez réessayer.",
        variant: "destructive"
      });
    }
  };

  /**
   * Handle user logout with full cleanup
   */
  const logout = async (): Promise<void> => {
    console.log('Logging out...');
    try {
      setIsLoading(true);
      
      // Sign out from Supabase first
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) {
        console.error('Logout error from Supabase:', error);
        throw error;
      }
      
      // Then perform full cleanup
      fullCleanupAuthStorage();
      
      console.log('Logout successful, redirecting to home page');
      // Explicit redirection to avoid issues
      navigate('/', { replace: true });
    } catch (error) {
      console.error('Logout error:', error);
      toast({
        title: "Erreur de déconnexion",
        description: "Un problème est survenu lors de la déconnexion. Veuillez réessayer.",
        variant: "destructive"
      });
      
      // Force redirection even if there's an error
      navigate('/', { replace: true });
    } finally {
      setIsLoading(false);
    }
  };

  return {
    login,
    register,
    becomeOwner,
    logout,
    cleanupAuthState
  };
};
