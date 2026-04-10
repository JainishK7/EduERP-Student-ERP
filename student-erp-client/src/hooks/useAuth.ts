import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

/**
 * useAuth — access the auth context anywhere in the app.
 *
 * Usage:
 *   const { user, role, isAuthenticated, login, logout } = useAuth();
 *
 * Throws if used outside <AuthProvider>.
 */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return ctx;
}
