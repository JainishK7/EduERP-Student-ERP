import React from 'react';
import type { ButtonVariant } from '@/types';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?:    'sm' | 'md' | 'lg';
  loading?: boolean;
  children: React.ReactNode;
}

const BASE: React.CSSProperties = {
  display:        'inline-flex',
  alignItems:     'center',
  justifyContent: 'center',
  gap:            '6px',
  fontFamily:     'var(--font-heading)',
  fontWeight:     600,
  letterSpacing:  '0.01em',
  cursor:         'pointer',
  transition:     'all var(--transition-fast)',
  border:         '1px solid transparent',
  whiteSpace:     'nowrap',
};

const VARIANTS: Record<ButtonVariant, React.CSSProperties> = {
  primary: {
    background:  'var(--color-primary)',
    color:       '#fff',
    borderColor: 'var(--color-primary)',
    boxShadow:   '0 1px 3px rgba(30,58,95,0.3)',
  },
  danger: {
    background:  'var(--color-danger-bg)',
    color:       'var(--color-danger-text)',
    borderColor: 'var(--color-danger-border)',
  },
  outline: {
    background:  'transparent',
    color:       'var(--color-text-primary)',
    borderColor: 'var(--color-border-medium)',
  },
  ghost: {
    background:  'transparent',
    color:       'var(--color-text-secondary)',
    borderColor: 'transparent',
  },
};

const SIZES = {
  sm: { padding: '4px 12px',  fontSize: 'var(--text-xs)',  borderRadius: 'var(--radius-md)' },
  md: { padding: '7px 16px',  fontSize: 'var(--text-sm)',  borderRadius: 'var(--radius-md)' },
  lg: { padding: '10px 22px', fontSize: 'var(--text-base)',borderRadius: 'var(--radius-lg)' },
};

export function Button({
  variant  = 'outline',
  size     = 'md',
  loading  = false,
  children,
  disabled,
  style,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      style={{
        ...BASE,
        ...VARIANTS[variant],
        ...SIZES[size],
        opacity:       disabled || loading ? 0.55 : 1,
        cursor:        disabled || loading ? 'not-allowed' : 'pointer',
        ...style,
      }}
      {...props}
    >
      {loading && (
        <span style={{
          width:           12,
          height:          12,
          border:          '2px solid currentColor',
          borderTopColor:  'transparent',
          borderRadius:    '50%',
          display:         'inline-block',
          animation:       'spin 0.6s linear infinite',
        }} />
      )}
      {children}
    </button>
  );
}
