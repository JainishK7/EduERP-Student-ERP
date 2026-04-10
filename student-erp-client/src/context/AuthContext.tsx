import React, { createContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '@/api/auth.api';
import { storage } from '@/utils/helpers';
import type { User, Role, LoginCredentials, AuthState } from '@/types';

interface AuthContextValue extends AuthState {
  login:  (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  role:   Role | null;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>(() => {
    const token = storage.get<string>('erp_token');
    const user  = storage.get<User>('erp_user');
    return { token, user, isAuthenticated: !!token && !!user };
  });

  useEffect(() => {
    if (!state.token) return;
    authApi.me().catch(() => logout());
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const login = useCallback(async (credentials: LoginCredentials) => {
    const { token, user } = await authApi.login(credentials);
    storage.set('erp_token', token);
    storage.set('erp_user', user);
    setState({ token, user, isAuthenticated: true });
  }, []);

  const logout = useCallback(() => {
    storage.remove('erp_token');
    storage.remove('erp_user');
    setState({ token: null, user: null, isAuthenticated: false });
    // Prevent back-navigation to protected pages by replacing browser history
    window.history.pushState(null, '', '/login');
    authApi.logout().catch(() => {});
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, role: state.user?.role ?? null, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
