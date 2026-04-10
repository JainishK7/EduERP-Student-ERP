import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, BookOpen, ClipboardList,
  BarChart2, Bell, LogOut, Calendar, IndianRupee,
} from 'lucide-react';
import { useAuth }  from '@/hooks/useAuth';
import { Logo }     from '@/components/common/Logo';
import { initials } from '@/utils/helpers';

interface NavItem {
  to:     string;
  label:  string;
  icon:   React.ReactNode;
  color:  string;
  colorLight: string;
}

const adminNav: NavItem[] = [
  { to:'/dashboard',  label:'Dashboard',       icon:<LayoutDashboard size={16}/>, color:'var(--color-primary-mid)',    colorLight:'var(--color-primary-light)'    },
  { to:'/students',   label:'Students',         icon:<Users size={16}/>,           color:'var(--color-students)',       colorLight:'var(--color-students-light)'   },
  { to:'/courses',    label:'Courses',          icon:<BookOpen size={16}/>,        color:'var(--color-courses)',        colorLight:'var(--color-courses-light)'    },
  { to:'/attendance', label:'Attendance',       icon:<ClipboardList size={16}/>,   color:'var(--color-attendance)',     colorLight:'var(--color-attendance-light)' },
  { to:'/grades',     label:'Grades & Results', icon:<BarChart2 size={16}/>,       color:'var(--color-grades)',         colorLight:'var(--color-grades-light)'     },
  { to:'/timetable',  label:'Timetable',        icon:<Calendar size={16}/>,        color:'var(--color-courses)',        colorLight:'var(--color-courses-light)'    },
  { to:'/fees',       label:'Fee Management',   icon:<IndianRupee size={16}/>,     color:'var(--color-attendance)',     colorLight:'var(--color-attendance-light)' },
  { to:'/notices',    label:'Notices',          icon:<Bell size={16}/>,            color:'var(--color-notices)',        colorLight:'var(--color-notices-light)'    },
];

const studentNav: NavItem[] = [
  { to:'/dashboard',  label:'Dashboard',    icon:<LayoutDashboard size={16}/>, color:'var(--color-primary-mid)',    colorLight:'var(--color-primary-light)'    },
  { to:'/courses',    label:'My Courses',   icon:<BookOpen size={16}/>,        color:'var(--color-courses)',        colorLight:'var(--color-courses-light)'    },
  { to:'/attendance', label:'My Attendance',icon:<ClipboardList size={16}/>,   color:'var(--color-attendance)',     colorLight:'var(--color-attendance-light)' },
  { to:'/grades',     label:'My Results',   icon:<BarChart2 size={16}/>,       color:'var(--color-grades)',         colorLight:'var(--color-grades-light)'     },
  { to:'/timetable',  label:'Timetable',    icon:<Calendar size={16}/>,        color:'var(--color-courses)',        colorLight:'var(--color-courses-light)'    },
  { to:'/fees',       label:'My Fees',      icon:<IndianRupee size={16}/>,     color:'var(--color-attendance)',     colorLight:'var(--color-attendance-light)' },
  { to:'/notices',    label:'Notices',      icon:<Bell size={16}/>,            color:'var(--color-notices)',        colorLight:'var(--color-notices-light)'    },
];

const professorNav: NavItem[] = [
  { to:'/dashboard',  label:'My Courses',       icon:<LayoutDashboard size={16}/>, color:'var(--color-primary-mid)',    colorLight:'var(--color-primary-light)'    },
  { to:'/students',   label:'Students',         icon:<Users size={16}/>,           color:'var(--color-students)',       colorLight:'var(--color-students-light)'   },
  { to:'/attendance', label:'Attendance',       icon:<ClipboardList size={16}/>,   color:'var(--color-attendance)',     colorLight:'var(--color-attendance-light)' },
  { to:'/grades',     label:'Grades & Results', icon:<BarChart2 size={16}/>,       color:'var(--color-grades)',         colorLight:'var(--color-grades-light)'     },
  { to:'/timetable',  label:'Timetable',        icon:<Calendar size={16}/>,        color:'var(--color-courses)',        colorLight:'var(--color-courses-light)'    },
  { to:'/fees',       label:'Fee Overview',     icon:<IndianRupee size={16}/>,     color:'var(--color-attendance)',     colorLight:'var(--color-attendance-light)' },
  { to:'/notices',    label:'Notices',          icon:<Bell size={16}/>,            color:'var(--color-notices)',        colorLight:'var(--color-notices-light)'    },
];

export function Sidebar() {
  const { role, user, logout } = useAuth();
  const navigate = useNavigate();
  const nav = role === 'admin' ? adminNav : role === 'professor' ? professorNav : studentNav;

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside style={{
      width:          'var(--sidebar-width)',
      background:     'var(--color-bg-surface)',
      borderRight:    '1px solid var(--color-border-light)',
      display:        'flex',
      flexDirection:  'column',
      flexShrink:     0,
      height:         '100%',
    }}>

      {/* ── Brand ──────────────────────────────────────────────── */}
      <div style={{
        padding:      '20px 16px 16px',
        borderBottom: '1px solid var(--color-border-light)',
        display:      'flex',
        alignItems:   'center',
        gap:          '10px',
      }}>
        <Logo size={34} />
        <div>
          {/* Serif brand name */}
          <div style={{
            fontFamily:    'var(--font-brand)',
            fontSize:      '20px',
            fontWeight:    700,
            letterSpacing: '-0.02em',
            background:    'linear-gradient(135deg, var(--color-primary) 0%, var(--color-accent) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor:  'transparent',
            backgroundClip:       'text',
            lineHeight:    1.1,
          }}>
            EduERP
          </div>
          <div style={{
            fontSize:      '10px',
            fontFamily:    'var(--font-heading)',
            fontWeight:    500,
            color:         'var(--color-text-tertiary)',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            marginTop:     '2px',
          }}>
            {role === 'admin' ? 'Admin Portal' : role === 'professor' ? 'Faculty Portal' : 'Student Portal'}
          </div>
        </div>
      </div>

      {/* ── Nav ────────────────────────────────────────────────── */}
      <nav style={{ flex: 1, padding: '12px 8px', overflowY: 'auto' }}>
        {nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            style={({ isActive }) => ({
              display:       'flex',
              alignItems:    'center',
              gap:           '10px',
              padding:       '9px 10px',
              borderRadius:  'var(--radius-md)',
              fontSize:      'var(--text-sm)',
              fontFamily:    'var(--font-heading)',
              fontWeight:    isActive ? 600 : 500,
              color:         isActive ? item.color : 'var(--color-text-secondary)',
              background:    isActive ? item.colorLight : 'transparent',
              textDecoration:'none',
              marginBottom:  '2px',
              transition:    'all var(--transition-fast)',
              position:      'relative',
            })}
          >
            {({ isActive }) => (
              <>
                {/* Coloured icon container */}
                <div style={{
                  width:           28,
                  height:          28,
                  borderRadius:    'var(--radius-sm)',
                  background:      isActive ? item.color : 'var(--color-bg-muted)',
                  display:         'flex',
                  alignItems:      'center',
                  justifyContent:  'center',
                  color:           isActive ? '#fff' : item.color,
                  flexShrink:      0,
                  transition:      'all var(--transition-fast)',
                }}>
                  {item.icon}
                </div>
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* ── User footer ────────────────────────────────────────── */}
      <div style={{
        padding:       '12px',
        borderTop:     '1px solid var(--color-border-light)',
        background:    'var(--color-bg-muted)',
      }}>
        {/* Avatar + name row */}
        <div style={{
          display:    'flex',
          alignItems: 'center',
          gap:        '10px',
          padding:    '8px 4px',
          marginBottom:'8px',
        }}>
          <div style={{
            width:          34,
            height:         34,
            borderRadius:   '50%',
            background:     'linear-gradient(135deg, var(--color-primary) 0%, var(--color-accent) 100%)',
            color:          '#fff',
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            fontSize:       '12px',
            fontFamily:     'var(--font-heading)',
            fontWeight:     600,
            flexShrink:     0,
          }}>
            {initials(user?.name ?? 'U')}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{
              fontSize:   'var(--text-sm)',
              fontFamily: 'var(--font-heading)',
              fontWeight: 600,
              color:      'var(--color-text-primary)',
              overflow:   'hidden',
              textOverflow:'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {user?.name}
            </div>
            <div style={{
              fontSize:     'var(--text-xs)',
              color:        'var(--color-text-tertiary)',
              overflow:     'hidden',
              textOverflow: 'ellipsis',
              whiteSpace:   'nowrap',
            }}>
              {user?.email}
            </div>
          </div>
        </div>

        <button
          onClick={handleLogout}
          style={{
            display:       'flex',
            alignItems:    'center',
            justifyContent:'center',
            gap:           '6px',
            fontSize:      'var(--text-sm)',
            fontFamily:    'var(--font-heading)',
            fontWeight:    500,
            color:         'var(--color-danger-text)',
            background:    'var(--color-danger-bg)',
            border:        '1px solid transparent',
            borderRadius:  'var(--radius-md)',
            padding:       '6px 12px',
            cursor:        'pointer',
            width:         '100%',
            transition:    'all var(--transition-fast)',
          }}
          onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--color-danger-border)')}
          onMouseLeave={e => (e.currentTarget.style.borderColor = 'transparent')}
        >
          <LogOut size={13} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
