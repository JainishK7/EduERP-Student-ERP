import api from './axios';
import type { AttendanceRecord, AttendanceSummary, MarkAttendanceDto, ApiResponse } from '@/types';

export const attendanceApi = {
  /** GET /attendance?courseId=&date= — admin: get records for a course+date */
  getByCourse: async (courseId: string, date?: string): Promise<AttendanceRecord[]> => {
    const { data } = await api.get<ApiResponse<AttendanceRecord[]>>('/attendance', {
      params: { courseId, date },
    });
    return data.data;
  },

  /** GET /attendance/student/:studentId — student: get own summary per course */
  getByStudent: async (studentId: string): Promise<AttendanceSummary[]> => {
    const { data } = await api.get<ApiResponse<AttendanceSummary[]>>(
      `/attendance/student/${studentId}`,
    );
    return data.data;
  },

  /** GET /attendance/summary — admin: all students attendance summary */
  getSummary: async (): Promise<AttendanceSummary[]> => {
    const { data } = await api.get<ApiResponse<AttendanceSummary[]>>('/attendance/summary');
    return data.data;
  },

  /** POST /attendance — admin: mark attendance for a course on a date */
  mark: async (dto: MarkAttendanceDto): Promise<void> => {
    await api.post('/attendance', dto);
  },
};
