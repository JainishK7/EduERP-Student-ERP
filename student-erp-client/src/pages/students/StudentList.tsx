import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/common/MetricCard';
import { Table } from '@/components/common/Table';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { StudentForm } from '@/components/forms/StudentForm';
import { studentsApi } from '@/api/students.api';
import { useToast } from '@/context/ToastContext';
import { statusVariant, initials } from '@/utils/helpers';
import type { Student, CreateStudentDto, Column } from '@/types';

export function StudentList() {
  const [students,  setStudents ] = useState<Student[]>([]);
  const [total,     setTotal    ] = useState(0);
  const [loading,   setLoading  ] = useState(true);
  const [search,    setSearch   ] = useState('');
  const [modal,     setModal    ] = useState<'add' | 'edit' | null>(null);
  const [selected,  setSelected ] = useState<Student | null>(null);
  const [saving,    setSaving   ] = useState(false);
  const toast    = useToast();
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await studentsApi.getAll({ search });
      setStudents(res.data);
      setTotal(res.total);
    } catch {
      toast('Failed to load students.', 'danger');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async (dto: CreateStudentDto) => {
    setSaving(true);
    try {
      await studentsApi.create(dto);
      toast('Student added successfully.', 'success');
      setModal(null);
      load();
    } catch {
      toast('Failed to add student.', 'danger');
    } finally { setSaving(false); }
  };

  const handleEdit = async (dto: CreateStudentDto) => {
    if (!selected) return;
    setSaving(true);
    try {
      await studentsApi.update(selected._id, dto);
      toast('Student updated successfully.', 'success');
      setModal(null);
      setSelected(null);
      load();
    } catch {
      toast('Failed to update student.', 'danger');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Remove this student? This cannot be undone.')) return;
    try {
      await studentsApi.remove(id);
      toast('Student removed.', 'success');
      load();
    } catch {
      toast('Failed to remove student.', 'danger');
    }
  };

  const columns: Column<Student>[] = [
    {
      key: 'name', header: 'Student',
      render: (s) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
              background: 'var(--color-info-bg)', color: 'var(--color-info-text)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '11px', fontWeight: 500,
            }}
          >
            {initials(s.name)}
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 500 }}>{s.name}</div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-tertiary)' }}>
              {s.studentId} · {s.email}
            </div>
          </div>
        </div>
      ),
    },
    { key: 'department', header: 'Department' },
    { key: 'year',       header: 'Year', render: (s) => `Year ${s.year}` },
    { key: 'cgpa',       header: 'CGPA' },
    {
      key: 'status', header: 'Status',
      render: (s) => <Badge variant={statusVariant(s.status)}>{s.status}</Badge>,
    },
    {
      key: 'actions', header: '', width: '160px',
      render: (s) => (
        <div style={{ display: 'flex', gap: '6px' }}>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => navigate(`/students/${s._id}`)}
          >
            View
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => { setSelected(s); setModal('edit'); }}
          >
            Edit
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => handleDelete(s._id)}
          >
            Remove
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Student Management"
        subtitle={`${total} students enrolled`}
        action={
          <Button variant="primary" onClick={() => { setSelected(null); setModal('add'); }}>
            + Add student
          </Button>
        }
      />

      {/* Search */}
      <div style={{ marginBottom: '16px' }}>
        <input
          placeholder="Search by name or student ID…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding: '7px 12px',
            border: '1px solid var(--color-border-medium)',
            borderRadius: 'var(--radius-md)',
            fontSize: '13px',
            background: 'var(--color-bg-surface)',
            color: 'var(--color-text-primary)',
            width: '260px',
          }}
        />
      </div>

      {/* Table */}
      <div
        style={{
          background: 'var(--color-bg-surface)',
          border: '1px solid var(--color-border-light)',
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
        }}
      >
        <Table
          columns={columns}
          data={students}
          keyField="_id"
          loading={loading}
          emptyMessage="No students found. Try a different search."
        />
      </div>

      {/* Add modal */}
      <Modal
        open={modal === 'add'}
        title="Add new student"
        onClose={() => setModal(null)}
      >
        <StudentForm onSubmit={handleAdd} onCancel={() => setModal(null)} loading={saving} />
      </Modal>

      {/* Edit modal */}
      <Modal
        open={modal === 'edit'}
        title="Edit student"
        onClose={() => { setModal(null); setSelected(null); }}
      >
        {selected && (
          <StudentForm
            defaultValues={selected}
            onSubmit={handleEdit}
            onCancel={() => { setModal(null); setSelected(null); }}
            loading={saving}
          />
        )}
      </Modal>
    </div>
  );
}
