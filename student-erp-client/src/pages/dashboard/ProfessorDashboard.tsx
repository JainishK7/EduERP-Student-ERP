import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  Cell, ResponsiveContainer,
} from 'recharts';
import { BookOpen, Users, BarChart2, ClipboardList } from 'lucide-react';
import { MetricCard, PageHeader } from '@/components/common/MetricCard';
import { Badge }    from '@/components/common/Badge';
import { SkeletonMetricCard } from '@/components/common/Skeleton';
import { dashboardApi } from '@/api/dashboard.api';
import { useAuth }      from '@/hooks/useAuth';
import { useToast }     from '@/context/ToastContext';
import { priorityVariant, formatDate } from '@/utils/helpers';

const DEPT_COLOURS: Record<string, string> = {
  'Computer Science':       '#1E3A5F',
  'Electronics':            '#7C3AED',
  'Mechanical':             '#059669',
  'Civil':                  '#D97706',
  'Information Technology': '#0891B2',
};
const PRIORITY_BORDER: Record<string, string> = { High:'#DC2626', Medium:'#D97706', Low:'#059669' };

export function ProfessorDashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [data,    setData   ] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await dashboardApi.getProfessor();
      setData(d);
    } catch {
      toast('Failed to load dashboard.', 'danger');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const stats     = data?.stats       ?? {};
  const courses   = data?.courseStats ?? [];
  const notices   = data?.recentNotices ?? [];

  // Chart: attendance % per course
  const attChartData = courses.map((c: any) => ({
    name:  c.courseId,
    value: c.attendancePercent,
    fill:  c.attendancePercent >= 75 ? '#059669' : c.attendancePercent >= 60 ? '#D97706' : '#DC2626',
  }));

  // Chart: avg grade points per course
  const gradeChartData = courses.map((c: any) => ({
    name:  c.courseId,
    value: c.avgGradePoints,
    fill:  DEPT_COLOURS[c.department] ?? '#1E3A5F',
  }));

  return (
    <div className="page-enter">
      <PageHeader
        title={`Welcome, ${user?.name ?? 'Professor'}`}
        subtitle="Your teaching overview for this semester"
      />

      {/* Metric cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4, minmax(0,1fr))', gap:12, marginBottom:24 }}>
        {loading ? (
          Array(4).fill(0).map((_,i) => <SkeletonMetricCard key={i} />)
        ) : (
          <>
            <MetricCard icon={<BookOpen size={18}/>}  label="My Courses"      value={stats.totalCourses  ?? 0} color="var(--color-courses)"    colorLight="var(--color-courses-light)"    />
            <MetricCard icon={<Users size={18}/>}     label="Total Students"  value={stats.totalStudents ?? 0} color="var(--color-students)"   colorLight="var(--color-students-light)"   />
            <MetricCard icon={<BarChart2 size={18}/>} label="Avg Grade Pts"   value={stats.avgGrade      ?? 0} color="var(--color-grades)"     colorLight="var(--color-grades-light)"     />
            <MetricCard icon={<ClipboardList size={18}/>} label="Avg Attendance" value={`${stats.avgAttendance ?? 0}%`} color="var(--color-attendance)" colorLight="var(--color-attendance-light)" />
          </>
        )}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
        {/* Attendance chart */}
        <div className="card">
          <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600, marginBottom:14 }}>
            Attendance % by Course
          </div>
          {loading
            ? <div style={{ height:180, background:'var(--color-bg-muted)', borderRadius:'var(--radius-md)' }} />
            : (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={attChartData} margin={{ top:4, right:4, left:-20, bottom:0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-light)" />
                  <XAxis dataKey="name" tick={{ fontSize:11, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
                  <YAxis domain={[0,100]} tick={{ fontSize:11, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
                  <Tooltip contentStyle={{ background:'var(--color-bg-surface)', border:'1px solid var(--color-border-light)', borderRadius:8, fontSize:12 }}
                    formatter={(v:any) => [`${v}%`, 'Attendance']} />
                  <Bar dataKey="value" radius={[4,4,0,0]}>
                    {attChartData.map((_:any, i:number) => <Cell key={i} fill={attChartData[i].fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )
          }
        </div>

        {/* Grade chart */}
        <div className="card">
          <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600, marginBottom:14 }}>
            Avg Grade Points by Course
          </div>
          {loading
            ? <div style={{ height:180, background:'var(--color-bg-muted)', borderRadius:'var(--radius-md)' }} />
            : (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={gradeChartData} margin={{ top:4, right:4, left:-20, bottom:0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-light)" />
                  <XAxis dataKey="name" tick={{ fontSize:11, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
                  <YAxis domain={[0,10]} tick={{ fontSize:11, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
                  <Tooltip contentStyle={{ background:'var(--color-bg-surface)', border:'1px solid var(--color-border-light)', borderRadius:8, fontSize:12 }}
                    formatter={(v:any) => [`${v} pts`, 'Avg Grade']} />
                  <Bar dataKey="value" radius={[4,4,0,0]}>
                    {gradeChartData.map((_:any, i:number) => <Cell key={i} fill={gradeChartData[i].fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )
          }
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1.6fr 1fr', gap:16 }}>
        {/* Course table */}
        <div className="card" style={{ padding:0, overflow:'hidden' }}>
          <div style={{ padding:'14px 16px', borderBottom:'1px solid var(--color-border-light)', fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600 }}>
            My Courses
          </div>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'var(--text-sm)' }}>
            <thead>
              <tr style={{ background:'var(--color-bg-muted)' }}>
                {['Course','Students','Avg Grade','Attendance'].map(h => (
                  <th key={h} style={{ textAlign:'left', padding:'8px 14px', fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', fontWeight:700, color:'var(--color-text-tertiary)', borderBottom:'1px solid var(--color-border-light)', textTransform:'uppercase', letterSpacing:'0.07em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={4} style={{ textAlign:'center', padding:24, color:'var(--color-text-tertiary)' }}>Loading…</td></tr>}
              {!loading && courses.map((c: any) => (
                <tr key={c.courseId}
                  onMouseEnter={e=>(e.currentTarget.style.background='var(--color-bg-muted)')}
                  onMouseLeave={e=>(e.currentTarget.style.background='transparent')}>
                  <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--color-border-light)' }}>
                    <div style={{ fontFamily:'var(--font-heading)', fontWeight:600, color:'var(--color-text-primary)' }}>{c.courseName}</div>
                    <div style={{ fontSize:'var(--text-xs)', fontFamily:'var(--font-mono)', color:'var(--color-text-tertiary)' }}>{c.courseId}</div>
                  </td>
                  <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--color-border-light)', fontFamily:'var(--font-heading)', color:'var(--color-text-secondary)' }}>
                    {c.enrolledCount}
                  </td>
                  <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--color-border-light)' }}>
                    <Badge style={{ background: c.avgGradePoints>=8?'#05966922':c.avgGradePoints>=6?'#2563A822':'#D9770622', color: c.avgGradePoints>=8?'#059669':c.avgGradePoints>=6?'#2563A8':'#D97706' }}>
                      {c.avgGradeLabel} ({c.avgGradePoints})
                    </Badge>
                  </td>
                  <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--color-border-light)' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <div style={{ width:50, height:4, borderRadius:'var(--radius-full)', background:'var(--color-bg-muted)', overflow:'hidden' }}>
                        <div style={{ height:'100%', width:`${c.attendancePercent}%`, background: c.attendancePercent>=75?'#059669':c.attendancePercent>=60?'#D97706':'#DC2626', borderRadius:'var(--radius-full)' }} />
                      </div>
                      <span style={{ fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', fontWeight:600, color: c.attendancePercent>=75?'#059669':c.attendancePercent>=60?'#D97706':'#DC2626' }}>
                        {c.attendancePercent}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && courses.length === 0 && (
                <tr><td colSpan={4} style={{ textAlign:'center', padding:24, color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)' }}>No courses assigned.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Recent notices */}
        <div className="card">
          <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600, marginBottom:14 }}>Recent Notices</div>
          {loading && <p style={{ color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)', fontSize:'var(--text-sm)' }}>Loading…</p>}
          {!loading && notices.map((n: any, i: number) => (
            <div key={n._id} style={{
              padding:'10px 0',
              borderBottom: i < notices.length - 1 ? '1px solid var(--color-border-light)' : 'none',
              borderLeft:`3px solid ${PRIORITY_BORDER[n.priority] ?? '#888'}`,
              paddingLeft:10,
            }}>
              <div style={{ fontSize:'var(--text-sm)', fontFamily:'var(--font-heading)', fontWeight:600, color:'var(--color-text-primary)', marginBottom:4 }}>{n.title}</div>
              <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                <Badge variant={priorityVariant(n.priority)}>{n.priority}</Badge>
                <span style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-body)' }}>{formatDate(n.createdAt)}</span>
              </div>
            </div>
          ))}
          {!loading && notices.length === 0 && <p style={{ color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)', fontSize:'var(--text-sm)' }}>No notices.</p>}
          <div style={{ marginTop:12 }}>
            <Link to="/notices" style={{ fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', fontWeight:600, color:'var(--color-primary)', textDecoration:'none' }}>
              View all notices →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
