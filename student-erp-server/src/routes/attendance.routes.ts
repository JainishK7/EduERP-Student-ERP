import { Router } from 'express';
import {
  markAttendance,
  getAttendanceByCourse,
  getStudentAttendance,
  getAttendanceSummary,
} from '../controllers/attendance.controller';
import { protect }     from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validate }    from '../middleware/validate.middleware';
import { markAttendanceValidator } from '../validators/attendance.validators';

const router = Router();

router.use(protect);

// Admin + Professor: mark attendance for a course+date
router.post('/',
  requireRole('admin', 'professor'),
  markAttendanceValidator,
  validate,
  markAttendance,
);

// Admin + Professor: get records for a specific course (+ optional date filter)
router.get('/',
  requireRole('admin', 'professor'),
  getAttendanceByCourse,
);

// Admin + Professor: summary of all students across all courses
router.get('/summary',
  requireRole('admin', 'professor'),
  getAttendanceSummary,
);

// All roles: individual student attendance summary
router.get('/student/:studentId',
  getStudentAttendance,
);

export default router;
