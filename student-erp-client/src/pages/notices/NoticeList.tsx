import React, { useEffect, useState, useCallback } from 'react';
import { Bell, AlertCircle, Calendar, Tag } from 'lucide-react';
import { PageHeader } from '@/components/common/MetricCard';
import { Badge }    from '@/components/common/Badge';
import { Button }   from '@/components/common/Button';
import { Modal }    from '@/components/common/Modal';
import { NoticeForm } from '@/components/forms/NoticeForm';
import { noticesApi } from '@/api/notices.api';
import { useAuth }  from '@/hooks/useAuth';
import { useToast } from '@/context/ToastContext';
import { priorityVariant, formatDate } from '@/utils/helpers';
import type { Notice, CreateNoticeDto, NoticePriority } from '@/types';

const TYPE_STYLE: Record<string, { bg: string; text: string }> = {
  Exam:     { bg:'var(--color-notices-light)',    text:'var(--color-notices)'    },
  Event:    { bg:'var(--color-grades-light)',     text:'var(--color-grades)'     },
  Academic: { bg:'var(--color-students-light)',   text:'var(--color-students)'   },
  General:  { bg:'var(--color-bg-muted)',         text:'var(--color-text-secondary)' },
};

const PRIORITY_BORDER: Record<NoticePriority, string> = {
  High:   '#DC2626',
  Medium: '#D97706',
  Low:    '#059669',
};

export function NoticeList() {
  const { role } = useAuth();
  const toast    = useToast();
  const [notices,   setNotices  ] = useState<Notice[]>([]);
  const [loading,   setLoading  ] = useState(true);
  const [modal,     setModal    ] = useState(false);
  const [saving,    setSaving   ] = useState(false);
  const [filter,    setFilter   ] = useState<string>('All');
  const [expanded,  setExpanded ] = useState<string|null>(null);
  const [search,    setSearch   ] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try { setNotices(await noticesApi.getAll()); }
    catch { toast('Failed to load notices.', 'danger'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (dto: CreateNoticeDto) => {
    setSaving(true);
    try { await noticesApi.create(dto); toast('Notice posted.', 'success'); setModal(false); load(); }
    catch { toast('Failed to post notice.', 'danger'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this notice?')) return;
    try { await noticesApi.remove(id); toast('Notice deleted.', 'success'); load(); }
    catch { toast('Failed to delete notice.', 'danger'); }
  };

  const types    = ['All', 'Exam', 'Event', 'Academic', 'General'];
  const filtered = notices
    .filter(n => filter === 'All' || n.type === filter)
    .filter(n => !search.trim() || n.title.toLowerCase().includes(search.toLowerCase()) || n.body.toLowerCase().includes(search.toLowerCase()));

  // Counts per priority
  const highCount   = notices.filter(n => n.priority === 'High').length;
  const totalCount  = notices.length;

  return (
    <div className="page-enter">
      <PageHeader
        title="Notices & Announcements"
        subtitle={`${totalCount} announcements · ${highCount} high priority`}
        action={role === 'admin' ? <Button variant="primary" onClick={() => setModal(true)}>+ Post notice</Button> : undefined}
      />

      {/* Summary chips */}
      <div style={{ display:'flex', gap:10, marginBottom:20, flexWrap:'wrap' }}>
        {[
          { label:`${notices.filter(n=>n.priority==='High').length} High`,   variant:'danger'  as const },
          { label:`${notices.filter(n=>n.priority==='Medium').length} Medium`,variant:'warning' as const },
          { label:`${notices.filter(n=>n.priority==='Low').length} Low`,      variant:'success' as const },
          { label:`${notices.filter(n=>n.type==='Exam').length} Exams`,      variant:'default' as const },
          { label:`${notices.filter(n=>n.type==='Event').length} Events`,     variant:'default' as const },
        ].map(chip => (
          <Badge key={chip.label} variant={chip.variant} style={{ padding:'5px 12px', fontSize:'var(--text-xs)' }}>{chip.label}</Badge>
        ))}
      </div>

      {/* Type filter tabs + search */}
      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:20, flexWrap:'wrap' }}>
        <div style={{ display:'flex', gap:6, flexWrap:'wrap', flex:1 }}>
          {types.map(t => (
            <button key={t} onClick={() => setFilter(t)} style={{
              padding:'5px 14px', borderRadius:'var(--radius-full)',
              fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', fontWeight:600,
              cursor:'pointer', border:'none',
              background: filter===t ? 'var(--color-primary)' : 'var(--color-bg-muted)',
              color:      filter===t ? '#fff' : 'var(--color-text-secondary)',
              transition: 'all var(--transition-fast)',
            }}>{t}</button>
          ))}
        </div>
        <div style={{ position:'relative', minWidth:220 }}>
          <span style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'var(--color-text-tertiary)', pointerEvents:'none', display:'flex' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          </span>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search notices…"
            style={{
              width:'100%', boxSizing:'border-box',
              padding:'6px 12px 6px 32px',
              border:'1px solid var(--color-border-light)',
              borderRadius:'var(--radius-full)',
              background:'var(--color-bg-surface)',
              fontSize:'var(--text-xs)', fontFamily:'var(--font-body)',
              color:'var(--color-text-primary)', outline:'none',
            }}
          />
        </div>
      </div>

      {loading && <p style={{ color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)', fontSize:'var(--text-sm)' }}>Loading…</p>}

      {/* Notice cards */}
      <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
        {filtered.map(n => {
          const ts  = TYPE_STYLE[n.type]   ?? TYPE_STYLE.General;
          const bc  = PRIORITY_BORDER[n.priority];
          const isExpanded = expanded === n._id;
          return (
            <div key={n._id} style={{
              background:   'var(--color-bg-surface)',
              border:       '1px solid var(--color-border-light)',
              borderLeft:   `4px solid ${bc}`,
              borderRadius: '0 var(--radius-lg) var(--radius-lg) 0',
              padding:      '16px 20px',
              transition:   'box-shadow var(--transition-base)',
              cursor:       'pointer',
            }}
            onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--shadow-md)'}
            onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'}
            onClick={() => setExpanded(isExpanded ? null : n._id)}
            >
              {/* Header row */}
              <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:12, marginBottom:10 }}>
                <div style={{ flex:1 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
                    <Bell size={14} color={bc} style={{ flexShrink:0 }} />
                    <div style={{ fontSize:'var(--text-md)', fontFamily:'var(--font-heading)', fontWeight:700, color:'var(--color-text-primary)', lineHeight:1.3 }}>{n.title}</div>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
                    <Badge variant={priorityVariant(n.priority)} dot>{n.priority}</Badge>
                    <span style={{ fontSize:'var(--text-xs)', fontFamily:'var(--font-heading)', fontWeight:600, padding:'2px 8px', borderRadius:'var(--radius-full)', background:ts.bg, color:ts.text }}>
                      {n.type}
                    </span>
                    <div style={{ display:'flex', alignItems:'center', gap:4, fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-body)' }}>
                      <Calendar size={11}/> {formatDate(n.createdAt)}
                    </div>
                    {(n as any).createdBy && (
                      <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-body)' }}>
                        · {(n as any).createdBy.name}
                      </div>
                    )}
                  </div>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:6, flexShrink:0 }}>
                  {role === 'admin' && (
                    <Button size="sm" variant="danger" onClick={(e) => { e.stopPropagation(); handleDelete(n._id); }}>Delete</Button>
                  )}
                  <div style={{ fontSize:'var(--text-xs)', color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)' }}>
                    {isExpanded ? '▲' : '▼'}
                  </div>
                </div>
              </div>

              {/* Body — expandable */}
              {isExpanded && (
                <div style={{
                  fontSize:    'var(--text-sm)',
                  fontFamily:  'var(--font-body)',
                  color:       'var(--color-text-secondary)',
                  lineHeight:  1.7,
                  paddingTop:  12,
                  borderTop:   '1px solid var(--color-border-light)',
                  marginTop:   4,
                  animation:   'fadeIn 0.2s ease',
                }}>
                  {n.body}
                </div>
              )}
            </div>
          );
        })}
        {!loading && filtered.length === 0 && (
          <div className="card" style={{ textAlign:'center', padding:40 }}>
            <p style={{ color:'var(--color-text-tertiary)', fontFamily:'var(--font-heading)', fontSize:'var(--text-sm)' }}>No notices for this filter.</p>
          </div>
        )}
      </div>

      <Modal open={modal} title="Post a Notice" onClose={() => setModal(false)}>
        <NoticeForm onSubmit={handleCreate} onCancel={() => setModal(false)} loading={saving} />
      </Modal>
    </div>
  );
}
