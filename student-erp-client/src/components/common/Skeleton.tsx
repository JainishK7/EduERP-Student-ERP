import React from 'react';

interface SkeletonProps {
  width?:  string | number;
  height?: string | number;
  radius?: string;
  style?:  React.CSSProperties;
}

export function Skeleton({ width = '100%', height = 16, radius = '6px', style }: SkeletonProps) {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: radius,
        background: 'linear-gradient(90deg, var(--color-bg-muted) 25%, var(--color-border-light) 50%, var(--color-bg-muted) 75%)',
        backgroundSize: '200% 100%',
        animation: 'skeleton-shimmer 1.4s ease infinite',
        ...style,
      }}
    />
  );
}

// Pre-built skeleton layouts for common patterns
export function SkeletonMetricCard() {
  return (
    <div style={{ background: 'var(--color-bg-muted)', borderRadius: 'var(--radius-md)', padding: '14px 16px' }}>
      <Skeleton width="60%" height={12} style={{ marginBottom: 10 }} />
      <Skeleton width="40%" height={28} style={{ marginBottom: 10 }} />
      <Skeleton width="50%" height={18} radius="20px" />
    </div>
  );
}

export function SkeletonTableRow() {
  return (
    <div style={{ display: 'flex', gap: 12, padding: '10px 12px', alignItems: 'center' }}>
      <Skeleton width={32} height={32} radius="50%" style={{ flexShrink: 0 }} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Skeleton width="55%" height={13} />
        <Skeleton width="35%" height={11} />
      </div>
      <Skeleton width={60} height={22} radius="20px" />
    </div>
  );
}
