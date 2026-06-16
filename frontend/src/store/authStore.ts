import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { User } from '@supabase/supabase-js';

export interface Profile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'Farmer' | 'Biomass Buyer' | 'Government Officer' | 'Admin';
  latitude: number;
  longitude: number;
  created_at: string;
}

interface AuthState {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  error: string | null;
  initialize: () => Promise<void>;
  signOut: () => Promise<void>;
  setProfile: (profile: Profile) => void;
  setError: (error: string | null) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  profile: null,
  loading: true,
  error: null,

  initialize: async () => {
    set({ loading: true, error: null });
    try {
      // Get current session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;

      if (session?.user) {
        set({ user: session.user });
        
        // Fetch user profile
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (profileError) {
          // If profile doesn't exist, we might wait for the DB trigger to run,
          // or construct a default profile for the user.
          console.warn("Profile fetch error:", profileError.message);
        } else {
          set({ profile: profileData as Profile });
        }
      } else {
        set({ user: null, profile: null });
      }
    } catch (err: any) {
      set({ error: err.message || 'Failed to initialize authentication' });
    } finally {
      set({ loading: false });
    }

    // Set up session state changes listener
    supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        set({ user: session.user, loading: true });
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        set({ profile: profileData as Profile, loading: false });
      } else {
        set({ user: null, profile: null, loading: false });
      }
    });
  },

  signOut: async () => {
    set({ loading: true });
    await supabase.auth.signOut();
    set({ user: null, profile: null, loading: false });
  },

  setProfile: (profile: Profile) => set({ profile }),
  setError: (error: string | null) => set({ error }),
}));
