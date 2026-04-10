import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, ResponsiveContainer,
} from 'recharts';
import { Users, BookOpen, ClipboardList, TrendingUp, Settings, ChevronDown } from 'lucide-react';
import { MetricCard, PageHeader } from '@/components/common/MetricCard';
import { Badge }    from '@/components/common/Badge';
import { Button }   from '@/components/common/Button';
import { SkeletonMetricCard, SkeletonTableRow } from '@/components/common/Skeleton';
import { dashboardApi } from '@/api/dashboard.api';
import { settingsApi }  from '@/api/settings.api';
import { useToast }     from '@/context/ToastContext';
import { useAuth }      from '@/hooks/useAuth';
import { initials, priorityVariant, formatDate } from '@/utils/helpers';

const DEPT_COLOURS = ['#1E3A5F','#7C3AED','#0891B2','#059669','#D97706','#DC2626'];
const PRIORITY_BORDER: Record<string,string> = { High:'#DC2626', Medium:'#D97706', Low:'#059669' };

const SEM_YEAR_LABEL: Record<string,string> = {
  'Semester I':'Year 1', 'Semester II':'Year 1',
  'Semester III':'Year 2', 'Semester IV':'Year 2',
  'Semester V':'Year 3',  'Semester VI':'Year 3',
  'Semester VII':'Year 4','Semester VIII':'Year 4',
};

export function AdminDashboard() {
  const toast = useToast();
  const { role } = useAuth();
  const [data,         setData        ] = useState<any>(null);
  const [loading,      setLoading     ] = useState(true);
  const [semester,     setSemester    ] = useState<string>('');
  const [allSems,      setAllSems     ] = useState<string[]>([]);
  const [threshold,    setThreshold   ] = useState(75);
  const [threshInput,  setThreshInput ] = useState('75');
  const [savingThresh, setSavingThresh] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const load = useCallback(async (sem?: string) => {
    setLoading(true);
    try {
      const d = await dashboardApi.getAdmin(sem);
      setData(d);
      if (!sem) setSemester(d.semester);
      setAllSems(d.allSemesters ?? []);
      const t = d.stats.attendanceThreshold ?? 75;
      setThreshold(t);
      setThreshInput(String(t));
    } catch { toast('Failed to load dashboard.', 'danger'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSemesterChange = (sem: string) => {
    setSemester(sem);
    load(sem);
  };

  const handleSaveThreshold = async () => {
    const val = parseInt(threshInput, 10);
    if (isNaN(val) || val < 1 || val > 100) { toast('Enter a value between 1 and 100.', 'danger'); return; }
    setSavingThresh(true);
    try {
      await settingsApi.update('attendance_threshold', val);
      await settingsApi.update('current_semester', semester);
      setThreshold(val);
      toast(`Settings saved.`, 'success');
      setShowSettings(false);
      load(semester);
    } catch { toast('Failed to save settings.', 'danger'); }
    finally { setSavingThresh(false); }
  };

  if (loading && !data) return (
    <div>
      <div style={{ height:40, background:'var(--color-bg-muted)', borderRadius:10, marginBottom:20, width:300 }}/>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,minmax(0,1fr))', gap:12, marginBottom:20 }}>
        {[0,1,2,3].map(i => <SkeletonMetricCard key={i}/>)}
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        {[0,1].map(i => <div key={i} className="card">{[0,1,2,3].map(j=><SkeletonTableRow key={j}/>)}</div>)}
      </div>
    </div>
  );

  if (!data) return <p style={{ color:'var(--color-danger-text)', fontFamily:'var(--font-heading)', fontSize:'var(--text-sm)' }}>Could not load dashboard.</p>;

  const { stats, recentStudents, recentNotices, deptStats, yearStats, gradeDistribution } = data;

  return (
    <div className="page-enter">

      {/* Header with semester selector */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20, flexWrap:'wrap', gap:12 }}>
        <div>
          <h2 style={{ fontFamily:'var(--font-heading)', fontSize:'var(--text-2xl)', fontWeight:700, letterSpacing:'-0.02em', marginBottom:3 }}>
            Dashboard
          </h2>
          <p style={{ fontSize:'var(--text-sm)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-body)' }}>
            Academic year 2025–26 · {SEM_YEAR_LABEL[semester] ?? ''} · Showing data for <strong style={{ color:'var(--color-text-primary)' }}>{semester}</strong>
          </p>
        </div>
        <div style={{ display:'flex', gap:8, alignItems:'center' }}>
          {/* Semester selector */}
          <div style={{ position:'relative' }}>
            <select
              value={semester}
              onChange={e => handleSemesterChange(e.target.value)}
              style={{
                padding:       '8px 36px 8px 14px',
                borderRadius:  'var(--radius-md)',
                border:        '1px solid var(--color-border-medium)',
                background:    'var(--color-bg-surface)',
                fontSize:      'var(--text-sm)',
                fontFamily:    'var(--font-heading)',
                fontWeight:    600,
                color:         'var(--color-text-primary)',
                cursor:        'pointer',
                appearance:    'none',
                WebkitAppearance:'none',
                outline:       'none',
                minWidth:      160,
              }}
            >
              {allSems.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <ChevronDown size={14} style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', pointerEvents:'none', color:'var(--color-text-tertiary)' }}/>
          </div>
          <Button variant="outline" onClick={() => setShowSettings(!showSettings)}>
            <Settings size={14}/> Settings
          </Button>
        </div>
      </div>

      {/* Settings panel */}
      {showSettings && (
        <div className="card" style={{ marginBottom:20, background:'var(--color-info-bg)', border:'1px solid var(--color-info-border)' }}>
          <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600, marginBottom:4, color:'var(--color-info-text)' }}>
            Admin Settings
          </div>
          <p style={{ fontSize:'var(--text-sm)', color:'var(--color-text-secondary)', fontFamily:'var(--font-body)', marginBottom:16 }}>
            The attendance threshold is used to flag students at risk. Currently <strong>{threshold}%</strong>.
            Default semester view is currently saved as <strong>{semester}</strong>.
          </p>
          <div style={{ display:'flex', alignItems:'center', gap:12, flexWrap:'wrap' }}>
            <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
              <label style={{ fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', fontWeight:600, color:'var(--color-text-tertiary)', textTransform:'uppercase', letterSpacing:'0.06em' }}>
                Attendance threshold
              </label>
              <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                <input
                  type="number" min="1" max="100"
                  value={threshInput}
                  onChange={e => setThreshInput(e.target.value)}
                  style={{
                    width:72, padding:'7px 10px', border:'1px solid var(--color-info-border)',
                    borderRadius:'var(--radius-md)', fontSize:'var(--text-sm)',
                    fontFamily:'var(--font-heading)', fontWeight:600,
                    background:'var(--color-bg-surface)', color:'var(--color-text-primary)',
                    outline:'none', textAlign:'center',
                  }}
                />
                <span style={{ fontSize:'var(--text-sm)', fontFamily:'var(--font-heading)', color:'var(--color-text-secondary)' }}>%</span>
              </div>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
              <label style={{ fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', fontWeight:600, color:'var(--color-text-tertiary)', textTransform:'uppercase', letterSpacing:'0.06em' }}>
                Default semester view
              </label>
              <div style={{ position:'relative' }}>
                <select
                  value={semester}
                  onChange={e => setSemester(e.target.value)}
                  style={{
                    padding:'7px 32px 7px 12px', borderRadius:'var(--radius-md)',
                    border:'1px solid var(--color-info-border)', background:'var(--color-bg-surface)',
                    fontSize:'var(--text-sm)', fontFamily:'var(--font-heading)', fontWeight:600,
                    color:'var(--color-text-primary)', cursor:'pointer',
                    appearance:'none', WebkitAppearance:'none', outline:'none',
                  }}
                >
                  {allSems.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <ChevronDown size={12} style={{ position:'absolute', right:8, top:'50%', transform:'translateY(-50%)', pointerEvents:'none', color:'var(--color-text-tertiary)' }}/>
              </div>
            </div>
            <div style={{ marginTop:20 }}>
              {role === 'admin' && (
                <Button variant="primary" size="sm" loading={savingThresh} onClick={handleSaveThreshold}>
                  Save settings
                </Button>
              )}
              {role === 'professor' && (
                <p style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)' }}>
                  Settings can only be changed by an administrator.
                </p>
              )}
            </div>
            <div style={{ marginTop:20 }}>
              <Button variant="ghost" size="sm" onClick={() => setShowSettings(false)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}

      {/* Metric cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,minmax(0,1fr))', gap:12, marginBottom:20 }}>
        <MetricCard
          label="Total Students" value={stats.totalStudents}
          delta={`${stats.activeStudents} active`} deltaVariant="success"
          icon={<Users size={15}/>}
          accentColor="var(--color-students)" accentLight="var(--color-students-light)"
        />
        <MetricCard
          label={`In ${semester}`} value={stats.semesterStudentCount}
          delta={SEM_YEAR_LABEL[semester] ?? ''} deltaVariant="info"
          icon={<TrendingUp size={15}/>}
          accentColor="var(--color-courses)" accentLight="var(--color-courses-light)"
        />
        <MetricCard
          label="Total Courses" value={stats.totalCourses}
          delta="All departments" deltaVariant="info"
          icon={<BookOpen size={15}/>}
          accentColor="var(--color-primary-mid)" accentLight="var(--color-primary-light)"
        />
        <MetricCard
          label="Below Threshold" value={stats.belowThreshold}
          delta={`< ${threshold}% attendance`}
          deltaVariant={stats.belowThreshold > 0 ? 'danger' : 'success'}
          icon={<ClipboardList size={15}/>}
          accentColor={stats.belowThreshold > 0 ? 'var(--color-notices)' : 'var(--color-attendance)'}
          accentLight={stats.belowThreshold > 0 ? 'var(--color-notices-light)' : 'var(--color-attendance-light)'}
        />
      </div>

      {/* Charts row 1 */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
        <div className="card">
          <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600, marginBottom:14 }}>
            Students by Department <span style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontWeight:400 }}>— {SEM_YEAR_LABEL[semester]}</span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={deptStats} margin={{ top:4, right:4, left:-20, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-light)" />
              <XAxis dataKey="shortName" tick={{ fontSize:11, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
              <YAxis tick={{ fontSize:11, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
              <Tooltip contentStyle={{ background:'var(--color-bg-surface)', border:'1px solid var(--color-border-light)', borderRadius:8, fontSize:12, fontFamily:'var(--font-heading)' }}
                labelFormatter={(l) => deptStats.find((d:any)=>d.shortName===l)?.department ?? l} />
              <Bar dataKey="count" name="Students" radius={[4,4,0,0]}>
                {deptStats.map((_:any,i:number) => <Cell key={i} fill={DEPT_COLOURS[i%DEPT_COLOURS.length]}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600, marginBottom:14 }}>
            Avg CGPA by Department
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={deptStats} margin={{ top:4, right:4, left:-20, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-light)" />
              <XAxis dataKey="shortName" tick={{ fontSize:11, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
              <YAxis domain={[0,10]} tick={{ fontSize:11, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
              <Tooltip contentStyle={{ background:'var(--color-bg-surface)', border:'1px solid var(--color-border-light)', borderRadius:8, fontSize:12, fontFamily:'var(--font-heading)' }}
                formatter={(v:any) => [v, 'Avg CGPA']} />
              <Bar dataKey="avgCgpa" name="Avg CGPA" radius={[4,4,0,0]} fill="#7C3AED" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts row 2 */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:16, marginBottom:16 }}>
        <div className="card">
          <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600, marginBottom:14 }}>Students by Year</div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={yearStats} margin={{ top:4, right:4, left:-20, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-light)" />
              <XAxis dataKey="year" tick={{ fontSize:11, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
              <YAxis tick={{ fontSize:11, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
              <Tooltip contentStyle={{ background:'var(--color-bg-surface)', border:'1px solid var(--color-border-light)', borderRadius:8, fontSize:12, fontFamily:'var(--font-heading)' }} />
              <Bar dataKey="count" radius={[4,4,0,0]} fill="#0891B2" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600, marginBottom:4 }}>
            Grade Distribution
          </div>
          <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)', marginBottom:10 }}>
            {semester}
          </div>
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={gradeDistribution} margin={{ top:4, right:4, left:-20, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-light)" />
              <XAxis dataKey="grade" tick={{ fontSize:11, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
              <YAxis tick={{ fontSize:11, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
              <Tooltip contentStyle={{ background:'var(--color-bg-surface)', border:'1px solid var(--color-border-light)', borderRadius:8, fontSize:12, fontFamily:'var(--font-heading)' }} />
              <Bar dataKey="count" radius={[4,4,0,0]}>
                {gradeDistribution.map((g:any,i:number) => <Cell key={i} fill={g.fill}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600, marginBottom:14 }}>Active vs Inactive</div>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={[
                  { name:'Active',   value:stats.activeStudents   },
                  { name:'Inactive', value:stats.inactiveStudents },
                ]}
                cx="50%" cy="50%" outerRadius={55} dataKey="value"
                label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`}
                labelLine={false} fontSize={10} fontFamily="var(--font-heading)"
              >
                <Cell fill="#059669"/><Cell fill="#DC2626"/>
              </Pie>
              <Tooltip contentStyle={{ background:'var(--color-bg-surface)', border:'1px solid var(--color-border-light)', borderRadius:8, fontSize:12, fontFamily:'var(--font-heading)' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom row */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        <div className="card">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
            <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600 }}>Recent Students</div>
            <Link to="/students" style={{ fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', fontWeight:600, color:'var(--color-primary-mid)', textDecoration:'none' }}>View all →</Link>
          </div>
          {recentStudents.map((s:any, i:number) => {
            const sems = {'1':'Sem II','2':'Sem IV','3':'Sem VI','4':'Sem VIII'}[String(s.year)] ?? '';
            return (
              <div key={s._id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'9px 0', borderBottom: i < recentStudents.length-1 ? '1px solid var(--color-border-light)' : 'none' }}>
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <div style={{
                    width:34, height:34, borderRadius:'50%', flexShrink:0,
                    background:`linear-gradient(135deg, ${DEPT_COLOURS[i%DEPT_COLOURS.length]}, ${DEPT_COLOURS[(i+2)%DEPT_COLOURS.length]})`,
                    color:'#fff', display:'flex', alignItems:'center', justifyContent:'center',
                    fontSize:'11px', fontFamily:'var(--font-heading)', fontWeight:700,
                  }}>{initials(s.name)}</div>
                  <div>
                    <Link to={`/students/${s._id}`} style={{ fontSize:'var(--text-sm)', fontFamily:'var(--font-heading)', fontWeight:600, color:'var(--color-text-primary)', textDecoration:'none' }}>{s.name}</Link>
                    <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-body)' }}>
                      {s.studentId} · {s.department?.split(' ')[0]} · Year {s.year} ({sems})
                    </div>
                  </div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <Badge variant={s.status==='Active'?'success':'warning'} dot>{s.status}</Badge>
                  <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)', marginTop:3 }}>CGPA {s.cgpa}</div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="card">
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
            <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600 }}>Latest Notices</div>
            <Link to="/notices" style={{ fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', fontWeight:600, color:'var(--color-primary-mid)', textDecoration:'none' }}>View all →</Link>
          </div>
          {recentNotices.map((n:any, i:number) => (
            <div key={n._id} style={{
              borderLeft:`3px solid ${PRIORITY_BORDER[n.priority]??'#888'}`,
              paddingLeft:12, marginBottom:12,
              paddingBottom: i < recentNotices.length-1 ? 12 : 0,
              borderBottom:  i < recentNotices.length-1 ? '1px solid var(--color-border-light)' : 'none',
            }}>
              <div style={{ fontSize:'var(--text-sm)', fontFamily:'var(--font-heading)', fontWeight:600, marginBottom:4 }}>{n.title}</div>
              <div style={{ display:'flex', gap:6, alignItems:'center', marginBottom:4 }}>
                <Badge variant={priorityVariant(n.priority)} dot>{n.priority}</Badge>
                <Badge variant="default">{n.type}</Badge>
                <span style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-body)' }}>{formatDate(n.createdAt)}</span>
              </div>
              <p style={{ fontSize:'var(--text-xs)', color:'var(--color-text-secondary)', fontFamily:'var(--font-body)', lineHeight:1.5, overflow:'hidden', display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical' as any }}>
                {n.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
