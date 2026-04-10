import React from 'react';
import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import Link from 'next/link';
import { Badge } from '@/components/common/Badge';
import { requireAuth, getTokenFromContext } from '@/lib/auth';
import { fetchFromExpress } from '@/lib/api';
import type { Student, PaginatedResponse } from '@/types';

/**
 * pages/students/index.tsx
 * ─────────────────────────────────────────────────────────────
 * Rendering strategy: SSR via getServerSideProps.
 *
 * Student data changes frequently (adds, edits, deletions) so we
 * fetch on every request. The search query param is also handled
 * server-side — the Express backend does the filtering.
 */
export const getServerSideProps: GetServerSideProps = async (context) => {
  const authRedirect = requireAuth(context);
  if (authRedirect) return authRedirect;

  const token  = getTokenFromContext(context)!;
  const search = (context.query.search as string) ?? '';
  const page   = parseInt((context.query.page as string) ?? '1', 10);

  try {
    const params = new URLSearchParams({ page: String(page), limit: '10' });
    if (search) params.set('search', search);

    const result = await fetchFromExpress<PaginatedResponse<Student>>(
      `/students?${params.toString()}`,
      { token },
    );

    return {
      props: {
        students: result.data,
        total:    result.total,
        page,
        search,
      },
    };
  } catch {
    return { props: { students: [], total: 0, page: 1, search } };
  }
};

type Props = InferGetServerSidePropsType<typeof getServerSideProps>;

export default function StudentsPage({ students, total, page, search }: Props) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <h2>Student Management</h2>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 3 }}>
            {total} students enrolled
          </p>
        </div>
      </div>

      {/* Search — reloads the page via GET so getServerSideProps re-runs */}
      <form method="GET" style={{ marginBottom: 16 }}>
        <input
          name="search"
          defaultValue={search}
          placeholder="Search by name or ID…"
          style={{
            padding: '7px 12px', width: 260,
            border: '1px solid var(--color-border-medium)',
            borderRadius: 'var(--radius-md)', fontSize: 13,
            background: 'var(--color-bg-surface)',
          }}
        />
        <button type="submit" className="btn" style={{ marginLeft: 8 }}>Search</button>
        {search && (
          <Link href="/students" style={{ marginLeft: 8, fontSize: 12, color: 'var(--color-text-secondary)' }}>
            Clear
          </Link>
        )}
      </form>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Department</th>
              <th>Year</th>
              <th>CGPA</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: 32, color: 'var(--color-text-tertiary)' }}>
                  No students found.
                </td>
              </tr>
            )}
            {students.map((s: Student) => (
              <tr key={s._id}>
                <td>
                  <Link href={`/students/${s._id}`} style={{ fontWeight: 500, fontSize: 13, color: 'var(--color-primary)' }}>
                    {s.name}
                  </Link>
                  <div style={{ fontSize: 11, color: 'var(--color-text-tertiary)' }}>
                    {s.studentId} · {s.email}
                  </div>
                </td>
                <td>{s.department}</td>
                <td>Year {s.year}</td>
                <td>{s.cgpa}</td>
                <td><Badge variant={s.status === 'Active' ? 'success' : 'warning'}>{s.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {total > 10 && (
        <div style={{ display: 'flex', gap: 8, marginTop: 16, justifyContent: 'center' }}>
          {page > 1 && (
            <Link href={`/students?page=${page - 1}&search=${search}`} className="btn">
              ← Previous
            </Link>
          )}
          <span style={{ padding: '7px 14px', fontSize: 13, color: 'var(--color-text-secondary)' }}>
            Page {page} of {Math.ceil(total / 10)}
          </span>
          {page < Math.ceil(total / 10) && (
            <Link href={`/students?page=${page + 1}&search=${search}`} className="btn">
              Next →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
