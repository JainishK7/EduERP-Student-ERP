import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input, Select } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import type { Course, CreateCourseDto } from '@/types';

const schema = z.object({
  courseId:   z.string().min(2, 'Course ID is required'),
  name:       z.string().min(3, 'Course name must be at least 3 characters'),
  department: z.string().min(1, 'Department is required'),
  credits:    z.coerce.number().min(1, 'Min 1 credit').max(6, 'Max 6 credits'),
  faculty:    z.string().min(2, 'Faculty name is required'),
});

type FormValues = z.infer<typeof schema>;

interface CourseFormProps {
  defaultValues?: Partial<Course>;
  onSubmit: (data: CreateCourseDto) => Promise<void>;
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

export function CourseForm({ defaultValues, onSubmit, onCancel, loading }: CourseFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      courseId:   defaultValues?.courseId   ?? '',
      name:       defaultValues?.name       ?? '',
      department: defaultValues?.department ?? 'Computer Science',
      credits:    defaultValues?.credits    ?? 3,
      faculty:    defaultValues?.faculty    ?? '',
    },
  });

  const submit = handleSubmit(async (values) => {
    await onSubmit(values as CreateCourseDto);
  });

  return (
    <form onSubmit={submit} noValidate>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          <Input
            label="Course ID"
            placeholder="e.g. CS301"
            error={errors.courseId?.message}
            {...register('courseId')}
          />
          <Select
            label="Credits"
            error={errors.credits?.message}
            options={[1, 2, 3, 4, 5, 6].map((c) => ({ value: c, label: `${c} credits` }))}
            {...register('credits')}
          />
        </div>
        <Input
          label="Course name"
          placeholder="e.g. Data Structures and Algorithms"
          error={errors.name?.message}
          {...register('name')}
        />
        <Select
          label="Department"
          error={errors.department?.message}
          options={DEPARTMENTS.map((d) => ({ value: d, label: d }))}
          {...register('department')}
        />
        <Input
          label="Faculty name"
          placeholder="e.g. Dr. Sharma"
          error={errors.faculty?.message}
          {...register('faculty')}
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
          {defaultValues?._id ? 'Save changes' : 'Add course'}
        </Button>
      </div>
    </form>
  );
}
