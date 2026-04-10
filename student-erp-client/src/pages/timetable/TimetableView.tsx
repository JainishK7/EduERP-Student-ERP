import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Clock, MapPin, BookOpen } from 'lucide-react';
import { PageHeader } from '@/components/common/MetricCard';
import { Badge }   from '@/components/common/Badge';
import { Button }  from '@/components/common/Button';
import { Modal }   from '@/components/common/Modal';
import { timetableApi } from '@/api/timetable.api';
import { coursesApi }   from '@/api/courses.api';
import { useAuth }  from '@/hooks/useAuth';
import { useToast } from '@/context/ToastContext';
import type { TimetableEntry, TimetableDay, TimetableType, Course } from '@/types';

const DAYS: TimetableDay[] = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const SEMESTERS = ['Semester I','Semester II','Semester III','Semester IV','Semester V','Semester VI','Semester VII','Semester VIII'];
const TYPES: TimetableType[] = ['Lecture','Lab','Tutorial'];
const DEPARTMENTS = ['Computer Science','Electronics','Mechanical','Civil','Information Technology'];

const TYPE_STYLE: Record<TimetableType, { bg:string; text:string; border:string }> = {
  Lecture:  { bg:'var(--color-primary-light)',    text:'var(--color-primary-mid)',  border:'var(--color-primary-mid)'  },
  Lab:      { bg:'var(--color-attendance-light)', text:'var(--color-attendance)',   border:'var(--color-attendance)'   },
  Tutorial: { bg:'var(--color-grades-light)',     text:'var(--color-grades)',       border:'var(--color-grades)'       },
};

const DEPT_COLOR: Record<string, string> = {
  'Computer Science':'#1E3A5F','Electronics':'#7C3AED',
  'Mechanical':'#059669','Civil':'#D97706','Information Technology':'#0891B2',
};

const TIME_SLOTS = Array.from({ length: 11 }, (_, i) => {
  const h = 8 + i;
  return `${String(h).padStart(2,'0')}:00`;
});
const GRID_START = 8 * 60;
const GRID_END   = 18 * 60;
const GRID_RANGE = GRID_END - GRID_START;
const timeToMin  = (t: string) => { const [h,m] = t.split(':').map(Number); return h*60+m; };
const CARD_H     = 520;

const INP: React.CSSProperties = {
  width:'100%', boxSizing:'border-box', padding:'8px 10px',
  border:'1px solid var(--color-border-light)', borderRadius:'var(--radius-md)',
  background:'var(--color-bg-surface)', fontSize:'var(--text-sm)',
  fontFamily:'var(--font-body)', color:'var(--color-text-primary)', outline:'none',
};
const LBL: React.CSSProperties = {
  display:'block', marginBottom:4, fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)',
  fontWeight:600, color:'var(--color-text-secondary)', textTransform:'uppercase', letterSpacing:'0.06em',
};

interface FormProps {
  courses: Course[];
  defaultValues?: Partial<TimetableEntry & { course: Course }>;
  onSubmit: (data: any) => void;
  onCancel: () => void;
  loading: boolean;
}

function TimetableForm({ courses, defaultValues, onSubmit, onCancel, loading }: FormProps) {
  const [form, setForm] = useState({
    course:    (defaultValues?.course as any)?._id ?? (defaultValues?.course as any) ?? '',
    day:       defaultValues?.day       ?? 'Monday' as TimetableDay,
    startTime: defaultValues?.startTime ?? '09:00',
    endTime:   defaultValues?.endTime   ?? '10:00',
    room:      defaultValues?.room      ?? '',
    semester:  defaultValues?.semester  ?? 'Semester VI',
    type:      defaultValues?.type      ?? 'Lecture' as TimetableType,
  });

  const R: React.CSSProperties = { marginBottom:14 };
  return (
    <div>
      <div style={R}>
        <label style={LBL}>Course</label>
        <select style={INP} value={form.course} onChange={e=>setForm(f=>({...f,course:e.target.value}))}>
          <option value="">— select course —</option>
          {courses.map(c=><option key={c._id} value={c._id}>{c.courseId} — {c.name}</option>)}
        </select>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
        <div style={R}>
          <label style={LBL}>Day</label>
          <select style={INP} value={form.day} onChange={e=>setForm(f=>({...f,day:e.target.value as TimetableDay}))}>
            {DAYS.map(d=><option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div style={R}>
          <label style={LBL}>Type</label>
          <select style={INP} value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value as TimetableType}))}>
            {TYPES.map(t=><option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div style={R}>
          <label style={LBL}>Start time</label>
          <input type="time" style={INP} value={form.startTime} onChange={e=>setForm(f=>({...f,startTime:e.target.value}))} />
        </div>
        <div style={R}>
          <label style={LBL}>End time</label>
          <input type="time" style={INP} value={form.endTime} onChange={e=>setForm(f=>({...f,endTime:e.target.value}))} />
        </div>
      </div>
      <div style={R}>
        <label style={LBL}>Room / Venue</label>
        <input type="text" style={INP} value={form.room} placeholder="e.g. A101" onChange={e=>setForm(f=>({...f,room:e.target.value}))} />
      </div>
      <div style={{ ...R, marginBottom:20 }}>
        <label style={LBL}>Semester</label>
        <select style={INP} value={form.semester} onChange={e=>setForm(f=>({...f,semester:e.target.value}))}>
          {SEMESTERS.map(s=><option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div style={{ display:'flex', justifyContent:'flex-end', gap:8 }}>
        <Button variant="outline" onClick={onCancel} disabled={loading}>Cancel</Button>
        <Button variant="primary" loading={loading}
          onClick={()=>{ if (!form.course||!form.room) return; onSubmit(form); }}>
          {defaultValues?.day ? 'Update Entry' : 'Add Entry'}
        </Button>
      </div>
    </div>
  );
}

export function TimetableView() {
  const { role } = useAuth();
  const toast = useToast();
  const [entries,   setEntries  ] = useState<TimetableEntry[]>([]);
  const [courses,   setCourses  ] = useState<Course[]>([]);
  const [loading,   setLoading  ] = useState(true);
  const [saving,    setSaving   ] = useState(false);
  const [modal,     setModal    ] = useState<'add'|'edit'|null>(null);
  const [selected,  setSelected ] = useState<TimetableEntry|null>(null);
  const [semester,  setSemester ] = useState('Semester VI');
  const [dept,      setDept     ] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { semester };
      if (dept) params.department = dept;
      setEntries(await timetableApi.getAll(params));
    } catch { toast('Failed to load timetable.', 'danger'); }
    finally   { setLoading(false); }
  }, [semester, dept]);

  useEffect(()=>{ load(); }, [load]);

  useEffect(()=>{
    if (role==='admin') coursesApi.getAll({ limit:100 }).then(r=>setCourses(r.data)).catch(()=>{});
  }, [role]);

  const handleCreate = async (dto: any) => {
    setSaving(true);
    try { await timetableApi.create(dto); toast('Entry added.','success'); setModal(null); load(); }
    catch (e:any) { toast(e?.response?.data?.message ?? 'Failed to add entry.','danger'); }
    finally { setSaving(false); }
  };

  const handleUpdate = async (dto: any) => {
    if (!selected) return;
    setSaving(true);
    try { await timetableApi.update(selected._id, dto); toast('Entry updated.','success'); setModal(null); setSelected(null); load(); }
    catch (e:any) { toast(e?.response?.data?.message ?? 'Failed to update.','danger'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this timetable entry?')) return;
    try { await timetableApi.remove(id); toast('Deleted.','success'); load(); }
    catch { toast('Failed to delete.','danger'); }
  };

  const byDay: Record<TimetableDay, TimetableEntry[]> = {
    Monday:[],Tuesday:[],Wednesday:[],Thursday:[],Friday:[],Saturday:[],
  };
  entries.forEach(e => { if (byDay[e.day]) byDay[e.day].push(e); });
  const activeDays = DAYS.filter(d => d !== 'Saturday' || byDay['Saturday'].length > 0);

  return (
    <div className="page-enter">
      <PageHeader
        title="Timetable"
        subtitle={`${entries.length} classes · ${semester}`}
        action={role==='admin'
          ? <Button variant="primary" onClick={()=>{ setSelected(null); setModal('add'); }}><Plus size={14}/> Add Entry</Button>
          : undefined}
      />

      {/* Filters + legend */}
      <div style={{ display:'flex', gap:10, marginBottom:20, flexWrap:'wrap', alignItems:'center' }}>
        <select value={semester} onChange={e=>setSemester(e.target.value)}
          style={{ padding:'7px 12px', border:'1px solid var(--color-border-light)', borderRadius:'var(--radius-md)', background:'var(--color-bg-surface)', fontSize:'var(--text-sm)', color:'var(--color-text-primary)', cursor:'pointer' }}>
          {SEMESTERS.map(s=><option key={s} value={s}>{s}</option>)}
        </select>
        {role==='admin' && (
          <select value={dept} onChange={e=>setDept(e.target.value)}
            style={{ padding:'7px 12px', border:'1px solid var(--color-border-light)', borderRadius:'var(--radius-md)', background:'var(--color-bg-surface)', fontSize:'var(--text-sm)', color:'var(--color-text-primary)', cursor:'pointer' }}>
            <option value="">All Departments</option>
            {DEPARTMENTS.map(d=><option key={d} value={d}>{d}</option>)}
          </select>
        )}
        <div style={{ display:'flex', gap:10, marginLeft:'auto', alignItems:'center' }}>
          {TYPES.map(t=>{
            const s=TYPE_STYLE[t];
            return (
              <span key={t} style={{ display:'flex', alignItems:'center', gap:4, fontSize:11, fontFamily:'var(--font-heading)', fontWeight:600, color:s.text }}>
                <span style={{ width:10, height:10, borderRadius:2, background:s.bg, border:`2px solid ${s.border}`, display:'inline-block' }}/>
                {t}
              </span>
            );
          })}
        </div>
      </div>

      {/* Weekly grid */}
      {loading && (
        <div style={{ display:'grid', gridTemplateColumns:`60px repeat(5,1fr)`, gap:0 }}>
          {Array(6).fill(0).map((_,i)=>(
            <div key={i} style={{ height:CARD_H, background:'var(--color-bg-muted)', borderRadius:i===0?'var(--radius-md) 0 0 var(--radius-md)':i===5?'0 var(--radius-md) var(--radius-md) 0':'0', opacity:0.5 }}/>
          ))}
        </div>
      )}

      {!loading && entries.length === 0 && (
        <div style={{ textAlign:'center', padding:'64px 0', color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)' }}>
          <BookOpen size={40} style={{ opacity:0.25, marginBottom:12 }}/>
          <div style={{ fontWeight:600 }}>No timetable entries for {semester}</div>
          {role==='admin' && <div style={{ marginTop:6, fontSize:'var(--text-sm)' }}>Click "Add Entry" to start building the schedule.</div>}
        </div>
      )}

      {!loading && entries.length > 0 && (
        <>
          <div style={{ overflowX:'auto', borderRadius:'var(--radius-lg)', border:'1px solid var(--color-border-light)' }}>
            <div style={{ display:'grid', gridTemplateColumns:`58px repeat(${activeDays.length},1fr)`, minWidth:580 }}>
              {/* Header */}
              <div style={{ background:'var(--color-bg-muted)', padding:'10px 6px', borderBottom:'1px solid var(--color-border-light)' }}/>
              {activeDays.map(day=>(
                <div key={day} style={{ background:'var(--color-bg-muted)', padding:'10px 8px', textAlign:'center', borderLeft:'1px solid var(--color-border-light)', borderBottom:'1px solid var(--color-border-light)', fontFamily:'var(--font-heading)', fontWeight:700, fontSize:'var(--text-xs)', color:'var(--color-text-secondary)', letterSpacing:'0.06em' }}>
                  {day.slice(0,3).toUpperCase()}
                  <div style={{ fontSize:9, fontWeight:400, color:'var(--color-text-tertiary)', marginTop:1 }}>
                    {byDay[day].length} class{byDay[day].length!==1?'es':''}
                  </div>
                </div>
              ))}

              {/* Time axis */}
              <div style={{ position:'relative', height:CARD_H, background:'var(--color-bg-surface)' }}>
                {TIME_SLOTS.map(t=>{
                  const pct=((timeToMin(t)-GRID_START)/GRID_RANGE)*100;
                  return (
                    <React.Fragment key={t}>
                      <div style={{ position:'absolute', top:`${pct}%`, right:4, left:0, fontSize:9, fontFamily:'var(--font-mono)', color:'var(--color-text-tertiary)', transform:'translateY(-50%)', textAlign:'right', paddingRight:6 }}>{t}</div>
                      <div style={{ position:'absolute', top:`${pct}%`, left:0, right:0, borderTop:'1px dashed var(--color-border-light)' }}/>
                    </React.Fragment>
                  );
                })}
              </div>

              {/* Day columns */}
              {activeDays.map(day=>(
                <div key={day} style={{ position:'relative', height:CARD_H, borderLeft:'1px solid var(--color-border-light)', background:'var(--color-bg-surface)' }}>
                  {TIME_SLOTS.map(t=>(
                    <div key={t} style={{ position:'absolute', top:`${((timeToMin(t)-GRID_START)/GRID_RANGE)*100}%`, left:0, right:0, borderTop:'1px dashed var(--color-border-light)' }}/>
                  ))}
                  {byDay[day].map(entry=>{
                    const s    = timeToMin(entry.startTime);
                    const e2   = timeToMin(entry.endTime);
                    const top  = ((s-GRID_START)/GRID_RANGE)*100;
                    const ht   = ((e2-s)/GRID_RANGE)*100;
                    const ts   = TYPE_STYLE[entry.type];
                    const dc   = DEPT_COLOR[(entry.course as any)?.department ?? ''] ?? '#1E3A5F';
                    return (
                      <div key={entry._id}
                        onClick={()=>{ if(role==='admin'){ setSelected(entry); setModal('edit'); } }}
                        title={`${(entry.course as any)?.name ?? ''}\n${entry.startTime}–${entry.endTime} · ${entry.room}`}
                        style={{ position:'absolute', top:`${top}%`, height:`${ht}%`, left:3, right:3,
                          background:ts.bg, borderLeft:`3px solid ${dc}`,
                          borderRadius:'var(--radius-md)', padding:'4px 5px',
                          overflow:'hidden', cursor:role==='admin'?'pointer':'default',
                          boxSizing:'border-box', transition:'box-shadow 0.12s',
                        }}
                        onMouseEnter={ev=>(ev.currentTarget.style.boxShadow='0 2px 8px rgba(0,0,0,0.13)')}
                        onMouseLeave={ev=>(ev.currentTarget.style.boxShadow='none')}
                      >
                        <div style={{ fontSize:10, fontFamily:'var(--font-heading)', fontWeight:700, color:ts.text, lineHeight:1.2, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                          {(entry.course as any)?.courseId ?? ''}
                        </div>
                        <div style={{ fontSize:9, color:'var(--color-text-secondary)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                          {(entry.course as any)?.name ?? ''}
                        </div>
                        <div style={{ display:'flex', alignItems:'center', gap:2, marginTop:1 }}>
                          <Clock size={7} style={{ color:'var(--color-text-tertiary)' }}/>
                          <span style={{ fontSize:8, fontFamily:'var(--font-mono)', color:'var(--color-text-tertiary)' }}>{entry.startTime}–{entry.endTime}</span>
                        </div>
                        <div style={{ display:'flex', alignItems:'center', gap:2 }}>
                          <MapPin size={7} style={{ color:'var(--color-text-tertiary)' }}/>
                          <span style={{ fontSize:8, fontFamily:'var(--font-mono)', color:'var(--color-text-tertiary)' }}>{entry.room}</span>
                        </div>
                        {role==='admin' && (
                          <button
                            onClick={ev=>{ ev.stopPropagation(); handleDelete(entry._id); }}
                            style={{ position:'absolute', top:2, right:2, width:13, height:13, borderRadius:2, border:'none', background:'rgba(220,38,38,0.18)', color:'#DC2626', fontSize:10, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', lineHeight:1 }}
                            title="Delete">×</button>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* List table below grid */}
          <div style={{ marginTop:24 }}>
            <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600, marginBottom:10 }}>All Entries</div>
            <div className="card" style={{ padding:0, overflow:'hidden' }}>
              <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'var(--text-sm)' }}>
                <thead>
                  <tr style={{ background:'var(--color-bg-muted)' }}>
                    {['Day','Time','Course','Room','Type', ...(role==='admin'?['']:[] )].map(h=>(
                      <th key={h} style={{ textAlign:'left', padding:'9px 14px', fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', fontWeight:700, color:'var(--color-text-tertiary)', borderBottom:'1px solid var(--color-border-light)', textTransform:'uppercase', letterSpacing:'0.07em' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {entries.map(e=>{
                    const ts=TYPE_STYLE[e.type];
                    return (
                      <tr key={e._id} onMouseEnter={r=>(r.currentTarget.style.background='var(--color-bg-muted)')} onMouseLeave={r=>(r.currentTarget.style.background='transparent')}>
                        <td style={{ padding:'9px 14px', borderBottom:'1px solid var(--color-border-light)', fontFamily:'var(--font-heading)', fontWeight:600 }}>{e.day.slice(0,3)}</td>
                        <td style={{ padding:'9px 14px', borderBottom:'1px solid var(--color-border-light)', fontFamily:'var(--font-mono)', fontSize:'var(--text-xs)', color:'var(--color-text-secondary)', whiteSpace:'nowrap' }}>{e.startTime}–{e.endTime}</td>
                        <td style={{ padding:'9px 14px', borderBottom:'1px solid var(--color-border-light)' }}>
                          <div style={{ fontFamily:'var(--font-heading)', fontWeight:600 }}>{(e.course as any)?.name ?? '—'}</div>
                          <div style={{ fontSize:'var(--text-xs)', fontFamily:'var(--font-mono)', color:'var(--color-text-tertiary)' }}>{(e.course as any)?.courseId}</div>
                        </td>
                        <td style={{ padding:'9px 14px', borderBottom:'1px solid var(--color-border-light)', fontFamily:'var(--font-mono)', fontSize:'var(--text-xs)', color:'var(--color-text-secondary)' }}>{e.room}</td>
                        <td style={{ padding:'9px 14px', borderBottom:'1px solid var(--color-border-light)' }}>
                          <Badge style={{ background:ts.bg, color:ts.text, border:`1px solid ${ts.border}` }}>{e.type}</Badge>
                        </td>
                        {role==='admin' && (
                          <td style={{ padding:'9px 14px', borderBottom:'1px solid var(--color-border-light)' }}>
                            <div style={{ display:'flex', gap:6 }}>
                              <Button size="sm" variant="outline" onClick={()=>{ setSelected(e); setModal('edit'); }}>Edit</Button>
                              <Button size="sm" variant="danger"  onClick={()=>handleDelete(e._id)}>Delete</Button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <Modal open={modal==='add'}  title="Add Timetable Entry"  onClose={()=>setModal(null)} width={500}>
        <TimetableForm courses={courses} onSubmit={handleCreate} onCancel={()=>setModal(null)} loading={saving}/>
      </Modal>
      <Modal open={modal==='edit'} title="Edit Timetable Entry" onClose={()=>{ setModal(null); setSelected(null); }} width={500}>
        {selected && <TimetableForm courses={courses} defaultValues={selected} onSubmit={handleUpdate} onCancel={()=>{ setModal(null); setSelected(null); }} loading={saving}/>}
      </Modal>
    </div>
  );
}
