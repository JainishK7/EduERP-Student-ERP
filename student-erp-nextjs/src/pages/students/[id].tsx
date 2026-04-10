import React from 'react';
import type { GetServerSideProps, InferGetServerSidePropsType } from 'next';
import Link from 'next/link';
import { Badge } from '@/components/common/Badge';
import { requireAuth, getTokenFromContext } from '@/lib/auth';
import { fetchFromExpress } from '@/lib/api';
import type { Student, Grade, AttendanceSummary, ApiResponse } from '@/types';

/**
 * pages/students/[id].tsx
 * ─────────────────────────────────────────────────────────────
 * Rendering strategy: SSR dynamic route.
 *
 * The [id] in the filename is a URL parameter.
 * Next.js passes it as context.params.id to getServerSideProps.
 * Three parallel fetch calls run server-side:
 *   - GET /students/:id
 *   - GET /grades/student/:id
 *   - GET /attendance/student/:id
 */
export const getServerSideProps: GetServerSideProps = async (context) => {
  const authRedirect = requireAuth(context);
  if (authRedirect) return authRedirect;

  const token = getTokenFromContext(context)!;
  const { id } = context.params as { id: string };

  try {
    const [studentRes, gradesRes, attendanceRes] = await Promise.all([
      fetchFromExpress<ApiResponse<Student>>(`/students/${id}`, { token }),
      fetchFromExpress<ApiResponse<Grade[]>>(`/grades/student/${id}`, { token }),
      fetchFromExpress<ApiResponse<AttendanceSummary[]>>(`/attendance/student/${id}`, { token }),
    ]);

    return {
      props: {
        student:    studentRes.data,
        grades:     gradesRes.data,
        attendance: attendanceRes.data,
      },
    };
  } catch {
    return { notFound: true };
  }
};

type Props = InferGetServerSidePropsType<typeof getServerSideProps>;

export default function StudentDetailPage({ student, grades, attendance }: Props) {
  const gpa = grades.length
    ? (grades.reduce((s: number, g: Grade) => s + g.gradePoints, 0) / grades.length).toFixed(2)
    : '—';

  const avgAtt = attendance.length
    ? Math.round(attendance.reduce((s: number, a: AttendanceSummary) => s + a.percentage, 0) / attendance.length)
    : 0;

  return (
    <div>
      <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h2>Student Profile</h2>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 3 }}>
            {student.department} · Year {student.year}
          </p>
        </div>
        <Link href="/students" className="btn">← Back to list</Link>
      </div>

      {/* Profile card */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 20 }}>
        <div style={{
          width: 52, height: 52, borderRadius: '50%',
          background: 'var(--color-info-bg)', color: 'var(--color-info-text)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18, fontWeight: 500, flexShrink: 0,
        }}>
          {student.name.split(' ').map((w: string) => w[0]).join('').toUpperCase()}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 3 }}>
            <h2 style={{ fontSize: 18 }}>{student.name}</h2>
            <Badge variant={student.status === 'Active' ? 'success' : 'warning'}>{student.status}</Badge>
          </div>
          <div style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
            {student.studentId} · {student.email}
          </div>
        </div>
        {[
          { label: 'CGPA',    value: student.cgpa },
          { label: 'GPA',     value: gpa },
          { label: 'Avg Att.',value: `${avgAtt}%` },
        ].map((stat) => (
          <div key={stat.label} style={{ textAlign: 'center', padding: '0 20px', borderLeft: '1px solid var(--color-border-light)' }}>
            <div style={{ fontSize: 20, fontWeight: 500 }}>{stat.value}</div>
            <div style={{ fontSize: 11, color: 'var(--color-text-tertiary)', marginTop: 2 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        {/* Grades */}
        <div className="card">
          <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 14 }}>Grades this semester</div>
          {grades.length === 0 && <p style={{ fontSize: 13, color: 'var(--color-text-tertiary)' }}>No grades recorded.</p>}
          {grades.map((g: Grade) => (
            <div key={g._id} style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{g.course.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--color-text-tertiary)' }}>{g.course.courseId}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <Badge variant="info">{g.grade}</Badge>
                  <div style={{ fontSize: 11, color: 'var(--color-text-tertiary)', marginTop: 2 }}>{g.gradePoints}/10 pts</div>
                </div>
              </div>
              <div style={{ height: 5, background: 'var(--color-bg-muted)', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${(g.gradePoints / 10) * 100}%`, background: 'var(--color-primary)', borderRadius: 3 }} />
              </div>
            </div>
          ))}
        </div>

        {/* Attendance */}
        <div className="card">
          <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 14 }}>Attendance breakdown</div>
          {attendance.length === 0 && <p style={{ fontSize: 13, color: 'var(--color-text-tertiary)' }}>No attendance data.</p>}
          {attendance.map((a: AttendanceSummary) => (
            <div key={a.courseId} style={{ padding: '10px 0', borderBottom: '1px solid var(--color-border-light)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{a.courseName}</div>
                  <div style={{ fontSize: 11, color: 'var(--color-text-tertiary)' }}>
                    {a.present} present · {a.absent} absent · {a.late} late
                  </div>
                </div>
                <Badge variant={a.percentage >= 75 ? 'success' : a.percentage >= 60 ? 'warning' : 'danger'}>
                  {a.percentage}%
                </Badge>
              </div>
              <div style={{ height: 5, background: 'var(--color-bg-muted)', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', width: `${a.percentage}%`, borderRadius: 3,
                  background: a.percentage >= 75 ? '#639922' : '#E24B4A',
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
