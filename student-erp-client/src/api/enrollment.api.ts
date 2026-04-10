import api from './axios';
import type { ApiResponse } from '@/types';

export interface Enrollment {
  _id:      string;
  student:  string;
  course: {
    _id:           string;
    courseId:      string;
    name:          string;
    department:    string;
    credits:       number;
    faculty:       string;
    enrolledCount: number;
  };
  semester: string;
}

export const enrollmentApi = {
  getByStudent: async (studentId: string): Promise<Enrollment[]> => {
    const { data } = await api.get<ApiResponse<Enrollment[]>>(
      `/enrollments/student/${studentId}`,
    );
    return data.data;
  },
};
