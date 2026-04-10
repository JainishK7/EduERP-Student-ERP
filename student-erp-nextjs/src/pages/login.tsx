import React, { useState } from 'react';
import { useRouter } from 'next/router';
import type { GetServerSideProps } from 'next';
import { getTokenFromContext } from '@/lib/auth';
import { saveAuth } from '@/lib/auth';
import type { Role } from '@/types';

/**
 * pages/login.tsx
 * ─────────────────────────────────────────────────────────────
 * Rendering strategy: CSR (no getServerSideProps on this page).
 * The form submits to the Next.js API route /api/auth/login
 * which proxies to Express and returns the JWT.
 *
 * If the user is already logged in (cookie exists), redirect to /dashboard.
 */
export const getServerSideProps: GetServerSideProps = async (context) => {
  const token = getTokenFromContext(context);
  if (token) {
    return { redirect: { destination: '/dashboard', permanent: false } };
  }
  return { props: {} };
};

export default function LoginPage() {
  const router = useRouter();
  const [role,  setRole ] = useState<Role>('admin');
  const [email, setEmail] = useState('');
  const [pass,  setPass ] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Call Next.js API route (which proxies to Express)
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass, role }),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        setError(json.message ?? 'Login failed. Please try again.');
        return;
      }

      saveAuth(json.data.token, json.data.user);
      router.push('/dashboard');
    } catch {
      setError('Network error. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '80vh', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
      }}
    >
      <div
        style={{
          background: 'var(--color-bg-surface)',
          border: '1px solid var(--color-border-light)',
          borderRadius: 'var(--radius-lg)',
          padding: 32, width: '100%', maxWidth: 380,
          boxShadow: 'var(--shadow-md)',
        }}
      >
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-primary)', marginBottom: 8 }}>
            EduERP — Next.js
          </div>
          <h1 style={{ fontSize: 22, marginBottom: 4 }}>Welcome back</h1>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
            Sign in to access your portal
          </p>
        </div>

        {/* Role toggle */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 20 }}>
          {(['admin', 'student'] as Role[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              style={{
                padding: 8, borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border-medium)',
                fontSize: 13, fontWeight: 500, cursor: 'pointer',
                background: role === r ? 'var(--color-info-bg)' : 'transparent',
                color:      role === r ? 'var(--color-info-text)' : 'var(--color-text-secondary)',
                borderColor:role === r ? '#378ADD' : 'var(--color-border-medium)',
              }}
            >
              {r === 'admin' ? 'Administrator' : 'Student'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 16 }}>
            {/* Email */}
            <div>
              <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 4 }}>
                Email address
              </label>
              <input
                type="email" required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={role === 'admin' ? 'admin@edu.in' : 'student@edu.in'}
                style={{
                  width: '100%', padding: '7px 10px',
                  border: '1px solid var(--color-border-medium)',
                  borderRadius: 'var(--radius-md)', fontSize: 13,
                  background: 'var(--color-bg-surface)',
                }}
              />
            </div>
            {/* Password */}
            <div>
              <label style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 4 }}>
                Password
              </label>
              <input
                type="password" required
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: '100%', padding: '7px 10px',
                  border: '1px solid var(--color-border-medium)',
                  borderRadius: 'var(--radius-md)', fontSize: 13,
                  background: 'var(--color-bg-surface)',
                }}
              />
            </div>
          </div>

          {error && (
            <div style={{
              fontSize: 12, color: 'var(--color-danger-text)',
              background: 'var(--color-danger-bg)', padding: '8px 12px',
              borderRadius: 'var(--radius-md)', marginBottom: 14,
            }}>
              {error}
            </div>
          )}

          <button
            type="submit" disabled={loading}
            style={{
              width: '100%', padding: 9,
              background: 'var(--color-primary)', color: '#fff',
              border: 'none', borderRadius: 'var(--radius-md)',
              fontSize: 13, fontWeight: 500, cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p style={{ fontSize: 11, color: 'var(--color-text-tertiary)', textAlign: 'center', marginTop: 16 }}>
          Use seed credentials: admin@edu.in / admin123
        </p>
      </div>
    </div>
  );
}
