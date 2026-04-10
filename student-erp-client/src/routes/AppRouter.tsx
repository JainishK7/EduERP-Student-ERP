import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
 
import { ProtectedRoute }   from './ProtectedRoute';
import { Layout }           from '@/components/layout/Layout';
 
import { Login }            from '@/pages/auth/Login';
import { AdminDashboard }   from '@/pages/dashboard/AdminDashboard';
import { StudentDashboard } from '@/pages/dashboard/StudentDashboard';
import { ProfessorDashboard } from '@/pages/dashboard/ProfessorDashboard';
import { StudentList }      from '@/pages/students/StudentList';
import { StudentDetail }    from '@/pages/students/StudentDetail';
import { CourseList }       from '@/pages/courses/CourseList';
import { AttendanceView }   from '@/pages/attendance/AttendanceView';
import { GradeList }        from '@/pages/grades/GradeList';
import { NoticeList }       from '@/pages/notices/NoticeList';
import { TimetableView }    from '@/pages/timetable/TimetableView';
import { FeeManagement }    from '@/pages/fees/FeeManagement';
import { PageNotFound }     from '@/pages/PageNotFound';
import { useAuth }          from '@/hooks/useAuth';
 
function DashboardRedirect() {
  const { role } = useAuth();
  if (role === 'admin')     return <AdminDashboard />;
  if (role === 'student')   return <StudentDashboard />;
  if (role === 'professor') return <ProfessorDashboard />;
  return <Navigate to="/login" replace />;
}
 
export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public — login page always accessible */}
        <Route path="/login" element={<Login />} />
        <Route path="/"      element={<Navigate to="/dashboard" replace />} />
 
        {/* Protected — all authenticated roles */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/dashboard"  element={<DashboardRedirect />} />
            <Route path="/courses"    element={<CourseList />} />
            <Route path="/attendance" element={<AttendanceView />} />
            <Route path="/grades"     element={<GradeList />} />
            <Route path="/notices"    element={<NoticeList />} />
            <Route path="/timetable"  element={<TimetableView />} />
            <Route path="/fees"       element={<FeeManagement />} />
 
            {/* Admin + Professor only */}
            <Route element={<ProtectedRoute allowedRoles={['admin', 'professor']} />}>
              <Route path="/students"     element={<StudentList />} />
              <Route path="/students/:id" element={<StudentDetail />} />
            </Route>
          </Route>
        </Route>
 
        {/* 404 */}
        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </BrowserRouter>
  );
}