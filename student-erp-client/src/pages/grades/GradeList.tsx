import React, { useEffect, useState, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell, ResponsiveContainer } from 'recharts';
import { PageHeader } from '@/components/common/MetricCard';
import { Badge }    from '@/components/common/Badge';
import { Button }   from '@/components/common/Button';
import { Modal }    from '@/components/common/Modal';
import { GradeForm }from '@/components/forms/GradeForm';
import { gradesApi }from '@/api/grades.api';
import { dashboardApi } from '@/api/dashboard.api';
import { useAuth }  from '@/hooks/useAuth';
import { useToast } from '@/context/ToastContext';
import { gradeBarPercent } from '@/utils/helpers';
import type { Grade, LetterGrade } from '@/types';

const GRADE_FILL: Record<string,string> = {
  'A+':'#059669','A':'#059669','B+':'#2563A8','B':'#2563A8',
  'C+':'#D97706','C':'#D97706','D':'#DC2626','F':'#DC2626',
};

const GRADE_POINTS: Record<string,number> = {
  'A+':10,'A':9,'B+':8,'B':7,'C+':6,'C':5,'D':4,'F':0,
};

export function GradeList() {
  const { role, user } = useAuth();
  const toast          = useToast();
  const [grades,    setGrades   ] = useState<Grade[]>([]);
  const [dashData,  setDashData ] = useState<any>(null);
  const [loading,   setLoading  ] = useState(true);
  const [selected,  setSelected ] = useState<Grade | null>(null);
  const [saving,    setSaving   ] = useState(false);
  const [semTab,    setSemTab   ] = useState('');
  const [search,    setSearch   ] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      if (role === 'admin') {
        const data = await gradesApi.getAll();
        setGrades(data);
      } else if (user) {
        const d = await dashboardApi.getStudent();
        setDashData(d);
        setGrades(d.grades ?? []);
        if (d?.sems?.current && !semTab) setSemTab(d.sems.current);
      }
    } catch { toast('Failed to load grades.', 'danger'); }
    finally { setLoading(false); }
  }, [role, user]);

  useEffect(() => { load(); }, [load]);

  const handleUpdate = async (id: string, grade: LetterGrade) => {
    setSaving(true);
    try { await gradesApi.update(id, { grade }); toast('Grade updated.', 'success'); setSelected(null); load(); }
    catch { toast('Failed to update grade.', 'danger'); }
    finally { setSaving(false); }
  };

  // ── Student view ───────────────────────────────────────────────────────────
  if (role === 'student') {
    const gradesBySemester = dashData?.gradesBySemester ?? [];
    const semesters        = gradesBySemester.map((s: any) => s.semester);
    const currentSem       = gradesBySemester.find((s: any) => s.semester === semTab);
    const allGrades        = currentSem?.grades ?? [];

    const chartData = allGrades.map((g: any) => ({
      name:   g.course?.courseId ?? '',
      grade:  g.grade,
      points: g.gradePoints,
      fill:   GRADE_FILL[g.grade] ?? '#888',
    }));

    const gpa = currentSem?.gpa ?? 0;
    const overall = gradesBySemester.length > 0
      ? parseFloat((
          gradesBySemester.reduce((s: number, sem: any) => s + sem.gpa, 0) / gradesBySemester.length
        ).toFixed(2))
      : 0;

    return (
      <div className="page-enter">
        <PageHeader title="My Results" subtitle="Complete academic grade history" />

        {/* Summary row */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,minmax(0,1fr))', gap:12, marginBottom:20 }}>
          {[
            { label:'Current GPA',    value: dashData?.stats?.currentGpa ?? gpa, sub:'Semester VI' },
            { label:'Past GPA',       value: dashData?.stats?.pastGpa ?? '—',    sub:'Semester V'  },
            { label:'Overall GPA',    value: overall,                             sub:'All semesters'},
          ].map(m => (
            <div key={m.label} style={{
              background:'var(--color-bg-surface)', border:'1px solid var(--color-border-light)',
              borderRadius:'var(--radius-lg)', padding:'14px 18px', position:'relative', overflow:'hidden',
            }}>
              <div style={{ position:'absolute', top:0, left:0, right:0, height:3, background:'var(--color-grades)' }} />
              <div style={{ fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', fontWeight:600, color:'var(--color-text-tertiary)', textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:6, marginTop:4 }}>{m.label}</div>
              <div style={{ fontSize:28, fontFamily:'var(--font-heading)', fontWeight:700, letterSpacing:'-0.02em', color:'var(--color-text-primary)', marginBottom:4 }}>{m.value}</div>
              <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-body)' }}>{m.sub}</div>
            </div>
          ))}
        </div>

        {/* Semester tabs + chart */}
        <div className="card" style={{ marginBottom:16 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
            <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600 }}>Grade Distribution</div>
            <div style={{ display:'flex', gap:6 }}>
              {semesters.map((s: string) => (
                <button key={s} onClick={() => setSemTab(s)} style={{
                  padding:'4px 12px', borderRadius:'var(--radius-full)',
                  fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', fontWeight:600,
                  cursor:'pointer', border:'none',
                  background: semTab === s ? 'var(--color-grades)' : 'var(--color-bg-muted)',
                  color:      semTab === s ? '#fff' : 'var(--color-text-secondary)',
                  transition: 'all var(--transition-fast)',
                }}>{s}</button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={chartData} margin={{ top:4, right:4, left:-20, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-light)" />
              <XAxis dataKey="name" tick={{ fontSize:11, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
              <YAxis domain={[0,10]} tick={{ fontSize:11, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }} />
              <Tooltip contentStyle={{ background:'var(--color-bg-surface)', border:'1px solid var(--color-border-light)', borderRadius:8, fontSize:12, fontFamily:'var(--font-heading)' }}
                formatter={(v:any,_:any,p:any)=>[`${p.payload.grade} (${v} pts)`,'Grade']} />
              <Bar dataKey="points" radius={[4,4,0,0]}>
                {chartData.map((_:any,i:number) => <Cell key={i} fill={chartData[i].fill}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Detailed grade table for selected semester */}
        <div className="card">
          <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600, marginBottom:14 }}>
            {semTab} — Detailed Results
          </div>
          {loading && <p style={{ color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)', fontSize:'var(--text-sm)' }}>Loading…</p>}
          {allGrades.map((g: any, i: number) => (
            <div key={i} style={{
              padding:'12px 0',
              borderBottom: i < allGrades.length-1 ? '1px solid var(--color-border-light)' : 'none',
            }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                <div>
                  <div style={{ fontSize:'var(--text-sm)', fontFamily:'var(--font-heading)', fontWeight:600, color:'var(--color-text-primary)' }}>{g.course?.name ?? '—'}</div>
                  <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-body)', marginTop:2 }}>
                    {g.course?.courseId} · {g.course?.credits} credits · {g.course?.faculty}
                  </div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <Badge style={{ fontSize:14, padding:'4px 12px', background: GRADE_FILL[g.grade] + '22', color: GRADE_FILL[g.grade] }}>{g.grade}</Badge>
                  <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)', marginTop:4 }}>{g.gradePoints} / 10 pts</div>
                </div>
              </div>
              <div style={{ height:6, borderRadius:'var(--radius-full)', background:'var(--color-bg-muted)', overflow:'hidden' }}>
                <div style={{ height:'100%', width:`${gradeBarPercent(g.grade)}%`, background: GRADE_FILL[g.grade], borderRadius:'var(--radius-full)', transition:'width 0.4s ease' }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── Admin / Professor view ─────────────────────────────────────────────────
  const q = search.toLowerCase();
  const filtered = search.trim()
    ? grades.filter((g: any) =>
        g.student?.name?.toLowerCase().includes(q) ||
        g.course?.name?.toLowerCase().includes(q) ||
        g.course?.courseId?.toLowerCase().includes(q) ||
        g.semester?.toLowerCase().includes(q) ||
        g.grade?.toLowerCase().includes(q)
      )
    : grades;

  return (
    <div className="page-enter">
      <PageHeader title="Grades & Results" subtitle={`${filtered.length} grade records`} />

      {/* Search */}
      <div style={{ marginBottom:16, position:'relative', maxWidth:400 }}>
        <span style={{ position:'absolute', left:11, top:'50%', transform:'translateY(-50%)', color:'var(--color-text-tertiary)', pointerEvents:'none', display:'flex' }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
        </span>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by student, course, semester, or grade…"
          style={{
            width:'100%', boxSizing:'border-box',
            padding:'8px 12px 8px 34px',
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
              {['Student','Course','Semester','Grade','Points',''].map(h => (
                <th key={h} style={{ textAlign:'left', padding:'10px 14px', fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', fontWeight:700, color:'var(--color-text-tertiary)', borderBottom:'1px solid var(--color-border-light)', textTransform:'uppercase', letterSpacing:'0.07em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={6} style={{ textAlign:'center', padding:32, color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)' }}>Loading…</td></tr>}
            {!loading && filtered.length === 0 && <tr><td colSpan={6} style={{ textAlign:'center', padding:32, color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)' }}>No grade records match your search.</td></tr>}
            {!loading && filtered.map((g: any) => (
              <tr key={g._id} onMouseEnter={e => (e.currentTarget.style.background='var(--color-bg-muted)')} onMouseLeave={e => (e.currentTarget.style.background='transparent')}>
                <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--color-border-light)', fontFamily:'var(--font-heading)', fontWeight:600 }}>{g.student?.name}</td>
                <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--color-border-light)' }}>
                  <div style={{ fontFamily:'var(--font-heading)', fontWeight:500 }}>{g.course?.name}</div>
                  <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-mono)' }}>{g.course?.courseId}</div>
                </td>
                <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--color-border-light)', fontSize:'var(--text-xs)', color:'var(--color-text-secondary)', fontFamily:'var(--font-heading)' }}>{g.semester}</td>
                <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--color-border-light)' }}><Badge style={{ background: (GRADE_FILL[g.grade]??'#888')+'22', color: GRADE_FILL[g.grade]??'#888' }}>{g.grade}</Badge></td>
                <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--color-border-light)', fontFamily:'var(--font-heading)', color:'var(--color-text-secondary)' }}>{g.gradePoints} / 10</td>
                <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--color-border-light)' }}>
                  <Button size="sm" variant="outline" onClick={() => setSelected(g)}>Edit</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={!!selected} title="Edit Grade" onClose={() => setSelected(null)}>
        {selected && <GradeForm gradeRecord={selected} onSubmit={handleUpdate} onCancel={() => setSelected(null)} loading={saving} />}
      </Modal>
    </div>
  );
}
