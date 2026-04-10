import React from 'react';
import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import { requireAuth, getTokenFromContext, getUserFromContext } from '@/lib/auth';
import { fetchFromExpress } from '@/lib/api';
import type { Fee, FeeStatus } from '@/types';

/**
 * pages/fees/index.tsx
 * Strategy: SSR — fee data is user-specific and sensitive; fetch on every request.
 * Admin sees all fees; student sees only their own via /fees/my.
 */
export const getServerSideProps: GetServerSideProps = async (context) => {
  const authRedirect = requireAuth(context);
  if (authRedirect) return authRedirect;
  const token = getTokenFromContext(context)!;
  const user  = getUserFromContext(context);
  const role  = user?.role ?? 'student';

  try {
    if (role === 'student') {
      const data = await fetchFromExpress<{ success: boolean; data: { fees: Fee[]; stats: any } }>(
        '/fees/my', { token },
      );
      return { props: { fees: data.data?.fees ?? [], stats: data.data?.stats ?? {}, role } };
    } else {
      const semester = (context.query.semester as string) ?? '';
      const status   = (context.query.status   as string) ?? '';
      const params   = new URLSearchParams({ limit: '100' });
      if (semester) params.set('semester', semester);
      if (status)   params.set('status', status);
      const [feesRes, statsRes] = await Promise.all([
        fetchFromExpress<{ success: boolean; data: Fee[]; total: number }>(`/fees?${params}`, { token }),
        fetchFromExpress<{ success: boolean; data: any }>('/fees/stats', { token }),
      ]);
      return { props: { fees: feesRes.data ?? [], stats: statsRes.data ?? {}, role, semester, status } };
    }
  } catch {
    return { props: { fees: [], stats: {}, role } };
  }
};

const STATUS_STYLE: Record<FeeStatus, { bg: string; color: string }> = {
  Paid:    { bg:'#ECFDF5', color:'#065F46' },
  Pending: { bg:'#EFF6FF', color:'#1E3A5F' },
  Overdue: { bg:'#FEF2F2', color:'#991B1B' },
  Partial: { bg:'#FFFBEB', color:'#92400E' },
};

const SEMESTERS = ['Semester I','Semester II','Semester III','Semester IV','Semester V','Semester VI','Semester VII','Semester VIII'];
const STATUS_OPTS: FeeStatus[] = ['Paid','Pending','Overdue','Partial'];

function fmt(n: number) {
  return '₹' + n.toLocaleString('en-IN');
}
function fmtDate(s?: string) {
  if (!s) return '—';
  return new Date(s).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
}

type Props = InferGetServerSidePropsType<typeof getServerSideProps>;

export default function FeesPage({ fees, stats, role, semester = '', status = '' }: Props) {
  const feeList = fees as Fee[];
  const totalAmount     = stats?.totalAmount     ?? 0;
  const collectedAmount = stats?.collectedAmount ?? 0;
  const pendingAmount   = stats?.pendingAmount   ?? 0;

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:20 }}>
        <div>
          <h2>Fee Management</h2>
          <p style={{ fontSize:13, color:'var(--color-text-secondary)', marginTop:3 }}>
            {role === 'student' ? 'Your fee status and payment records' : `${feeList.length} fee records`}
          </p>
        </div>
        {role !== 'student' && (
          <form method="GET" style={{ display:'flex', gap:8 }}>
            <select name="semester" defaultValue={semester}
              style={{ padding:'6px 10px', border:'1px solid var(--color-border-medium)', borderRadius:'var(--radius-md)', fontSize:12, background:'var(--color-bg-surface)' }}
              onChange={e => (e.currentTarget.form as HTMLFormElement).submit()}>
              <option value="">All Semesters</option>
              {SEMESTERS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select name="status" defaultValue={status}
              style={{ padding:'6px 10px', border:'1px solid var(--color-border-medium)', borderRadius:'var(--radius-md)', fontSize:12, background:'var(--color-bg-surface)' }}
              onChange={e => (e.currentTarget.form as HTMLFormElement).submit()}>
              <option value="">All Statuses</option>
              {STATUS_OPTS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </form>
        )}
      </div>

      {/* Summary cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, marginBottom:20 }}>
        {[
          { label:'Total Fees',   value: fmt(totalAmount),     color:'#1E3A5F' },
          { label:'Collected',    value: fmt(collectedAmount), color:'#059669' },
          { label:'Outstanding',  value: fmt(pendingAmount),   color:'#D97706' },
        ].map(c => (
          <div key={c.label} className="card" style={{ padding:'14px 16px' }}>
            <div style={{ fontSize:11, fontWeight:600, color:'var(--color-text-secondary)', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:6 }}>{c.label}</div>
            <div style={{ fontSize:22, fontWeight:700, color:c.color }}>{c.value}</div>
          </div>
        ))}
      </div>

      {feeList.length === 0 && (
        <div style={{ textAlign:'center', padding:'48px 0', color:'var(--color-text-secondary)', fontSize:14 }}>
          No fee records found.
        </div>
      )}

      {feeList.length > 0 && (
        <div className="card" style={{ padding:0, overflow:'hidden' }}>
          <table>
            <thead>
              <tr>
                {role !== 'student' && <th>Student</th>}
                <th>Semester</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Paid</th>
                <th>Due Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {feeList.map(f => {
                const ss = STATUS_STYLE[f.status];
                return (
                  <tr key={f._id}>
                    {role !== 'student' && (
                      <td>
                        <div style={{ fontWeight:500, fontSize:13 }}>{(f.student as any)?.name ?? '—'}</div>
                        <div style={{ fontSize:11, color:'var(--color-text-tertiary)' }}>{(f.student as any)?.studentId}</div>
                      </td>
                    )}
                    <td style={{ fontSize:12 }}>{f.semester.replace('Semester ','Sem ')}</td>
                    <td><span style={{ fontSize:12, fontWeight:600 }}>{f.feeType}</span></td>
                    <td style={{ fontWeight:600, fontSize:13 }}>{fmt(f.amount)}</td>
                    <td style={{ color: f.paidAmount>0 ? '#059669' : 'var(--color-text-tertiary)', fontSize:13 }}>{fmt(f.paidAmount)}</td>
                    <td style={{ fontSize:12, color: f.status==='Overdue' ? '#DC2626' : 'var(--color-text-secondary)' }}>{fmtDate(f.dueDate)}</td>
                    <td>
                      <span style={{ padding:'2px 8px', borderRadius:10, fontSize:11, fontWeight:600, background:ss.bg, color:ss.color }}>
                        {f.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
