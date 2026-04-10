import React, { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
 
interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}
 
interface State {
  hasError: boolean;
  error: Error | null;
}
 
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
 
  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }
 
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info);
  }
 
  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/dashboard';
  };
 
  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
 
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--color-bg-page)',
            padding: '24px',
          }}
        >
          <div
            style={{
              background: 'var(--color-bg-surface)',
              border: '1px solid var(--color-danger-border)',
              borderRadius: 'var(--radius-lg)',
              padding: '32px 36px',
              maxWidth: '480px',
              width: '100%',
              textAlign: 'center',
            }}
          >
            {/* Icon */}
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                background: 'var(--color-danger-bg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '22px',
                margin: '0 auto 16px',
                color: 'var(--color-danger-text)',
              }}
            >
              !
            </div>
 
            <h2
              style={{
                fontSize: '18px',
                fontWeight: 500,
                marginBottom: '8px',
                color: 'var(--color-text-primary)',
              }}
            >
              Something went wrong
            </h2>
 
            <p
              style={{
                fontSize: '13px',
                color: 'var(--color-text-secondary)',
                marginBottom: '8px',
                lineHeight: 1.6,
              }}
            >
              An unexpected error occurred. This has been logged automatically.
            </p>
 
            {/* Error detail — collapsible */}
            {this.state.error && (
              <details
                style={{
                  textAlign: 'left',
                  background: 'var(--color-bg-muted)',
                  borderRadius: 'var(--radius-md)',
                  padding: '10px 14px',
                  marginBottom: '20px',
                  fontSize: '12px',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--color-danger-text)',
                }}
              >
                <summary
                  style={{ cursor: 'pointer', color: 'var(--color-text-secondary)', marginBottom: '6px' }}
                >
                  Error details
                </summary>
                {this.state.error.message}
              </details>
            )}
 
            <button
              onClick={this.handleReset}
              style={{
                padding: '8px 20px',
                background: 'var(--color-primary)',
                color: '#fff',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                fontSize: '13px',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              Return to dashboard
            </button>
          </div>
        </div>
      );
    }
 
    return this.props.children;
  }
}