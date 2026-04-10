import api from './axios';
import type { Fee, CreateFeeDto, UpdateFeeDto, ApiResponse, PaginatedResponse } from '@/types';

export const feesApi = {
  getAll: async (params?: {
    page?: number; limit?: number; status?: string;
    feeType?: string; semester?: string; search?: string;
  }): Promise<PaginatedResponse<Fee>> => {
    const { data } = await api.get<PaginatedResponse<Fee>>('/fees', { params });
    return data;
  },
  getStats: async (semester?: string): Promise<any> => {
    const params = semester ? { semester } : {};
    const { data } = await api.get<ApiResponse<any>>('/fees/stats', { params });
    return data.data;
  },
  getMy: async (): Promise<{ fees: Fee[]; stats: any }> => {
    const { data } = await api.get<ApiResponse<{ fees: Fee[]; stats: any }>>('/fees/my');
    return data.data;
  },
  getByStudent: async (studentId: string): Promise<Fee[]> => {
    const { data } = await api.get<ApiResponse<Fee[]>>(`/fees/student/${studentId}`);
    return data.data;
  },
  create: async (dto: CreateFeeDto): Promise<Fee> => {
    const { data } = await api.post<ApiResponse<Fee>>('/fees', dto);
    return data.data;
  },
  update: async (id: string, dto: UpdateFeeDto): Promise<Fee> => {
    const { data } = await api.put<ApiResponse<Fee>>(`/fees/${id}`, dto);
    return data.data;
  },
  remove: async (id: string): Promise<void> => {
    await api.delete(`/fees/${id}`);
  },
};
