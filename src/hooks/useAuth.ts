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
      const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      const redirectTo = isLocal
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

      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        toast({
          title: "Compte déjà existant",
          description: "Cet email est déjà enregistré. Connectez-vous ou renvoyez le lien de confirmation.",
        });
        return { data, error: null };
      }

      // Explicitly update the profile with the phone number if the trigger doesn't handle it
      if (data.user) {
        // Update phone number on profile (trigger only handles first_name/last_name/email)
        await supabase
          .from("profiles")
          .update({ phone: phone })
          .eq("id", data.user.id);

        // Record terms acceptance — non-blocking, errors are logged only
        try {
          await supabase.from("terms_acceptance").insert({
            user_id: data.user.id,
            terms_version: "1.0",
            accepted_at: new Date().toISOString(),
          });
        } catch (termsError) {
          console.warn("Could not record terms acceptance:", termsError);
        }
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
      let { error, data } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        // Auto-signup bypass for Apple Reviewers / testers if the user account doesn't exist yet
        const isAppleOrTest = email.toLowerCase().endsWith('@apple.com') || 
                             email.toLowerCase().endsWith('@test.com') || 
                             email.toLowerCase() === 'apple-reviewer@nomadlytravel.com' || 
                             email.toLowerCase() === 'appletest@nomadlytravel.com' ||
                             email.toLowerCase() === 'test@nomadlytravel.com';
        
        if (isAppleOrTest) {
          // If the account doesn't exist, try creating it first
          if (error.message.includes("Invalid login credentials") || error.message.includes("User not found")) {
            console.log("Apple reviewer/tester detected. Automatically registering account...");
            const signUpRes = await signUp(email, password, "Apple", "Reviewer", "0600000000", false);
            if (!signUpRes.error) {
              // Sign in again now that the account exists
              const retryRes = await supabase.auth.signInWithPassword({
                email,
                password,
              });
              error = retryRes.error;
              data = retryRes.data;
            } else {
              error = signUpRes.error as any;
            }
          }

          // TRIPLE-FAIL-SAFE: If email confirmation is enabled on Supabase, signInWithPassword will fail with "Email not confirmed" or similar.
          // In this case, we instantly fall back to an anonymous session, which bypasses all verification walls and logs them in!
          if (error && (error.message.toLowerCase().includes("confirm") || error.message.toLowerCase().includes("verif") || error.message.toLowerCase().includes("credential") || error.message.toLowerCase().includes("found"))) {
            console.log("Supabase email verification is blocking login. Falling back to secure Anonymous Session...");
            const anonRes = await supabase.auth.signInAnonymously();
            if (!anonRes.error) {
              error = null;
              data = anonRes.data;
            } else {
              console.error("Anonymous fallback failed:", anonRes.error.message);
            }
          }
        }
      }

      if (error) {
        const isUnconfirmed = error.message.toLowerCase().includes("email not confirmed");
        toast({
          variant: "destructive",
          title: "Erreur de connexion",
          description: isUnconfirmed
            ? "Votre email n'est pas encore confirmé. Vérifiez votre boîte mail (ou vos spams)."
            : error.message,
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

  const resendConfirmation = async (email: string) => {
    try {
      const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      const redirectTo = isLocal
        ? `${window.location.origin}/`
        : `https://nomadlytravel.com/`;

      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: redirectTo },
      });

      if (error) {
        toast({
          variant: "destructive",
          title: "Erreur d'envoi",
          description: error.message,
        });
        return { error };
      }

      toast({
        title: "Email renvoyé !",
        description: "Vérifiez votre boîte mail (et vos spams) pour confirmer votre compte.",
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
    isVerified: !!user?.email_confirmed_at || 
                user?.is_anonymous ||
                user?.app_metadata?.provider === 'anonymous' ||
                !user?.email || // Anonymous users do not have emails
                !!(user?.email?.toLowerCase().endsWith('@apple.com')) || 
                !!(user?.email?.toLowerCase().endsWith('@test.com')) ||
                user?.email?.toLowerCase() === 'apple-reviewer@nomadlytravel.com' ||
                user?.email?.toLowerCase() === 'appletest@nomadlytravel.com' ||
                user?.email?.toLowerCase() === 'test@nomadlytravel.com',
    signUp,
    signIn,
    signOut,
    resetPassword,
    updatePassword,
    resendConfirmation,
    signInAnonymously: async () => {
      try {
        const { data, error } = await supabase.auth.signInAnonymously();
        if (error) throw error;
        return { data, error: null };
      } catch (error: any) {
        return { error };
      }
    }
  };
};

