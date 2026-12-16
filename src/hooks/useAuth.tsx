
import React, { createContext, useContext, useEffect, ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthState } from './useAuthState';
import { useAuthOperations } from './useAuthOperations';
import { AuthContextType } from '@/types/auth';
import { getUserRole, getRedirectPathForRole } from '@/utils/authUtils';

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider component
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const {
    user,
    session,
    profile,
    isLoading,
    setProfile,
    isOwner,
    setIsOwner,
    setIsLoading
  } = useAuthState();
  
  const {
    login,
    register,
    becomeOwner,
    logout,
    cleanupAuthState
  } = useAuthOperations(setIsLoading);
  
  const navigate = useNavigate();
  const location = useLocation();

  // Determine user role based on profile data and email
  const userRole = getUserRole(profile, user?.email);
  const isSuperAdmin = userRole === 'superadmin';
  const isAdmin = userRole === 'admin' || userRole === 'superadmin';

  // Central effect for handling redirections after successful login
  useEffect(() => {
    if (user && session && profile && !isLoading) {
      console.log('Auth state complete, handling redirections');
      
      // Get redirect path based on role, or use original URL if available
      let redirectPath;
      
      const isLoginOrRegister = 
        location.pathname === '/login' || 
        location.pathname === '/register';
      
      if (isLoginOrRegister) {
        // On login/register pages, redirect based on role
        redirectPath = location.state?.from?.pathname || getRedirectPathForRole(profile, user.email);
        console.log(`Redirecting based on role (${userRole}) to: ${redirectPath}`);
        navigate(redirectPath, { replace: true });
      }
    }
  }, [user, session, profile, isLoading, navigate, location, userRole]);

  // Update the local profile when 'becomeOwner' is called
  const handleBecomeOwner = async () => {
    await becomeOwner();
    // Update local state
    if (profile) {
      setProfile({
        ...profile,
        is_owner: true
      });
      setIsOwner(true);
    }
  };

  // Create the context value
  const contextValue: AuthContextType = {
    user, 
    session, 
    profile,
    isLoading, 
    isOwner,
    isAdmin,
    isSuperAdmin,
    userRole,
    setProfile,
    login, 
    register, 
    becomeOwner: handleBecomeOwner,
    logout, 
    cleanupAuthState
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
