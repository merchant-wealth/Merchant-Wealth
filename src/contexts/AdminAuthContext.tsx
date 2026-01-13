import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface AdminUser {
  id: string;
  username: string;
  role: string;
  is_active: boolean;
}

interface AdminAuthContextType {
  user: AdminUser | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return context;
};

interface AdminAuthProviderProps {
  children: ReactNode;
}

export const AdminAuthProvider = ({ children }: AdminAuthProviderProps) => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      if (!token) {
        setLoading(false);
        return;
      }

      // Use RPC instead of Edge Function
      const { data, error } = await supabase.rpc('admin_verify_session', {
        p_token: token
      });

      console.log('Auth check response:', { data, error });

      if (error || !data?.success) {
        localStorage.removeItem('admin_token');
        setUser(null);
      } else {
        // RPC returns user object inside data.user (as generic JSON)
        // We cast it to match our AdminUser type
        const userData = data.user as unknown as AdminUser;
        setUser(userData);
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      localStorage.removeItem('admin_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (username: string, password: string) => {
    try {
      console.log('Attempting login via RPC...');

      const { data, error } = await supabase.rpc('admin_login', {
        p_username: username,
        p_password: password
      });

      console.log('Login RPC response:', { data, error });

      if (error || !data?.success) {
        const errorMessage = (data as any)?.error || error?.message || 'Login failed';
        return { success: false, error: errorMessage };
      }

      const responseData = data as any;
      localStorage.setItem('admin_token', responseData.token);
      setUser(responseData.user);
      return { success: true };
    } catch (error: any) {
      console.error('Login exception:', error);
      return { success: false, error: error.message || 'Network error occurred' };
    }
  };

  const logout = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      if (token) {
        await supabase.rpc('admin_logout', {
          p_token: token
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('admin_token');
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!user
  };

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
};