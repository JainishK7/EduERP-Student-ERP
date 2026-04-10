import { Router } from 'express';
import {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
} from '../controllers/student.controller';
import { protect }      from '../middleware/auth.middleware';
import { requireRole }  from '../middleware/role.middleware';
import { validate }     from '../middleware/validate.middleware';
import {
  createStudentValidator,
  updateStudentValidator,
} from '../validators/student.validators';

const router = Router();

// All routes require authentication
router.use(protect);

router
  .route('/')
  .get(getStudents)                                              // admin + student
  .post(requireRole('admin'), createStudentValidator, validate, createStudent);

router
  .route('/:id')
  .get(getStudentById)                                          // admin + student
  .put(requireRole('admin'),  updateStudentValidator, validate, updateStudent)
  .delete(requireRole('admin'), deleteStudent);

export default router;
