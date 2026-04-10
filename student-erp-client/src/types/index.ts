// ─── Auth ────────────────────────────────────────────────────────────────────

export type Role = 'admin' | 'student' | 'professor';

export interface User {
  _id:      string;
  name:     string;
  username: string;
  email:    string;
  role:     Role;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface LoginCredentials {
  username: string;
  password: string;
  role: Role;
}

export interface LoginResponse {
  token: string;
  user: User;
}

// ─── Student ─────────────────────────────────────────────────────────────────

export type StudentStatus = 'Active' | 'Inactive';

export interface Student {
  _id: string;
  studentId: string;
  name: string;
  email: string;
  department: string;
  year: number;
  cgpa: number;
  status: StudentStatus;
  createdAt: string;
}

export interface CreateStudentDto {
  studentId: string;
  name: string;
  email: string;
  department: string;
  year: number;
  cgpa: number;
  status: StudentStatus;
}

export type UpdateStudentDto = Partial<CreateStudentDto>;

// ─── Course ───────────────────────────────────────────────────────────────────

export interface Course {
  _id: string;
  courseId: string;
  name: string;
  department: string;
  credits: number;
  faculty: string;
  enrolledCount: number;
  createdAt: string;
}

export interface CreateCourseDto {
  courseId: string;
  name: string;
  department: string;
  credits: number;
  faculty: string;
}

export type UpdateCourseDto = Partial<CreateCourseDto>;

// ─── Attendance ───────────────────────────────────────────────────────────────

export type AttendanceStatus = 'Present' | 'Absent' | 'Late';

export interface AttendanceRecord {
  _id: string;
  student: Student;
  course: Course;
  date: string;
  status: AttendanceStatus;
}

export interface AttendanceSummary {
  courseId: string;
  courseName: string;
  present: number;
  absent: number;
  late: number;
  total: number;
  percentage: number;
}

export interface MarkAttendanceDto {
  courseId: string;
  date: string;
  records: { studentId: string; status: AttendanceStatus }[];
}

// ─── Grades ───────────────────────────────────────────────────────────────────

export type LetterGrade = 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D' | 'F';

export interface Grade {
  _id: string;
  student: Student;
  course: Course;
  grade: LetterGrade;
  gradePoints: number;
  semester: string;
  updatedAt: string;
}

export interface UpdateGradeDto {
  grade: LetterGrade;
}

// ─── Notice ───────────────────────────────────────────────────────────────────

export type NoticeType = 'General' | 'Exam' | 'Event' | 'Academic';
export type NoticePriority = 'High' | 'Medium' | 'Low';

export interface Notice {
  _id: string;
  title: string;
  body: string;
  type: NoticeType;
  priority: NoticePriority;
  createdBy: User;
  createdAt: string;
}

export interface CreateNoticeDto {
  title: string;
  body: string;
  type: NoticeType;
  priority: NoticePriority;
}

// ─── API Response wrapper ─────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  page: number;
  limit: number;
}


// ─── Timetable ────────────────────────────────────────────────────────────────

export type TimetableDay  = 'Monday'|'Tuesday'|'Wednesday'|'Thursday'|'Friday'|'Saturday';
export type TimetableType = 'Lecture'|'Lab'|'Tutorial';

export interface TimetableEntry {
  _id:       string;
  course:    Course;
  day:       TimetableDay;
  startTime: string;
  endTime:   string;
  room:      string;
  semester:  string;
  type:      TimetableType;
}

export interface CreateTimetableDto {
  course:    string;
  day:       TimetableDay;
  startTime: string;
  endTime:   string;
  room:      string;
  semester:  string;
  type:      TimetableType;
}

// ─── Fee ──────────────────────────────────────────────────────────────────────

export type FeeStatus = 'Paid'|'Pending'|'Overdue'|'Partial';
export type FeeType   = 'Tuition'|'Library'|'Lab'|'Exam';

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

export interface CreateFeeDto {
  student:    string;
  semester:   string;
  feeType:    FeeType;
  amount:     number;
  dueDate:    string;
  status?:    FeeStatus;
  paidAmount?: number;
}

export interface UpdateFeeDto {
  status?:        FeeStatus;
  paidAmount?:    number;
  paidDate?:      string;
  transactionId?: string;
  remarks?:       string;
  amount?:        number;
}

// ─── UI helpers ───────────────────────────────────────────────────────────────

export type ButtonVariant = 'primary' | 'danger' | 'outline' | 'ghost';
export type BadgeVariant = 'success' | 'danger' | 'warning' | 'info' | 'default';

export interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
  width?: string;
}
