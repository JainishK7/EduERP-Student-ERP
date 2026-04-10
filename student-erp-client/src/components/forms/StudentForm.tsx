import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input, Select } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import type { Student, CreateStudentDto } from '@/types';

// ─── Zod schema ───────────────────────────────────────────────────────────────

const schema = z.object({
  studentId:  z.string().min(2, 'Student ID is required'),
  name:       z.string().min(2, 'Full name must be at least 2 characters'),
  email:      z.string().email('Enter a valid email address'),
  department: z.string().min(1, 'Department is required'),
  year:       z.coerce.number().min(1).max(4),
  cgpa:       z.coerce.number().min(0).max(10),
  status:     z.enum(['Active', 'Inactive']),
});

type FormValues = z.infer<typeof schema>;

// ─── Props ────────────────────────────────────────────────────────────────────

interface StudentFormProps {
  defaultValues?: Partial<Student>;
  onSubmit: (data: CreateStudentDto) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

const DEPARTMENTS = [
  'Computer Science',
  'Electronics',
  'Mechanical',
  'Civil',
  'Chemical',
  'Information Technology',
];

// ─── Component ────────────────────────────────────────────────────────────────

export function StudentForm({ defaultValues, onSubmit, onCancel, loading }: StudentFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      studentId:  defaultValues?.studentId  ?? '',
      name:       defaultValues?.name       ?? '',
      email:      defaultValues?.email      ?? '',
      department: defaultValues?.department ?? 'Computer Science',
      year:       defaultValues?.year       ?? 1,
      cgpa:       defaultValues?.cgpa       ?? 8.0,
      status:     defaultValues?.status     ?? 'Active',
    },
  });

  const submit = handleSubmit(async (values) => {
    await onSubmit(values as CreateStudentDto);
  });

  return (
    <form onSubmit={submit} noValidate>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
        <Input
          label="Student ID"
          placeholder="e.g. S001"
          error={errors.studentId?.message}
          {...register('studentId')}
        />
        <Input
          label="Full name"
          placeholder="e.g. Aarav Shah"
          error={errors.name?.message}
          {...register('name')}
        />
        <div style={{ gridColumn: '1 / -1' }}>
          <Input
            label="Email address"
            type="email"
            placeholder="student@edu.in"
            error={errors.email?.message}
            {...register('email')}
          />
        </div>
        <Select
          label="Department"
          error={errors.department?.message}
          options={DEPARTMENTS.map((d) => ({ value: d, label: d }))}
          {...register('department')}
        />
        <Select
          label="Year"
          error={errors.year?.message}
          options={[1, 2, 3, 4].map((y) => ({ value: y, label: `Year ${y}` }))}
          {...register('year')}
        />
        <Input
          label="CGPA"
          type="number"
          step="0.1"
          min="0"
          max="10"
          placeholder="e.g. 8.5"
          error={errors.cgpa?.message}
          {...register('cgpa')}
        />
        <Select
          label="Status"
          error={errors.status?.message}
          options={[
            { value: 'Active',   label: 'Active' },
            { value: 'Inactive', label: 'Inactive' },
          ]}
          {...register('status')}
        />
      </div>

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
          {defaultValues?._id ? 'Save changes' : 'Add student'}
        </Button>
      </div>
    </form>
  );
}
