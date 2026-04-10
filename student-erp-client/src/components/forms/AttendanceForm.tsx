import React, { useState } from 'react';
import { Select } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { initials } from '@/utils/helpers';
import type { Student, AttendanceStatus, Course, MarkAttendanceDto } from '@/types';

interface AttendanceFormProps {
  students: Student[];
  courses: Course[];
  onSubmit: (dto: MarkAttendanceDto) => Promise<void>;
  loading?: boolean;
}

const STATUS_OPTIONS = [
  { value: 'Present', label: 'Present' },
  { value: 'Absent',  label: 'Absent'  },
  { value: 'Late',    label: 'Late'    },
];

const STATUS_VARIANT: Record<AttendanceStatus, 'success' | 'danger' | 'warning'> = {
  Present: 'success',
  Absent:  'danger',
  Late:    'warning',
};

export function AttendanceForm({ students, courses, onSubmit, loading }: AttendanceFormProps) {
  const [courseId, setCourseId] = useState(courses[0]?._id ?? '');
  const [date,     setDate    ] = useState(new Date().toISOString().split('T')[0]);
  const [records,  setRecords ] = useState<Record<string, AttendanceStatus>>({});

  const setStatus = (studentId: string, status: AttendanceStatus) => {
    setRecords((prev) => ({ ...prev, [studentId]: status }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: MarkAttendanceDto = {
      courseId,
      date,
      records: students.map((s) => ({
        studentId: s._id,
        status:    records[s._id] ?? 'Present',
      })),
    };
    await onSubmit(payload);
  };

  const markedCount = Object.keys(records).length;

  return (
    <form onSubmit={handleSubmit}>
      {/* Controls */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '20px' }}>
        <Select
          label="Course"
          value={courseId}
          onChange={(e) => setCourseId(e.target.value)}
          options={courses.map((c) => ({ value: c._id, label: `${c.courseId} – ${c.name}` }))}
        />
        <div>
          <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)', display: 'block', marginBottom: '4px' }}>
            Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={{
              padding: '7px 10px',
              border: '1px solid var(--color-border-medium)',
              borderRadius: 'var(--radius-md)',
              fontSize: '13px',
              background: 'var(--color-bg-surface)',
              color: 'var(--color-text-primary)',
              width: '100%',
            }}
          />
        </div>
      </div>

      {/* Student rows */}
      <div
        style={{
          border: '1px solid var(--color-border-light)',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
          marginBottom: '16px',
        }}
      >
        {/* Table header */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto',
            padding: '8px 14px',
            background: 'var(--color-bg-muted)',
            borderBottom: '1px solid var(--color-border-light)',
            fontSize: '11px',
            fontWeight: 500,
            color: 'var(--color-text-secondary)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
        >
          <span>Student</span>
          <span>Status</span>
        </div>

        {students.map((student, idx) => {
          const status = records[student._id] ?? 'Present';
          return (
            <div
              key={student._id}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr auto',
                alignItems: 'center',
                padding: '10px 14px',
                borderBottom: idx < students.length - 1 ? '1px solid var(--color-border-light)' : 'none',
              }}
            >
              {/* Student info */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  style={{
                    width: 30, height: 30, borderRadius: '50%',
                    background: 'var(--color-info-bg)', color: 'var(--color-info-text)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '11px', fontWeight: 500, flexShrink: 0,
                  }}
                >
                  {initials(student.name)}
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 500 }}>{student.name}</div>
                  <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>
                    {student.studentId}
                  </div>
                </div>
              </div>

              {/* Status toggle buttons */}
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStatus(student._id, opt.value as AttendanceStatus)}
                    style={{
                      padding: '4px 10px',
                      fontSize: '12px',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      border: '1px solid transparent',
                      fontWeight: status === opt.value ? 500 : 400,
                      background:
                        status === opt.value
                          ? opt.value === 'Present'
                            ? 'var(--color-success-bg)'
                            : opt.value === 'Absent'
                            ? 'var(--color-danger-bg)'
                            : 'var(--color-warning-bg)'
                          : 'var(--color-bg-muted)',
                      color:
                        status === opt.value
                          ? opt.value === 'Present'
                            ? 'var(--color-success-text)'
                            : opt.value === 'Absent'
                            ? 'var(--color-danger-text)'
                            : 'var(--color-warning-text)'
                          : 'var(--color-text-secondary)',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: '12px', color: 'var(--color-text-tertiary)' }}>
          {markedCount} of {students.length} marked
        </span>
        <Button type="submit" variant="primary" loading={loading}>
          Save attendance
        </Button>
      </div>
    </form>
  );
}
