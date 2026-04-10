import api from './axios';
import type { ApiResponse } from '@/types';

export interface Setting {
  _id:      string;
  key:      string;
  value:    number | string | boolean;
  label:    string;
  updatedAt: string;
}

export const settingsApi = {
  getAll: async (): Promise<Setting[]> => {
    const { data } = await api.get<ApiResponse<Setting[]>>('/settings');
    return data.data;
  },
  getByKey: async (key: string): Promise<Setting> => {
    const { data } = await api.get<ApiResponse<Setting>>(`/settings/${key}`);
    return data.data;
  },
  update: async (key: string, value: number | string | boolean): Promise<Setting> => {
    const { data } = await api.put<ApiResponse<Setting>>(`/settings/${key}`, { value });
    return data.data;
  },
};
