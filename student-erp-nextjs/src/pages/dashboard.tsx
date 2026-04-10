import React from 'react';
import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import Link from 'next/link';
import { MetricCard, Badge } from '@/components/common/Badge';
import { requireAuth, getTokenFromContext, getUserFromContext } from '@/lib/auth';
import { fetchFromExpress } from '@/lib/api';
import type { AdminDashboardData, StudentDashboardData } from '@/types';

/**
 * pages/dashboard.tsx
 * ─────────────────────────────────────────────────────────────
 * Rendering strategy: SSR via getServerSideProps.
 *
 * On every request:
 *  1. Reads the JWT cookie server-side (never exposed to browser).
 *  2. Calls the Express backend from the Next.js server.
 *  3. Returns fully-rendered HTML to the browser — great for SEO
 *     and avoids loading spinners for the initial data.
 *  4. Redirects to /login if no token is found.
 */
export const getServerSideProps: GetServerSideProps = async (context) => {
  // requireAuth redirects to /login if no token cookie
  const authRedirect = requireAuth(context);
  if (authRedirect) return authRedirect;

  const token = getTokenFromContext(context)!;
  const user  = getUserFromContext(context);

  try {
    const endpoint = user?.role === 'admin'
      ? '/dashboard/admin'
      : '/dashboard/student';

    const result = await fetchFromExpress<{ success: boolean; data: AdminDashboardData | StudentDashboardData }>(
      endpoint,
      { token },
    );

    return {
      props: {
        dashboardData: result.data,
        role:          user?.role ?? 'student',
        userName:      user?.name ?? '',
      },
    };
  } catch {
    // If the Express backend is down, still render with empty data
    return {
      props: { dashboardData: null, role: user?.role ?? 'student', userName: user?.name ?? '' },
    };
  }
};

type Props = InferGetServerSidePropsType<typeof getServerSideProps>;

export default function DashboardPage({ dashboardData, role, userName }: Props) {
  if (!dashboardData) {
    return (
      <div>
        <h2 style={{ marginBottom: 8 }}>Dashboard</h2>
        <p style={{ color: 'var(--color-danger-text)', fontSize: 13 }}>
          Could not load dashboard data. Ensure the backend is running on port 5000.
        </p>
      </div>
    );
  }

  if (role === 'admin') {
    const d = dashboardData as AdminDashboardData;
    return (
      <div>
        {/* Page header */}
        <div style={{ marginBottom: 20 }}>
          <h2>Dashboard</h2>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 3 }}>
            Academic year 2025-26 · Semester VI
          </p>
        </div>

        {/* Metrics grid — data came from SSR, no loading state needed */}
        <div className="grid-4" style={{ marginBottom: 20 }}>
          <MetricCard label="Total students"   value={d.stats.totalStudents}      delta="Enrolled"          deltaVariant="info"    />
          <MetricCard label="Active students"  value={d.stats.activeStudents}     delta="Current"           deltaVariant="success" />
          <MetricCard label="Courses"          value={d.stats.totalCourses}       delta="All departments"   deltaVariant="info"    />
          <MetricCard label="Avg attendance"   value={`${d.stats.avgAttendance}%`} delta={d.stats.avgAttendance >= 75 ? 'Above threshold' : 'Below threshold'} deltaVariant={d.stats.avgAttendance >= 75 ? 'success' : 'danger'} />
        </div>

        <div className="grid-2">
          {/* Recent students */}
          <div className="card">
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 14, display: 'flex', justifyContent: 'space-between' }}>
              Recent students
              <Link href="/students" style={{ fontSize: 12, color: 'var(--color-primary)' }}>
                View all →
              </Link>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Dept</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {d.recentStudents.map((s) => (
                  <tr key={s._id}>
                    <td>
                      <Link href={`/students/${s._id}`} style={{ color: 'var(--color-primary)', fontSize: 13 }}>
                        {s.name}
                      </Link>
                      <div style={{ fontSize: 11, color: 'var(--color-text-tertiary)' }}>{s.studentId}</div>
                    </td>
                    <td style={{ fontSize: 12 }}>{s.department.split(' ')[0]}</td>
                    <td>
                      <Badge variant={s.status === 'Active' ? 'success' : 'warning'}>{s.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Recent notices */}
          <div className="card">
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 14, display: 'flex', justifyContent: 'space-between' }}>
              Latest notices
              <Link href="/notices" style={{ fontSize: 12, color: 'var(--color-primary)' }}>
                View all →
              </Link>
            </div>
            {d.recentNotices.map((n) => (
              <div
                key={n._id}
                style={{
                  borderLeft: '3px solid #378ADD', paddingLeft: 12, marginBottom: 12,
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 500 }}>{n.title}</div>
                <div style={{ display: 'flex', gap: 6, marginTop: 3 }}>
                  <Badge variant={n.priority === 'High' ? 'danger' : n.priority === 'Medium' ? 'warning' : 'success'}>
                    {n.priority}
                  </Badge>
                  <span style={{ fontSize: 11, color: 'var(--color-text-tertiary)' }}>
                    {new Date(n.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Student dashboard
  const d = dashboardData as StudentDashboardData;
  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h2>Hello, {userName.split(' ')[0]}</h2>
        <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 3 }}>
          Semester VI · Your academic summary
        </p>
      </div>

      <div className="grid-3" style={{ marginBottom: 20 }}>
        <MetricCard label="GPA"              value={d.stats.gpa}                delta="Out of 10"        deltaVariant="info"    />
        <MetricCard label="Avg attendance"   value={`${d.stats.avgAttendance}%`} delta={d.stats.avgAttendance >= 75 ? 'Regular' : 'At risk'} deltaVariant={d.stats.avgAttendance >= 75 ? 'success' : 'danger'} />
        <MetricCard label="Enrolled courses" value={d.stats.enrolledCourses}    delta="This semester"    deltaVariant="default" />
      </div>

      <div className="grid-2">
        <div className="card">
          <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 14 }}>My grades</div>
          {d.grades.map((g) => (
            <div key={g._id} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 13 }}>{g.course.name}</span>
                <Badge variant="info">{g.grade}</Badge>
              </div>
              <div style={{ height: 5, background: 'var(--color-bg-muted)', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${(g.gradePoints / 10) * 100}%`, background: 'var(--color-primary)', borderRadius: 3 }} />
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 14 }}>Attendance</div>
          {d.attendanceSummary.map((a) => (
            <div key={a.courseId} style={{ padding: '8px 0', borderBottom: '1px solid var(--color-border-light)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 13 }}>{a.courseName}</span>
                <Badge variant={a.percentage >= 75 ? 'success' : a.percentage >= 60 ? 'warning' : 'danger'}>
                  {a.percentage}%
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
