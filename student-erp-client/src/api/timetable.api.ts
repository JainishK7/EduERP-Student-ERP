import api from './axios';
import type { TimetableEntry, CreateTimetableDto, ApiResponse } from '@/types';

export const timetableApi = {
  getAll: async (params?: { semester?: string; department?: string }): Promise<TimetableEntry[]> => {
    const { data } = await api.get<ApiResponse<TimetableEntry[]>>('/timetable', { params });
    return data.data;
  },
  create: async (dto: CreateTimetableDto): Promise<TimetableEntry> => {
    const { data } = await api.post<ApiResponse<TimetableEntry>>('/timetable', dto);
    return data.data;
  },
  update: async (id: string, dto: Partial<CreateTimetableDto>): Promise<TimetableEntry> => {
    const { data } = await api.put<ApiResponse<TimetableEntry>>(`/timetable/${id}`, dto);
    return data.data;
  },
  remove: async (id: string): Promise<void> => {
    await api.delete(`/timetable/${id}`);
  },
};
