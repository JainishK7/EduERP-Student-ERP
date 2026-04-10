import React, { useEffect, useState } from 'react';
import { useNavigate }   from 'react-router-dom';
import { useForm }       from 'react-hook-form';
import { zodResolver }   from '@hookform/resolvers/zod';
import { z }             from 'zod';
import { useAuth }       from '@/hooks/useAuth';
import { Input }         from '@/components/common/Input';
import { Button }        from '@/components/common/Button';
import type { Role }     from '@/types';

const schema = z.object({
  username: z.string().min(2, 'Username must be at least 2 characters').trim(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type FormValues = z.infer<typeof schema>;

export function Login() {
  const { login, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [role, setRole]               = useState<Role>('admin');
  const [serverError, setServerError] = useState('');

  useEffect(() => { if (isAuthenticated) logout(); }, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const handleRoleChange = (r: Role) => { setRole(r); setServerError(''); reset(); };

  const onSubmit = handleSubmit(async ({ username, password }) => {
    setServerError('');
    try {
      await login({ username, password, role });
      navigate('/dashboard', { replace: true });
    } catch {
      setServerError('Invalid username, password, or role. Please try again.');
    }
  });

  return (
    <div style={{
      minHeight: '100vh',
      display:   'flex',
      background:'linear-gradient(135deg, #0F172A 0%, #1E3A5F 50%, #0C4A6E 100%)',
    }}>
      {/* Left panel — branding */}
      <div style={{
        flex:           1,
        display:        'flex',
        flexDirection:  'column',
        justifyContent: 'center',
        padding:        '60px',
        color:          '#fff',
      }}>
        <div style={{
          fontFamily:    'var(--font-brand)',
          fontSize:      '52px',
          fontWeight:    700,
          letterSpacing: '-0.03em',
          lineHeight:    1,
          marginBottom:  '16px',
          background:    'linear-gradient(135deg, #fff 0%, #93C5FD 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor:  'transparent',
          backgroundClip:       'text',
        }}>
          EduERP
        </div>
        <div style={{
          fontSize:   '18px',
          fontFamily: 'var(--font-heading)',
          fontWeight: 400,
          color:      'rgba(255,255,255,0.7)',
          maxWidth:   '300px',
          lineHeight: 1.5,
          marginBottom:'48px',
        }}>
          Comprehensive student management for modern institutions
        </div>

        {['Student Management', 'Attendance Tracking', 'Grades & Analytics', 'Smart Notices'].map(f => (
          <div key={f} style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:'10px' }}>
            <div style={{ width:6, height:6, borderRadius:'50%', background:'#38BDF8', flexShrink:0 }} />
            <span style={{ fontSize:'13px', fontFamily:'var(--font-heading)', color:'rgba(255,255,255,0.65)' }}>{f}</span>
          </div>
        ))}

        {/* Credential hint on the left panel */}
        <div style={{
          marginTop:    '48px',
          background:   'rgba(255,255,255,0.07)',
          borderRadius: '12px',
          padding:      '16px 18px',
          border:       '1px solid rgba(255,255,255,0.12)',
        }}>
          <div style={{ fontSize:'11px', fontFamily:'var(--font-heading)', fontWeight:700, color:'#93C5FD', letterSpacing:'0.08em', textTransform:'uppercase', marginBottom:'10px' }}>
            Quick login reference
          </div>
          <div style={{ fontSize:'12px', fontFamily:'var(--font-mono)', color:'rgba(255,255,255,0.75)', lineHeight:1.9 }}>
            <div>Admin &nbsp;&nbsp;&nbsp; → <strong>admin</strong> / <strong>admin123</strong></div>
            <div>Professor → <strong>prof_firstname</strong> / <strong>firstname123</strong></div>
            <div>Student &nbsp;&nbsp; → <strong>firstname</strong> / <strong>firstname123</strong></div>
            <div style={{ marginTop:'6px', fontSize:'11px', color:'rgba(255,255,255,0.45)' }}>
              e.g. prof_rajesh / rajesh123 &nbsp;·&nbsp; aarav / aarav123
            </div>
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div style={{
        width:          '440px',
        background:     'var(--color-bg-surface)',
        display:        'flex',
        flexDirection:  'column',
        justifyContent: 'center',
        padding:        '48px 40px',
        borderLeft:     '1px solid rgba(255,255,255,0.1)',
      }}>
        <div style={{ marginBottom:'32px' }}>
          <h2 style={{
            fontFamily:    'var(--font-heading)',
            fontSize:      'var(--text-3xl)',
            fontWeight:    700,
            letterSpacing: '-0.02em',
            marginBottom:  '6px',
          }}>
            Welcome back
          </h2>
          <p style={{ fontSize:'var(--text-sm)', color:'var(--color-text-tertiary)' }}>
            Sign in with your username to continue
          </p>
        </div>

        {/* Role toggle — 3 tabs */}
        <div style={{
          display:             'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap:                 '6px',
          marginBottom:        '24px',
          background:          'var(--color-bg-muted)',
          borderRadius:        'var(--radius-lg)',
          padding:             '4px',
        }}>
          {(['admin', 'professor', 'student'] as Role[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => handleRoleChange(r)}
              style={{
                padding:      '8px 6px',
                borderRadius: 'var(--radius-md)',
                border:       'none',
                fontSize:     'var(--text-xs)',
                fontFamily:   'var(--font-heading)',
                fontWeight:   600,
                cursor:       'pointer',
                background:   role === r ? 'var(--color-bg-surface)' : 'transparent',
                color:        role === r ? 'var(--color-primary)'     : 'var(--color-text-tertiary)',
                boxShadow:    role === r ? 'var(--shadow-sm)'         : 'none',
                transition:   'all var(--transition-fast)',
              }}
            >
              {r === 'admin' ? 'Admin' : r === 'professor' ? 'Professor' : 'Student'}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={onSubmit} noValidate>
          <div style={{ display:'flex', flexDirection:'column', gap:'16px', marginBottom:'20px' }}>
            <Input
              label="Username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              placeholder={role === 'admin' ? 'admin' : role === 'professor' ? 'e.g. prof_rajesh' : 'e.g. aarav'}
              error={errors.username?.message}
              {...register('username')}
            />
            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              placeholder={role === 'admin' ? 'admin123' : 'firstname123'}
              error={errors.password?.message}
              {...register('password')}
            />
          </div>

          {serverError && (
            <div style={{
              fontSize:     'var(--text-sm)',
              fontFamily:   'var(--font-heading)',
              color:        'var(--color-danger-text)',
              background:   'var(--color-danger-bg)',
              padding:      '10px 14px',
              borderRadius: 'var(--radius-md)',
              marginBottom: '16px',
              borderLeft:   '3px solid var(--color-danger-border)',
            }}>
              {serverError}
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={isSubmitting}
            style={{ width:'100%' }}
          >
            Sign in
          </Button>
        </form>

        {/* Dynamic hint */}
        <div style={{
          marginTop:    '20px',
          padding:      '12px 14px',
          background:   'var(--color-bg-muted)',
          borderRadius: 'var(--radius-md)',
          fontSize:     'var(--text-xs)',
          fontFamily:   'var(--font-mono)',
          color:        'var(--color-text-tertiary)',
          lineHeight:   1.7,
        }}>
          {role === 'admin'
            ? <>username: <strong style={{ color:'var(--color-text-primary)' }}>admin</strong> &nbsp;·&nbsp; password: <strong style={{ color:'var(--color-text-primary)' }}>admin123</strong></>
            : role === 'professor'
            ? <>username: <strong style={{ color:'var(--color-text-primary)' }}>prof_firstname</strong> &nbsp;·&nbsp; password: <strong style={{ color:'var(--color-text-primary)' }}>firstname123</strong><br /><span style={{ color:'var(--color-text-tertiary)' }}>e.g. prof_rajesh / rajesh123</span></>
            : <>username: <strong style={{ color:'var(--color-text-primary)' }}>firstname</strong> &nbsp;·&nbsp; password: <strong style={{ color:'var(--color-text-primary)' }}>firstname123</strong><br /><span style={{ color:'var(--color-text-tertiary)' }}>e.g. aarav / aarav123</span></>
          }
        </div>
      </div>
    </div>
  );
}
