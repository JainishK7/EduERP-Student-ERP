/**
 * Logo.tsx — React client (Vite)
 *
 * Reads whatever image file you place in src/logo/ (jpg, jpeg, png, svg, webp).
 * You do not need to rename your file — just drop it in and it loads automatically.
 * If no file is found the component renders nothing and only the text name shows.
 *
 * Usage: <Logo size={32} />
 */
import React from 'react';

// Vite's import.meta.glob scans src/logo/ at build time for any image format
const logoModules = import.meta.glob(
  '@/logo/*.(png|jpg|jpeg|svg|webp|gif|ico)',
  { eager: true, query: '?url', import: 'default' },
);

// Pick the first file found (supports only one logo file in the folder)
const logoSrc = Object.values(logoModules)[0] as string | undefined;

interface LogoProps {
  /** Height and width in px — defaults to 32 */
  size?: number;
  style?: React.CSSProperties;
}

export function Logo({ size = 32, style }: LogoProps) {
  if (!logoSrc) return null;

  return (
    <img
      src={logoSrc}
      alt="Logo"
      width={size}
      height={size}
      style={{
        objectFit:    'contain',
        borderRadius: 4,
        flexShrink:   0,
        ...style,
      }}
    />
  );
}
