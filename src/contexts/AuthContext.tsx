'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

export interface UserProfile {
  id: string;
  email: string | null;
  full_name: string | null;
  role: 'admin' | 'user' | string;
  created_at?: string;
  updated_at?: string;
}

export interface AppUser {
  id: string;
  email: string;
  user_metadata?: {
    full_name?: string | null;
    is_2fa_enabled?: boolean;
    role?: string;
  };
}

interface AuthContextType {
  user: AppUser | null;
  profile: UserProfile | null;
  role: string | null;
  isAdmin: boolean;
  session: { access_token?: string; user?: AppUser } | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string, phone?: string) => Promise<{ error: any; requiresOtp?: boolean }>;
  signIn: (email: string, password: string) => Promise<{ error: any; data?: any; role?: string; requiresOtp?: boolean }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const cached = localStorage.getItem('mw_user_profile');
        if (cached) return JSON.parse(cached);
      } catch (_) {}
    }
    return null;
  });
  const [role, setRole] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const cached = localStorage.getItem('mw_user_profile');
        if (cached) return JSON.parse(cached)?.role || 'user';
      } catch (_) {}
    }
    return null;
  });
  const [session, setSession] = useState<{ access_token?: string; user?: AppUser } | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchCurrentUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          const appUser: AppUser = {
            id: data.user.id,
            email: data.user.email,
            user_metadata: {
              full_name: data.user.fullName,
              role: data.user.role,
            },
          };
          const userProfile: UserProfile = {
            id: data.user.id,
            email: data.user.email,
            full_name: data.user.fullName,
            role: data.user.role?.toLowerCase() === 'admin' ? 'admin' : 'user',
            created_at: data.user.createdAt,
          };

          setUser(appUser);
          setProfile(userProfile);
          setRole(userProfile.role);
          setSession({ user: appUser });

          if (typeof window !== 'undefined') {
            localStorage.setItem('mw_user_profile', JSON.stringify(userProfile));
          }
          return;
        }
      }
      // If no valid session
      setUser(null);
      setProfile(null);
      setRole(null);
      setSession(null);
      if (typeof window !== 'undefined') {
        localStorage.removeItem('mw_user_profile');
      }
    } catch (err) {
      console.error('Error fetching current user:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    await fetchCurrentUser();
  }, [fetchCurrentUser]);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  const signUp = async (email: string, password: string, fullName: string, phone?: string) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password, fullName, phone }),
      });

      const data = await res.json();
      if (!res.ok) {
        return { error: { message: data.error || 'Registration failed' } };
      }

      return { error: null, requiresOtp: true };
    } catch (err: any) {
      return { error: { message: err.message || 'Network error during signup' } };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        return { error: { message: data.error || 'Login failed' }, role: undefined };
      }

      if (data.requiresOtp) {
        return { error: null, requiresOtp: true, data };
      }

      if (data.user) {
        const appUser: AppUser = {
          id: data.user.id,
          email: data.user.email,
          user_metadata: {
            full_name: data.user.fullName,
            role: data.user.role,
          },
        };
        const userProfile: UserProfile = {
          id: data.user.id,
          email: data.user.email,
          full_name: data.user.fullName,
          role: data.user.role?.toLowerCase() === 'admin' ? 'admin' : 'user',
        };

        setUser(appUser);
        setProfile(userProfile);
        setRole(userProfile.role);
        setSession({ access_token: data.token, user: appUser });

        if (typeof window !== 'undefined') {
          localStorage.setItem('mw_user_profile', JSON.stringify(userProfile));
        }

        return { error: null, data: { user: appUser }, role: userProfile.role };
      }

      return { error: null, data };
    } catch (err: any) {
      return { error: { message: err.message || 'Network error during sign in' } };
    }
  };

  const signOut = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch (_) {}
    setUser(null);
    setProfile(null);
    setRole(null);
    setSession(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('mw_user_profile');
      localStorage.removeItem('admin_token');
    }
  };

  const value = {
    user,
    profile,
    role,
    isAdmin: role === 'admin' || profile?.role === 'admin' || user?.email === 'admin@merchantwealth.in',
    session,
    loading,
    signUp,
    signIn,
    signOut,
    refreshProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
