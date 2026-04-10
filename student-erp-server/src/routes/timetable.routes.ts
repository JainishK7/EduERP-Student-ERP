import { Router } from 'express';
import { getTimetable, createTimetableEntry, updateTimetableEntry, deleteTimetableEntry } from '../controllers/timetable.controller';
import { protect }     from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validate }    from '../middleware/validate.middleware';
import { createTimetableValidator, updateTimetableValidator } from '../validators/timetable.validators';

const router = Router();
router.use(protect);

// All authenticated roles can view timetable (filtered by role in controller)
router.get('/', getTimetable);

// Admin only: create, update, delete
router.post('/',    requireRole('admin'), createTimetableValidator, validate, createTimetableEntry);
router.put('/:id',  requireRole('admin'), updateTimetableValidator, validate, updateTimetableEntry);
router.delete('/:id', requireRole('admin'), deleteTimetableEntry);

export default router;
