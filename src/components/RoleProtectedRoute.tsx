
import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

interface RoleProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: ('user' | 'admin' | 'superadmin')[];
}

const RoleProtectedRoute: React.FC<RoleProtectedRouteProps> = ({ 
  children, 
  allowedRoles 
}) => {
  const { user, isLoading, profile, userRole } = useAuth();
  const location = useLocation();
  const { toast } = useToast();

  // Debug role check
  console.log('RoleProtectedRoute - Role check:', { 
    allowedRoles,
    userRole,
    userEmail: user?.email,
    isLoading,
    isAuthenticated: !!user,
    path: location.pathname
  });

  // Special case for superadmin email - always check this first
  const isSpecialSuperAdmin = user?.email === 'salomon.franck.84@gmail.com';
  
  // Show feedback to user if not authenticated or not authorized
  // Important: useEffect must be called in every render path, not conditionally
  useEffect(() => {
    if (!isLoading && (!user || !allowedRoles.includes(userRole))) {
      toast({
        title: "Accès restreint",
        description: "Vous n'avez pas les permissions nécessaires pour accéder à cette page",
        variant: "destructive",
      });
    }
  }, [isLoading, user, userRole, allowedRoles, toast]);

  // Show loading indicator while authentication is being verified
  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-nomadly-beige">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-nomadly-green mb-4"></div>
        <p className="text-nomadly-text-light">Vérification des permissions...</p>
      </div>
    );
  }

  // If it's the special superadmin email and trying to access /admin paths, allow access
  if (isSpecialSuperAdmin && location.pathname.startsWith('/admin')) {
    console.log('Special superadmin detected, allowing access to admin area');
    return <>{children}</>;
  }

  // Check if user is authenticated
  if (!user || !profile) {
    console.log('RoleProtectedRoute - Redirecting to login, user not authenticated');
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  
  // Check if user has one of the allowed roles
  if (!allowedRoles.includes(userRole) && !isSpecialSuperAdmin) {
    console.log(`RoleProtectedRoute - User doesn't have required role: ${allowedRoles.join(' or ')}`);
    
    // Redirect based on their actual role
    if (userRole === 'superadmin') {
      return <Navigate to="/admin" state={{ from: location }} replace />;
    } else if (userRole === 'admin') {
      return <Navigate to="/my-dashboard" state={{ from: location }} replace />;
    } else {
      return <Navigate to="/dashboard" state={{ from: location }} replace />;
    }
  }

  // User is authenticated and has required role
  return <>{children}</>;
};

export default RoleProtectedRoute;
