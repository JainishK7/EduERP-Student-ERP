import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input, Select, Textarea } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import type { CreateNoticeDto } from '@/types';

const schema = z.object({
  title:    z.string().min(5, 'Title must be at least 5 characters'),
  type:     z.enum(['General', 'Exam', 'Event', 'Academic']),
  priority: z.enum(['High', 'Medium', 'Low']),
  body:     z.string().min(10, 'Content must be at least 10 characters'),
});

type FormValues = z.infer<typeof schema>;

interface NoticeFormProps {
  onSubmit: (data: CreateNoticeDto) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export function NoticeForm({ onSubmit, onCancel, loading }: NoticeFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title:    '',
      type:     'General',
      priority: 'Medium',
      body:     '',
    },
  });

  const submit = handleSubmit(async (values) => {
    await onSubmit(values as CreateNoticeDto);
  });

  return (
    <form onSubmit={submit} noValidate>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <Input
          label="Notice title"
          placeholder="e.g. Mid-semester exam schedule announced"
          error={errors.title?.message}
          {...register('title')}
        />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
          <Select
            label="Type"
            error={errors.type?.message}
            options={[
              { value: 'General',  label: 'General'  },
              { value: 'Exam',     label: 'Exam'     },
              { value: 'Event',    label: 'Event'    },
              { value: 'Academic', label: 'Academic' },
            ]}
            {...register('type')}
          />
          <Select
            label="Priority"
            error={errors.priority?.message}
            options={[
              { value: 'High',   label: 'High'   },
              { value: 'Medium', label: 'Medium' },
              { value: 'Low',    label: 'Low'    },
            ]}
            {...register('priority')}
          />
        </div>

        <Textarea
          label="Content"
          placeholder="Write the notice content here..."
          rows={4}
          error={errors.body?.message}
          {...register('body')}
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
          Post notice
        </Button>
      </div>
    </form>
  );
}
