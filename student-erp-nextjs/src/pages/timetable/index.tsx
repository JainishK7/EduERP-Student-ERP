import React from 'react';
import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import { requireAuth, getTokenFromContext } from '@/lib/auth';
import { fetchFromExpress } from '@/lib/api';
import type { TimetableEntry } from '@/types';

/**
 * pages/timetable/index.tsx
 * Strategy: SSR — timetable data is user-specific (role-filtered by server)
 * and changes when admin adds/edits entries, so we fetch on every request.
 */
export const getServerSideProps: GetServerSideProps = async (context) => {
  const authRedirect = requireAuth(context);
  if (authRedirect) return authRedirect;
  const token    = getTokenFromContext(context)!;
  const semester = (context.query.semester as string) ?? 'Semester VI';

  try {
    const data = await fetchFromExpress<{ success: boolean; data: TimetableEntry[] }>(
      `/timetable?semester=${encodeURIComponent(semester)}`,
      { token },
    );
    return { props: { entries: data.data ?? [], semester } };
  } catch {
    return { props: { entries: [], semester } };
  }
};

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const TYPE_COLOR: Record<string, string> = {
  Lecture:'#EFF6FF', Lab:'#ECFDF5', Tutorial:'#FFFBEB',
};
const TYPE_TEXT: Record<string, string> = {
  Lecture:'#1E3A5F', Lab:'#059669', Tutorial:'#D97706',
};
const SEMESTERS = ['Semester I','Semester II','Semester III','Semester IV','Semester V','Semester VI','Semester VII','Semester VIII'];

type Props = InferGetServerSidePropsType<typeof getServerSideProps>;

export default function TimetablePage({ entries, semester }: Props) {
  const byDay: Record<string, TimetableEntry[]> = {};
  for (const d of DAYS) byDay[d] = [];
  for (const e of (entries as TimetableEntry[])) {
    if (byDay[e.day]) byDay[e.day].push(e);
  }
  const activeDays = DAYS.filter(d => byDay[d].length > 0);

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <div>
          <h2>Timetable</h2>
          <p style={{ fontSize:13, color:'var(--color-text-secondary)', marginTop:3 }}>
            {(entries as TimetableEntry[]).length} classes · {semester}
          </p>
        </div>
        {/* Semester filter — GET form */}
        <form method="GET">
          <select name="semester" defaultValue={semester}
            style={{ padding:'7px 12px', border:'1px solid var(--color-border-medium)', borderRadius:'var(--radius-md)', fontSize:13, background:'var(--color-bg-surface)', cursor:'pointer' }}
            onChange={e => (e.currentTarget.form as HTMLFormElement).submit()}
          >
            {SEMESTERS.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </form>
      </div>

      {(entries as TimetableEntry[]).length === 0 && (
        <div style={{ textAlign:'center', padding:'48px 0', color:'var(--color-text-secondary)', fontSize:14 }}>
          No timetable entries for {semester}.
        </div>
      )}

      {(entries as TimetableEntry[]).length > 0 && (
        <>
          {activeDays.map(day => (
            <div key={day} style={{ marginBottom:20 }}>
              <div style={{ fontWeight:700, fontSize:13, color:'var(--color-text-secondary)', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:8, paddingBottom:6, borderBottom:'1px solid var(--color-border-light)' }}>
                {day} — {byDay[day].length} class{byDay[day].length !== 1 ? 'es' : ''}
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))', gap:10 }}>
                {byDay[day].sort((a,b) => a.startTime.localeCompare(b.startTime)).map(e => (
                  <div key={e._id} style={{
                    background: TYPE_COLOR[e.type] ?? '#F8FAFC',
                    borderLeft: `4px solid ${TYPE_TEXT[e.type] ?? '#1E3A5F'}`,
                    borderRadius:'var(--radius-md)', padding:'12px 14px',
                  }}>
                    <div style={{ fontWeight:700, fontSize:13, color: TYPE_TEXT[e.type] ?? '#1E3A5F', marginBottom:4 }}>
                      {(e.course as any)?.courseId ?? ''} · {e.type}
                    </div>
                    <div style={{ fontSize:13, fontWeight:500, color:'var(--color-text-primary)', marginBottom:4 }}>
                      {(e.course as any)?.name ?? '—'}
                    </div>
                    <div style={{ fontSize:12, color:'var(--color-text-secondary)' }}>
                      {e.startTime}–{e.endTime} &nbsp;·&nbsp; {e.room}
                    </div>
                    {(e.course as any)?.faculty && (
                      <div style={{ fontSize:11, color:'var(--color-text-tertiary)', marginTop:4 }}>
                        {(e.course as any).faculty}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
