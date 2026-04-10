import api from './axios';
import type { Student, CreateStudentDto, UpdateStudentDto, ApiResponse, PaginatedResponse } from '@/types';

export const studentsApi = {
  /** GET /students — paginated list with optional search */
  getAll: async (params?: { page?: number; limit?: number; search?: string }): Promise<PaginatedResponse<Student>> => {
    const { data } = await api.get<PaginatedResponse<Student>>('/students', { params });
    return data;
  },

  /** GET /students/:id */
  getById: async (id: string): Promise<Student> => {
    const { data } = await api.get<ApiResponse<Student>>(`/students/${id}`);
    return data.data;
  },

  /** POST /students */
  create: async (dto: CreateStudentDto): Promise<Student> => {
    const { data } = await api.post<ApiResponse<Student>>('/students', dto);
    return data.data;
  },

  /** PUT /students/:id */
  update: async (id: string, dto: UpdateStudentDto): Promise<Student> => {
    const { data } = await api.put<ApiResponse<Student>>(`/students/${id}`, dto);
    return data.data;
  },

  /** DELETE /students/:id */
  remove: async (id: string): Promise<void> => {
    await api.delete(`/students/${id}`);
  },
};
