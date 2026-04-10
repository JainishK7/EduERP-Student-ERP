/**
 * Logo.tsx — Next.js
 *
 * Place your logo file (any format: jpg, jpeg, png, svg, webp) inside:
 *   public/logo/
 *
 * Name it whatever you like — logo.png, logo.svg, brand.jpg, etc.
 * Then set the NEXT_PUBLIC_LOGO_FILE variable in .env.local:
 *   NEXT_PUBLIC_LOGO_FILE=logo.png
 *
 * If the variable is not set, the component falls back to "logo.png".
 * If the file doesn't exist or fails to load, nothing is shown.
 *
 * Usage: <Logo size={32} />
 */
import React, { useState } from 'react';

interface LogoProps {
  size?: number;
  style?: React.CSSProperties;
}

export function Logo({ size = 32, style }: LogoProps) {
  const [hasError, setHasError] = useState(false);

  // Read filename from env — defaults to logo.png
  const filename = process.env.NEXT_PUBLIC_LOGO_FILE ?? 'logo.png';
  const src      = `/logo/${filename}`;

  if (hasError) return null;

  return (
    <img
      src={src}
      alt="Logo"
      width={size}
      height={size}
      onError={() => setHasError(true)}
      style={{
        objectFit:    'contain',
        borderRadius: 4,
        flexShrink:   0,
        ...style,
      }}
    />
  );
}
