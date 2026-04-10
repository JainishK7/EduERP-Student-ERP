import React, { useEffect, useState, useCallback } from 'react';
import { BookOpen, Users, Award, Search } from 'lucide-react';
import { PageHeader } from '@/components/common/MetricCard';
import { Badge }    from '@/components/common/Badge';
import { Button }   from '@/components/common/Button';
import { Modal }    from '@/components/common/Modal';
import { CourseForm } from '@/components/forms/CourseForm';
import { coursesApi } from '@/api/courses.api';
import { dashboardApi } from '@/api/dashboard.api';
import { useAuth }  from '@/hooks/useAuth';
import { useToast } from '@/context/ToastContext';
import type { Course, CreateCourseDto } from '@/types';

const DEPT_COLOUR: Record<string, { bg: string; text: string }> = {
  'Computer Science':       { bg:'var(--color-students-light)',   text:'var(--color-students)'   },
  'Electronics':            { bg:'var(--color-courses-light)',    text:'var(--color-courses)'    },
  'Mechanical':             { bg:'var(--color-grades-light)',     text:'var(--color-grades)'     },
  'Civil':                  { bg:'var(--color-attendance-light)', text:'var(--color-attendance)' },
  'Information Technology': { bg:'var(--color-notices-light)',    text:'var(--color-notices)'    },
};

export function CourseList() {
  const { role, user } = useAuth();
  const toast          = useToast();
  const [courses,  setCourses ] = useState<any[]>([]);
  const [allCourses, setAllCourses] = useState<any[]>([]);
  const [total,    setTotal   ] = useState(0);
  const [loading,  setLoading ] = useState(true);
  const [modal,    setModal   ] = useState<'add'|'edit'|null>(null);
  const [selected, setSelected] = useState<Course | null>(null);
  const [saving,   setSaving  ] = useState(false);
  const [search,   setSearch  ] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      if (role === 'student' && user) {
        const d = await dashboardApi.getStudent();
        const enr = d.enrollments ?? [];
        const list = enr.map((e: any) => e.course);
        setAllCourses(list);
        setCourses(list);
        setTotal(list.length);
      } else {
        const res = await coursesApi.getAll();
        setAllCourses(res.data);
        setCourses(res.data);
        setTotal(res.total);
      }
    } catch { toast('Failed to load courses.', 'danger'); }
    finally { setLoading(false); }
  }, [role, user]);

  useEffect(() => { load(); }, [load]);

  // Client-side search filter
  useEffect(() => {
    if (!search.trim()) {
      setCourses(allCourses);
      setTotal(allCourses.length);
      return;
    }
    const q = search.toLowerCase();
    const filtered = allCourses.filter(c =>
      c.name?.toLowerCase().includes(q) ||
      c.courseId?.toLowerCase().includes(q) ||
      c.faculty?.toLowerCase().includes(q) ||
      c.department?.toLowerCase().includes(q)
    );
    setCourses(filtered);
    setTotal(filtered.length);
  }, [search, allCourses]);

  const handleAdd = async (dto: CreateCourseDto) => {
    setSaving(true);
    try { await coursesApi.create(dto); toast('Course added.', 'success'); setModal(null); load(); }
    catch { toast('Failed to add course.', 'danger'); }
    finally { setSaving(false); }
  };

  const handleEdit = async (dto: CreateCourseDto) => {
    if (!selected) return;
    setSaving(true);
    try { await coursesApi.update(selected._id, dto); toast('Course updated.', 'success'); setModal(null); setSelected(null); load(); }
    catch { toast('Failed to update course.', 'danger'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this course?')) return;
    try { await coursesApi.remove(id); toast('Course deleted.', 'success'); load(); }
    catch { toast('Failed to delete course.', 'danger'); }
  };

  const deptColour = (dept: string) => DEPT_COLOUR[dept] ?? { bg:'var(--color-bg-muted)', text:'var(--color-text-secondary)' };

  // Student view — card grid
  if (role === 'student') {
    return (
      <div className="page-enter">
        <PageHeader title="My Courses" subtitle={`${total} courses enrolled this semester`} />
        {loading && <p style={{ color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)', fontSize:'var(--text-sm)' }}>Loading…</p>}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:16 }}>
          {courses.map((c: any) => {
            const col = deptColour(c.department);
            return (
              <div key={c._id ?? c.courseId} style={{
                background:'var(--color-bg-surface)',
                border:'1px solid var(--color-border-light)',
                borderRadius:'var(--radius-xl)',
                padding:'20px',
                transition:'box-shadow var(--transition-base), transform var(--transition-base)',
                overflow:'hidden',
                position:'relative',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.boxShadow='var(--shadow-lg)'; (e.currentTarget as HTMLDivElement).style.transform='translateY(-2px)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.boxShadow='none'; (e.currentTarget as HTMLDivElement).style.transform='translateY(0)'; }}
              >
                <div style={{ position:'absolute', top:0, left:0, right:0, height:4, background:col.text, borderRadius:'var(--radius-xl) var(--radius-xl) 0 0' }} />
                <div style={{ marginTop:4, marginBottom:12 }}>
                  <span style={{ fontFamily:'var(--font-mono)', fontSize:'var(--text-xs)', fontWeight:600, background:col.bg, color:col.text, padding:'3px 8px', borderRadius:'var(--radius-full)' }}>
                    {c.courseId}
                  </span>
                </div>
                <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:700, color:'var(--color-text-primary)', marginBottom:6, lineHeight:1.3 }}>{c.name}</div>
                <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-body)', marginBottom:16 }}>{c.department}</div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                  {[
                    { icon:<Award size={12}/>,   label:'Credits',  value:`${c.credits} cr`           },
                    { icon:<Users size={12}/>,   label:'Enrolled', value:`${c.enrolledCount} students`},
                    { icon:<BookOpen size={12}/>,label:'Faculty',  value:c.faculty                    },
                  ].map(stat => (
                    <div key={stat.label} style={{ background:'var(--color-bg-muted)', borderRadius:'var(--radius-md)', padding:'8px 10px', display:'flex', alignItems:'flex-start', gap:6 }}>
                      <div style={{ color:col.text, marginTop:1, flexShrink:0 }}>{stat.icon}</div>
                      <div>
                        <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)', fontWeight:600, letterSpacing:'0.04em', textTransform:'uppercase', marginBottom:2 }}>{stat.label}</div>
                        <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-primary)', fontFamily:'var(--font-heading)', fontWeight:500 }}>{stat.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Admin / Professor view — table with search
  return (
    <div className="page-enter">
      <PageHeader
        title="Course Management"
        subtitle={`${total} courses · ${new Set(courses.map(c => c.department)).size} departments`}
        action={
          role === 'admin'
            ? <Button variant="primary" onClick={() => { setSelected(null); setModal('add'); }}>+ Add course</Button>
            : undefined
        }
      />

      {/* Search bar */}
      <div style={{ marginBottom:16, position:'relative', maxWidth:400 }}>
        <Search size={15} style={{ position:'absolute', left:11, top:'50%', transform:'translateY(-50%)', color:'var(--color-text-tertiary)', pointerEvents:'none' }} />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by name, ID, faculty, or department…"
          style={{
            width:'100%', boxSizing:'border-box',
            padding:'8px 12px 8px 34px',
            border:'1px solid var(--color-border-light)',
            borderRadius:'var(--radius-lg)',
            background:'var(--color-bg-surface)',
            fontSize:'var(--text-sm)', fontFamily:'var(--font-body)',
            color:'var(--color-text-primary)',
            outline:'none',
          }}
        />
      </div>

      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'var(--text-sm)' }}>
          <thead>
            <tr style={{ background:'var(--color-bg-muted)' }}>
              {['Course ID','Course Name','Department','Credits','Faculty','Enrolled', role === 'admin' ? '' : undefined].filter(Boolean).map(h => (
                <th key={h} style={{ textAlign:'left', padding:'10px 14px', fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', fontWeight:700, color:'var(--color-text-tertiary)', borderBottom:'1px solid var(--color-border-light)', textTransform:'uppercase', letterSpacing:'0.07em', whiteSpace:'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={7} style={{ textAlign:'center', padding:32, color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)' }}>Loading…</td></tr>}
            {!loading && courses.length === 0 && <tr><td colSpan={7} style={{ textAlign:'center', padding:32, color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)' }}>No courses match your search.</td></tr>}
            {!loading && courses.map((c: any) => {
              const col = deptColour(c.department);
              return (
                <tr key={c._id} onMouseEnter={e=>(e.currentTarget.style.background='var(--color-bg-muted)')} onMouseLeave={e=>(e.currentTarget.style.background='transparent')}>
                  <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--color-border-light)' }}>
                    <span style={{ fontFamily:'var(--font-mono)', fontSize:'var(--text-xs)', fontWeight:600, background:col.bg, color:col.text, padding:'3px 8px', borderRadius:'var(--radius-full)' }}>{c.courseId}</span>
                  </td>
                  <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--color-border-light)', fontFamily:'var(--font-heading)', fontWeight:600 }}>{c.name}</td>
                  <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--color-border-light)' }}>
                    <span style={{ fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', fontWeight:600, background:col.bg, color:col.text, padding:'2px 8px', borderRadius:'var(--radius-full)' }}>{c.department.split(' ')[0]}</span>
                  </td>
                  <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--color-border-light)', fontFamily:'var(--font-heading)', color:'var(--color-text-secondary)' }}>{c.credits} cr</td>
                  <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--color-border-light)', color:'var(--color-text-secondary)', fontFamily:'var(--font-body)' }}>{c.faculty}</td>
                  <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--color-border-light)' }}><Badge variant="info">{c.enrolledCount} students</Badge></td>
                  {role === 'admin' && (
                    <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--color-border-light)' }}>
                      <div style={{ display:'flex', gap:6 }}>
                        <Button size="sm" variant="outline" onClick={() => { setSelected(c); setModal('edit'); }}>Edit</Button>
                        <Button size="sm" variant="danger"  onClick={() => handleDelete(c._id)}>Delete</Button>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Modal open={modal==='add'}  title="Add Course"  onClose={() => setModal(null)}>
        <CourseForm onSubmit={handleAdd}  onCancel={() => setModal(null)}  loading={saving} />
      </Modal>
      <Modal open={modal==='edit'} title="Edit Course" onClose={() => { setModal(null); setSelected(null); }}>
        {selected && <CourseForm defaultValues={selected} onSubmit={handleEdit} onCancel={() => { setModal(null); setSelected(null); }} loading={saving} />}
      </Modal>
    </div>
  );
}
