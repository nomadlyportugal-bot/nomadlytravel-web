
import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

interface RequireRoleProps {
  children: React.ReactNode;
  role: 'admin' | 'owner' | 'user';
}

const RequireRole: React.FC<RequireRoleProps> = ({ children, role }) => {
  const { user, isLoading, profile } = useAuth();
  const location = useLocation();
  const { toast } = useToast();

  // Debug role check
  console.log('RequireRole - Role check:', { 
    requiredRole: role, 
    userRoles: profile ? {
      is_admin: profile.is_admin,
      is_owner: profile.is_owner
    } : 'No profile',
    isLoading
  });

  // Always use hooks at the top level
  useEffect(() => {
    if (!isLoading && (!user || (
      (role === 'admin' && !profile?.is_admin) ||
      (role === 'owner' && !profile?.is_owner)
    ))) {
      toast({
        title: "Accès restreint",
        description: "Vous n'avez pas les permissions nécessaires pour accéder à cette page",
        variant: "destructive",
      });
    }
  }, [isLoading, user, profile, role, toast]);

  // Always show loading indicator while authentication is being verified
  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-nomadly-light-beige">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-nomadly-green mb-4"></div>
        <p className="text-nomadly-soft-gray">Vérification des permissions...</p>
      </div>
    );
  }

  // Check if user has required role
  if (!user || !profile) {
    console.log('RequireRole - Redirecting to login, user not authenticated');
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  
  if ((role === 'admin' && !profile.is_admin) || 
      (role === 'owner' && !profile.is_owner)) {
    console.log(`RequireRole - User doesn't have role: ${role}`);
    return <Navigate to="/dashboard" state={{ from: location }} replace />;
  }

  // User has the required role
  return <>{children}</>;
};

export default RequireRole;
