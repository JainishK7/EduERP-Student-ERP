import React, { useEffect, useState, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell, ResponsiveContainer, ReferenceLine } from 'recharts';
import { PageHeader } from '@/components/common/MetricCard';
import { Badge }    from '@/components/common/Badge';
import { Button }   from '@/components/common/Button';
import { AttendanceForm } from '@/components/forms/AttendanceForm';
import { attendanceApi }  from '@/api/attendance.api';
import { studentsApi }    from '@/api/students.api';
import { coursesApi }     from '@/api/courses.api';
import { dashboardApi }   from '@/api/dashboard.api';
import { useAuth }  from '@/hooks/useAuth';
import { useToast } from '@/context/ToastContext';
import { classifyAttendance } from '@/utils/helpers';
import type { Student, Course, MarkAttendanceDto } from '@/types';

type Tab = 'view' | 'mark';

export function AttendanceView() {
  const { role, user } = useAuth();
  const toast = useToast();
  const [tab,        setTab      ] = useState<Tab>('view');
  const [dashData,   setDashData ] = useState<any>(null);
  const [summary,    setSummary  ] = useState<any[]>([]);
  const [students,   setStudents ] = useState<Student[]>([]);
  const [courses,    setCourses  ] = useState<Course[]>([]);
  const [loading,    setLoading  ] = useState(true);
  const [saving,     setSaving   ] = useState(false);
  const [expanded,   setExpanded ] = useState<string | null>(null);
  const [search,     setSearch   ] = useState('');

  const loadView = useCallback(async () => {
    setLoading(true);
    try {
      if (role === 'admin') {
        const res = await attendanceApi.getSummary();
        setSummary(res);
      } else if (user) {
        const d = await dashboardApi.getStudent();
        setDashData(d);
        setSummary(d.attendanceSummary ?? []);
      }
    } catch { toast('Failed to load attendance.', 'danger'); }
    finally { setLoading(false); }
  }, [role, user]);

  const loadMark = useCallback(async () => {
    try {
      const [s, c] = await Promise.all([studentsApi.getAll(), coursesApi.getAll()]);
      setStudents(s.data); setCourses(c.data);
    } catch { toast('Failed to load form data.', 'danger'); }
  }, []);

  useEffect(() => { loadView(); }, [loadView]);
  useEffect(() => { if (role === 'admin' && tab === 'mark') loadMark(); }, [role, tab, loadMark]);

  const handleMark = async (dto: MarkAttendanceDto) => {
    setSaving(true);
    try { await attendanceApi.mark(dto); toast('Attendance saved.', 'success'); setTab('view'); loadView(); }
    catch { toast('Failed to save attendance.', 'danger'); }
    finally { setSaving(false); }
  };

  const threshold = dashData?.stats?.attendanceThreshold ?? 75;

  // ── Student view ───────────────────────────────────────────────────────────
  if (role === 'student') {
    const chartData = summary.map((a: any) => ({
      name:       a.courseId,
      percentage: a.percentage,
      fill: a.percentage >= threshold ? '#059669' : a.percentage >= 60 ? '#D97706' : '#DC2626',
    }));

    return (
      <div className="page-enter">
        <PageHeader title="My Attendance" subtitle={`Minimum required: ${threshold}%`} />

        {/* Chart */}
        <div className="card" style={{ marginBottom:16 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:8 }}>
            <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600 }}>Attendance Overview</div>
            <Badge variant={summary.some(a=>a.percentage < threshold) ? 'danger' : 'success'}>
              {summary.some(a=>a.percentage < threshold) ? 'Action required' : 'All above threshold'}
            </Badge>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartData} margin={{ top:8, right:8, left:-20, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-light)" />
              <XAxis dataKey="name" tick={{ fontSize:11, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
              <YAxis domain={[0,100]} tick={{ fontSize:11, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
              <Tooltip contentStyle={{ background:'var(--color-bg-surface)', border:'1px solid var(--color-border-light)', borderRadius:8, fontSize:12, fontFamily:'var(--font-heading)' }}
                formatter={(v:any) => [`${v}%`, 'Attendance']} />
              <ReferenceLine y={threshold} stroke="#DC2626" strokeDasharray="4 4" strokeWidth={1.5}
                label={{ value:`Min ${threshold}%`, fontSize:10, fill:'#DC2626', fontFamily:'var(--font-heading)', position:'right' }} />
              <Bar dataKey="percentage" radius={[4,4,0,0]}>
                {chartData.map((_:any,i:number) => <Cell key={i} fill={chartData[i].fill}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Per-course detailed records */}
        {summary.map((a: any) => (
          <div key={a.courseId} className="card" style={{ marginBottom:12 }}>
            {/* Course header */}
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div>
                <div style={{ fontSize:'var(--text-sm)', fontFamily:'var(--font-heading)', fontWeight:600, color:'var(--color-text-primary)' }}>{a.courseName}</div>
                <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-mono)', marginTop:2 }}>{a.courseId}</div>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                <div style={{ textAlign:'right' }}>
                  <Badge variant={classifyAttendance(a.percentage)}>{a.percentage}%</Badge>
                  <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)', marginTop:3 }}>
                    {a.present}P · {a.absent}A · {a.late}L · {a.total} total
                  </div>
                </div>
                <Button size="sm" variant="ghost" onClick={() => setExpanded(expanded === a.courseId ? null : a.courseId)}>
                  {expanded === a.courseId ? 'Hide' : 'Details'}
                </Button>
              </div>
            </div>

            {/* Progress bar */}
            <div style={{ height:6, borderRadius:'var(--radius-full)', background:'var(--color-bg-muted)', overflow:'hidden', marginTop:10 }}>
              <div style={{
                height:'100%', borderRadius:'var(--radius-full)', transition:'width 0.4s ease',
                width:`${a.percentage}%`,
                background: a.percentage >= threshold ? '#059669' : a.percentage >= 60 ? '#D97706' : '#DC2626',
              }} />
            </div>

            {/* Expanded daily records */}
            {expanded === a.courseId && a.records && (
              <div style={{ marginTop:14, borderTop:'1px solid var(--color-border-light)', paddingTop:12 }}>
                <div style={{ fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', fontWeight:600, color:'var(--color-text-tertiary)', textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:10 }}>
                  Daily Records
                </div>
                <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                  {a.records.map((r: any, i: number) => (
                    <div key={i} title={`${r.date} — ${r.status}`} style={{
                      padding:'3px 8px',
                      borderRadius:'var(--radius-full)',
                      fontSize:'var(--text-xs)',
                      fontFamily:'var(--font-mono)',
                      fontWeight:600,
                      background: r.status==='Present' ? '#ECFDF5' : r.status==='Late' ? '#FFFBEB' : '#FEF2F2',
                      color:      r.status==='Present' ? '#065F46' : r.status==='Late' ? '#92400E' : '#991B1B',
                      border:     `1px solid ${r.status==='Present' ? '#059669' : r.status==='Late' ? '#D97706' : '#DC2626'}22`,
                    }}>
                      {r.date.slice(5)} {r.status[0]}
                    </div>
                  ))}
                </div>
                <div style={{ marginTop:10, fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)' }}>
                  P = Present &nbsp;·&nbsp; A = Absent &nbsp;·&nbsp; L = Late (counted as 0.5)
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  // ── Admin view ─────────────────────────────────────────────────────────────
  return (
    <div className="page-enter">
      <PageHeader title="Attendance Tracking" subtitle="Mark and view student attendance" />

      {/* Tabs */}
      <div style={{ display:'flex', borderBottom:'1px solid var(--color-border-light)', marginBottom:20 }}>
        {(['view','mark'] as Tab[]).map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding:'8px 18px', fontSize:'var(--text-sm)', fontFamily:'var(--font-heading)', fontWeight:600,
            cursor:'pointer', background:'transparent', border:'none',
            borderBottom:`2px solid ${tab===t ? 'var(--color-primary)' : 'transparent'}`,
            color: tab===t ? 'var(--color-primary)' : 'var(--color-text-secondary)',
            marginBottom:'-1px', transition:'all var(--transition-fast)',
          }}>
            {t === 'view' ? 'View Records' : 'Mark Attendance'}
          </button>
        ))}
      </div>

      {tab === 'view' && (
        <>
          {/* Search bar */}
          <div style={{ marginBottom:12, position:'relative', maxWidth:400 }}>
            <span style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'var(--color-text-tertiary)', pointerEvents:'none', display:'flex' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            </span>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by student name or course…"
              style={{
                width:'100%', boxSizing:'border-box',
                padding:'7px 12px 7px 32px',
                border:'1px solid var(--color-border-light)',
                borderRadius:'var(--radius-lg)',
                background:'var(--color-bg-surface)',
                fontSize:'var(--text-sm)', fontFamily:'var(--font-body)',
                color:'var(--color-text-primary)', outline:'none',
              }}
            />
          </div>
        <div className="card" style={{ padding:0, overflow:'hidden' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'var(--text-sm)' }}>
            <thead>
              <tr style={{ background:'var(--color-bg-muted)' }}>
                {['Student','Course','Present','Absent','Late','Total','Attendance'].map(h => (
                  <th key={h} style={{ textAlign:'left', padding:'10px 14px', fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', fontWeight:700, color:'var(--color-text-tertiary)', borderBottom:'1px solid var(--color-border-light)', textTransform:'uppercase', letterSpacing:'0.07em', whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={7} style={{ textAlign:'center', padding:32, color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)' }}>Loading…</td></tr>}
              {!loading && summary
                .filter((row: any) => !search.trim() ||
                  row.studentName?.toLowerCase().includes(search.toLowerCase()) ||
                  row.courseName?.toLowerCase().includes(search.toLowerCase()) ||
                  row.courseId?.toLowerCase().includes(search.toLowerCase())
                )
                .map((row: any) => (
                <tr key={`${row.studentId}-${row.courseId}`}
                  onMouseEnter={e=>(e.currentTarget.style.background='var(--color-bg-muted)')}
                  onMouseLeave={e=>(e.currentTarget.style.background='transparent')}>
                  <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--color-border-light)', fontFamily:'var(--font-heading)', fontWeight:500 }}>{row.studentName}</td>
                  <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--color-border-light)' }}>
                    <div style={{ fontFamily:'var(--font-heading)', fontWeight:500 }}>{row.courseName}</div>
                    <div style={{ fontSize:'var(--text-xs)', fontFamily:'var(--font-mono)', color:'var(--color-text-tertiary)' }}>{row.courseId}</div>
                  </td>
                  {[row.present, row.absent, row.late, row.total].map((v,i) => (
                    <td key={i} style={{ padding:'10px 14px', borderBottom:'1px solid var(--color-border-light)', fontFamily:'var(--font-heading)', color:'var(--color-text-secondary)' }}>{v}</td>
                  ))}
                  <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--color-border-light)' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <div style={{ width:60, height:5, borderRadius:'var(--radius-full)', background:'var(--color-bg-muted)', overflow:'hidden' }}>
                        <div style={{ height:'100%', width:`${row.percentage}%`, background: row.percentage>=75?'#059669':row.percentage>=60?'#D97706':'#DC2626', borderRadius:'var(--radius-full)' }} />
                      </div>
                      <Badge variant={classifyAttendance(row.percentage)} dot>{row.percentage}%</Badge>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}

      {tab === 'mark' && role === 'admin' && (
        <div className="card">
          {students.length > 0 && courses.length > 0
            ? <AttendanceForm students={students} courses={courses} onSubmit={handleMark} loading={saving} />
            : <p style={{ color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)', fontSize:'var(--text-sm)' }}>Loading form data…</p>
          }
        </div>
      )}
    </div>
  );
}
