
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { getDebugSession, logAuthDebugInfo, getRedirectPathForRole } from '@/utils/authUtils';

const loginSchema = z.object({
  email: z.string().email('Adresse email invalide'),
  password: z.string().min(1, 'Veuillez entrer votre mot de passe'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const Login = () => {
  const { login, isLoading, user, session, profile, userRole } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get redirect URL if it exists, otherwise use role-based redirection
  const from = location.state?.from?.pathname || 
    (profile ? getRedirectPathForRole(profile) : '/dashboard');

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  // Check for existing auth session without cleaning up storage
  useEffect(() => {
    console.log('Login component mounted, checking auth state');
    getDebugSession();
    logAuthDebugInfo();
  }, []);

  // Debug session state to check for authentication issues
  useEffect(() => {
    getDebugSession();
  }, []);

  // Handle redirection if user is already logged in
  useEffect(() => {
    if (user && session && profile && !isLoading) {
      console.log(`User already logged in with role ${userRole}, redirecting to:`, from);
      navigate(from, { replace: true });
    }
  }, [user, session, profile, isLoading, navigate, from, userRole]);

  const onSubmit = async (values: LoginFormValues) => {
    console.log('Login tentative avec:', values.email);
    try {
      await login(values.email, values.password);
      
      // Show success toast but don't redirect immediately
      // Redirection will be handled by the effects in useAuth to avoid conflicts
      toast({
        title: "Connexion réussie!",
        description: "Bienvenue sur Nomadly.",
      });
      
      // Log success for debug
      console.log('Login successful, auth state updated');
      logAuthDebugInfo();
    } catch (error: any) {
      console.error('Login error:', error);
      toast({
        title: "Échec de la connexion",
        description: error.message || "Email ou mot de passe incorrect.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-md">
        <div>
          <h1 className="text-center text-3xl font-bold text-gray-900">Connexion</h1>
          <p className="mt-2 text-center text-sm text-gray-600">
            Ou{' '}
            <Link to="/register" className="font-medium text-orange-600 hover:text-orange-500">
              créez un nouveau compte
            </Link>
          </p>
        </div>
        
        {/* Auth state indicator for debugging */}
        <div className="text-center text-xs py-1 px-2 rounded-full bg-gray-100">
          État: {isLoading ? 'Chargement...' : user ? `Connecté (${userRole})` : 'Non connecté'}
        </div>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="jean@exemple.fr" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mot de passe</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="******" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex items-center justify-between">
              <div className="text-sm">
                <Link to="/forgot-password" className="font-medium text-orange-600 hover:text-orange-500">
                  Mot de passe oublié?
                </Link>
              </div>
            </div>
            <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600" disabled={isLoading}>
              {isLoading ? 'Connexion en cours...' : 'Se connecter'}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default Login;
