import React from 'react';
import { useLocation } from 'react-router-dom';
import { Moon, Sun, Bell } from 'lucide-react';
import { useAuth }  from '@/hooks/useAuth';
import { useTheme } from '@/context/ThemeContext';
import { initials } from '@/utils/helpers';

const PAGE_META: Record<string, { title: string; subtitle: string; color: string }> = {
  '/dashboard':  { title:'Dashboard',        subtitle:'Welcome back',                      color:'var(--color-primary-mid)'    },
  '/students':   { title:'Students',          subtitle:'Manage enrolled students',           color:'var(--color-students)'       },
  '/courses':    { title:'Courses',           subtitle:'Academic course catalogue',          color:'var(--color-courses)'        },
  '/attendance': { title:'Attendance',        subtitle:'Track and mark attendance',          color:'var(--color-attendance)'     },
  '/grades':     { title:'Grades & Results',  subtitle:'Student academic performance',       color:'var(--color-grades)'         },
  '/notices':    { title:'Notices',           subtitle:'Announcements and updates',          color:'var(--color-notices)'        },
};

export function Topbar() {
  const { user, role }         = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { pathname }           = useLocation();

  const meta  = PAGE_META[pathname] ?? { title: pathname.replace('/',''), subtitle:'', color:'var(--color-primary-mid)' };

  return (
    <header style={{
      height:        'var(--topbar-height)',
      background:    'var(--color-bg-surface)',
      borderBottom:  '1px solid var(--color-border-light)',
      display:       'flex',
      alignItems:    'center',
      justifyContent:'space-between',
      padding:       '0 24px',
      flexShrink:    0,
    }}>

      {/* Left — page title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Color dot for current section */}
        <div style={{
          width:        8,
          height:       8,
          borderRadius: '50%',
          background:   meta.color,
          flexShrink:   0,
          animation:    'pulse-dot 2s ease-in-out infinite',
        }} />
        <div>
          <div style={{
            fontSize:      'var(--text-md)',
            fontFamily:    'var(--font-heading)',
            fontWeight:    600,
            color:         'var(--color-text-primary)',
            letterSpacing: '-0.01em',
          }}>
            {meta.title}
          </div>
          {meta.subtitle && (
            <div style={{
              fontSize:  'var(--text-xs)',
              color:     'var(--color-text-tertiary)',
              marginTop: '1px',
            }}>
              {meta.subtitle}
            </div>
          )}
        </div>
      </div>

      {/* Right — actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>

        {/* Dark mode toggle */}
        <button
          onClick={toggleTheme}
          title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          style={{
            width:         34,
            height:        34,
            borderRadius:  'var(--radius-md)',
            border:        '1px solid var(--color-border-light)',
            background:    'var(--color-bg-muted)',
            cursor:        'pointer',
            display:       'flex',
            alignItems:    'center',
            justifyContent:'center',
            color:         'var(--color-text-secondary)',
            transition:    'all var(--transition-fast)',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--color-bg-surface)'; e.currentTarget.style.borderColor = 'var(--color-border-medium)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'var(--color-bg-muted)';   e.currentTarget.style.borderColor = 'var(--color-border-light)'; }}
        >
          {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
        </button>

        {/* Divider */}
        <div style={{ width: 1, height: 20, background: 'var(--color-border-light)', margin: '0 4px' }} />

        {/* Role badge */}
        <div style={{
          fontSize:      'var(--text-xs)',
          fontFamily:    'var(--font-heading)',
          fontWeight:    600,
          padding:       '3px 8px',
          borderRadius:  'var(--radius-full)',
          background:    role === 'admin' ? 'var(--color-students-light)' : 'var(--color-attendance-light)',
          color:         role === 'admin' ? 'var(--color-students)' : 'var(--color-attendance)',
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
        }}>
          {role}
        </div>

        {/* User chip */}
        <div style={{
          display:       'flex',
          alignItems:    'center',
          gap:           '8px',
          padding:       '5px 10px 5px 5px',
          border:        '1px solid var(--color-border-light)',
          borderRadius:  'var(--radius-full)',
          background:    'var(--color-bg-muted)',
          cursor:        'default',
        }}>
          <div style={{
            width:          28,
            height:         28,
            borderRadius:   '50%',
            background:     'linear-gradient(135deg, var(--color-primary) 0%, var(--color-accent) 100%)',
            color:          '#fff',
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            fontSize:       '10px',
            fontFamily:     'var(--font-heading)',
            fontWeight:     700,
            flexShrink:     0,
          }}>
            {initials(user?.name ?? 'U')}
          </div>
          <span style={{
            fontSize:   'var(--text-sm)',
            fontFamily: 'var(--font-heading)',
            fontWeight: 500,
            color:      'var(--color-text-primary)',
          }}>
            {user?.name?.split(' ')[0]}
          </span>
        </div>

      </div>
    </header>
  );
}
