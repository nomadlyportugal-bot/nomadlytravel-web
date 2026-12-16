
import { User, Session } from '@supabase/supabase-js';
import { Profile } from '@/types';

export interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  isLoading: boolean;
  isOwner: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  userRole: 'user' | 'admin' | 'superadmin';
  setProfile: (profile: Profile) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  becomeOwner: () => Promise<void>;
  logout: () => Promise<void>;
  cleanupAuthState: () => void;
}
