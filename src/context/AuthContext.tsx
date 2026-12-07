import React, { createContext, useContext, useState, useEffect } from 'react';
import { defishieldApi, TOKEN_STORAGE_KEY } from '../services/api';
import { User } from '../types';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  loginDemo: () => Promise<void>;
  walletLogin: (walletAddress: string, message: string, signature: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const USER_STORAGE_KEY = 'defishield_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [loading, setLoading] = useState<boolean>(!!localStorage.getItem(TOKEN_STORAGE_KEY));

  useEffect(() => {
    const verifySession = async () => {
      const existingToken = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (!existingToken) {
        setLoading(false);
        return;
      }
      try {
        const currentUser = await defishieldApi.getMe();
        setUser(currentUser);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
      } catch {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        localStorage.removeItem(USER_STORAGE_KEY);
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    verifySession();

    const handleUnauthorized = () => {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(USER_STORAGE_KEY);
      setToken(null);
      setUser(null);
    };
    window.addEventListener('defishield:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('defishield:unauthorized', handleUnauthorized);
  }, []);

  const persistSession = (accessToken: string, userData: User) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    setToken(accessToken);
    setUser(userData);
  };

  const login = async (email: string, password: string) => {
    const res = await defishieldApi.login(email, password);
    persistSession(res.access_token, res.user);
  };

  const register = async (name: string, email: string, password: string) => {
    const res = await defishieldApi.register(name, email, password);
    persistSession(res.access_token, res.user);
  };

  const loginDemo = async () => {
    const res = await defishieldApi.login('analyst@defishield.ai', 'defishield2026');
    persistSession(res.access_token, res.user);
  };

  const walletLogin = async (walletAddress: string, message: string, signature: string) => {
    const res = await defishieldApi.walletLogin(walletAddress, message, signature);
    persistSession(res.access_token, res.user);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        loading,
        login,
        register,
        loginDemo,
        walletLogin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
};
