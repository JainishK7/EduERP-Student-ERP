import React from 'react';
import { Badge } from './Badge';
import type { BadgeVariant } from '@/types';

interface MetricCardProps {
  label:         string;
  value:         string | number;
  delta?:        string;
  deltaVariant?: BadgeVariant;
  icon?:         React.ReactNode;
  accentColor?:  string;
  accentLight?:  string;
}

export function MetricCard({
  label,
  value,
  delta,
  deltaVariant = 'info',
  icon,
  accentColor  = 'var(--color-primary-mid)',
  accentLight  = 'var(--color-primary-light)',
}: MetricCardProps) {
  return (
    <div style={{
      background:    'var(--color-bg-surface)',
      border:        '1px solid var(--color-border-light)',
      borderRadius:  'var(--radius-lg)',
      padding:       '16px 18px',
      display:       'flex',
      flexDirection: 'column',
      gap:           '8px',
      transition:    'box-shadow var(--transition-base), transform var(--transition-base)',
      overflow:      'hidden',
      position:      'relative',
    }}
    onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--shadow-md)'; (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-1px)'; }}
    onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'; }}
    >
      {/* Top accent bar */}
      <div style={{
        position:   'absolute',
        top:        0,
        left:       0,
        right:      0,
        height:     '3px',
        background: accentColor,
        borderRadius:'var(--radius-lg) var(--radius-lg) 0 0',
      }} />

      {/* Label row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '4px' }}>
        <div style={{
          fontSize:   'var(--text-xs)',
          fontFamily: 'var(--font-heading)',
          fontWeight: 600,
          color:      'var(--color-text-tertiary)',
          letterSpacing:'0.07em',
          textTransform:'uppercase',
        }}>
          {label}
        </div>
        {icon && (
          <div style={{
            width:          30,
            height:         30,
            borderRadius:   'var(--radius-md)',
            background:     accentLight,
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            color:          accentColor,
            flexShrink:     0,
          }}>
            {icon}
          </div>
        )}
      </div>

      {/* Value */}
      <div style={{
        fontSize:      '28px',
        fontFamily:    'var(--font-heading)',
        fontWeight:    700,
        letterSpacing: '-0.02em',
        color:         'var(--color-text-primary)',
        lineHeight:    1.1,
      }}>
        {value}
      </div>

      {/* Delta badge */}
      {delta && <Badge variant={deltaVariant}>{delta}</Badge>}
    </div>
  );
}

// ── PageHeader ──────────────────────────────────────────────────────

interface PageHeaderProps {
  title:     string;
  subtitle?: string;
  action?:   React.ReactNode;
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <div style={{
      display:        'flex',
      alignItems:     'flex-start',
      justifyContent: 'space-between',
      marginBottom:   '20px',
    }}>
      <div>
        <h2 style={{
          fontFamily:    'var(--font-heading)',
          fontSize:      'var(--text-2xl)',
          fontWeight:    700,
          letterSpacing: '-0.02em',
          marginBottom:  subtitle ? '3px' : 0,
          color:         'var(--color-text-primary)',
        }}>
          {title}
        </h2>
        {subtitle && (
          <p style={{
            fontSize: 'var(--text-sm)',
            color:    'var(--color-text-tertiary)',
            fontFamily:'var(--font-body)',
          }}>
            {subtitle}
          </p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
