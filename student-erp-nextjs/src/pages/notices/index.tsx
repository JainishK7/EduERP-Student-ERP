import React from 'react';
import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import { useRouter } from 'next/router';
import { Badge } from '@/components/common/Badge';
import { requireAuth, getTokenFromContext } from '@/lib/auth';
import { fetchFromExpress } from '@/lib/api';
import type { Notice, PaginatedResponse, NoticePriority } from '@/types';

/**
 * pages/notices/index.tsx
 * ─────────────────────────────────────────────────────────────
 * Rendering strategy: SSR via getServerSideProps.
 *
 * Notices are time-sensitive (new ones appear often) so SSR ensures
 * users always see the latest data. Filter by priority and type is
 * handled via query params — changing a filter reloads the page
 * and getServerSideProps re-runs with the new params.
 */
export const getServerSideProps: GetServerSideProps = async (context) => {
  const authRedirect = requireAuth(context);
  if (authRedirect) return authRedirect;

  const token    = getTokenFromContext(context)!;
  const priority = (context.query.priority as string) ?? '';
  const type     = (context.query.type     as string) ?? '';
  const page     = parseInt((context.query.page as string) ?? '1', 10);

  try {
    const params = new URLSearchParams({ page: String(page), limit: '10' });
    if (priority) params.set('priority', priority);
    if (type)     params.set('type', type);

    const result = await fetchFromExpress<PaginatedResponse<Notice>>(
      `/notices?${params.toString()}`,
      { token },
    );

    return {
      props: { notices: result.data, total: result.total, priority, type, page },
    };
  } catch {
    return { props: { notices: [], total: 0, priority, type, page } };
  }
};

type Props = InferGetServerSidePropsType<typeof getServerSideProps>;

const PRIORITY_VARIANT: Record<NoticePriority, 'danger' | 'warning' | 'success'> = {
  High: 'danger', Medium: 'warning', Low: 'success',
};

export default function NoticesPage({ notices, total, priority, type, page }: Props) {
  const router = useRouter();

  const applyFilter = (key: string, value: string) => {
    router.push({ pathname: '/notices', query: { ...router.query, [key]: value || undefined, page: 1 } });
  };

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h2>Notices &amp; Announcements</h2>
        <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 3 }}>
          {total} announcements
        </p>
      </div>

      {/* Filters — changing them triggers a new getServerSideProps call */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <div>
          <label style={{ fontSize: 11, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 3 }}>Priority</label>
          <select
            value={priority}
            onChange={(e) => applyFilter('priority', e.target.value)}
            style={{
              padding: '6px 10px', borderRadius: 'var(--radius-md)', fontSize: 13,
              border: '1px solid var(--color-border-medium)',
              background: 'var(--color-bg-surface)',
            }}
          >
            <option value="">All priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
        <div>
          <label style={{ fontSize: 11, color: 'var(--color-text-secondary)', display: 'block', marginBottom: 3 }}>Type</label>
          <select
            value={type}
            onChange={(e) => applyFilter('type', e.target.value)}
            style={{
              padding: '6px 10px', borderRadius: 'var(--radius-md)', fontSize: 13,
              border: '1px solid var(--color-border-medium)',
              background: 'var(--color-bg-surface)',
            }}
          >
            <option value="">All types</option>
            <option value="General">General</option>
            <option value="Exam">Exam</option>
            <option value="Event">Event</option>
            <option value="Academic">Academic</option>
          </select>
        </div>
      </div>

      {/* Notice cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {notices.length === 0 && (
          <div style={{ textAlign: 'center', padding: 32, color: 'var(--color-text-tertiary)', fontSize: 13 }}>
            No notices found.
          </div>
        )}
        {notices.map((n: Notice) => (
          <div
            key={n._id}
            style={{
              background: 'var(--color-bg-surface)',
              border: '1px solid var(--color-border-light)',
              borderLeft: '4px solid #378ADD',
              borderRadius: '0 var(--radius-lg) var(--radius-lg) 0',
              padding: '16px 20px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8, gap: 12 }}>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{n.title}</div>
              <Badge variant={PRIORITY_VARIANT[n.priority]}>{n.priority}</Badge>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
              <span style={{
                fontSize: 11, fontWeight: 500, padding: '2px 8px',
                borderRadius: 'var(--radius-full)',
                background: 'var(--color-info-bg)', color: 'var(--color-info-text)',
              }}>
                {n.type}
              </span>
              <span style={{ fontSize: 11, color: 'var(--color-text-tertiary)' }}>
                {new Date(n.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
              {n.createdBy && (
                <span style={{ fontSize: 11, color: 'var(--color-text-tertiary)' }}>
                  · {n.createdBy.name}
                </span>
              )}
            </div>
            <p style={{ fontSize: 13, lineHeight: 1.6 }}>{n.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
