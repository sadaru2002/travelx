import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { UserDTO } from '@travelx/contracts';
import { ApiClientError } from '../../services/apiClient.js';
import { authService } from '../../services/authService.js';

interface AuthContextType {
  user: UserDTO | null;
  loading: boolean;
  sessionError: string | null;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  register: (data: { name: string; email: string; password: string; role: 'traveler' | 'operator' }) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const generation = useRef(0);
  const queryClient = useQueryClient();

  const refreshUser = useCallback(async () => {
    const requestId = ++generation.current;
    try {
      const { user: current } = await authService.getMe();
      if (generation.current === requestId) { setUser(current); setSessionError(null); }
    } catch (err) {
      if (generation.current === requestId) {
        if (err instanceof ApiClientError && err.status === 401) {
          setUser(null);
          setSessionError(null);
        } else {
          setSessionError(err instanceof Error ? err.message : 'Session could not be verified.');
        }
      }
      throw err;
    } finally {
      if (generation.current === requestId) setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Migrate away from an older build which stored bearer tokens in localStorage.
    localStorage.removeItem('travelx_token');
    // Error details are stored in sessionError and displayed by MainLayout.
    void refreshUser().catch(() => undefined);
  }, [refreshUser]);

  useEffect(() => {
    const unauthorized = () => {
      generation.current += 1;
      setUser(null);
      setSessionError(null);
      setLoading(false);
      queryClient.clear();
    };
    window.addEventListener('travelx:unauthorized', unauthorized);
    return () => window.removeEventListener('travelx:unauthorized', unauthorized);
  }, [queryClient]);

  const login = async (credentials: { email: string; password: string }) => {
    const res = await authService.login(credentials);
    generation.current += 1;
    queryClient.clear();
    setUser(res.user);
    setSessionError(null);
    setLoading(false);
  };

  const register = async (data: { name: string; email: string; password: string; role: 'traveler' | 'operator' }) => {
    const res = await authService.register(data);
    generation.current += 1;
    queryClient.clear();
    setUser(res.user);
    setSessionError(null);
    setLoading(false);
  };

  const logout = async () => {
    // Do not claim successful sign-out if the cookie could not be cleared on the server.
    await authService.logout();
    generation.current += 1;
    queryClient.clear();
    setUser(null);
    setSessionError(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, sessionError, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
