import { Router } from 'express';
import {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
} from '../controllers/course.controller';
import { protect }     from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validate }    from '../middleware/validate.middleware';
import {
  createCourseValidator,
  updateCourseValidator,
} from '../validators/course.validators';

const router = Router();

router.use(protect);

router
  .route('/')
  .get(getCourses)
  .post(requireRole('admin'), createCourseValidator, validate, createCourse);

router
  .route('/:id')
  .get(getCourseById)
  .put(requireRole('admin'),  updateCourseValidator, validate, updateCourse)
  .delete(requireRole('admin'), deleteCourse);

export default router;
