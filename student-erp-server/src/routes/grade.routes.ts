import { Router } from 'express';
import {
  getAllGrades,
  getGradesByCourse,
  getStudentGrades,
  updateGrade,
} from '../controllers/grade.controller';
import { protect }     from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validate }    from '../middleware/validate.middleware';
import { updateGradeValidator } from '../validators/grade.validators';

const router = Router();

router.use(protect);

// Admin + Professor: all grades across all courses
router.get('/all',
  requireRole('admin', 'professor'),
  getAllGrades,
);

// Admin + Professor: grades filtered by courseId query param
router.get('/',
  requireRole('admin', 'professor'),
  getGradesByCourse,
);

// All roles: grades for a specific student
router.get('/student/:studentId',
  getStudentGrades,
);

// Admin + Professor: update a single grade record
router.put('/:id',
  requireRole('admin', 'professor'),
  updateGradeValidator,
  validate,
  updateGrade,
);

export default router;
