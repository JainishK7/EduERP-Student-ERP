import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Select } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import type { Grade, LetterGrade } from '@/types';

const LETTER_GRADES: LetterGrade[] = ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F'];

const schema = z.object({
  grade: z.enum(['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F']),
});

type FormValues = z.infer<typeof schema>;

interface GradeFormProps {
  gradeRecord: Grade;
  onSubmit: (id: string, grade: LetterGrade) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export function GradeForm({ gradeRecord, onSubmit, onCancel, loading }: GradeFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { grade: gradeRecord.grade },
  });

  const submit = handleSubmit(async ({ grade }) => {
    await onSubmit(gradeRecord._id, grade as LetterGrade);
  });

  return (
    <form onSubmit={submit}>
      {/* Info row */}
      <div
        style={{
          background: 'var(--color-bg-muted)',
          borderRadius: 'var(--radius-md)',
          padding: '12px 14px',
          marginBottom: '16px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '8px',
          fontSize: '13px',
        }}
      >
        <div>
          <span style={{ color: 'var(--color-text-tertiary)', fontSize: '11px' }}>Student</span>
          <div style={{ fontWeight: 500 }}>{gradeRecord.student.name}</div>
        </div>
        <div>
          <span style={{ color: 'var(--color-text-tertiary)', fontSize: '11px' }}>Course</span>
          <div style={{ fontWeight: 500 }}>{gradeRecord.course.name}</div>
        </div>
        <div>
          <span style={{ color: 'var(--color-text-tertiary)', fontSize: '11px' }}>Semester</span>
          <div>{gradeRecord.semester}</div>
        </div>
        <div>
          <span style={{ color: 'var(--color-text-tertiary)', fontSize: '11px' }}>Current grade</span>
          <div style={{ fontWeight: 500, color: 'var(--color-primary)' }}>{gradeRecord.grade}</div>
        </div>
      </div>

      <Select
        label="New grade"
        error={errors.grade?.message}
        options={LETTER_GRADES.map((g) => ({ value: g, label: g }))}
        {...register('grade')}
      />

      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '8px',
          marginTop: '20px',
          paddingTop: '16px',
          borderTop: '1px solid var(--color-border-light)',
        }}
      >
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" loading={loading}>
          Update grade
        </Button>
      </div>
    </form>
  );
}
