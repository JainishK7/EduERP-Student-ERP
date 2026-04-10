import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// ─── Types ────────────────────────────────────────────────────────────────────

type ToastVariant = 'success' | 'danger' | 'info' | 'warning';

interface Toast {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  toast: (message: string, variant?: ToastVariant) => void;
}

// ─── Context ──────────────────────────────────────────────────────────────────

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

// ─── Styles per variant ───────────────────────────────────────────────────────

const STYLES: Record<ToastVariant, { bg: string; text: string; border: string; icon: string }> = {
  success: {
    bg:     'var(--color-success-bg)',
    text:   'var(--color-success-text)',
    border: 'var(--color-success-border)',
    icon:   '✓',
  },
  danger: {
    bg:     'var(--color-danger-bg)',
    text:   'var(--color-danger-text)',
    border: 'var(--color-danger-border)',
    icon:   '✕',
  },
  warning: {
    bg:     'var(--color-warning-bg)',
    text:   'var(--color-warning-text)',
    border: 'var(--color-warning-border)',
    icon:   '!',
  },
  info: {
    bg:     'var(--color-info-bg)',
    text:   'var(--color-info-text)',
    border: 'var(--color-info-border)',
    icon:   'i',
  },
};

// ─── Single toast item ────────────────────────────────────────────────────────

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: Toast;
  onDismiss: (id: number) => void;
}) {
  const s = STYLES[toast.variant];

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '10px 14px',
        borderRadius: 'var(--radius-md)',
        border: `1px solid ${s.border}`,
        background: s.bg,
        color: s.text,
        fontSize: '13px',
        fontWeight: 500,
        minWidth: '260px',
        maxWidth: '380px',
        boxShadow: 'var(--shadow-md)',
        pointerEvents: 'all',
        animation: 'fadeIn 0.2s ease',
        cursor: 'pointer',
      }}
      onClick={() => onDismiss(toast.id)}
    >
      {/* Icon circle */}
      <div
        style={{
          width: 20,
          height: 20,
          borderRadius: '50%',
          border: `1.5px solid ${s.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '11px',
          fontWeight: 600,
          flexShrink: 0,
        }}
      >
        {s.icon}
      </div>
      <span style={{ flex: 1 }}>{toast.message}</span>
      <span style={{ fontSize: '16px', opacity: 0.5, lineHeight: 1 }}>×</span>
    </div>
  );
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback((message: string, variant: ToastVariant = 'info') => {
    const id = ++counter.current;
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => dismiss(id), 3500);
  }, [dismiss]);

  // Ensure toast-root div exists
  let container = document.getElementById('toast-root');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-root';
    document.body.appendChild(container);
  }

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {createPortal(
        <>
          {toasts.map((t) => (
            <ToastItem key={t.id} toast={t} onDismiss={dismiss} />
          ))}
        </>,
        container,
      )}
    </ToastContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx.toast;
}
