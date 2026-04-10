import api from './axios';
import type { ApiResponse } from '@/types';

export const dashboardApi = {
  getAdmin: async (semester?: string): Promise<any> => {
    const params = semester ? { semester } : {};
    const { data } = await api.get<ApiResponse<any>>('/dashboard/admin', { params });
    return data.data;
  },
  getProfessor: async (): Promise<any> => {
    const { data } = await api.get<ApiResponse<any>>('/dashboard/professor');
    return data.data;
  },
  getStudent: async (): Promise<any> => {
    const { data } = await api.get<ApiResponse<any>>('/dashboard/student');
    return data.data;
  },
};
