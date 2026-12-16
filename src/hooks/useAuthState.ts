
import { useState, useEffect, useCallback } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { Profile } from '@/types';
import { supabase } from '@/integrations/supabase/client';
import { fetchUserProfile, logAuthDebugInfo } from '@/utils/authUtils';

/**
 * Custom hook to manage authentication state
 */
export const useAuthState = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false);

  /**
   * Initializes authentication state and sets up auth listeners
   */
  const initializeAuth = useCallback(() => {
    console.log('Initializing auth...');
    setIsLoading(true);
    
    let currentSubscription: { unsubscribe: () => void } | null = null;
    
    try {
      // Log current auth state before initialization
      logAuthDebugInfo();
      
      // First set up the auth state listener
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        (event, currentSession) => {
          console.log(`Auth state change: ${event}`, currentSession?.user?.email);
          
          // Always update these synchronous states first
          setSession(currentSession);
          setUser(currentSession?.user ?? null);
          
          if (event === 'SIGNED_IN' && currentSession?.user) {
            console.log('User signed in, deferring profile fetch');
            // Defer profile fetch to prevent deadlocks
            setTimeout(async () => {
              try {
                const profileData = await fetchUserProfile(currentSession.user.id);
                if (profileData) {
                  setProfile(profileData);
                  setIsOwner(profileData.is_owner || false);
                } else {
                  console.warn('No profile found for user after sign in');
                }
              } catch (err) {
                console.error('Error fetching profile after sign in:', err);
              } finally {
                setIsLoading(false);
              }
            }, 0);
          } else if (event === 'SIGNED_OUT') {
            console.log('User signed out, clearing profile');
            setProfile(null);
            setIsOwner(false);
            setIsLoading(false);
          } else if (event === 'TOKEN_REFRESHED') {
            console.log('Token refreshed');
            setIsLoading(false);
            logAuthDebugInfo();
          } else {
            // For other events, make sure we're not stuck in loading state
            setIsLoading(false);
          }
        }
      );
      
      currentSubscription = subscription;
      
      // Then check for an existing session
      console.log('Checking for existing session...');
      
      // Use an IIFE to handle the async operation inside initializeAuth
      (async () => {
        try {
          const { data: { session: existingSession } } = await supabase.auth.getSession();
          
          console.log('Existing session:', existingSession?.user?.email || 'None');
          setSession(existingSession);
          setUser(existingSession?.user ?? null);
          
          if (existingSession?.user) {
            try {
              const profileData = await fetchUserProfile(existingSession.user.id);
              if (profileData) {
                setProfile(profileData);
                setIsOwner(profileData.is_owner || false);
              } else {
                console.warn('No profile found for user, this could cause issues');
              }
            } catch (err) {
              console.error('Error fetching profile during auth initialization:', err);
            }
          }
        } catch (err) {
          console.error('Error getting session during auth initialization:', err);
        } finally {
          setIsLoading(false);
          logAuthDebugInfo();
        }
      })();
    } catch (error) {
      console.error('Error initializing auth:', error);
      setIsLoading(false);
    }
    
    // Return the cleanup function directly (not as a Promise)
    return () => {
      if (currentSubscription) {
        console.log('Unsubscribing from auth events');
        currentSubscription.unsubscribe();
      }
    };
  }, []);

  useEffect(() => {
    const cleanup = initializeAuth();
    return cleanup;
  }, [initializeAuth]);

  return {
    user,
    setUser,
    session,
    setSession,
    profile,
    setProfile,
    isLoading,
    setIsLoading,
    isOwner,
    setIsOwner
  };
};
