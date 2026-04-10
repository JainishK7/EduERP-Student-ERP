import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell,
  LineChart, Line, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { TrendingUp, TrendingDown, BookOpen, ClipboardList, BarChart2 } from 'lucide-react';
import { MetricCard, PageHeader } from '@/components/common/MetricCard';
import { Badge }    from '@/components/common/Badge';
import { SkeletonMetricCard } from '@/components/common/Skeleton';
import { dashboardApi } from '@/api/dashboard.api';
import { priorityVariant, formatDate } from '@/utils/helpers';

const GRADE_FILL: Record<string,string> = {
  'A+':'#059669','A':'#059669','B+':'#2563A8','B':'#2563A8',
  'C+':'#D97706','C':'#D97706','D':'#DC2626','F':'#DC2626',
};

export function StudentDashboard() {
  const [data,    setData   ] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError  ] = useState('');
  const [semTab,  setSemTab ] = useState('');

  useEffect(() => {
    dashboardApi.getStudent()
      .then(d => {
        setData(d);
        if (d?.sems?.current) setSemTab(d.sems.cur);
        else if (d?.gradesBySemester?.[0]?.semester) setSemTab(d.gradesBySemester[0].semester);
      })
      .catch(() => setError('Failed to load dashboard. Is the backend running?'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div>
      <div style={{ height:28, width:200, background:'var(--color-bg-muted)', borderRadius:6, marginBottom:8 }}/>
      <div style={{ height:14, width:280, background:'var(--color-bg-muted)', borderRadius:6, marginBottom:20 }}/>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,minmax(0,1fr))', gap:12, marginBottom:20 }}>
        {[0,1,2].map(i => <SkeletonMetricCard key={i}/>)}
      </div>
    </div>
  );

  if (error) return (
    <div className="card" style={{ padding:40, textAlign:'center' }}>
      <p style={{ color:'var(--color-danger-text)', fontFamily:'var(--font-heading)', fontSize:'var(--text-sm)' }}>{error}</p>
      <p style={{ color:'var(--color-text-tertiary)', fontSize:'var(--text-xs)', marginTop:8, fontFamily:'var(--font-body)' }}>
        Make sure the server is running and you have re-seeded the database.
      </p>
    </div>
  );

  if (!data?.student) return (
    <div className="card" style={{ padding:40, textAlign:'center' }}>
      <p style={{ color:'var(--color-danger-text)', fontFamily:'var(--font-heading)', fontSize:'var(--text-sm)', marginBottom:8 }}>
        Student profile not found.
      </p>
      <p style={{ color:'var(--color-text-tertiary)', fontSize:'var(--text-xs)', fontFamily:'var(--font-body)' }}>
        Please run <code style={{ fontFamily:'var(--font-mono)', background:'var(--color-bg-muted)', padding:'1px 6px', borderRadius:4 }}>npm run seed</code> in the server folder, 
        then clear localStorage (F12 → Application → Local Storage → delete erp_token & erp_user) and log in again.
      </p>
    </div>
  );

  const { student, stats, gradesBySemester = [], attendanceSummary = [], recentNotices = [] } = data;

  // GPA trend across all semesters
  const gpaTrend = [...gradesBySemester].reverse().map((s: any) => ({
    sem:   s.semester.replace('Semester ', 'Sem '),
    gpa:   s.gpa,
  }));

  // Current semester grades
  const currentSem    = gradesBySemester.find((s: any) => s.semester === semTab) ?? gradesBySemester[0];
  const gradeChartData = (currentSem?.grades ?? []).map((g: any) => ({
    name:   g.course?.courseId ?? '',
    grade:  g.grade,
    points: g.gradePoints,
    fill:   GRADE_FILL[g.grade] ?? '#888',
  }));

  // Attendance chart
  const threshold = stats?.attendanceThreshold ?? 75;
  const attChartData = attendanceSummary.map((a: any) => ({
    name:       a.courseId,
    percentage: a.percentage,
    fill: a.percentage >= threshold ? '#059669' : a.percentage >= 60 ? '#D97706' : '#DC2626',
  }));

  return (
    <div className="page-enter">
      <PageHeader
        title={`Hello, ${student.name.split(' ')[0]}`}
        subtitle={`${student.department} · Year ${student.year} · ${student.studentId}`}
      />

      {/* Metrics */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,minmax(0,1fr))', gap:12, marginBottom:20 }}>
        <MetricCard
          label="Current GPA" value={stats?.currentGpa ?? 0}
          delta={stats?.currentGpa >= stats?.pastGpa
            ? `↑ from ${stats?.pastGpa} last sem`
            : `↓ from ${stats?.pastGpa} last sem`}
          deltaVariant={stats?.currentGpa >= stats?.pastGpa ? 'success' : 'danger'}
          icon={<BarChart2 size={15}/>}
          accentColor="var(--color-grades)" accentLight="var(--color-grades-light)"
        />
        <MetricCard
          label="Avg Attendance" value={`${stats?.avgAttendance ?? 0}%`}
          delta={stats?.avgAttendance >= threshold
            ? 'Regular — above threshold'
            : `Below ${threshold}% threshold`}
          deltaVariant={stats?.avgAttendance >= threshold ? 'success' : 'danger'}
          icon={<ClipboardList size={15}/>}
          accentColor={stats?.avgAttendance >= threshold ? 'var(--color-attendance)' : 'var(--color-notices)'}
          accentLight={stats?.avgAttendance >= threshold ? 'var(--color-attendance-light)' : 'var(--color-notices-light)'}
        />
        <MetricCard
          label="Enrolled Courses" value={stats?.enrolledCourses ?? 0}
          delta="Current semester" deltaVariant="info"
          icon={<BookOpen size={15}/>}
          accentColor="var(--color-courses)" accentLight="var(--color-courses-light)"
        />
      </div>

      {/* Charts row 1 */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>

        {/* GPA trend */}
        <div className="card">
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
            <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600 }}>GPA Trend</div>
            {stats && (
              <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                {stats.gpaTrend === 'up'
                  ? <><TrendingUp size={14} color="#059669"/><span style={{ fontSize:'var(--text-xs)', color:'#059669', fontFamily:'var(--font-heading)', fontWeight:600 }}>Improving</span></>
                  : <><TrendingDown size={14} color="#DC2626"/><span style={{ fontSize:'var(--text-xs)', color:'#DC2626', fontFamily:'var(--font-heading)', fontWeight:600 }}>Declined</span></>
                }
              </div>
            )}
          </div>
          {gpaTrend.length === 0
            ? <p style={{ fontSize:'var(--text-sm)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)' }}>No grade data yet.</p>
            : <ResponsiveContainer width="100%" height={160}>
                <LineChart data={gpaTrend} margin={{ top:4, right:8, left:-20, bottom:0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-light)" />
                  <XAxis dataKey="sem" tick={{ fontSize:10, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
                  <YAxis domain={[0,10]} tick={{ fontSize:10, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
                  <Tooltip contentStyle={{ background:'var(--color-bg-surface)', border:'1px solid var(--color-border-light)', borderRadius:8, fontSize:12, fontFamily:'var(--font-heading)' }}
                    formatter={(v:any) => [v, 'GPA']} />
                  <Line type="monotone" dataKey="gpa" stroke="#2563A8" strokeWidth={2.5} dot={{ r:4, fill:'#2563A8' }} />
                </LineChart>
              </ResponsiveContainer>
          }
        </div>

        {/* Grades with semester tabs */}
        <div className="card">
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
            <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600 }}>Grades</div>
            <div style={{ display:'flex', gap:4, flexWrap:'wrap' }}>
              {gradesBySemester.map((s: any) => (
                <button key={s.semester} onClick={() => setSemTab(s.semester)} style={{
                  padding:'3px 10px', borderRadius:'var(--radius-full)', fontSize:'var(--text-xs)',
                  fontFamily:'var(--font-heading)', fontWeight:600, cursor:'pointer', border:'none',
                  background: semTab === s.semester ? 'var(--color-grades)' : 'var(--color-bg-muted)',
                  color:      semTab === s.semester ? '#fff' : 'var(--color-text-secondary)',
                  transition: 'all var(--transition-fast)',
                }}>
                  {s.semester.replace('Semester ', 'Sem ')}
                </button>
              ))}
            </div>
          </div>
          <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)', marginBottom:8 }}>
            GPA: <strong style={{ color:'var(--color-text-primary)' }}>{currentSem?.gpa ?? '—'}</strong> / 10
          </div>
          {gradeChartData.length === 0
            ? <p style={{ fontSize:'var(--text-sm)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)' }}>No grade data yet.</p>
            : <ResponsiveContainer width="100%" height={130}>
                <BarChart data={gradeChartData} margin={{ top:4, right:4, left:-20, bottom:0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-light)" />
                  <XAxis dataKey="name" tick={{ fontSize:10, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
                  <YAxis domain={[0,10]} tick={{ fontSize:10, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
                  <Tooltip contentStyle={{ background:'var(--color-bg-surface)', border:'1px solid var(--color-border-light)', borderRadius:8, fontSize:12, fontFamily:'var(--font-heading)' }}
                    formatter={(v:any,_:any,p:any) => [`${p.payload.grade} (${v} pts)`, 'Grade']} />
                  <Bar dataKey="points" radius={[4,4,0,0]}>
                    {gradeChartData.map((_:any,i:number) => <Cell key={i} fill={gradeChartData[i].fill}/>)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
          }
        </div>
      </div>

      {/* Charts row 2 */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>

        {/* Attendance */}
        <div className="card">
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:8 }}>
            <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600 }}>Attendance by Course</div>
            {stats?.belowThreshold > 0
              ? <Badge variant="danger">{stats.belowThreshold} below threshold</Badge>
              : <Badge variant="success">All regular</Badge>
            }
          </div>
          <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)', marginBottom:8 }}>
            Min required: <strong style={{ color:'var(--color-text-primary)' }}>{threshold}%</strong>
          </div>
          {attChartData.length === 0
            ? <p style={{ fontSize:'var(--text-sm)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)' }}>No attendance data yet.</p>
            : <ResponsiveContainer width="100%" height={160}>
                <BarChart data={attChartData} margin={{ top:4, right:4, left:-20, bottom:0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-light)" />
                  <XAxis dataKey="name" tick={{ fontSize:10, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
                  <YAxis domain={[0,100]} tick={{ fontSize:10, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
                  <Tooltip contentStyle={{ background:'var(--color-bg-surface)', border:'1px solid var(--color-border-light)', borderRadius:8, fontSize:12, fontFamily:'var(--font-heading)' }}
                    formatter={(v:any) => [`${v}%`, 'Attendance']} />
                  <ReferenceLine y={threshold} stroke="#DC2626" strokeDasharray="4 4" strokeWidth={1.5}
                    label={{ value:`Min ${threshold}%`, fontSize:10, fill:'#DC2626', fontFamily:'var(--font-heading)', position:'right' }} />
                  <Bar dataKey="percentage" radius={[4,4,0,0]}>
                    {attChartData.map((_:any,i:number) => <Cell key={i} fill={attChartData[i].fill}/>)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
          }
        </div>

        {/* Notices */}
        <div className="card">
          <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600, marginBottom:14 }}>Latest Notices</div>
          {recentNotices.length === 0
            ? <p style={{ fontSize:'var(--text-sm)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)' }}>No notices yet.</p>
            : recentNotices.map((n: any, i: number) => (
              <div key={n._id} style={{
                borderLeft:'3px solid var(--color-primary-mid)', paddingLeft:12,
                marginBottom:12, paddingBottom: i < recentNotices.length-1 ? 12 : 0,
                borderBottom: i < recentNotices.length-1 ? '1px solid var(--color-border-light)' : 'none',
              }}>
                <div style={{ fontSize:'var(--text-sm)', fontFamily:'var(--font-heading)', fontWeight:600, marginBottom:4, color:'var(--color-text-primary)' }}>{n.title}</div>
                <div style={{ display:'flex', gap:6, alignItems:'center' }}>
                  <Badge variant={priorityVariant(n.priority)} dot>{n.priority}</Badge>
                  <span style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-body)' }}>{formatDate(n.createdAt)}</span>
                </div>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  );
}
