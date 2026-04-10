import React from 'react';
import type { GetStaticProps, InferGetStaticPropsType } from 'next';
import { Badge } from '@/components/common/Badge';
import type { Course, PaginatedResponse } from '@/types';

/**
 * pages/courses/index.tsx
 * ─────────────────────────────────────────────────────────────
 * Rendering strategy: SSG (Static Site Generation) + ISR.
 *
 * getStaticProps runs at BUILD TIME — not on every request.
 * The page HTML is pre-generated and served as a static file.
 *
 * revalidate: 60 enables ISR (Incremental Static Regeneration):
 *   After 60 seconds, Next.js regenerates the page in the background
 *   on the next request. Users always see a fast cached version.
 *
 * Why SSG for courses? Course data changes infrequently (admins add/edit
 * courses rarely) so serving a cached static page is much faster than
 * hitting the database on every request.
 *
 * Note: getStaticProps does NOT have access to the request or cookies.
 * If you needed auth here, you would use getServerSideProps instead.
 */
export const getStaticProps: GetStaticProps = async () => {
  const API_URL = process.env.API_URL ?? 'http://localhost:5000/api';

  try {
    // No auth token — courses are public data in this implementation
    const res  = await fetch(`${API_URL}/courses?limit=50`);
    const data = await res.json() as PaginatedResponse<Course>;

    return {
      props: {
        courses:       data.data ?? [],
        total:         data.total ?? 0,
        generatedAt:   new Date().toISOString(),
      },
      // ISR: regenerate this page at most once every 60 seconds
      revalidate: 60,
    };
  } catch {
    return {
      props: { courses: [], total: 0, generatedAt: new Date().toISOString() },
      revalidate: 60,
    };
  }
};

type Props = InferGetStaticPropsType<typeof getStaticProps>;

export default function CoursesPage({ courses, total, generatedAt }: Props) {
  const builtAt = new Date(generatedAt).toLocaleString('en-IN', {
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    day: 'numeric', month: 'short',
  });

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h2>Courses</h2>
        <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 3 }}>
          {total} courses · {new Set(courses.map((c: Course) => c.department)).size} departments
        </p>
      </div>

      {/* SSG/ISR indicator — shows the build time to demonstrate static generation */}
      <div
        style={{
          background: 'var(--color-info-bg)', color: 'var(--color-info-text)',
          padding: '8px 14px', borderRadius: 'var(--radius-md)',
          fontSize: 12, marginBottom: 20,
          display: 'flex', alignItems: 'center', gap: 8,
        }}
      >
        <span style={{ fontWeight: 500 }}>SSG + ISR</span>
        This page was statically generated at build time and revalidates every 60 seconds.
        Last built: <strong>{builtAt}</strong>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table>
          <thead>
            <tr>
              <th>Course ID</th>
              <th>Course Name</th>
              <th>Department</th>
              <th>Credits</th>
              <th>Faculty</th>
              <th>Enrolled</th>
            </tr>
          </thead>
          <tbody>
            {courses.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--color-text-tertiary)' }}>
                  No courses found. Is the backend running?
                </td>
              </tr>
            )}
            {courses.map((c: Course) => (
              <tr key={c._id}>
                <td>
                  <span style={{
                    fontFamily: 'monospace', fontSize: 12,
                    background: 'var(--color-bg-muted)',
                    padding: '2px 7px', borderRadius: 4,
                  }}>
                    {c.courseId}
                  </span>
                </td>
                <td style={{ fontWeight: 500 }}>{c.name}</td>
                <td>{c.department}</td>
                <td>{c.credits} cr</td>
                <td style={{ color: 'var(--color-text-secondary)' }}>{c.faculty}</td>
                <td><Badge variant="info">{c.enrolledCount} students</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
