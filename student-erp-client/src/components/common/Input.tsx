import React, { forwardRef } from 'react';

const inputBase: React.CSSProperties = {
  padding:       '8px 12px',
  border:        '1px solid var(--color-border-medium)',
  borderRadius:  'var(--radius-md)',
  fontSize:      'var(--text-sm)',
  fontFamily:    'var(--font-body)',
  background:    'var(--color-bg-surface)',
  color:         'var(--color-text-primary)',
  width:         '100%',
  transition:    'border-color var(--transition-fast), box-shadow var(--transition-fast)',
  outline:       'none',
};

const labelStyle: React.CSSProperties = {
  fontSize:   'var(--text-xs)',
  fontFamily: 'var(--font-heading)',
  fontWeight: 600,
  color:      'var(--color-text-secondary)',
  letterSpacing:'0.03em',
  textTransform:'uppercase',
};

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?:    string;
  error?:    string;
  helpText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helpText, id, style, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        {label && <label htmlFor={inputId} style={labelStyle}>{label}</label>}
        <input
          ref={ref}
          id={inputId}
          style={{
            ...inputBase,
            borderColor: error ? 'var(--color-danger-border)' : 'var(--color-border-medium)',
            ...style,
          }}
          onFocus={e  => { e.target.style.borderColor = error ? 'var(--color-danger-border)' : 'var(--color-primary-mid)'; e.target.style.boxShadow = `0 0 0 3px ${error ? 'var(--color-danger-bg)' : 'var(--color-primary-light)'}`; }}
          onBlur={e   => { e.target.style.borderColor = error ? 'var(--color-danger-border)' : 'var(--color-border-medium)'; e.target.style.boxShadow = 'none'; }}
          {...props}
        />
        {error     && <span style={{ fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', color:'var(--color-danger-text)' }}>{error}</span>}
        {!error && helpText && <span style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)' }}>{helpText}</span>}
      </div>
    );
  },
);
Input.displayName = 'Input';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?:   string;
  error?:   string;
  options:  { value: string | number; label: string }[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options, id, ...props }, ref) => {
    const selectId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        {label && <label htmlFor={selectId} style={labelStyle}>{label}</label>}
        <select ref={ref} id={selectId} style={{ ...inputBase, borderColor: error ? 'var(--color-danger-border)' : 'var(--color-border-medium)' }} {...props}>
          {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        {error && <span style={{ fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', color:'var(--color-danger-text)' }}>{error}</span>}
      </div>
    );
  },
);
Select.displayName = 'Select';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, id, ...props }, ref) => {
    const taId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        {label && <label htmlFor={taId} style={labelStyle}>{label}</label>}
        <textarea ref={ref} id={taId} style={{ ...inputBase, resize:'vertical', minHeight:'80px', borderColor: error ? 'var(--color-danger-border)' : 'var(--color-border-medium)' }} {...props} />
        {error && <span style={{ fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', color:'var(--color-danger-text)' }}>{error}</span>}
      </div>
    );
  },
);
Textarea.displayName = 'Textarea';
