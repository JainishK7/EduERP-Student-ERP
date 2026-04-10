import api from './axios';
import type { Course, CreateCourseDto, UpdateCourseDto, ApiResponse, PaginatedResponse } from '@/types';

export const coursesApi = {
  getAll: async (params?: { page?: number; limit?: number; department?: string }): Promise<PaginatedResponse<Course>> => {
    const { data } = await api.get<PaginatedResponse<Course>>('/courses', { params });
    return data;
  },
  getById: async (id: string): Promise<Course> => {
    const { data } = await api.get<ApiResponse<Course>>(`/courses/${id}`);
    return data.data;
  },
  create: async (dto: CreateCourseDto): Promise<Course> => {
    const { data } = await api.post<ApiResponse<Course>>('/courses', dto);
    return data.data;
  },
  update: async (id: string, dto: UpdateCourseDto): Promise<Course> => {
    const { data } = await api.put<ApiResponse<Course>>(`/courses/${id}`, dto);
    return data.data;
  },
  remove: async (id: string): Promise<void> => {
    await api.delete(`/courses/${id}`);
  },
};
