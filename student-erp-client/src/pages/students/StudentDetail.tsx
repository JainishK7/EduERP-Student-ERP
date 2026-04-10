import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell,
  ResponsiveContainer,
} from 'recharts';
import { PageHeader }  from '@/components/common/MetricCard';
import { Badge }       from '@/components/common/Badge';
import { Button }      from '@/components/common/Button';
import { SkeletonMetricCard, SkeletonTableRow } from '@/components/common/Skeleton';
import { studentsApi } from '@/api/students.api';
import { gradesApi }   from '@/api/grades.api';
import { attendanceApi } from '@/api/attendance.api';
import { enrollmentApi } from '@/api/enrollment.api';
import { useToast }    from '@/context/ToastContext';
import { initials, statusVariant, classifyAttendance, gradeBarPercent, formatDate } from '@/utils/helpers';
import type { Student, Grade, AttendanceSummary } from '@/types';

const GRADE_FILL: Record<string,string> = {
  'A+':'#059669','A':'#059669','B+':'#2563A8','B':'#2563A8',
  'C+':'#D97706','C':'#D97706','D':'#DC2626','F':'#DC2626',
};
const DEPT_COLOURS = ['#1E3A5F','#7C3AED','#0891B2','#059669','#D97706','#DC2626'];

export function StudentDetail() {
  const { id }     = useParams<{ id: string }>();
  const navigate   = useNavigate();
  const toast      = useToast();
  const [student,     setStudent    ] = useState<Student | null>(null);
  const [grades,      setGrades     ] = useState<Grade[]>([]);
  const [gradesV,     setGradesV    ] = useState<Grade[]>([]);
  const [attendance,  setAttendance ] = useState<AttendanceSummary[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading,     setLoading    ] = useState(true);
  const [activeTab,   setActiveTab  ] = useState<'overview'|'grades'|'attendance'|'courses'>('overview');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      studentsApi.getById(id),
      gradesApi.getByStudent(id),
      attendanceApi.getByStudent(id),
      enrollmentApi.getByStudent(id),
    ]).then(([s, g, a, e]) => {
      setStudent(s);
      setGrades((g as any[]).filter((gr: any) => gr.semester === 'Semester VI'));
      setGradesV((g as any[]).filter((gr: any) => gr.semester === 'Semester V'));
      setAttendance(a);
      setEnrollments(e);
    }).catch(() => toast('Failed to load student profile.', 'danger'))
    .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,minmax(0,1fr))', gap:12, marginBottom:20 }}>
        {[0,1,2,3].map(i => <SkeletonMetricCard key={i}/>)}
      </div>
      <div className="card">{[0,1,2,3,4].map(i => <SkeletonTableRow key={i}/>)}</div>
    </div>
  );

  if (!student) return (
    <div className="card" style={{ textAlign:'center', padding:40 }}>
      <p style={{ color:'var(--color-danger-text)', fontFamily:'var(--font-heading)' }}>Student not found.</p>
    </div>
  );

  const currentGpa = grades.length
    ? parseFloat((grades.reduce((s:number, g:any) => s + g.gradePoints, 0) / grades.length).toFixed(2))
    : 0;
  const pastGpa = gradesV.length
    ? parseFloat((gradesV.reduce((s:number, g:any) => s + g.gradePoints, 0) / gradesV.length).toFixed(2))
    : 0;
  const avgAtt = attendance.length
    ? Math.round(attendance.reduce((s, a) => s + a.percentage, 0) / attendance.length)
    : 0;

  const gradeChartData = grades.map((g: any) => ({
    name:   g.course?.courseId ?? '',
    points: g.gradePoints,
    grade:  g.grade,
    fill:   GRADE_FILL[g.grade] ?? '#888',
  }));

  const radarData = grades.map((g: any) => ({
    subject: g.course?.courseId ?? '',
    A:       g.gradePoints,
    fullMark:10,
  }));

  const tabs = ['overview','grades','attendance','courses'] as const;

  return (
    <div className="page-enter">
      <PageHeader
        title="Student Profile"
        subtitle={`${student.department} · Year ${student.year} · ${student.studentId}`}
        action={<Button variant="outline" onClick={() => navigate('/students')}>← Back</Button>}
      />

      {/* Profile banner */}
      <div style={{
        background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-accent) 100%)',
        borderRadius: 'var(--radius-xl)',
        padding: '24px',
        marginBottom: 16,
        display: 'flex',
        alignItems: 'center',
        gap: 20,
        color: '#fff',
      }}>
        <div style={{
          width:64, height:64, borderRadius:'50%',
          background:'rgba(255,255,255,0.2)',
          border:'3px solid rgba(255,255,255,0.4)',
          display:'flex', alignItems:'center', justifyContent:'center',
          fontSize:22, fontFamily:'var(--font-heading)', fontWeight:700, flexShrink:0,
        }}>
          {initials(student.name)}
        </div>
        <div style={{ flex:1 }}>
          <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
            <h2 style={{ fontSize:'var(--text-2xl)', fontFamily:'var(--font-heading)', fontWeight:700, color:'#fff', letterSpacing:'-0.02em' }}>{student.name}</h2>
            <Badge variant={statusVariant(student.status)} style={{ background:'rgba(255,255,255,0.2)', color:'#fff' }}>{student.status}</Badge>
          </div>
          <div style={{ fontSize:'var(--text-sm)', opacity:0.8, fontFamily:'var(--font-body)' }}>
            {student.studentId} · {student.email}
          </div>
        </div>
        {/* Quick stats in banner */}
        {[
          { label:'CGPA',        value:student.cgpa  },
          { label:'Current GPA', value:currentGpa    },
          { label:'Past GPA',    value:pastGpa       },
          { label:'Avg Att.',    value:`${avgAtt}%`  },
        ].map(stat => (
          <div key={stat.label} style={{
            textAlign:'center', padding:'0 20px',
            borderLeft:'1px solid rgba(255,255,255,0.2)',
          }}>
            <div style={{ fontSize:22, fontFamily:'var(--font-heading)', fontWeight:700 }}>{stat.value}</div>
            <div style={{ fontSize:'var(--text-xs)', opacity:0.7, fontFamily:'var(--font-heading)', marginTop:2 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', borderBottom:'1px solid var(--color-border-light)', marginBottom:20 }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setActiveTab(t)} style={{
            padding:'9px 18px', fontSize:'var(--text-sm)', fontFamily:'var(--font-heading)', fontWeight:600,
            cursor:'pointer', background:'transparent', border:'none', textTransform:'capitalize',
            borderBottom:`2px solid ${activeTab===t ? 'var(--color-primary)' : 'transparent'}`,
            color: activeTab===t ? 'var(--color-primary)' : 'var(--color-text-secondary)',
            marginBottom:'-1px', transition:'all var(--transition-fast)',
          }}>
            {t}
          </button>
        ))}
      </div>

      {/* Overview tab */}
      {activeTab === 'overview' && (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
          {/* Grade radar */}
          <div className="card">
            <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600, marginBottom:14 }}>Grade Radar — Semester VI</div>
            {radarData.length === 0
              ? <p style={{ fontSize:'var(--text-sm)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)' }}>No grades yet.</p>
              : <ResponsiveContainer width="100%" height={220}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="var(--color-border-light)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fontSize:11, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
                    <Radar name="Grade" dataKey="A" stroke="var(--color-primary)" fill="var(--color-primary)" fillOpacity={0.25} strokeWidth={2} />
                    <Tooltip contentStyle={{ background:'var(--color-bg-surface)', border:'1px solid var(--color-border-light)', borderRadius:8, fontSize:12, fontFamily:'var(--font-heading)' }} />
                  </RadarChart>
                </ResponsiveContainer>
            }
          </div>

          {/* Attendance summary */}
          <div className="card">
            <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600, marginBottom:14 }}>Attendance Summary</div>
            {attendance.map((a, i) => (
              <div key={a.courseId} style={{ padding:'9px 0', borderBottom: i < attendance.length-1 ? '1px solid var(--color-border-light)' : 'none' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:5 }}>
                  <div>
                    <div style={{ fontSize:'var(--text-sm)', fontFamily:'var(--font-heading)', fontWeight:600 }}>{a.courseName}</div>
                    <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-mono)' }}>{a.courseId} · {a.present}P {a.absent}A {a.late}L</div>
                  </div>
                  <Badge variant={classifyAttendance(a.percentage)} dot>{a.percentage}%</Badge>
                </div>
                <div style={{ height:5, borderRadius:'var(--radius-full)', background:'var(--color-bg-muted)', overflow:'hidden' }}>
                  <div style={{
                    height:'100%', borderRadius:'var(--radius-full)',
                    width:`${a.percentage}%`, transition:'width 0.4s ease',
                    background: a.percentage>=75 ? '#059669' : a.percentage>=60 ? '#D97706' : '#DC2626',
                  }}/>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grades tab */}
      {activeTab === 'grades' && (
        <div>
          {/* Chart */}
          <div className="card" style={{ marginBottom:16 }}>
            <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600, marginBottom:14 }}>Grade Distribution — Semester VI</div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={gradeChartData} margin={{ top:4, right:4, left:-20, bottom:0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-light)" />
                <XAxis dataKey="name" tick={{ fontSize:11, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
                <YAxis domain={[0,10]} tick={{ fontSize:11, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
                <Tooltip contentStyle={{ background:'var(--color-bg-surface)', border:'1px solid var(--color-border-light)', borderRadius:8, fontSize:12, fontFamily:'var(--font-heading)' }}
                  formatter={(v:any,_:any,p:any) => [`${p.payload.grade} (${v} pts)`, 'Grade']} />
                <Bar dataKey="points" radius={[4,4,0,0]}>
                  {gradeChartData.map((_:any,i:number) => <Cell key={i} fill={gradeChartData[i].fill}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Two semester columns */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
            {[
              { label:'Semester VI', list:grades,   gpa:currentGpa },
              { label:'Semester V',  list:gradesV,  gpa:pastGpa    },
            ].map(sem => (
              <div key={sem.label} className="card">
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
                  <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600 }}>{sem.label}</div>
                  <div style={{ fontSize:'var(--text-sm)', fontFamily:'var(--font-heading)', fontWeight:700, color:'var(--color-grades)' }}>GPA: {sem.gpa}</div>
                </div>
                {sem.list.length === 0
                  ? <p style={{ fontSize:'var(--text-sm)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)' }}>No records.</p>
                  : sem.list.map((g: any, i: number) => (
                    <div key={i} style={{ marginBottom:12 }}>
                      <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5 }}>
                        <div>
                          <div style={{ fontSize:'var(--text-sm)', fontFamily:'var(--font-heading)', fontWeight:600 }}>{g.course?.name}</div>
                          <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-mono)' }}>{g.course?.courseId}</div>
                        </div>
                        <div style={{ textAlign:'right' }}>
                          <Badge style={{ background:(GRADE_FILL[g.grade]??'#888')+'22', color:GRADE_FILL[g.grade]??'#888' }}>{g.grade}</Badge>
                          <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)', marginTop:2 }}>{g.gradePoints}/10</div>
                        </div>
                      </div>
                      <div style={{ height:5, borderRadius:'var(--radius-full)', background:'var(--color-bg-muted)', overflow:'hidden' }}>
                        <div style={{ height:'100%', width:`${gradeBarPercent(g.grade)}%`, background:GRADE_FILL[g.grade]??'#888', borderRadius:'var(--radius-full)', transition:'width 0.4s ease' }}/>
                      </div>
                    </div>
                  ))
                }
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Attendance tab */}
      {activeTab === 'attendance' && (
        <div>
          {attendance.map((a: any, idx: number) => (
            <div key={a.courseId} className="card" style={{ marginBottom:12 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
                <div>
                  <div style={{ fontSize:'var(--text-sm)', fontFamily:'var(--font-heading)', fontWeight:600 }}>{a.courseName}</div>
                  <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-mono)' }}>{a.courseId}</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <Badge variant={classifyAttendance(a.percentage)} dot>{a.percentage}%</Badge>
                  <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)', marginTop:3 }}>
                    {a.present}P · {a.absent}A · {a.late}L · {a.total} classes
                  </div>
                </div>
              </div>
              <div style={{ height:6, borderRadius:'var(--radius-full)', background:'var(--color-bg-muted)', overflow:'hidden', marginBottom:12 }}>
                <div style={{ height:'100%', width:`${a.percentage}%`, background:a.percentage>=75?'#059669':a.percentage>=60?'#D97706':'#DC2626', borderRadius:'var(--radius-full)', transition:'width 0.4s ease' }}/>
              </div>
              {/* Daily records */}
              {a.records && (
                <div>
                  <div style={{ fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', fontWeight:600, color:'var(--color-text-tertiary)', textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:8 }}>Daily Records</div>
                  <div style={{ display:'flex', flexWrap:'wrap', gap:5 }}>
                    {a.records.map((r: any, i: number) => (
                      <div key={i} title={`${r.date} — ${r.status}`} style={{
                        padding:'3px 8px', borderRadius:'var(--radius-full)',
                        fontSize:'var(--text-xs)', fontFamily:'var(--font-mono)', fontWeight:600,
                        background: r.status==='Present'?'#ECFDF5':r.status==='Late'?'#FFFBEB':'#FEF2F2',
                        color:      r.status==='Present'?'#065F46':r.status==='Late'?'#92400E':'#991B1B',
                      }}>
                        {r.date.slice(5)} {r.status[0]}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Courses tab */}
      {activeTab === 'courses' && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))', gap:14 }}>
          {enrollments.map((e: any, i: number) => {
            const c = e.course;
            return (
              <div key={c._id} style={{
                background:'var(--color-bg-surface)', border:'1px solid var(--color-border-light)',
                borderRadius:'var(--radius-xl)', padding:'18px', position:'relative', overflow:'hidden',
              }}>
                <div style={{ position:'absolute', top:0, left:0, right:0, height:4, background:DEPT_COLOURS[i%DEPT_COLOURS.length], borderRadius:'var(--radius-xl) var(--radius-xl) 0 0' }}/>
                <div style={{ marginTop:4, marginBottom:10 }}>
                  <span style={{ fontFamily:'var(--font-mono)', fontSize:'var(--text-xs)', fontWeight:600, background:DEPT_COLOURS[i%DEPT_COLOURS.length]+'22', color:DEPT_COLOURS[i%DEPT_COLOURS.length], padding:'2px 8px', borderRadius:'var(--radius-full)' }}>
                    {c.courseId}
                  </span>
                </div>
                <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:700, marginBottom:4, lineHeight:1.3 }}>{c.name}</div>
                <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-body)', marginBottom:12 }}>{c.faculty}</div>
                <div style={{ display:'flex', gap:8 }}>
                  <Badge variant="info">{c.credits} cr</Badge>
                  <Badge variant="default">{c.enrolledCount} enrolled</Badge>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
