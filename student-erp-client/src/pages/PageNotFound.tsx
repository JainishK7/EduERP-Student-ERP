import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/common/Button';

export function PageNotFound() {
  const navigate = useNavigate();
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--color-bg-page)',
      padding: '24px',
    }}>
      <div style={{ textAlign: 'center', maxWidth: '420px' }}>
        {/* Large gradient 404 */}
        <div style={{
          fontSize:      '96px',
          fontFamily:    'var(--font-brand)',
          fontWeight:    700,
          letterSpacing: '-0.04em',
          lineHeight:    1,
          marginBottom:  '8px',
          background:    'linear-gradient(135deg, var(--color-primary) 0%, var(--color-accent) 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor:  'transparent',
          backgroundClip:       'text',
          userSelect:    'none',
        }}>
          404
        </div>

        <h2 style={{
          fontFamily:    'var(--font-heading)',
          fontSize:      'var(--text-2xl)',
          fontWeight:    700,
          letterSpacing: '-0.02em',
          marginBottom:  '10px',
        }}>
          Page not found
        </h2>

        <p style={{
          fontSize:     'var(--text-sm)',
          color:        'var(--color-text-secondary)',
          lineHeight:   1.65,
          marginBottom: '28px',
          fontFamily:   'var(--font-body)',
        }}>
          The page you're looking for doesn't exist or has been moved.
        </p>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
          <Button variant="outline" onClick={() => navigate(-1)}>Go back</Button>
          <Button variant="primary" onClick={() => navigate('/dashboard')}>Return to dashboard</Button>
        </div>
      </div>
    </div>
  );
}
