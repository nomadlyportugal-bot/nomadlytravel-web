
import { supabase } from '@/integrations/supabase/client';

/**
 * Utility function to clean up auth-related storage items
 * This version is more selective and preserves valid sessions
 */
export const cleanupAuthStorage = () => {
  console.log('Cleaning up auth storage (selective)...');
  
  // Only remove specific problematic tokens, not all auth tokens
  const problematicKeys = Object.keys(localStorage)
    .filter(key => (key.startsWith('supabase.auth.token.') && !key.includes('expires_at')) || 
                   (key.includes('sb-') && key.includes('-auth-token') && localStorage.getItem(key) === 'null'));
  
  if (problematicKeys.length > 0) {
    console.log('Removing problematic localStorage keys:', problematicKeys);
    problematicKeys.forEach(key => localStorage.removeItem(key));
  }
};

/**
 * More aggressive cleanup for logout scenarios or before a fresh login attempt
 */
export const fullCleanupAuthStorage = () => {
  console.log('Performing full auth storage cleanup...');
  
  // Remove all auth-related items from localStorage
  Object.keys(localStorage).forEach((key) => {
    if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
      console.log(`Removing localStorage key: ${key}`);
      localStorage.removeItem(key);
    }
  });
  
  // Also check sessionStorage in case tokens are stored there
  try {
    Object.keys(sessionStorage || {}).forEach((key) => {
      if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
        console.log(`Removing sessionStorage key: ${key}`);
        sessionStorage.removeItem(key);
      }
    });
  } catch (e) {
    // Ignore errors if sessionStorage is not available
    console.log('Could not access sessionStorage');
  }
};

/**
 * Utility function to fetch a user profile by ID
 */
export const fetchUserProfile = async (userId: string) => {
  console.log('Fetching profile for user:', userId);
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (error) {
      console.error('Error fetching profile:', error);
      throw error;
    }

    console.log('Profile loaded successfully:', data);
    return data;
  } catch (error) {
    console.error('Error in fetchProfile:', error);
    return null;
  }
};

/**
 * Check if the current auth session is valid
 */
export const isSessionValid = async () => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    return !!session && !!session.user;
  } catch (error) {
    console.error('Error checking session validity:', error);
    return false;
  }
};

/**
 * Get the current user's session details with console logging for debugging
 */
export const getDebugSession = async () => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    console.log('Debug Session:', {
      hasSession: !!session,
      user: session?.user?.email || 'No user',
      expiresAt: session?.expires_at ? new Date(session.expires_at * 1000).toISOString() : 'No expiration',
    });
    return session;
  } catch (error) {
    console.error('Error getting debug session:', error);
    return null;
  }
};

/**
 * Perform a complete sign-out and state cleanup
 */
export const performFullSignOut = async () => {
  try {
    // First attempt a global sign-out
    try {
      await supabase.auth.signOut({ scope: 'global' });
    } catch (e) {
      console.error('Global sign-out failed, proceeding with cleanup anyway', e);
    }
    
    // Then clean up all auth state
    fullCleanupAuthStorage();
    
    return true;
  } catch (error) {
    console.error('Full sign-out failed:', error);
    return false;
  }
};

/**
 * Determine the user's role from their profile and email
 * @param profile The user profile object
 * @returns The user's role: 'superadmin', 'admin', or 'user'
 */
export const getUserRole = (profile: any, email?: string): 'superadmin' | 'admin' | 'user' => {
  if (!profile) return 'user';
  
  // Super admin check - prioritize this check first
  // Check both the is_admin flag AND the specific superadmin email
  if (email === 'salomon.franck.84@gmail.com') {
    return 'superadmin';
  }
  
  // Admin user check (owner role)
  if (profile.is_admin || profile.is_owner) {
    return 'admin';
  }
  
  // Default role
  return 'user';
};

/**
 * Get the appropriate redirect path based on user role
 * @param profile The user profile
 * @returns The path to redirect to after login
 */
export const getRedirectPathForRole = (profile: any, email?: string): string => {
  const role = getUserRole(profile, email);
  
  switch (role) {
    case 'superadmin':
      return '/admin';
    case 'admin':
      return '/my-dashboard';
    case 'user':
    default:
      return '/profile';
  }
};

/**
 * Log Supabase auth debug information
 */
export const logAuthDebugInfo = () => {
  // Log information about current auth state
  console.log('Auth Debug Info:', {
    hasLocalStorageToken: !!localStorage.getItem('sb-wexxnqgtrgatipsgrkjy-auth-token'),
    localStorageKeys: Object.keys(localStorage).filter(k => k.startsWith('supabase.auth.') || k.includes('sb-')),
    timestamp: new Date().toISOString()
  });
  
  // Return current token if exists
  return localStorage.getItem('sb-wexxnqgtrgatipsgrkjy-auth-token');
};
