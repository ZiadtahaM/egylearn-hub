import React from 'react';
import { useGetMe, type User } from '@workspace/api-client-react';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  token: string | null;
  setToken: (token: string | null) => void;
  login: (user: User, token: string) => void;
  logout: () => void;
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = React.useState<string | null>(
    localStorage.getItem('edumisr_token')
  );

  const { data: user, isLoading, refetch } = useGetMe({
    query: {
      enabled: !!token,
      retry: false,
    },
    request: {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined
    }
  });

  const setToken = React.useCallback((newToken: string | null) => {
    if (newToken) {
      localStorage.setItem('edumisr_token', newToken);
    } else {
      localStorage.removeItem('edumisr_token');
    }
    setTokenState(newToken);
  }, []);

  const login = React.useCallback((newUser: User, newToken: string) => {
    localStorage.setItem('edumisr_token', newToken);
    setTokenState(newToken);
  }, []);

  const logout = React.useCallback(() => {
    setToken(null);
  }, [setToken]);

  return (
    <AuthContext.Provider value={{ 
      user: user || null, 
      isLoading: token ? isLoading : false,
      isAuthenticated: !!user && !!token,
      token, 
      setToken, 
      login,
      logout 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
