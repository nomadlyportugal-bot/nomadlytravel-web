import { useEffect, useState } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string, firstName: string, lastName: string, phone?: string, acceptNewsletter = false) => {
    try {
      const redirectTo = window.location.origin.includes('localhost')
        ? `${window.location.origin}/`
        : `https://nomadlytravel.com/`;

      const { error, data } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectTo,
          data: {
            first_name: firstName,
            last_name: lastName,
            phone: phone, // Capturing phone in metadata
            newsletter_opt_in: acceptNewsletter,
            terms_accepted_at: new Date().toISOString(),
          },
        },
      });

      if (error) {
        toast({
          variant: "destructive",
          title: "Erreur d'inscription",
          description: error.message,
        });
        return { error };
      }

      // Explicitly update the profile with the phone number if the trigger doesn't handle it
      if (data.user) {
        await supabase
          .from("profiles")
          .update({ phone: phone })
          .eq("id", data.user.id);
          
        // Record terms acceptance in terms_acceptance table
        await supabase.from("terms_acceptance").insert({
          user_id: data.user.id,
          terms_version: "1.0",
          privacy_version: "1.0",
          accepted_at: new Date().toISOString(),
        });
      }

      toast({
        title: "Inscription réussie !",
        description: "Bienvenue sur Nomadly",
      });

      return { data, error: null };
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message,
      });
      return { error };
    }
  };

  const signIn = async (email: string, password: string, skipRoleRefresh = false) => {
    try {



      const { error, data } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {

        toast({
          variant: "destructive",
          title: "Erreur de connexion",
          description: error.message,
        });
        return { error };
      }



      toast({
        title: "Connexion réussie !",
        description: "Bon retour parmi nous",
      });

      // Invalider le cache des rôles uniquement si pas en mode skip
      if (!skipRoleRefresh) {
        await queryClient.invalidateQueries({ queryKey: ["userRole"] });
      }

      return { data, error: null };
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message,
      });
      return { error };
    }
  };

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        toast({
          variant: "destructive",
          title: "Erreur de déconnexion",
          description: error.message,
        });
        return { error };
      }

      toast({
        title: "Déconnexion réussie",
        description: "À bientôt !",
      });

      return { error: null };
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message,
      });
      return { error };
    }
  };

  const resetPassword = async (email: string) => {
    try {
      const redirectTo = window.location.origin.includes('localhost')
        ? `${window.location.origin}/auth?mode=reset`
        : `https://nomadlytravel.com/auth?mode=reset`;




      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo,
      });

      if (error) {
        toast({
          variant: "destructive",
          title: "Erreur",
          description: error.message,
        });
        return { error };
      }

      toast({
        title: "Email envoyé !",
        description: "Vérifiez votre boîte mail pour réinitialiser votre mot de passe",
      });

      return { error: null };
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message,
      });
      return { error };
    }
  };

  const updatePassword = async (newPassword: string) => {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        toast({
          variant: "destructive",
          title: "Erreur",
          description: error.message,
        });
        return { error };
      }

      toast({
        title: "Mot de passe mis à jour !",
        description: "Vous pouvez maintenant vous connecter avec votre nouveau mot de passe",
      });

      return { error: null };
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message,
      });
      return { error };
    }
  };

  return {
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updatePassword,
  };
};
