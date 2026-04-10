/**
 * lib/auth.ts
 * Cookie-based auth helpers.
 * Server-side functions (getTokenFromContext) run in getServerSideProps.
 * Client-side functions (saveToken, clearToken) run in the browser.
 */

import type { GetServerSidePropsContext } from 'next';
import type { AuthUser } from '@/types';

export const TOKEN_KEY = 'erp_token';
export const USER_KEY  = 'erp_user';

// ─── Server-side ──────────────────────────────────────────────────────────────

/** Read the JWT token from the incoming request cookies (used in getServerSideProps) */
export function getTokenFromContext(
  context: GetServerSidePropsContext,
): string | null {
  return (context.req.cookies[TOKEN_KEY] as string) ?? null;
}

/** Read the stored user object from the request cookies */
export function getUserFromContext(
  context: GetServerSidePropsContext,
): AuthUser | null {
  try {
    const raw = context.req.cookies[USER_KEY];
    return raw ? (JSON.parse(decodeURIComponent(raw)) as AuthUser) : null;
  } catch {
    return null;
  }
}

/**
 * Redirect helper for getServerSideProps.
 * If no token is found in cookies, redirect to /login.
 */
export function requireAuth(context: GetServerSidePropsContext) {
  const token = getTokenFromContext(context);
  if (!token) {
    return {
      redirect: { destination: '/login', permanent: false },
    } as const;
  }
  return null;
}

// ─── Client-side ─────────────────────────────────────────────────────────────

/** Save JWT token and user to cookies from the browser */
export function saveAuth(token: string, user: AuthUser): void {
  if (typeof document === 'undefined') return;
  const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toUTCString();
  document.cookie = `${TOKEN_KEY}=${token}; path=/; expires=${expires}; SameSite=Lax`;
  document.cookie = `${USER_KEY}=${encodeURIComponent(JSON.stringify(user))}; path=/; expires=${expires}; SameSite=Lax`;
}

/** Remove auth cookies from the browser */
export function clearAuth(): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${TOKEN_KEY}=; path=/; max-age=0`;
  document.cookie = `${USER_KEY}=; path=/; max-age=0`;
}

/** Read token from browser cookies */
export function getTokenFromBrowser(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${TOKEN_KEY}=([^;]*)`));
  return match ? match[1] : null;
}

/** Read user from browser cookies */
export function getUserFromBrowser(): AuthUser | null {
  if (typeof document === 'undefined') return null;
  try {
    const match = document.cookie.match(new RegExp(`(?:^|; )${USER_KEY}=([^;]*)`));
    return match ? (JSON.parse(decodeURIComponent(match[1])) as AuthUser) : null;
  } catch {
    return null;
  }
}
