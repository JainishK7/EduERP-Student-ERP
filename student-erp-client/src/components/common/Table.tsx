import React from 'react';
import type { Column } from '@/types';

interface TableProps<T> {
  columns:      Column<T>[];
  data:         T[];
  keyField:     keyof T;
  emptyMessage?: string;
  loading?:     boolean;
}

export function Table<T>({
  columns, data, keyField, emptyMessage = 'No records found.', loading = false,
}: TableProps<T>) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'var(--text-sm)' }}>
        <thead>
          <tr style={{ background:'var(--color-bg-muted)' }}>
            {columns.map(col => (
              <th key={col.key} style={{
                textAlign:     'left',
                padding:       '10px 14px',
                fontSize:      'var(--text-xs)',
                fontFamily:    'var(--font-heading)',
                fontWeight:    700,
                color:         'var(--color-text-tertiary)',
                borderBottom:  '1px solid var(--color-border-light)',
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
                whiteSpace:    'nowrap',
                width:         col.width,
              }}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading && (
            <tr><td colSpan={columns.length} style={{ textAlign:'center', padding:'32px', color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)' }}>Loading…</td></tr>
          )}
          {!loading && data.length === 0 && (
            <tr><td colSpan={columns.length} style={{ textAlign:'center', padding:'32px', color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)' }}>{emptyMessage}</td></tr>
          )}
          {!loading && data.map(row => (
            <tr
              key={String(row[keyField])}
              style={{ transition:'background var(--transition-fast)', borderBottom:'1px solid var(--color-border-light)' }}
              onMouseEnter={e => ((e.currentTarget as HTMLTableRowElement).style.background = 'var(--color-bg-muted)')}
              onMouseLeave={e => ((e.currentTarget as HTMLTableRowElement).style.background = 'transparent')}
            >
              {columns.map(col => (
                <td key={col.key} style={{
                  padding:       '11px 14px',
                  color:         'var(--color-text-primary)',
                  verticalAlign: 'middle',
                  fontFamily:    'var(--font-body)',
                }}>
                  {col.render ? col.render(row) : String((row as Record<string,unknown>)[col.key] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
