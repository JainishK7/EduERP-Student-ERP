import React from 'react';
import type { BadgeVariant } from '@/types';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  style?:   React.CSSProperties;
  dot?:     boolean;
}

const STYLES: Record<BadgeVariant, React.CSSProperties> = {
  success: { background:'var(--color-success-bg)', color:'var(--color-success-text)' },
  danger:  { background:'var(--color-danger-bg)',  color:'var(--color-danger-text)'  },
  warning: { background:'var(--color-warning-bg)', color:'var(--color-warning-text)' },
  info:    { background:'var(--color-info-bg)',    color:'var(--color-info-text)'    },
  default: { background:'var(--color-bg-muted)',   color:'var(--color-text-secondary)' },
};

const DOT_COLOURS: Record<BadgeVariant, string> = {
  success: 'var(--color-success-border)',
  danger:  'var(--color-danger-border)',
  warning: 'var(--color-warning-border)',
  info:    'var(--color-info-border)',
  default: 'var(--color-text-tertiary)',
};

export function Badge({ variant = 'default', children, style, dot = false }: BadgeProps) {
  return (
    <span style={{
      display:       'inline-flex',
      alignItems:    'center',
      gap:           dot ? '5px' : 0,
      fontSize:      'var(--text-xs)',
      fontFamily:    'var(--font-heading)',
      fontWeight:    600,
      padding:       '2px 8px',
      borderRadius:  'var(--radius-full)',
      whiteSpace:    'nowrap',
      letterSpacing: '0.02em',
      ...STYLES[variant],
      ...style,
    }}>
      {dot && (
        <span style={{
          width:        6,
          height:       6,
          borderRadius: '50%',
          background:   DOT_COLOURS[variant],
          flexShrink:   0,
          display:      'inline-block',
        }} />
      )}
      {children}
    </span>
  );
}
