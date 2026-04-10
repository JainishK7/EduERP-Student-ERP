import React from 'react';

// ─── Badge ────────────────────────────────────────────────────────────────────

type BadgeVariant = 'success' | 'danger' | 'warning' | 'info' | 'default';

const BADGE_STYLES: Record<BadgeVariant, React.CSSProperties> = {
  success: { background: 'var(--color-success-bg)', color: 'var(--color-success-text)' },
  danger:  { background: 'var(--color-danger-bg)',  color: 'var(--color-danger-text)'  },
  warning: { background: 'var(--color-warning-bg)', color: 'var(--color-warning-text)' },
  info:    { background: 'var(--color-info-bg)',    color: 'var(--color-info-text)'    },
  default: { background: 'var(--color-bg-muted)',   color: 'var(--color-text-secondary)' },
};

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
}

export function Badge({ variant = 'default', children }: BadgeProps) {
  return (
    <span
      style={{
        display: 'inline-block',
        fontSize: 11,
        fontWeight: 500,
        padding: '2px 8px',
        borderRadius: 'var(--radius-full)',
        whiteSpace: 'nowrap',
        ...BADGE_STYLES[variant],
      }}
    >
      {children}
    </span>
  );
}

// ─── MetricCard ───────────────────────────────────────────────────────────────

interface MetricCardProps {
  label:         string;
  value:         string | number;
  delta?:        string;
  deltaVariant?: BadgeVariant;
}

export function MetricCard({ label, value, delta, deltaVariant = 'info' }: MetricCardProps) {
  return (
    <div
      style={{
        background: 'var(--color-bg-muted)',
        borderRadius: 'var(--radius-md)',
        padding: '14px 16px',
      }}
    >
      <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginBottom: 6 }}>
        {label}
      </div>
      <div style={{ fontSize: 24, fontWeight: 500, marginBottom: 6 }}>{value}</div>
      {delta && <Badge variant={deltaVariant}>{delta}</Badge>}
    </div>
  );
}
