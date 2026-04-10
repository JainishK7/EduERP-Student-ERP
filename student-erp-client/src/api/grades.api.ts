import api from './axios';
import type { Grade, UpdateGradeDto, ApiResponse } from '@/types';

export const gradesApi = {
  /** GET /grades?courseId= — admin: all grades for a course */
  getByCourse: async (courseId: string): Promise<Grade[]> => {
    const { data } = await api.get<ApiResponse<Grade[]>>('/grades', {
      params: { courseId },
    });
    return data.data;
  },

  /** GET /grades/student/:studentId — student or admin: grades for one student */
  getByStudent: async (studentId: string): Promise<Grade[]> => {
    const { data } = await api.get<ApiResponse<Grade[]>>(`/grades/student/${studentId}`);
    return data.data;
  },

  /** GET /grades — admin: all grades across all courses */
  getAll: async (): Promise<Grade[]> => {
    const { data } = await api.get<ApiResponse<Grade[]>>('/grades/all');
    return data.data;
  },

  /** PUT /grades/:id — admin: update a single grade record */
  update: async (id: string, dto: UpdateGradeDto): Promise<Grade> => {
    const { data } = await api.put<ApiResponse<Grade>>(`/grades/${id}`, dto);
    return data.data;
  },
};
