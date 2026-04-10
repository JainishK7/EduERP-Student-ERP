import React, { useEffect, useState, useCallback } from 'react';
import { DollarSign, AlertCircle, CheckCircle, Clock, Search, Plus, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { PageHeader, MetricCard } from '@/components/common/MetricCard';
import { Badge }   from '@/components/common/Badge';
import { Button }  from '@/components/common/Button';
import { Modal }   from '@/components/common/Modal';
import { feesApi } from '@/api/fees.api';
import { studentsApi } from '@/api/students.api';
import { useAuth }  from '@/hooks/useAuth';
import { useToast } from '@/context/ToastContext';
import type { Fee, FeeStatus, FeeType, CreateFeeDto, UpdateFeeDto, Student } from '@/types';

const SEMESTERS = ['Semester I','Semester II','Semester III','Semester IV','Semester V','Semester VI','Semester VII','Semester VIII'];
const FEE_TYPES: FeeType[] = ['Tuition','Library','Lab','Exam'];
const FEE_STATUS: FeeStatus[] = ['Paid','Pending','Overdue','Partial'];

const FEE_AMOUNTS: Record<FeeType, number> = { Tuition:45000, Library:2000, Lab:5000, Exam:3000 };

const STATUS_STYLE: Record<FeeStatus, { bg:string; text:string; variant:'success'|'warning'|'danger'|'info' }> = {
  Paid:    { bg:'var(--color-success-bg)',  text:'var(--color-success-text)',  variant:'success' },
  Pending: { bg:'var(--color-info-bg)',     text:'var(--color-info-text)',     variant:'info'    },
  Overdue: { bg:'var(--color-danger-bg)',   text:'var(--color-danger-text)',   variant:'danger'  },
  Partial: { bg:'var(--color-warning-bg)',  text:'var(--color-warning-text)',  variant:'warning' },
};

const STATUS_PIE_COLOR: Record<FeeStatus, string> = {
  Paid:'#059669', Pending:'#2563A8', Overdue:'#DC2626', Partial:'#D97706',
};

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

function fmt(n: number) {
  return '₹' + n.toLocaleString('en-IN');
}
function formatDate(s?: string) {
  if (!s) return '—';
  return new Date(s).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
}

// ── Add/Edit Fee modal form ──────────────────────────────────────────────────
interface FeeFormProps {
  students: Student[];
  defaultValues?: Partial<Fee>;
  isEdit?: boolean;
  onSubmit: (data: any) => void;
  onCancel: () => void;
  loading: boolean;
}

function FeeForm({ students, defaultValues, isEdit, onSubmit, onCancel, loading }: FeeFormProps) {
  const [form, setForm] = useState({
    student:       (defaultValues?.student as any)?._id ?? (defaultValues?.student as any) ?? '',
    semester:      defaultValues?.semester    ?? 'Semester VI',
    feeType:       defaultValues?.feeType     ?? 'Tuition' as FeeType,
    amount:        String(defaultValues?.amount    ?? 45000),
    paidAmount:    String(defaultValues?.paidAmount ?? 0),
    dueDate:       defaultValues?.dueDate     ? defaultValues.dueDate.slice(0,10) : '2026-03-31',
    paidDate:      defaultValues?.paidDate    ? defaultValues.paidDate.slice(0,10) : '',
    status:        defaultValues?.status      ?? 'Pending' as FeeStatus,
    transactionId: defaultValues?.transactionId ?? '',
    remarks:       defaultValues?.remarks       ?? '',
  });

  const R: React.CSSProperties = { marginBottom:14 };
  return (
    <div>
      {!isEdit && (
        <div style={R}>
          <label style={LBL}>Student</label>
          <select style={INP} value={form.student} onChange={e=>setForm(f=>({...f,student:e.target.value}))}>
            <option value="">— select student —</option>
            {students.map(s=><option key={s._id} value={s._id}>{s.studentId} — {s.name}</option>)}
          </select>
        </div>
      )}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
        {!isEdit && (
          <div style={R}>
            <label style={LBL}>Semester</label>
            <select style={INP} value={form.semester} onChange={e=>setForm(f=>({...f,semester:e.target.value}))}>
              {SEMESTERS.map(s=><option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        )}
        {!isEdit && (
          <div style={R}>
            <label style={LBL}>Fee Type</label>
            <select style={INP} value={form.feeType} onChange={e=>{
              const ft = e.target.value as FeeType;
              setForm(f=>({...f, feeType:ft, amount:String(FEE_AMOUNTS[ft])}));
            }}>
              {FEE_TYPES.map(t=><option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        )}
        <div style={R}>
          <label style={LBL}>Amount (₹)</label>
          <input type="number" style={INP} value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))} />
        </div>
        <div style={R}>
          <label style={LBL}>Paid Amount (₹)</label>
          <input type="number" style={INP} value={form.paidAmount} onChange={e=>setForm(f=>({...f,paidAmount:e.target.value}))} />
        </div>
        <div style={R}>
          <label style={LBL}>Due Date</label>
          <input type="date" style={INP} value={form.dueDate} onChange={e=>setForm(f=>({...f,dueDate:e.target.value}))} />
        </div>
        <div style={R}>
          <label style={LBL}>Status</label>
          <select style={INP} value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value as FeeStatus}))}>
            {FEE_STATUS.map(s=><option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>
      {(form.status==='Paid'||form.status==='Partial') && (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
          <div style={R}>
            <label style={LBL}>Paid Date</label>
            <input type="date" style={INP} value={form.paidDate} onChange={e=>setForm(f=>({...f,paidDate:e.target.value}))} />
          </div>
          <div style={R}>
            <label style={LBL}>Transaction ID</label>
            <input type="text" style={INP} value={form.transactionId} placeholder="e.g. TXN00001" onChange={e=>setForm(f=>({...f,transactionId:e.target.value}))} />
          </div>
        </div>
      )}
      <div style={{ ...R, marginBottom:20 }}>
        <label style={LBL}>Remarks</label>
        <input type="text" style={INP} value={form.remarks} placeholder="Optional notes" onChange={e=>setForm(f=>({...f,remarks:e.target.value}))} />
      </div>
      <div style={{ display:'flex', justifyContent:'flex-end', gap:8 }}>
        <Button variant="outline" onClick={onCancel} disabled={loading}>Cancel</Button>
        <Button variant="primary" loading={loading} onClick={()=>{
          const dto: any = {
            status:    form.status,
            paidAmount: Number(form.paidAmount),
            remarks:   form.remarks,
          };
          if (form.paidDate) dto.paidDate = form.paidDate;
          if (form.transactionId) dto.transactionId = form.transactionId;
          if (!isEdit) {
            dto.student  = form.student;
            dto.semester = form.semester;
            dto.feeType  = form.feeType;
            dto.amount   = Number(form.amount);
            dto.dueDate  = form.dueDate;
          }
          onSubmit(dto);
        }}>
          {isEdit ? 'Update Fee' : 'Add Fee'}
        </Button>
      </div>
    </div>
  );
}

// ── Admin / Professor view ────────────────────────────────────────────────────
function AdminFeeView() {
  const toast = useToast();
  const { role } = useAuth();
  const [fees,      setFees     ] = useState<Fee[]>([]);
  const [stats,     setStats    ] = useState<any>(null);
  const [students,  setStudents ] = useState<Student[]>([]);
  const [total,     setTotal    ] = useState(0);
  const [loading,   setLoading  ] = useState(true);
  const [saving,    setSaving   ] = useState(false);
  const [modal,     setModal    ] = useState<'add'|'edit'|null>(null);
  const [selected,  setSelected ] = useState<Fee|null>(null);
  const [search,    setSearch   ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [semFilter, setSemFilter] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { limit:100 };
      if (statusFilter) params.status = statusFilter;
      if (semFilter)    params.semester = semFilter;
      if (search.trim()) params.search = search.trim();
      const [feesRes, statsRes] = await Promise.all([feesApi.getAll(params), feesApi.getStats(semFilter||undefined)]);
      setFees(feesRes.data); setTotal(feesRes.total);
      setStats(statsRes);
    } catch { toast('Failed to load fees.','danger'); }
    finally { setLoading(false); }
  }, [statusFilter, semFilter, search]);

  useEffect(()=>{ load(); }, [load]);

  useEffect(()=>{
    if (role==='admin') studentsApi.getAll({ limit:100 }).then(r=>setStudents(r.data)).catch(()=>{});
  }, [role]);

  const handleCreate = async (dto: CreateFeeDto) => {
    setSaving(true);
    try { await feesApi.create(dto); toast('Fee record created.','success'); setModal(null); load(); }
    catch (e:any) { toast(e?.response?.data?.message??'Failed to create.','danger'); }
    finally { setSaving(false); }
  };

  const handleUpdate = async (dto: UpdateFeeDto) => {
    if (!selected) return;
    setSaving(true);
    try { await feesApi.update(selected._id, dto); toast('Fee updated.','success'); setModal(null); setSelected(null); load(); }
    catch { toast('Failed to update.','danger'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this fee record?')) return;
    try { await feesApi.remove(id); toast('Deleted.','success'); load(); }
    catch { toast('Failed to delete.','danger'); }
  };

  const PIE_DATA = stats?.statusBreakdown?.map((g:any) => ({
    name: g.status, value: g.count, fill: STATUS_PIE_COLOR[g.status as FeeStatus] ?? '#888',
  })) ?? [];

  const BAR_DATA = stats?.deptBreakdown?.map((g:any) => ({
    name: g.shortName, collected: g.paidAmount/1000, pending: (g.totalAmount-g.paidAmount)/1000,
  })) ?? [];

  return (
    <div>
      {/* Metric cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,minmax(0,1fr))', gap:12, marginBottom:20 }}>
        <MetricCard icon={<DollarSign size={15}/>} label="Total Fees" value={stats ? fmt(stats.totalAmount) : '—'}
          delta="All records" deltaVariant="info" accentColor="var(--color-primary-mid)" accentLight="var(--color-primary-light)"/>
        <MetricCard icon={<CheckCircle size={15}/>} label="Collected" value={stats ? fmt(stats.collectedAmount) : '—'}
          delta={stats ? `${stats.collectionRate}% rate` : '—'} deltaVariant="success" accentColor="var(--color-attendance)" accentLight="var(--color-attendance-light)"/>
        <MetricCard icon={<Clock size={15}/>} label="Pending" value={stats ? fmt(stats.pendingAmount) : '—'}
          delta={stats ? `${stats.pendingFees+stats.partialFees} students` : '—'} deltaVariant="warning" accentColor="var(--color-grades)" accentLight="var(--color-grades-light)"/>
        <MetricCard icon={<AlertCircle size={15}/>} label="Overdue" value={stats ? String(stats.overdueFees) : '—'}
          delta="Need followup" deltaVariant={stats?.overdueFees>0?'danger':'success'} accentColor="var(--color-notices)" accentLight="var(--color-notices-light)"/>
      </div>

      {/* Charts row */}
      {stats && (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:20 }}>
          <div className="card">
            <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600, marginBottom:12 }}>Collection by Department (₹k)</div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={BAR_DATA} margin={{ top:4, right:4, left:-10, bottom:0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-light)"/>
                <XAxis dataKey="name" tick={{ fontSize:11, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }}/>
                <YAxis tick={{ fontSize:11, fontFamily:'var(--font-heading)', fill:'var(--color-text-secondary)' }}/>
                <Tooltip contentStyle={{ background:'var(--color-bg-surface)', border:'1px solid var(--color-border-light)', borderRadius:8, fontSize:12 }}
                  formatter={(v:any, n:string) => [`₹${Number(v).toFixed(0)}k`, n==='collected'?'Collected':'Pending']}/>
                <Bar dataKey="collected" fill="#059669" radius={[3,3,0,0]}/>
                <Bar dataKey="pending"   fill="#D97706" radius={[3,3,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="card">
            <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:600, marginBottom:12 }}>Status Breakdown</div>
            <div style={{ display:'flex', alignItems:'center', gap:16 }}>
              <ResponsiveContainer width="55%" height={180}>
                <PieChart>
                  <Pie data={PIE_DATA} dataKey="value" cx="50%" cy="50%" innerRadius={45} outerRadius={70}>
                    {PIE_DATA.map((entry:any, i:number) => <Cell key={i} fill={entry.fill}/>)}
                  </Pie>
                  <Tooltip contentStyle={{ background:'var(--color-bg-surface)', border:'1px solid var(--color-border-light)', borderRadius:8, fontSize:12 }}
                    formatter={(v:any, n:string) => [v, n]}/>
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex:1 }}>
                {PIE_DATA.map((d:any) => (
                  <div key={d.name} style={{ display:'flex', alignItems:'center', gap:6, marginBottom:6 }}>
                    <div style={{ width:10, height:10, borderRadius:2, background:d.fill, flexShrink:0 }}/>
                    <span style={{ fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', color:'var(--color-text-secondary)' }}>{d.name}</span>
                    <span style={{ fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', fontWeight:600, color:'var(--color-text-primary)', marginLeft:'auto' }}>{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div style={{ display:'flex', gap:10, marginBottom:14, flexWrap:'wrap', alignItems:'center' }}>
        <div style={{ position:'relative', flex:1, minWidth:200 }}>
          <Search size={14} style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'var(--color-text-tertiary)', pointerEvents:'none' }}/>
          <input type="text" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by student name or ID…"
            style={{ ...INP, paddingLeft:32 }}/>
        </div>
        <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}
          style={{ padding:'8px 10px', border:'1px solid var(--color-border-light)', borderRadius:'var(--radius-md)', background:'var(--color-bg-surface)', fontSize:'var(--text-sm)', color:'var(--color-text-primary)', cursor:'pointer' }}>
          <option value="">All Statuses</option>
          {FEE_STATUS.map(s=><option key={s} value={s}>{s}</option>)}
        </select>
        <select value={semFilter} onChange={e=>setSemFilter(e.target.value)}
          style={{ padding:'8px 10px', border:'1px solid var(--color-border-light)', borderRadius:'var(--radius-md)', background:'var(--color-bg-surface)', fontSize:'var(--text-sm)', color:'var(--color-text-primary)', cursor:'pointer' }}>
          <option value="">All Semesters</option>
          {SEMESTERS.map(s=><option key={s} value={s}>{s}</option>)}
        </select>
        {role==='admin' && (
          <Button variant="primary" onClick={()=>{ setSelected(null); setModal('add'); }}><Plus size={14}/> Add Fee</Button>
        )}
      </div>

      {/* Table */}
      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'var(--text-sm)' }}>
          <thead>
            <tr style={{ background:'var(--color-bg-muted)' }}>
              {['Student','Semester','Type','Amount','Paid','Due Date','Status', ...(role==='admin'?['']:[] )].map(h=>(
                <th key={h} style={{ textAlign:'left', padding:'9px 14px', fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', fontWeight:700, color:'var(--color-text-tertiary)', borderBottom:'1px solid var(--color-border-light)', textTransform:'uppercase', letterSpacing:'0.07em', whiteSpace:'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={8} style={{ textAlign:'center', padding:32, color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)' }}>Loading…</td></tr>}
            {!loading && fees.length===0 && <tr><td colSpan={8} style={{ textAlign:'center', padding:32, color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)' }}>No fee records found.</td></tr>}
            {!loading && fees.map(f=>{
              const ss = STATUS_STYLE[f.status];
              const overduePct = f.amount>0 ? Math.round((f.paidAmount/f.amount)*100) : 0;
              return (
                <tr key={f._id} onMouseEnter={r=>(r.currentTarget.style.background='var(--color-bg-muted)')} onMouseLeave={r=>(r.currentTarget.style.background='transparent')}>
                  <td style={{ padding:'9px 14px', borderBottom:'1px solid var(--color-border-light)' }}>
                    <div style={{ fontFamily:'var(--font-heading)', fontWeight:600 }}>{(f.student as any)?.name ?? '—'}</div>
                    <div style={{ fontSize:'var(--text-xs)', fontFamily:'var(--font-mono)', color:'var(--color-text-tertiary)' }}>{(f.student as any)?.studentId}</div>
                  </td>
                  <td style={{ padding:'9px 14px', borderBottom:'1px solid var(--color-border-light)', fontSize:'var(--text-xs)', color:'var(--color-text-secondary)', fontFamily:'var(--font-heading)' }}>{f.semester.replace('Semester ','Sem ')}</td>
                  <td style={{ padding:'9px 14px', borderBottom:'1px solid var(--color-border-light)' }}>
                    <Badge variant="info">{f.feeType}</Badge>
                  </td>
                  <td style={{ padding:'9px 14px', borderBottom:'1px solid var(--color-border-light)', fontFamily:'var(--font-heading)', fontWeight:600 }}>{fmt(f.amount)}</td>
                  <td style={{ padding:'9px 14px', borderBottom:'1px solid var(--color-border-light)' }}>
                    <div style={{ fontFamily:'var(--font-heading)', color: f.paidAmount>0?'var(--color-attendance)':'var(--color-text-tertiary)' }}>{fmt(f.paidAmount)}</div>
                    {f.paidAmount>0 && f.paidAmount<f.amount && (
                      <div style={{ height:3, width:60, background:'var(--color-bg-muted)', borderRadius:2, overflow:'hidden', marginTop:3 }}>
                        <div style={{ height:'100%', width:`${overduePct}%`, background:'var(--color-grades)', borderRadius:2 }}/>
                      </div>
                    )}
                  </td>
                  <td style={{ padding:'9px 14px', borderBottom:'1px solid var(--color-border-light)', fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', color: f.status==='Overdue'?'var(--color-notices)':'var(--color-text-secondary)' }}>{formatDate(f.dueDate)}</td>
                  <td style={{ padding:'9px 14px', borderBottom:'1px solid var(--color-border-light)' }}>
                    <Badge style={{ background:ss.bg, color:ss.text }}>{f.status}</Badge>
                  </td>
                  {role==='admin' && (
                    <td style={{ padding:'9px 14px', borderBottom:'1px solid var(--color-border-light)' }}>
                      <div style={{ display:'flex', gap:6 }}>
                        <Button size="sm" variant="outline" onClick={()=>{ setSelected(f); setModal('edit'); }}>Edit</Button>
                        <Button size="sm" variant="danger"  onClick={()=>handleDelete(f._id)}>Delete</Button>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal open={modal==='add'}  title="Add Fee Record" onClose={()=>setModal(null)} width={520}>
        <FeeForm students={students} onSubmit={handleCreate} onCancel={()=>setModal(null)} loading={saving}/>
      </Modal>
      <Modal open={modal==='edit'} title="Update Fee Record" onClose={()=>{ setModal(null); setSelected(null); }} width={520}>
        {selected && <FeeForm students={students} defaultValues={selected} isEdit onSubmit={handleUpdate} onCancel={()=>{ setModal(null); setSelected(null); }} loading={saving}/>}
      </Modal>
    </div>
  );
}

// ── Student view ──────────────────────────────────────────────────────────────
function StudentFeeView() {
  const toast = useToast();
  const [data,    setData   ] = useState<{ fees: Fee[]; stats: any }|null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    feesApi.getMy()
      .then(setData)
      .catch(()=>toast('Failed to load your fee records.','danger'))
      .finally(()=>setLoading(false));
  }, []);

  const fees  = data?.fees  ?? [];
  const stats = data?.stats ?? {};

  return (
    <div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,minmax(0,1fr))', gap:12, marginBottom:20 }}>
        <MetricCard icon={<DollarSign size={15}/>}   label="Total Fees"   value={stats.totalAmount ? fmt(stats.totalAmount) : '—'} accentColor="var(--color-primary-mid)" accentLight="var(--color-primary-light)"/>
        <MetricCard icon={<CheckCircle size={15}/>}  label="Paid"         value={stats.collectedAmount ? fmt(stats.collectedAmount) : '₹0'} deltaVariant="success" accentColor="var(--color-attendance)" accentLight="var(--color-attendance-light)"/>
        <MetricCard icon={<Clock size={15}/>}        label="Due"          value={stats.pendingAmount ? fmt(stats.pendingAmount) : '₹0'} deltaVariant="warning" accentColor="var(--color-grades)" accentLight="var(--color-grades-light)"/>
        <MetricCard icon={<AlertCircle size={15}/>}  label="Overdue"      value={String(stats.overdueFees ?? 0)} deltaVariant={stats.overdueFees>0?'danger':'success'} accentColor="var(--color-notices)" accentLight="var(--color-notices-light)"/>
      </div>

      {loading && <p style={{ color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)', fontSize:'var(--text-sm)' }}>Loading…</p>}

      {!loading && fees.length===0 && (
        <div style={{ textAlign:'center', padding:'48px 0', color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)' }}>
          <TrendingUp size={36} style={{ opacity:0.25, marginBottom:12 }}/>
          <div>No fee records found for your account.</div>
        </div>
      )}

      {!loading && fees.length>0 && (
        <div className="card" style={{ padding:0, overflow:'hidden' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'var(--text-sm)' }}>
            <thead>
              <tr style={{ background:'var(--color-bg-muted)' }}>
                {['Semester','Type','Amount','Paid','Due Date','Status'].map(h=>(
                  <th key={h} style={{ textAlign:'left', padding:'9px 14px', fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', fontWeight:700, color:'var(--color-text-tertiary)', borderBottom:'1px solid var(--color-border-light)', textTransform:'uppercase', letterSpacing:'0.07em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fees.map(f=>{
                const ss = STATUS_STYLE[f.status];
                return (
                  <tr key={f._id} onMouseEnter={r=>(r.currentTarget.style.background='var(--color-bg-muted)')} onMouseLeave={r=>(r.currentTarget.style.background='transparent')}>
                    <td style={{ padding:'9px 14px', borderBottom:'1px solid var(--color-border-light)', fontFamily:'var(--font-heading)', fontWeight:600 }}>{f.semester.replace('Semester ','Sem ')}</td>
                    <td style={{ padding:'9px 14px', borderBottom:'1px solid var(--color-border-light)' }}><Badge variant="info">{f.feeType}</Badge></td>
                    <td style={{ padding:'9px 14px', borderBottom:'1px solid var(--color-border-light)', fontFamily:'var(--font-heading)', fontWeight:600 }}>{fmt(f.amount)}</td>
                    <td style={{ padding:'9px 14px', borderBottom:'1px solid var(--color-border-light)', fontFamily:'var(--font-heading)', color: f.paidAmount>0?'var(--color-attendance)':'var(--color-text-tertiary)' }}>{fmt(f.paidAmount)}</td>
                    <td style={{ padding:'9px 14px', borderBottom:'1px solid var(--color-border-light)', fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', color:f.status==='Overdue'?'var(--color-notices)':'var(--color-text-secondary)' }}>{formatDate(f.dueDate)}</td>
                    <td style={{ padding:'9px 14px', borderBottom:'1px solid var(--color-border-light)' }}>
                      <Badge style={{ background:ss.bg, color:ss.text }}>{f.status}</Badge>
                      {f.transactionId && <div style={{ fontSize:10, fontFamily:'var(--font-mono)', color:'var(--color-text-tertiary)', marginTop:2 }}>{f.transactionId}</div>}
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

// ── Page wrapper ──────────────────────────────────────────────────────────────
export function FeeManagement() {
  const { role } = useAuth();
  return (
    <div className="page-enter">
      <PageHeader
        title="Fee Management"
        subtitle={role==='student' ? 'Your fee status and payment history' : 'Fee collection overview and management'}
      />
      {role==='student' ? <StudentFeeView/> : <AdminFeeView/>}
    </div>
  );
}
