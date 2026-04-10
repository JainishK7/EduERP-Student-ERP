// ─── Auth ─────────────────────────────────────────────────────────────────────
export type Role = 'admin' | 'student' | 'professor';

export interface AuthUser {
  _id:   string;
  name:  string;
  email: string;
  role:  Role;
}

// ─── Student ──────────────────────────────────────────────────────────────────
export interface Student {
  _id:        string;
  studentId:  string;
  name:       string;
  email:      string;
  department: string;
  year:       number;
  cgpa:       number;
  status:     'Active' | 'Inactive';
  createdAt:  string;
}

// ─── Course ───────────────────────────────────────────────────────────────────
export interface Course {
  _id:           string;
  courseId:      string;
  name:          string;
  department:    string;
  credits:       number;
  faculty:       string;
  enrolledCount: number;
  createdAt:     string;
}

// ─── Attendance ───────────────────────────────────────────────────────────────
export interface AttendanceSummary {
  courseId:   string;
  courseName: string;
  present:    number;
  absent:     number;
  late:       number;
  total:      number;
  percentage: number;
}

// ─── Grade ────────────────────────────────────────────────────────────────────
export type LetterGrade = 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D' | 'F';

export interface Grade {
  _id:         string;
  student:     Student;
  course:      Course;
  grade:       LetterGrade;
  gradePoints: number;
  semester:    string;
}

// ─── Notice ───────────────────────────────────────────────────────────────────
export type NoticeType     = 'General' | 'Exam' | 'Event' | 'Academic';
export type NoticePriority = 'High' | 'Medium' | 'Low';

export interface Notice {
  _id:       string;
  title:     string;
  body:      string;
  type:      NoticeType;
  priority:  NoticePriority;
  createdBy: { name: string; email: string };
  createdAt: string;
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export interface AdminDashboardData {
  stats: {
    totalStudents:      number;
    activeStudents:     number;
    totalCourses:       number;
    totalNotices:       number;
    highPriorityNotices: number;
    avgAttendance:      number;
  };
  recentStudents: Student[];
  recentNotices:  Notice[];
}

export interface StudentDashboardData {
  student:           Student;
  stats: {
    gpa:             number;
    enrolledCourses: number;
    avgAttendance:   number;
  };
  grades:            Grade[];
  attendanceSummary: AttendanceSummary[];
  recentNotices:     Notice[];
}

// ─── API wrappers ─────────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data:    T;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data:    T[];
  total:   number;
  page:    number;
  limit:   number;
}

// ─── Timetable ────────────────────────────────────────────────────────────────
export interface TimetableEntry {
  _id:       string;
  course:    Course;
  day:       string;
  startTime: string;
  endTime:   string;
  room:      string;
  semester:  string;
  type:      'Lecture' | 'Lab' | 'Tutorial';
}

// ─── Fee ──────────────────────────────────────────────────────────────────────
export type FeeStatus = 'Paid' | 'Pending' | 'Overdue' | 'Partial';
export type FeeType   = 'Tuition' | 'Library' | 'Lab' | 'Exam';

export interface Fee {
  _id:           string;
  student:       Student;
  semester:      string;
  feeType:       FeeType;
  amount:        number;
  paidAmount:    number;
  dueDate:       string;
  paidDate?:     string;
  status:        FeeStatus;
  transactionId?: string;
  remarks?:      string;
  createdAt:     string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
