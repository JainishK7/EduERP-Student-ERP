import api from './axios';
import type { Notice, CreateNoticeDto, ApiResponse } from '@/types';

export const noticesApi = {
  /** GET /notices — all roles */
  getAll: async (): Promise<Notice[]> => {
    const { data } = await api.get<ApiResponse<Notice[]>>('/notices');
    return data.data;
  },

  /** GET /notices/:id */
  getById: async (id: string): Promise<Notice> => {
    const { data } = await api.get<ApiResponse<Notice>>(`/notices/${id}`);
    return data.data;
  },

  /** POST /notices — admin only */
  create: async (dto: CreateNoticeDto): Promise<Notice> => {
    const { data } = await api.post<ApiResponse<Notice>>('/notices', dto);
    return data.data;
  },

  /** DELETE /notices/:id — admin only */
  remove: async (id: string): Promise<void> => {
    await api.delete(`/notices/${id}`);
  },
};
