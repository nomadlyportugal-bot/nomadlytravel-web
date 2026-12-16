
import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, isLoading, session } = useAuth();
  const location = useLocation();
  const { toast } = useToast();

  // Debug authentication state
  useEffect(() => {
    console.log('ProtectedRoute - Auth state:', { 
      isAuthenticated: !!user, 
      isLoading, 
      hasSession: !!session,
      currentPath: location.pathname
    });
  }, [user, isLoading, session, location]);

  // Show feedback to user if not authenticated
  useEffect(() => {
    if (!isLoading && !user && !session) {
      toast({
        title: "Accès restreint",
        description: "Veuillez vous connecter pour accéder à cette page",
        variant: "destructive",
      });
    }
  }, [isLoading, user, session, toast]);

  // Always show loading indicator while authentication is being verified
  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-nomadly-light-beige">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-nomadly-green mb-4"></div>
        <p className="text-nomadly-soft-gray">Vérification de l'authentification...</p>
      </div>
    );
  }

  // Only redirect if we're certain user is not authenticated
  if (!user || !session) {
    console.log('ProtectedRoute - Redirecting to login, user not authenticated');
    // Store the current URL for redirect after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // User is authenticated, render protected content
  return <>{children}</>;
};

export default ProtectedRoute;
