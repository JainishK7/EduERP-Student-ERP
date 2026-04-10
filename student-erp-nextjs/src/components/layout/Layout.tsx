import React from 'react';
import { Navbar } from './Navbar';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg-page)' }}>
      <Navbar />
      <main className="container page-content">{children}</main>
    </div>
  );
}
