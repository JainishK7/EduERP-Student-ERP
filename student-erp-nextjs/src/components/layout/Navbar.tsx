import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { clearAuth, getUserFromBrowser } from '@/lib/auth';
import { Logo } from '@/components/common/Logo';
import type { AuthUser } from '@/types';

const NAV_LINKS = [
  { href: '/dashboard',  label: 'Dashboard' },
  { href: '/students',   label: 'Students',  adminOnly: true },
  { href: '/courses',    label: 'Courses'    },
  { href: '/timetable',  label: 'Timetable'  },
  { href: '/fees',       label: 'Fees'       },
  { href: '/notices',    label: 'Notices'    },
];

export function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    setUser(getUserFromBrowser());
  }, []);

  const handleLogout = () => {
    clearAuth();
    router.push('/login');
  };

  return (
    <nav
      style={{
        background: 'var(--color-bg-surface)',
        borderBottom: '1px solid var(--color-border-light)',
        height: 52,
        display: 'flex',
        alignItems: 'center',
        padding: '0 24px',
        gap: 16,
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      {/* Brand — logo + name */}
      <Link
        href="/dashboard"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          textDecoration: 'none',
          flexShrink: 0,
        }}
      >
        {/* Logo image — reads from public/logo/ */}
        <Logo size={28} />

        <span style={{ fontWeight: 600, fontSize: 15, color: 'var(--color-primary)' }}>
          EduERP
        </span>
        <span style={{ fontSize: 10, fontWeight: 400, color: 'var(--color-text-tertiary)' }}>
          Next.js
        </span>
      </Link>

      {/* Nav links */}
      <div style={{ display: 'flex', gap: 4, flex: 1 }}>
        {NAV_LINKS
          .filter(l => !l.adminOnly || user?.role === 'admin')
          .map(link => {
            const active = router.pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                style={{
                  padding: '5px 12px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: 13,
                  textDecoration: 'none',
                  background:  active ? 'var(--color-info-bg)' : 'transparent',
                  color:       active ? 'var(--color-info-text)' : 'var(--color-text-secondary)',
                  fontWeight:  active ? 500 : 400,
                  transition:  'all 0.15s',
                }}
              >
                {link.label}
              </Link>
            );
          })}
      </div>

      {/* User chip + logout */}
      {user && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
            {user.name}
          </span>
          <button
            onClick={handleLogout}
            style={{
              fontSize: 12,
              padding: '4px 10px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border-light)',
              background: 'transparent',
              cursor: 'pointer',
              color: 'var(--color-text-secondary)',
            }}
          >
            Sign out
          </button>
        </div>
      )}
    </nav>
  );
}
